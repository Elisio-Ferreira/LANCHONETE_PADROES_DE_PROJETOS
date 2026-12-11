# Lanchonete — Padrões GoF: Decorator + Strategy

Sistema de pedidos de uma lanchonete (Node.js + Express + PostgreSQL) com front-end em HTML/CSS/JS puro.
O **front-end é servido pelo próprio back-end**, então não existe problema de CORS nem URL para configurar.

## Como rodar

1. Instale o **Node.js 18+** e o **PostgreSQL** (deixe-o ligado).
2. Dentro da pasta do projeto:
   ```bash
   npm install
   cp .env.example .env      # Windows: copy .env.example .env
   ```
3. Abra o `.env` e coloque a **senha do seu PostgreSQL** em `DB_PASSWORD`.
4. Rode:
   ```bash
   npm start
   ```
5. Acesse **http://localhost:3000**

O programa cria o banco `lanchonete` e as tabelas sozinho (ver `db/schema.sql`).

Testes dos padrões: `npm test`

## Padrão 1 — Decorator (adicionais do lanche)

Problema: um lanche pode ter qualquer combinação de adicionais (bacon, ovo, queijo...). Criar uma subclasse para cada combinação explodiria o número de classes.
Solução: cada adicional "embrulha" o lanche e soma sua descrição e preço.

| Papel no padrão    | Classe                                                                                   |
|--------------------|------------------------------------------------------------------------------------------|
| Component          | `src/padroes/decorator/Lanche.js`                                                        |
| ConcreteComponent  | `src/padroes/decorator/LancheBase.js`                                                    |
| Decorator          | `src/padroes/decorator/AdicionalDecorator.js`                                            |
| ConcreteDecorators | `src/padroes/decorator/adicionais.js` (Bacon, QueijoExtra, Ovo, CebolaCaramelizada, MolhoEspecial, HamburguerExtra) |

```js
let lanche = new LancheBase('X-Burger', 18);
lanche = new Bacon(lanche);
lanche = new Ovo(lanche);
lanche.descricao(); // "X-Burger + Bacon + Ovo"
lanche.preco();     // 25
```
A descrição e o preço finais vão para a tabela `item_pedido` (`descricao`, `preco`).

## Padrão 2 — Strategy (pagamento e entrega)

Problema: o valor final muda conforme a forma de pagamento e a modalidade, e isso geraria `if/else` espalhado.
Solução: cada regra vira uma classe intercambiável; o contexto só delega.

| Papel no padrão      | Classe                                                                  |
|----------------------|-------------------------------------------------------------------------|
| Strategy (pagamento) | `src/padroes/strategy/PagamentoStrategy.js`                             |
| Concretas            | `pagamentos.js`: Pix (-5%), Dinheiro, CartaoDebito, CartaoCredito (+3%) |
| Strategy (entrega)   | `src/padroes/strategy/EntregaStrategy.js`                               |
| Concretas            | `entregas.js`: Retirada (R$ 0), Entrega (R$ 6, grátis a partir de R$ 60) |
| Context              | `src/padroes/strategy/CalculadoraPedido.js`                             |

`total = subtotal + ajuste do pagamento + taxa de entrega` — gravado em `pedido.subtotal`, `pedido.total` e `pedido.taxa_entrega`.

Para criar uma nova forma de pagamento (ex.: Vale-refeição), basta criar a classe e registrá-la em `src/catalogo.js`. Nenhum outro código muda.

## API

| Método | Rota                   | Descrição                                  |
|--------|------------------------|--------------------------------------------|
| GET    | `/api/cardapio`        | Lanches, adicionais, pagamentos e entregas |
| POST   | `/api/pedidos/preview` | Calcula o pedido sem gravar                |
| POST   | `/api/pedidos`         | Grava o pedido                             |
| GET    | `/api/pedidos`         | Lista os últimos pedidos                   |
| GET    | `/api/pedidos/:id`     | Busca um pedido                            |

Exemplo de corpo do `POST /api/pedidos`:
```json
{
  "cliente": "Maria",
  "formaPagamento": "pix",
  "modalidade": "entrega",
  "endereco": "Rua A, 10",
  "itens": [{ "lanche": "xburger", "adicionais": ["bacon", "ovo"] }]
}
```

## Estrutura

```
db/schema.sql                  tabelas pedido e item_pedido
src/server.js                  rotas Express
src/db.js                      cria banco/tabelas e pool do PostgreSQL
src/catalogo.js                lanches, adicionais, pagamentos e entregas
src/servicos/pedidoService.js  monta o pedido usando Decorator + Strategy
src/repositorio/               acesso ao banco (transação pedido + itens)
src/padroes/                   decorator/ e strategy/
public/                        front-end (index.html, style.css, app.js)
tests/                         testes dos padrões
```

## Problemas comuns

- **"Não foi possível conectar ao PostgreSQL"**: PostgreSQL desligado, ou senha/porta erradas no `.env`.
- **Porta 3000 em uso**: troque `PORT` no `.env`.
- **Abra pelo endereço `http://localhost:3000`**, não clicando no `index.html` direto: o front precisa ser servido pelo servidor.
