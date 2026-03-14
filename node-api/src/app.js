const express = require('express');
const authRoutes = require('./routes/authRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use('/auth', authRoutes);
app.use('/api', statsRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'node-api' });
});

app.use((err, _req, res, _next) => {
  console.error('Error no manejado:', err.message);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Node.js API (Express) escuchando en el puerto ${PORT}`);
  });
}

module.exports = app;
