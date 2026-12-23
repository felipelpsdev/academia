const bcrypt = require('bcryptjs');
const { pool } = require('./db');

// Cria usuário e aluno juntos: ou grava os dois, ou nenhum (transação)
async function criarAluno({ nome, email, senha, telefone, plano_id }) {
  const con = await pool.getConnection();
  try {
    await con.beginTransaction();
    const [u] = await con.query('INSERT INTO usuarios (nome,email,senha_hash) VALUES (?,?,?)',
      [nome, email, await bcrypt.hash(senha, 10)]);
    const [a] = await con.query('INSERT INTO alunos (usuario_id,telefone,plano_id) VALUES (?,?,?)',
      [u.insertId, telefone || null, plano_id || null]);
    await con.commit();
    return a.insertId;
  } catch (e) {
    await con.rollback();
    throw e;
  } finally {
    con.release();
  }
}

module.exports = { criarAluno };
