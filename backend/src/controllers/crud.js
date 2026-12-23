const naoEncontrado = (res) => res.status(404).json({ erro: 'Registro não encontrado' });

module.exports = (model) => ({
  listar: async (req, res) => res.json(await model.listar()),
  criar: async (req, res) =>
    res.status(201).json({ id: await model.criar(req.dados), mensagem: 'Cadastrado com sucesso' }),
  atualizar: async (req, res) => {
    if (!(await model.buscar(req.params.id))) return naoEncontrado(res);
    await model.atualizar(req.params.id, req.dados);
    res.json({ mensagem: 'Atualizado com sucesso' });
  },
  excluir: async (req, res) => {
    if (!(await model.buscar(req.params.id))) return naoEncontrado(res);
    await model.excluir(req.params.id);
    res.json({ mensagem: 'Excluído com sucesso' });
  },
});
