// Operações reutilizadas por planos, exercícios e treinos.
// O nome da tabela vem sempre do nosso código, nunca do usuário.
const { query } = require('./db');

module.exports = (tabela) => ({
  listar: () => query(`SELECT * FROM ${tabela} ORDER BY nome`),
  buscar: async (id) => (await query(`SELECT * FROM ${tabela} WHERE id = ?`, [id]))[0],
  criar: async (dados) => (await query(`INSERT INTO ${tabela} SET ?`, [dados])).insertId,
  atualizar: (id, dados) => query(`UPDATE ${tabela} SET ? WHERE id = ?`, [dados, id]),
  excluir: (id) => query(`DELETE FROM ${tabela} WHERE id = ?`, [id]),
});
