const Lanche = require('./Lanche');

/**
 * DECORATOR — Decorator (abstrato)
 * É um Lanche que ENVOLVE outro Lanche. Delega para o objeto envolvido e
 * acrescenta nome/preço do adicional.
 */
class AdicionalDecorator extends Lanche {
  constructor(lanche, nome, valor) {
    super();
    this.lanche = lanche;
    this.nomeAdicional = nome;
    this.valorAdicional = valor;
  }
  descricao() { return `${this.lanche.descricao()} + ${this.nomeAdicional}`; }
  preco()     { return Math.round((this.lanche.preco() + this.valorAdicional) * 100) / 100; }
}
module.exports = AdicionalDecorator;
