const arredonda = (v) => Math.round(v * 100) / 100;

/**
 * STRATEGY — Context
 * Recebe as estratégias e delega o cálculo a elas, sem saber qual é qual
 * (sem if/else por forma de pagamento ou modalidade).
 */
class CalculadoraPedido {
  constructor(pagamento, entrega) {
    this.pagamento = pagamento;
    this.entrega = entrega;
  }

  calcular(subtotal) {
    const ajustePagamento = this.pagamento.ajuste(subtotal);
    const taxaEntrega = this.entrega.taxa(subtotal);
    return {
      subtotal: arredonda(subtotal),
      ajustePagamento,
      rotuloPagamento: this.pagamento.rotulo(),
      taxaEntrega,
      rotuloEntrega: this.entrega.rotulo(),
      total: arredonda(subtotal + ajustePagamento + taxaEntrega),
    };
  }
}
module.exports = CalculadoraPedido;
