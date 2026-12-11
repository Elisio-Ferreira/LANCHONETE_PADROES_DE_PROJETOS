/**
 * STRATEGY — Strategy (modalidade de entrega)
 * Cada modalidade calcula a sua taxa.
 */
class EntregaStrategy {
  get nome()          { throw new Error('nome não implementado'); }
  get regra()         { return ''; }
  get exigeEndereco() { return false; }
  taxa(_subtotal)     { throw new Error('taxa() não implementado'); }
  rotulo()            { return this.nome; }
}
module.exports = EntregaStrategy;
