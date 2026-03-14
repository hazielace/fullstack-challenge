const { validateStatsPayload } = require('../validators/statsValidator');
const { computeStatistics } = require('../services/statsService');

function calculateStats(req, res) {
  const validation = validateStatsPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      error: validation.error,
    });
  }

  const { Q, R } = req.body;

  try {
    const stats = computeStatistics(Q, R);
    return res.status(200).json(stats);
  } catch (err) {
    console.error('Error al calcular estadísticas:', err.message);
    return res.status(500).json({
      error: 'Error interno al calcular las estadísticas.',
    });
  }
}

module.exports = { calculateStats };
