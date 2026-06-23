const { v4: uuidv4 } = require('uuid');
const db = require('../db');

/**
 * GET /produtos
 * Perfis: ADMIN, FUNCIONARIO
 * Lista todos os produtos.
 */
function listar(req, res) {
  const produtos = db.get('produtos').value();
  return res.json(produtos);
}

/**
 * GET /produtos/:id
 * Perfis: ADMIN, FUNCIONARIO
 */
function buscarPorId(req, res) {
  const produto = db.get('produtos').find({ id: req.params.id }).value();
  if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });
  return res.json(produto);
}

/**
 * POST /produtos
 * Perfis: ADMIN apenas
 * Body: { codigo, nome, quantidade, preco }
 */
function criar(req, res) {
  const { codigo, nome, quantidade, preco } = req.body;

  if (!codigo || !nome || quantidade == null || preco == null) {
    return res.status(400).json({ erro: 'Campos obrigatórios: codigo, nome, quantidade, preco.' });
  }

  const codigoExistente = db.get('produtos').find({ codigo }).value();
  if (codigoExistente) {
    return res.status(409).json({ erro: `Código "${codigo}" já está em uso.` });
  }

  const novoProduto = {
    id: uuidv4(),
    codigo: String(codigo).trim(),
    nome: String(nome).trim(),
    quantidade: parseInt(quantidade, 10),
    preco: parseFloat(preco),
  };

  db.get('produtos').push(novoProduto).write();
  return res.status(201).json(novoProduto);
}

/**
 * PUT /produtos/:id
 * Perfis: ADMIN apenas
 * Body: { codigo, nome, quantidade, preco } (todos opcionais)
 */
function atualizar(req, res) {
  const produto = db.get('produtos').find({ id: req.params.id }).value();
  if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });

  const { codigo, nome, quantidade, preco } = req.body;

  // Verifica duplicidade de código (se alterado)
  if (codigo && codigo !== produto.codigo) {
    const codigoEmUso = db.get('produtos').find({ codigo }).value();
    if (codigoEmUso) {
      return res.status(409).json({ erro: `Código "${codigo}" já está em uso.` });
    }
  }

  const atualizacoes = {};
  if (codigo != null)    atualizacoes.codigo    = String(codigo).trim();
  if (nome != null)      atualizacoes.nome      = String(nome).trim();
  if (quantidade != null) atualizacoes.quantidade = parseInt(quantidade, 10);
  if (preco != null)     atualizacoes.preco     = parseFloat(preco);

  db.get('produtos').find({ id: req.params.id }).assign(atualizacoes).write();
  const atualizado = db.get('produtos').find({ id: req.params.id }).value();
  return res.json(atualizado);
}

/**
 * PATCH /produtos/:id/quantidade
 * Perfis: ADMIN, FUNCIONARIO
 * Body: { operacao: "incrementar" | "decrementar", valor: number }
 *
 * Esta é a rota que o FUNCIONARIO pode usar para ajustar estoque.
 */
function alterarQuantidade(req, res) {
  const produto = db.get('produtos').find({ id: req.params.id }).value();
  if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });

  const { operacao, valor } = req.body;
  const delta = parseInt(valor, 10);

  if (!['incrementar', 'decrementar'].includes(operacao) || isNaN(delta) || delta <= 0) {
    return res.status(400).json({
      erro: 'Informe operacao ("incrementar" ou "decrementar") e valor (inteiro positivo).',
    });
  }

  const novaQtd = operacao === 'incrementar'
    ? produto.quantidade + delta
    : produto.quantidade - delta;

  if (novaQtd < 0) {
    return res.status(400).json({ erro: 'Estoque não pode ser negativo.' });
  }

  db.get('produtos').find({ id: req.params.id }).assign({ quantidade: novaQtd }).write();
  const atualizado = db.get('produtos').find({ id: req.params.id }).value();
  return res.json(atualizado);
}

/**
 * DELETE /produtos/:id
 * Perfis: ADMIN apenas
 */
function deletar(req, res) {
  const produto = db.get('produtos').find({ id: req.params.id }).value();
  if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });

  db.get('produtos').remove({ id: req.params.id }).write();
  return res.status(204).send();
}

module.exports = { listar, buscarPorId, criar, atualizar, alterarQuantidade, deletar };
