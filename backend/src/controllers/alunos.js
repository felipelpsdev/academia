const { query } = require('../models/db');
const { criarAluno } = require('../models/usuario');

const buscar = async (id) => (await query('SELECT * FROM alunos WHERE id = ?', [id]))[0];
const naoEncontrado = (res) => res.status(404).json({ erro: 'Aluno não encontrado' });

exports.listar = async (req, res) => res.json(await query(
  `SELECT a.id, u.nome, u.email, a.telefone, a.plano_id, p.nome AS plano
   FROM alunos a JOIN usuarios u ON u.id = a.usuario_id
   LEFT JOIN planos p ON p.id = a.plano_id ORDER BY u.nome`));

exports.criar = async (req, res) =>
  res.status(201).json({ id: await criarAluno(req.dados), mensagem: 'Aluno cadastrado' });

exports.atualizar = async (req, res) => {
  const aluno = await buscar(req.params.id);
  if (!aluno) return naoEncontrado(res);
  const { nome, email, telefone, plano_id } = req.dados;
  // um único UPDATE nas duas tabelas
  await query(`UPDATE alunos a JOIN usuarios u ON u.id = a.usuario_id
    SET u.nome = ?, u.email = ?, a.telefone = ?, a.plano_id = ? WHERE a.id = ?`,
    [nome, email, telefone, plano_id, aluno.id]);
  res.json({ mensagem: 'Aluno atualizado' });
};

exports.excluir = async (req, res) => {
  const aluno = await buscar(req.params.id);
  if (!aluno) return naoEncontrado(res);
  // apagar o usuário apaga o aluno e os treinos (ON DELETE CASCADE)
  await query('DELETE FROM usuarios WHERE id = ?', [aluno.usuario_id]);
  res.json({ mensagem: 'Aluno excluído' });
};
