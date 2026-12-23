const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../models/db');
const { criarAluno } = require('../models/usuario');

exports.registrar = async (req, res) => {
  await criarAluno(req.dados); // cadastro público sempre cria perfil "aluno"
  res.status(201).json({ mensagem: 'Cadastro realizado. Faça login.' });
};

exports.login = async (req, res) => {
  const { email, senha } = req.dados;
  const [u] = await query('SELECT * FROM usuarios WHERE email = ?', [email]);
  if (!u || !(await bcrypt.compare(senha, u.senha_hash)))
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  const token = jwt.sign({ id: u.id, perfil: u.perfil }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, usuario: { nome: u.nome, perfil: u.perfil } });
};
