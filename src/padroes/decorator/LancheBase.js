const Lanche = require('./Lanche');

/** DECORATOR — ConcreteComponent: o lanche sem nenhum adicional. */
class LancheBase extends Lanche {
  constructor(nome, preco) {
    super();
    this.nome = nome;
    this.valor = preco;
  }
  descricao() { return this.nome; }
  preco()     { return this.valor; }
}
module.exports = LancheBase;
