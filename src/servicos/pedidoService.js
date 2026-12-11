const { LancheBase, LANCHES, ADICIONAIS, PAGAMENTOS, ENTREGAS } = require('../catalogo');
const CalculadoraPedido = require('../padroes/strategy/CalculadoraPedido');

class ErroValidacao extends Error {
  constructor(mensagem) { super(mensagem); this.status = 400; }
}

/** Aplica os DECORATORS sobre o lanche base, na ordem escolhida. */
function montarItem(itemDto, posicao) {
  const def = LANCHES[itemDto?.lanche];
  if (!def) throw new ErroValidacao(`Item ${posicao}: lanche "${itemDto?.lanche}" não existe.`);

  let lanche = new LancheBase(def.nome, def.preco);
  for (const chave of itemDto.adicionais ?? []) {
    const adicional = ADICIONAIS[chave];
    if (!adicional) throw new ErroValidacao(`Item ${posicao}: adicional "${chave}" não existe.`);
    lanche = new adicional.Classe(lanche); // <- decora
  }
  return { descricao: lanche.descricao(), preco: lanche.preco() };
}

/**
 * Monta e calcula um pedido.
 * exigirDados=false é usado na pré-visualização (o cliente ainda está preenchendo).
 */
function montarPedido(dto, { exigirDados = true } = {}) {
  const itensDto = Array.isArray(dto?.itens) ? dto.itens : [];
  if (itensDto.length === 0) throw new ErroValidacao('Adicione pelo menos um item ao pedido.');

  const pagamento = PAGAMENTOS[dto.formaPagamento];
  if (!pagamento) throw new ErroValidacao('Escolha uma forma de pagamento válida.');

  const entrega = ENTREGAS[dto.modalidade];
  if (!entrega) throw new ErroValidacao('Escolha retirada ou entrega.');

  const cliente = (dto.cliente ?? '').trim();
  const endereco = (dto.endereco ?? '').trim();
  if (exigirDados) {
    if (!cliente) throw new ErroValidacao('Informe o nome do cliente.');
    if (entrega.exigeEndereco && !endereco) throw new ErroValidacao('Informe o endereço para entrega.');
  }

  const itens = itensDto.map((item, i) => montarItem(item, i + 1));
  const subtotal = itens.reduce((soma, it) => soma + it.preco, 0);

  // STRATEGY: o contexto delega às estratégias escolhidas
  const calculo = new CalculadoraPedido(pagamento, entrega).calcular(subtotal);

  return {
    cliente,
    formaPagamento: pagamento.nome,
    modalidade: dto.modalidade,
    endereco: entrega.exigeEndereco ? endereco : null,
    itens,
    ...calculo,
  };
}

function montarCardapio() {
  return {
    lanches: Object.entries(LANCHES).map(([chave, l]) => ({ chave, ...l })),
    adicionais: Object.entries(ADICIONAIS).map(([chave, a]) => ({ chave, nome: a.nome, preco: a.preco })),
    pagamentos: Object.entries(PAGAMENTOS).map(([chave, p]) => ({ chave, nome: p.nome, regra: p.regra })),
    entregas: Object.entries(ENTREGAS).map(([chave, e]) => ({
      chave, nome: e.nome, regra: e.regra, exigeEndereco: e.exigeEndereco,
    })),
  };
}

module.exports = { montarPedido, montarCardapio, ErroValidacao };
