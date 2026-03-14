const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'] || '';

  if (!authHeader) {
    return res.status(401).json({ error: 'Token de autorización requerido.' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return res.status(401).json({
      error: 'Formato de autorización inválido. Use: Bearer <token>',
    });
  }

  const token = parts[1];
  const secret = process.env.JWT_SECRET || 'supersecret_change_in_prod';

  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
}

module.exports = { authMiddleware };
