const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const produtosRoutes = require('./routes/produtos');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares Globais ────────────────────────────────────────────────────

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// ─── Rotas ──────────────────────────────────────────────────────────────────

app.get('/', (req, res) => {
  res.json({
    sistema: 'Controle de Estoque - SENAI',
    versao: '1.0.0',
    status: 'online',
    rotas: {
      auth: 'POST /auth/login',
      produtos: {
        listar:           'GET    /produtos          (ADMIN | FUNCIONARIO)',
        buscar:           'GET    /produtos/:id      (ADMIN | FUNCIONARIO)',
        criar:            'POST   /produtos          (ADMIN)',
        atualizar:        'PUT    /produtos/:id      (ADMIN)',
        alterarQuantidade:'PATCH  /produtos/:id/quantidade (ADMIN | FUNCIONARIO)',
        deletar:          'DELETE /produtos/:id      (ADMIN)',
      },
    },
  });
});

app.use('/auth', authRoutes);
app.use('/produtos', produtosRoutes);

// Handler 404
app.use((req, res) => {
  res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.path}` });
});

// Handler de erros globais
app.use((err, req, res, next) => {
  console.error('[ERRO]', err.message);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

// ─── Inicialização ──────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\nServidor rodando em http://localhost:${PORT}`);
  console.log(`Sistema de Controle de Estoque - SENAI PoC`);
  console.log(`\nDica: rode "node src/prisma/seed.js" para criar dados iniciais\n`);
});

module.exports = app;
