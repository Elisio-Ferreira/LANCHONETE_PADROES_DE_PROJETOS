const { pool } = require('../db');

const num = (v) => Number(v);

/** Salva pedido + itens na mesma transação. */
async function salvar(pedido) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO pedido (cliente, forma_pagamento, subtotal, total, modalidade, endereco, taxa_entrega)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, criado_em`,
      [pedido.cliente, pedido.formaPagamento, pedido.subtotal, pedido.total,
       pedido.modalidade, pedido.endereco, pedido.taxaEntrega]
    );
    const { id, criado_em } = rows[0];
    for (const item of pedido.itens) {
      await client.query(
        'INSERT INTO item_pedido (pedido_id, descricao, preco) VALUES ($1,$2,$3)',
        [id, item.descricao, item.preco]
      );
    }
    await client.query('COMMIT');
    return { id, criadoEm: criado_em };
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

function mapear(p, itens) {
  return {
    id: p.id,
    cliente: p.cliente,
    formaPagamento: p.forma_pagamento,
    subtotal: num(p.subtotal),
    total: num(p.total),
    modalidade: p.modalidade,
    endereco: p.endereco,
    taxaEntrega: num(p.taxa_entrega),
    criadoEm: p.criado_em,
    itens: itens.map((i) => ({ descricao: i.descricao, preco: num(i.preco) })),
  };
}

async function listar(limite = 50) {
  const { rows: pedidos } = await pool.query('SELECT * FROM pedido ORDER BY id DESC LIMIT $1', [limite]);
  if (pedidos.length === 0) return [];
  const { rows: itens } = await pool.query(
    'SELECT * FROM item_pedido WHERE pedido_id = ANY($1) ORDER BY id',
    [pedidos.map((p) => p.id)]
  );
  return pedidos.map((p) => mapear(p, itens.filter((i) => i.pedido_id === p.id)));
}

async function buscar(id) {
  const { rows } = await pool.query('SELECT * FROM pedido WHERE id = $1', [id]);
  if (rows.length === 0) return null;
  const { rows: itens } = await pool.query('SELECT * FROM item_pedido WHERE pedido_id = $1 ORDER BY id', [id]);
  return mapear(rows[0], itens);
}

module.exports = { salvar, listar, buscar };
