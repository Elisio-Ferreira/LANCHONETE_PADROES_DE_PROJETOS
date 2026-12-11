const EntregaStrategy = require('./EntregaStrategy');

/** STRATEGY — ConcreteStrategies de entrega */
class Retirada extends EntregaStrategy {
  get nome()  { return 'Retirada no balcão'; }
  get regra() { return 'sem taxa'; }
  taxa()      { return 0; }
  rotulo()    { return 'Retirada'; }
}

class Entrega extends EntregaStrategy {
  static TAXA = 6.0;
  static FRETE_GRATIS_ACIMA = 60.0;

  get nome()          { return 'Entrega'; }
  get regra()         { return `R$ ${Entrega.TAXA.toFixed(2).replace('.', ',')} — grátis a partir de R$ ${Entrega.FRETE_GRATIS_ACIMA.toFixed(0)}`; }
  get exigeEndereco() { return true; }
  taxa(subtotal)      { return subtotal >= Entrega.FRETE_GRATIS_ACIMA ? 0 : Entrega.TAXA; }
  rotulo()            { return 'Taxa de entrega'; }
}

module.exports = { Retirada, Entrega };
