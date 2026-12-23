// No Express 5, erros em funções async chegam aqui automaticamente
const conhecidos = {
  ER_DUP_ENTRY: 'Registro já cadastrado (e-mail, nome ou exercício repetido)',
  ER_ROW_IS_REFERENCED_2: 'Não é possível excluir: registro em uso',
  ER_NO_REFERENCED_ROW_2: 'Registro relacionado não existe',
};

module.exports = (err, req, res, next) => {
  if (conhecidos[err.code]) return res.status(400).json({ erro: conhecidos[err.code] });
  if (err.status === 400) return res.status(400).json({ erro: 'JSON inválido' });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
};
