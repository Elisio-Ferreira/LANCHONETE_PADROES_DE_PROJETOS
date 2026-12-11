const LancheBase = require('./padroes/decorator/LancheBase');
const A = require('./padroes/decorator/adicionais');
const P = require('./padroes/strategy/pagamentos');
const E = require('./padroes/strategy/entregas');

const LANCHES = {
  xburger:  { nome: 'X-Burger',   preco: 18.0, detalhe: 'Pão, hambúrguer, queijo e salada' },
  xsalada:  { nome: 'X-Salada',   preco: 20.0, detalhe: 'Hambúrguer, queijo, alface, tomate e maionese' },
  xtudo:    { nome: 'X-Tudo',     preco: 28.0, detalhe: 'Hambúrguer, queijo, presunto, ovo e salada' },
  hotdog:   { nome: 'Cachorro-quente', preco: 12.0, detalhe: 'Salsicha, purê, milho, batata palha' },
  frango:   { nome: 'Sanduíche de frango', preco: 19.0, detalhe: 'Filé de frango empanado, queijo e alface' },
};

// chave -> classe Decorator
const ADICIONAIS = {
  bacon:   { Classe: A.Bacon },
  queijo:  { Classe: A.QueijoExtra },
  ovo:     { Classe: A.Ovo },
  cebola:  { Classe: A.CebolaCaramelizada },
  molho:   { Classe: A.MolhoEspecial },
  burger:  { Classe: A.HamburguerExtra },
};

// nome e preço vêm da própria classe Decorator (fonte única da verdade)
for (const def of Object.values(ADICIONAIS)) {
  const amostra = new def.Classe(new LancheBase('', 0));
  def.nome = amostra.nomeAdicional;
  def.preco = amostra.preco();
}

// chave -> instância de Strategy
const PAGAMENTOS = {
  pix:      new P.Pix(),
  dinheiro: new P.Dinheiro(),
  debito:   new P.CartaoDebito(),
  credito:  new P.CartaoCredito(),
};

const ENTREGAS = {
  retirada: new E.Retirada(),
  entrega:  new E.Entrega(),
};

module.exports = { LancheBase, LANCHES, ADICIONAIS, PAGAMENTOS, ENTREGAS };
