const jwt = require('jsonwebtoken');

// 401: não sabemos quem é
function autenticar(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erro: 'Faça login para continuar' });
  }
}

// 403: sabemos quem é, mas não tem permissão
function somenteAdmin(req, res, next) {
  if (req.usuario.perfil !== 'admin') return res.status(403).json({ erro: 'Acesso negado' });
  next();
}

module.exports = { autenticar, somenteAdmin };
