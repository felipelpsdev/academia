const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST, port: process.env.DB_PORT, user: process.env.DB_USER,
  password: process.env.DB_PASSWORD, database: process.env.DB_NAME, allowPublicKeyRetrieval: true,
});

// "?" no SQL evita SQL injection
const query = async (sql, params) => (await pool.query(sql, params))[0];

module.exports = { pool, query };