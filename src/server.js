const path = require('path');
const express = require('express');
const { iniciarBanco } = require('./db');
const repositorio = require('./repositorio/pedidoRepositorio');
const { montarPedido, montarCardapio } = require('./servicos/pedidoService');

// Express 4 não captura erros de funções async sozinho: este helper repassa ao tratador de erros
const rota = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const app = express();
app.use(express.json());

// O front-end é servido pelo próprio back-end (mesma origem) => sem problema de CORS.
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/cardapio', (_req, res) => res.json(montarCardapio()));

// Calcula sem gravar (usado pela comanda para mostrar o total ao vivo)
app.post('/api/pedidos/preview', (req, res) => {
  res.json(montarPedido(req.body, { exigirDados: false }));
});

app.post('/api/pedidos', rota(async (req, res) => {
  const pedido = montarPedido(req.body);
  const { id, criadoEm } = await repositorio.salvar(pedido);
  res.status(201).json({ ...pedido, id, criadoEm });
}));

app.get('/api/pedidos', rota(async (_req, res) => res.json(await repositorio.listar())));

app.get('/api/pedidos/:id', rota(async (req, res) => {
  const pedido = await repositorio.buscar(Number(req.params.id));
  if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
  res.json(pedido);
}));

// Qualquer exceção vira resposta JSON
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ erro: status === 500 ? 'Erro interno no servidor.' : err.message });
});

module.exports = app;

if (require.main === module) {
  const porta = Number(process.env.PORT || 3000);
  iniciarBanco()
    .then(() => app.listen(porta, () => console.log(`Lanchonete rodando em http://localhost:${porta}`)))
    .catch((e) => {
      console.error('\nNão foi possível conectar ao PostgreSQL:', e.message);
      console.error('Confira se o PostgreSQL está ligado e se DB_USER / DB_PASSWORD / DB_PORT no arquivo .env estão corretos.\n');
      process.exit(1);
    });
}
