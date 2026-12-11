const AdicionalDecorator = require('./AdicionalDecorator');

/** DECORATOR — ConcreteDecorators: cada adicional é uma classe. */
class Bacon extends AdicionalDecorator {
  constructor(lanche) { super(lanche, 'Bacon', 4.5); }
}
class QueijoExtra extends AdicionalDecorator {
  constructor(lanche) { super(lanche, 'Queijo extra', 3.0); }
}
class Ovo extends AdicionalDecorator {
  constructor(lanche) { super(lanche, 'Ovo', 2.5); }
}
class CebolaCaramelizada extends AdicionalDecorator {
  constructor(lanche) { super(lanche, 'Cebola caramelizada', 3.5); }
}
class MolhoEspecial extends AdicionalDecorator {
  constructor(lanche) { super(lanche, 'Molho especial', 2.0); }
}
class HamburguerExtra extends AdicionalDecorator {
  constructor(lanche) { super(lanche, 'Hambúrguer extra', 7.0); }
}

module.exports = { Bacon, QueijoExtra, Ovo, CebolaCaramelizada, MolhoEspecial, HamburguerExtra };
