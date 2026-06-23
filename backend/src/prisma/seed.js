const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

async function main() {
  console.log('Iniciando seed do banco de dados...');

  db.set('usuarios', []).write();
  db.set('produtos', []).write();

  const senhaAdmin = await bcrypt.hash('admin123', 10);
  db.get('usuarios').push({
    id: uuidv4(),
    nome: 'Administrador',
    email: 'admin@senai.com',
    senha: senhaAdmin,
    perfil: 'ADMIN',
  }).write();

  const senhaFunc = await bcrypt.hash('func123', 10);
  db.get('usuarios').push({
    id: uuidv4(),
    nome: 'João Funcionário',
    email: 'joao@senai.com',
    senha: senhaFunc,
    perfil: 'FUNCIONARIO',
  }).write();

  const produtos = [
    { codigo: 'PRD-001', nome: 'Parafuso M8 Aço Inox', quantidade: 500, preco: 0.75 },
    { codigo: 'PRD-002', nome: 'Porca M8', quantidade: 300, preco: 0.50 },
    { codigo: 'PRD-003', nome: 'Cabo USB-C 1m', quantidade: 45, preco: 29.90 },
    { codigo: 'PRD-004', nome: 'Placa Arduino Uno R3', quantidade: 12, preco: 89.90 },
    { codigo: 'PRD-005', nome: 'Resistor 220Ω (kit 100un)', quantidade: 8, preco: 15.00 },
  ];

  produtos.forEach(p => {
    db.get('produtos').push({ id: uuidv4(), ...p }).write();
  });

  console.log('Seed concluído!');
  console.log('');
  console.log('Usuários criados:');
  console.log('  admin@senai.com  | admin123 | Perfil: ADMIN');
  console.log('  joao@senai.com   | func123  | Perfil: FUNCIONARIO');
  console.log(`  ${produtos.length} produtos de exemplo cadastrados`);
}

main().catch(console.error);
