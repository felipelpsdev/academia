const router = require('express').Router();
const { autenticar, somenteAdmin: admin } = require('../middlewares/auth');
const validar = require('../middlewares/validar');
const crud = require('../models/crud');
const crudController = require('../controllers/crud');
const auth = require('../controllers/auth');
const alunos = require('../controllers/alunos');
const treinos = require('../controllers/treinos');

const aluno = { nome: 'texto', email: 'email', telefone: 'texto?', plano_id: 'inteiro?' };

router.post('/auth/registrar', validar({ nome: 'texto', email: 'email', senha: 'senha', telefone: 'texto?' }), auth.registrar);
router.post('/auth/login', validar({ email: 'email', senha: 'senha' }), auth.login);

router.use(autenticar); // daqui para baixo, tudo exige login

// planos e exercícios: todos leem, só admin altera
const recursos = {
  planos: { nome: 'texto', preco: 'numero', duracao_meses: 'inteiro' },
  exercicios: { nome: 'texto', grupo_muscular: 'texto' },
};
for (const [nome, regras] of Object.entries(recursos)) {
  const c = crudController(crud(nome));
  router.get(`/${nome}`, c.listar);
  router.post(`/${nome}`, admin, validar(regras), c.criar);
  router.put(`/${nome}/:id`, admin, validar(regras), c.atualizar);
  router.delete(`/${nome}/:id`, admin, c.excluir);
}

router.get('/alunos', admin, alunos.listar);
router.post('/alunos', admin, validar({ ...aluno, senha: 'senha' }), alunos.criar);
router.put('/alunos/:id', admin, validar(aluno), alunos.atualizar);
router.delete('/alunos/:id', admin, alunos.excluir);

const t = crudController(crud('treinos'));
const treino = validar({ nome: 'texto', objetivo: 'texto', aluno_id: 'inteiro' });
router.get('/treinos', treinos.listar);
router.post('/treinos', admin, treino, t.criar);
router.put('/treinos/:id', admin, treino, t.atualizar);
router.delete('/treinos/:id', admin, t.excluir);
router.get('/treinos/:id/exercicios', treinos.listarItens);
router.post('/treinos/:id/exercicios', admin,
  validar({ exercicio_id: 'inteiro', series: 'inteiro', repeticoes: 'inteiro' }), treinos.adicionarItem);
router.delete('/treinos/:id/exercicios/:exercicioId', admin, treinos.removerItem);

module.exports = router;
