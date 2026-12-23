const tipos = {
  texto: (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 100,
  email: (v) => typeof v === 'string' && v.length <= 150 && /^\S+@\S+\.\S+$/.test(v),
  senha: (v) => typeof v === 'string' && v.length >= 6 && v.length <= 72,
  numero: (v) => Number(v) > 0 && Number(v) < 100000,
  inteiro: (v) => Number.isInteger(Number(v)) && Number(v) > 0 && Number(v) < 100000,
};
const limites = { telefone: 20, grupo_muscular: 50 };

// regras: { campo: 'tipo' }; "?" no fim do tipo = opcional
module.exports = (regras) => (req, res, next) => {
  const corpo = req.body || {};
  const dados = {};
  for (const [campo, regra] of Object.entries(regras)) {
    const valor = corpo[campo];
    const vazio = valor === undefined || valor === null || valor === '';
    if (vazio && regra.endsWith('?')) { dados[campo] = null; continue; }
    if (vazio || !tipos[regra.replace('?', '')](valor) || String(valor).length > (limites[campo] || 150))
      return res.status(400).json({ erro: `Campo inválido: ${campo}` });
    dados[campo] = valor;
  }
  req.dados = dados; // só os campos permitidos seguem adiante
  next();
};
