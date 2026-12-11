// Todas as chamadas usam caminho relativo (/api/...): o front é servido pelo mesmo
// servidor do back-end, então a integração funciona sem CORS e sem configurar URL.
const $ = (sel, el = document) => el.querySelector(sel);
const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const estado = { cardapio: null, itens: [], preview: null, entrega: 'retirada' };

async function api(url, opcoes = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opcoes });
  const dados = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(dados.erro || `Erro ${res.status} ao falar com o servidor.`);
  return dados;
}

function mostrarMensagem(texto, ok = false) {
  const el = $('#mensagem');
  el.textContent = texto;
  el.className = 'mensagem' + (ok ? ' ok' : '');
  el.hidden = !texto;
}

/* ---------- Cardápio ---------- */
function desenharCardapio() {
  $('#contador').textContent = `${estado.cardapio.lanches.length} opções`;
  $('#cardapio').innerHTML = estado.cardapio.lanches.map((l, index) => `
    <li><button type="button" class="prato" data-chave="${l.chave}" style="--ordem:${index}">
      <span class="linha"><span class="nome">${l.nome}</span><span class="pontos"></span><span class="preco">${brl(l.preco)}</span></span>
      <span class="detalhe">${l.detalhe}</span>
    </button></li>`).join('');
}

/* ---------- Diálogo de adicionais ---------- */
let lancheAtual = null;

function abrirDialogo(chave) {
  lancheAtual = estado.cardapio.lanches.find((l) => l.chave === chave);
  $('#dlg-titulo').textContent = lancheAtual.nome;
  $('#dlg-detalhe').textContent = lancheAtual.detalhe;
  $('#dlg-adicionais').innerHTML = estado.cardapio.adicionais.map((a) => `
    <label class="adicional"><span><input type="checkbox" value="${a.chave}"> ${a.nome}</span><span>+ ${brl(a.preco)}</span></label>`).join('');
  atualizarPrecoDialogo();
  $('#dlg').showModal();
}

// Só para exibir; o valor oficial sempre é calculado no servidor.
function atualizarPrecoDialogo() {
  const marcados = [...document.querySelectorAll('#dlg-adicionais input:checked')].map((i) => i.value);
  const extra = marcados.reduce((s, c) => s + estado.cardapio.adicionais.find((a) => a.chave === c).preco, 0);
  $('#dlg-preco').textContent = brl(lancheAtual.preco + extra);
}

/* ---------- Comanda ---------- */
function payload() {
  return {
    cliente: $('#cliente').value,
    formaPagamento: $('#pagamento').value,
    modalidade: estado.entrega,
    endereco: $('#endereco').value,
    itens: estado.itens,
  };
}

async function atualizarComanda() {
  const vazio = estado.itens.length === 0;
  $('#vazio').hidden = !vazio;
  $('#qtd-itens').textContent = `${estado.itens.length} ${estado.itens.length === 1 ? 'item' : 'itens'}`;
  $('#finalizar').disabled = vazio;

  if (vazio) {
    estado.preview = null;
    $('#itens').innerHTML = '';
    $('#totais').innerHTML = '';
    return;
  }
  try {
    estado.preview = await api('/api/pedidos/preview', { method: 'POST', body: JSON.stringify(payload()) });
  } catch (e) {
    return mostrarMensagem(e.message);
  }
  const p = estado.preview;

  $('#itens').innerHTML = p.itens.map((it, i) => `
    <li><span class="desc">${it.descricao}</span><span class="valor">${brl(it.preco)}</span>
    <button type="button" data-remover="${i}" aria-label="Remover ${it.descricao}">×</button></li>`).join('');

  const linhas = [`<div><dt>Subtotal</dt><dd>${brl(p.subtotal)}</dd></div>`];
  if (p.ajustePagamento !== 0) {
    const desc = p.ajustePagamento < 0;
    linhas.push(`<div class="${desc ? 'desconto' : ''}"><dt>${p.rotuloPagamento}</dt><dd>${desc ? '−' : '+'} ${brl(Math.abs(p.ajustePagamento))}</dd></div>`);
  }
  if (estado.entrega === 'entrega') {
    linhas.push(`<div><dt>${p.rotuloEntrega}</dt><dd>${p.taxaEntrega === 0 ? 'grátis' : brl(p.taxaEntrega)}</dd></div>`);
  }
  linhas.push(`<div class="total"><dt>Total</dt><dd>${brl(p.total)}</dd></div>`);
  $('#totais').innerHTML = linhas.join('');
}

