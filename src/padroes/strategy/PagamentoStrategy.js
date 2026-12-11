/**
 * STRATEGY — Strategy (pagamento)
 * Cada forma de pagamento decide como ajusta o valor do pedido.
 * ajuste() devolve um valor com sinal: negativo = desconto, positivo = acréscimo.
 */
class PagamentoStrategy {
  get nome()   { throw new Error('nome não implementado'); }
  get regra()  { return ''; }
  ajuste(_subtotal) { throw new Error('ajuste() não implementado'); }
  rotulo()     { return this.nome; }
}
module.exports = PagamentoStrategy;
