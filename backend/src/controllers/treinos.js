const { query } = require('../models/db');

const base = `SELECT t.*, u.nome AS aluno FROM treinos t
  JOIN alunos a ON a.id = t.aluno_id JOIN usuarios u ON u.id = a.usuario_id`;

// aluno só enxerga os próprios treinos; admin enxerga todos
exports.listar = async (req, res) => {
  const { id, perfil } = req.usuario;
  res.json(perfil === 'admin'
    ? await query(`${base} ORDER BY u.nome, t.nome`)
    : await query(`${base} WHERE a.usuario_id = ? ORDER BY t.nome`, [id]));
};

exports.listarItens = async (req, res) => {
  const [treino] = await query(
    'SELECT a.usuario_id FROM treinos t JOIN alunos a ON a.id = t.aluno_id WHERE t.id = ?', [req.params.id]);
  if (!treino) return res.status(404).json({ erro: 'Treino não encontrado' });
  if (req.usuario.perfil !== 'admin' && treino.usuario_id !== req.usuario.id)
    return res.status(403).json({ erro: 'Acesso negado' });
  res.json(await query(`SELECT e.id, e.nome, e.grupo_muscular, te.series, te.repeticoes
    FROM treino_exercicios te JOIN exercicios e ON e.id = te.exercicio_id
    WHERE te.treino_id = ?`, [req.params.id]));
};

exports.adicionarItem = async (req, res) => {
  await query('INSERT INTO treino_exercicios SET ?', [{ treino_id: req.params.id, ...req.dados }]);
  res.status(201).json({ mensagem: 'Exercício adicionado ao treino' });
};

exports.removerItem = async (req, res) => {
  const r = await query('DELETE FROM treino_exercicios WHERE treino_id = ? AND exercicio_id = ?',
    [req.params.id, req.params.exercicioId]);
  if (!r.affectedRows) return res.status(404).json({ erro: 'Item não encontrado' });
  res.json({ mensagem: 'Exercício removido' });
};
