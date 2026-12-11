const PagamentoStrategy = require('./PagamentoStrategy');

const arredonda = (v) => Math.round(v * 100) / 100;

/** STRATEGY — ConcreteStrategies de pagamento */
class Pix extends PagamentoStrategy {
  get nome()  { return 'Pix'; }
  get regra() { return '5% de desconto'; }
  ajuste(subtotal) { return -arredonda(subtotal * 0.05); }
  rotulo()    { return 'Desconto Pix (5%)'; }
}

class Dinheiro extends PagamentoStrategy {
  get nome()  { return 'Dinheiro'; }
  get regra() { return 'sem desconto'; }
  ajuste()    { return 0; }
  rotulo()    { return 'Dinheiro'; }
}

class CartaoDebito extends PagamentoStrategy {
  get nome()  { return 'Cartão de débito'; }
  get regra() { return 'sem taxa'; }
  ajuste()    { return 0; }
  rotulo()    { return 'Cartão de débito'; }
}

class CartaoCredito extends PagamentoStrategy {
  get nome()  { return 'Cartão de crédito'; }
  get regra() { return 'taxa de 3%'; }
  ajuste(subtotal) { return arredonda(subtotal * 0.03); }
  rotulo()    { return 'Taxa do crédito (3%)'; }
}

module.exports = { Pix, Dinheiro, CartaoDebito, CartaoCredito };
