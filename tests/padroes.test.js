const test = require('node:test');
const assert = require('node:assert');
const { montarPedido } = require('../src/servicos/pedidoService');
const LancheBase = require('../src/padroes/decorator/LancheBase');
const { Bacon, Ovo } = require('../src/padroes/decorator/adicionais');

test('Decorator: adicionais empilham descrição e preço', () => {
  const lanche = new Ovo(new Bacon(new LancheBase('X-Burger', 18)));
  assert.strictEqual(lanche.descricao(), 'X-Burger + Bacon + Ovo');
  assert.strictEqual(lanche.preco(), 25);
});

const base = { cliente: 'Ana', modalidade: 'retirada', itens: [{ lanche: 'xburger', adicionais: ['bacon'] }] };

test('Strategy: Pix dá 5% de desconto', () => {
  const p = montarPedido({ ...base, formaPagamento: 'pix' });
  assert.strictEqual(p.subtotal, 22.5);
  assert.strictEqual(p.total, 21.37);
});

test('Strategy: crédito soma 3%', () => {
  const p = montarPedido({ ...base, formaPagamento: 'credito' });
  assert.strictEqual(p.total, 23.18);
});

test('Strategy: entrega cobra R$ 6 e fica grátis a partir de R$ 60', () => {
  const pequena = montarPedido({ ...base, formaPagamento: 'dinheiro', modalidade: 'entrega', endereco: 'Rua A, 1' });
  assert.strictEqual(pequena.taxaEntrega, 6);
  assert.strictEqual(pequena.total, 28.5);

  const grande = montarPedido({
    ...base, formaPagamento: 'dinheiro', modalidade: 'entrega', endereco: 'Rua A, 1',
    itens: Array(3).fill({ lanche: 'xtudo' }),
  });
  assert.strictEqual(grande.taxaEntrega, 0);
});

test('Validações', () => {
  assert.throws(() => montarPedido({ ...base, formaPagamento: 'pix', modalidade: 'entrega' }), /endereço/);
  assert.throws(() => montarPedido({ ...base, formaPagamento: 'pix', cliente: ' ' }), /nome/);
  assert.throws(() => montarPedido({ ...base, formaPagamento: 'x' }), /pagamento/);
  assert.throws(() => montarPedido({ ...base, formaPagamento: 'pix', itens: [] }), /pelo menos um/);
});
