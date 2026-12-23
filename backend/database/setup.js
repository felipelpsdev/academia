// Cria as tabelas e insere os dados iniciais (APAGA os dados existentes)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  const db = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER,
    password: DB_PASSWORD, database: DB_NAME, allowPublicKeyRetrieval: true, multipleStatements: true });
  await db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  const hash = (s) => bcrypt.hashSync(s, 10);
  await db.query('INSERT INTO usuarios (nome,email,senha_hash,perfil) VALUES ?', [[
    ['Administrador', 'admin@academia.com', hash('admin123'), 'admin'],
    ['Maria Souza', 'maria@academia.com', hash('aluno123'), 'aluno']]]);
  await db.query("INSERT INTO planos (nome,preco,duracao_meses) VALUES ('Mensal',99.90,1),('Anual',899.00,12)");
  await db.query("INSERT INTO alunos (usuario_id,plano_id,telefone) VALUES (2,1,'51999990000')");
  await db.query("INSERT INTO exercicios (nome,grupo_muscular) VALUES ('Supino reto','Peito'),('Agachamento','Pernas'),('Remada curvada','Costas')");
  await db.query("INSERT INTO treinos (aluno_id,nome,objetivo) VALUES (1,'Treino A','Hipertrofia')");
  await db.query('INSERT INTO treino_exercicios VALUES (1,1,4,10),(1,2,3,12)');
  await db.end();
  console.log('Banco criado e populado.');
})().catch((e) => { console.error(e.message); process.exit(1); });
