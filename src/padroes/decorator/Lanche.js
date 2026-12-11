/**
 * DECORATOR — Component
 * Interface comum entre o lanche "puro" e os lanches decorados com adicionais.
 */
class Lanche {
  descricao() { throw new Error('descricao() não implementado'); }
  preco()     { throw new Error('preco() não implementado'); }
}
module.exports = Lanche;
