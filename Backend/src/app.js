require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const { ErrorApi } = require('./utils/errores');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/estado', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ estado: 'ok' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/problemas', require('./routes/problemas.routes'));

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  if (err instanceof ErrorApi) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));