function desenharOpcoes() {
  $('#pagamento').innerHTML = estado.cardapio.pagamentos
    .map((p) => `<option value="${p.chave}">${p.nome} (${p.regra})</option>`).join('');
  $('#entregas').innerHTML = estado.cardapio.entregas.map((e, i) => `
    <label><input type="radio" name="entrega" value="${e.chave}" ${i === 0 ? 'checked' : ''}>
      <span>${e.nome}<small>${e.regra}</small></span></label>`).join('');
  estado.entrega = estado.cardapio.entregas[0].chave;
}

/* ---------- Histórico ---------- */
async function carregarPedidos() {
  const alvo = $('#pedidos');
  try {
    const pedidos = await api('/api/pedidos');
    if (pedidos.length === 0) { alvo.innerHTML = '<p class="vazio">Nenhum pedido registrado ainda.</p>'; return; }
    alvo.innerHTML = pedidos.map((p) => `
      <details class="pedido">
        <summary><b>#${p.id} — ${esc(p.cliente)}</b>
          <span>${new Date(p.criadoEm).toLocaleString('pt-BR')}</span>
          <span class="tot">${brl(p.total)}</span></summary>
        <div class="corpo">
          <ul>${p.itens.map((i) => `<li>${esc(i.descricao)} — ${brl(i.preco)}</li>`).join('')}</ul>
          Pagamento: ${esc(p.formaPagamento)} · ${p.modalidade === 'entrega' ? `Entrega em ${esc(p.endereco)} (taxa ${brl(p.taxaEntrega)})` : 'Retirada'}
        </div>
      </details>`).join('');
  } catch (e) {
    alvo.innerHTML = `<p class="mensagem">${esc(e.message)}</p>`;
  }
}
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Eventos ---------- */
$('#cardapio').addEventListener('click', (e) => {
  const b = e.target.closest('[data-chave]');
  if (b) abrirDialogo(b.dataset.chave);
});
$('#dlg-adicionais').addEventListener('change', atualizarPrecoDialogo);
$('#dlg').addEventListener('close', () => {
  if ($('#dlg').returnValue !== 'ok') return;
  const adicionais = [...document.querySelectorAll('#dlg-adicionais input:checked')].map((i) => i.value);
  estado.itens.push({ lanche: lancheAtual.chave, adicionais });
  mostrarMensagem('');
  atualizarComanda();
});
$('#itens').addEventListener('click', (e) => {
  const b = e.target.closest('[data-remover]');
  if (!b) return;
  estado.itens.splice(Number(b.dataset.remover), 1);
  atualizarComanda();
});
$('#pagamento').addEventListener('change', atualizarComanda);
$('#entregas').addEventListener('change', (e) => {
  estado.entrega = e.target.value;
  const exige = estado.cardapio.entregas.find((x) => x.chave === estado.entrega).exigeEndereco;
  $('#bloco-endereco').hidden = !exige;
  atualizarComanda();
});

$('#comanda').addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrarMensagem('');
  $('#finalizar').disabled = true;
  try {
    const pedido = await api('/api/pedidos', { method: 'POST', body: JSON.stringify(payload()) });
    mostrarMensagem(`Pedido #${pedido.id} registrado. Total: ${brl(pedido.total)}.`, true);
    estado.itens = [];
    $('#cliente').value = '';
    $('#endereco').value = '';
    await atualizarComanda();
    await carregarPedidos();
  } catch (err) {
    mostrarMensagem(err.message);
    $('#finalizar').disabled = estado.itens.length === 0;
  }
});

/* ---------- Início ---------- */
(async function iniciar() {
  try {
    estado.cardapio = await api('/api/cardapio');
    desenharCardapio();
    desenharOpcoes();
    atualizarComanda();
    carregarPedidos();
  } catch (e) {
    $('#cardapio').innerHTML = `<li class="mensagem">Não foi possível carregar o cardápio: ${esc(e.message)}. Confira se o servidor está rodando (npm start).</li>`;
  }
})();
