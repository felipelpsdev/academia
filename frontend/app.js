const API = 'http://localhost:3001/api';
const $ = (s) => document.querySelector(s);
const usuario = () => JSON.parse(sessionStorage.getItem('usuario'));
const admin = () => usuario()?.perfil === 'admin';
// escapa o texto antes de colocar no HTML (evita XSS)
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function aviso(texto, tipo = 'ok') { $('#msg').textContent = texto; $('#msg').className = tipo; }

async function api(caminho, metodo = 'GET', corpo) {
  const res = await fetch(API + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionStorage.getItem('token')}` },
    body: corpo && JSON.stringify(corpo),
  }).catch(() => { throw new Error('Não foi possível conectar à API'); });
  const dados = await res.json();
  if (!res.ok) {
    if (res.status === 401 && usuario()) sair();
    throw new Error(dados.erro);
  }
  return dados;
}

// executa uma ação e mostra o erro vindo da API
const tentar = async (fn) => { try { await fn(); } catch (e) { aviso(e.message, 'erro'); } };

function sair() { sessionStorage.clear(); location.hash = 'login'; }

// campo: [nome, rótulo, tipo, rota das opções (para select)]
const telas = {
  alunos: { restrita: true, campos: [['nome','Nome'],['email','E-mail','email'],['senha','Senha','password'],['telefone','Telefone'],['plano_id','Plano','select','/planos']], colunas: ['nome','email','telefone','plano'] },
  planos: { campos: [['nome','Nome'],['preco','Preço','number'],['duracao_meses','Meses','number']], colunas: ['nome','preco','duracao_meses'] },
  exercicios: { campos: [['nome','Nome'],['grupo_muscular','Grupo muscular']], colunas: ['nome','grupo_muscular'] },
  treinos: { campos: [['nome','Nome'],['objetivo','Objetivo'],['aluno_id','Aluno','select','/alunos']], colunas: ['nome','objetivo','aluno'] },
};

async function montarCampos(campos) {
  const partes = await Promise.all(campos.map(async ([nome, rotulo, tipo = 'text', rota]) => {
    if (tipo !== 'select') return `<input name="${nome}" type="${tipo}" step="any" placeholder="${rotulo}">`;
    const opcoes = (await api(rota)).map((o) => `<option value="${o.id}">${esc(o.nome)}</option>`);
    return `<select name="${nome}"><option value="">${rotulo}</option>${opcoes.join('')}</select>`;
  }));
  return partes.join('');
}

const tabela = (colunas, linhas, botoes) => `<div class="tabela"><table><tr>${colunas.map((c) => `<th>${c.replace('_', ' ')}</th>`).join('')}<th></th></tr>
  ${linhas.map((l) => `<tr>${colunas.map((c) => `<td>${esc(l[c])}</td>`).join('')}<td>${botoes(l.id)}</td></tr>`).join('')}</table></div>`;

const botao = (acao, id, texto) => `<button data-acao="${acao}" data-id="${id}">${texto}</button>`;

function telaLogin() {
  $('#tela').innerHTML = `<h2>Entrar</h2><form id="login">
    <input name="email" type="email" placeholder="E-mail" required><input name="senha" type="password" placeholder="Senha" required><button>Entrar</button></form>
    <h2>Criar conta</h2><form id="registro"><input name="nome" placeholder="Nome" required><input name="email" type="email" placeholder="E-mail" required>
    <input name="senha" type="password" placeholder="Senha (mín. 6)" required><input name="telefone" placeholder="Telefone"><button>Cadastrar</button></form>`;
  for (const id of ['login', 'registro']) $('#' + id).onsubmit = (ev) => {
    ev.preventDefault();
    const corpo = Object.fromEntries(new FormData(ev.target));
    tentar(async () => {
      const r = await api(id === 'login' ? '/auth/login' : '/auth/registrar', 'POST', corpo);
      if (id === 'registro') { ev.target.reset(); return aviso(r.mensagem); }
      sessionStorage.setItem('token', r.token);
      sessionStorage.setItem('usuario', JSON.stringify(r.usuario));
      location.hash = 'treinos';
    });
  };
}

async function telaCrud(nome) {
  const { campos, colunas } = telas[nome];
  const linhas = await api('/' + nome);
  $('#tela').innerHTML = `<h2>${nome}</h2>${admin() ? `<form id="form">${await montarCampos(campos)}<button>Salvar</button><button type="reset">Limpar</button></form>` : ''}
    ${tabela(colunas, linhas, (id) => (nome === 'treinos' ? botao('itens', id, 'Exercícios') : '') +
      (admin() ? botao('editar', id, 'Editar') + botao('excluir', id, 'Excluir') : ''))}
    <section id="itens"></section>`;
  let editando = null;
  const form = $('#form');
  if (form) {
    form.onreset = () => { editando = null; if (form.senha) form.senha.disabled = false; };
    form.onsubmit = (ev) => {
      ev.preventDefault();
      tentar(async () => {
        const r = await api(`/${nome}${editando ? '/' + editando : ''}`, editando ? 'PUT' : 'POST', Object.fromEntries(new FormData(form)));
        await telaCrud(nome);
        aviso(r.mensagem);
      });
    };
  }
  $('.tabela').onclick = (ev) => {
    const { acao, id } = ev.target.dataset;
    if (acao === 'itens') tentar(() => telaItens(id));
    if (acao === 'editar') {
      form.reset();
      editando = id;
      const linha = linhas.find((l) => l.id == id);
      for (const [campo] of campos) if (campo !== 'senha') form[campo].value = linha[campo] ?? '';
      if (form.senha) form.senha.disabled = true;
      form.scrollIntoView();
    }
    if (acao === 'excluir' && confirm('Excluir este registro?')) tentar(async () => {
      const r = await api(`/${nome}/${id}`, 'DELETE');
      await telaCrud(nome);
      aviso(r.mensagem);
    });
  };
}

async function telaItens(treinoId) {
  const rota = `/treinos/${treinoId}/exercicios`;
  const itens = await api(rota);
  const campos = [['exercicio_id','Exercício','select','/exercicios'],['series','Séries','number'],['repeticoes','Repetições','number']];
  $('#itens').innerHTML = `<h3>Exercícios do treino</h3>${admin() ? `<form>${await montarCampos(campos)}<button>Adicionar</button></form>` : ''}
    ${tabela(['nome','grupo_muscular','series','repeticoes'], itens, (id) => admin() ? botao('remover', id, 'Remover') : '')}`;
  const salvar = (caminho, metodo, corpo) => tentar(async () => {
    const r = await api(caminho, metodo, corpo);
    await telaItens(treinoId);
    aviso(r.mensagem);
  });
  $('#itens').onclick = (ev) => {
    if (ev.target.dataset.acao === 'remover') salvar(`${rota}/${ev.target.dataset.id}`, 'DELETE');
  };
  const form = $('#itens form');
  if (form) form.onsubmit = (ev) => { ev.preventDefault(); salvar(rota, 'POST', Object.fromEntries(new FormData(form))); };
}

// controla qual tela aparece e protege as restritas
function navegar() {
  const u = usuario();
  const nome = location.hash.slice(1);
  if (!u) {
    $('#menu').innerHTML = '';
    if (nome !== 'login') return (location.hash = 'login');
    return telaLogin();
  }
  if (!telas[nome] || (telas[nome].restrita && !admin())) return (location.hash = 'treinos');
  $('#menu').innerHTML = Object.keys(telas).filter((t) => admin() || !telas[t].restrita)
    .map((t) => `<button onclick="location.hash='${t}'">${t}</button>`).join('') + '<button onclick="sair()">Sair</button>';
  tentar(() => telaCrud(nome));
}
window.onhashchange = () => { aviso(''); navegar(); };
navegar();
