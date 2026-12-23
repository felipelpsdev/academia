require('dotenv').config();
const express = require('express');
const cors = require('cors');
const erros = require('./middlewares/erros');

if (!process.env.JWT_SECRET) throw new Error('Defina JWT_SECRET no arquivo .env');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use('/api', require('./routes'));
app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));
app.use(erros);

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`API em http://localhost:${porta}`));
