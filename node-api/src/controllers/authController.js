const jwt = require('jsonwebtoken');

function login(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({
      error: "Los campos 'username' y 'password' son obligatorios.",
    });
  }

  const expectedUser = process.env.AUTH_USER || 'admin';
  const expectedPass = process.env.AUTH_PASSWORD || 'password123';

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ error: 'Credenciales inválidas.' });
  }

  const secret = process.env.JWT_SECRET || 'supersecret_change_in_prod';

  const token = jwt.sign(
    { sub: username },
    secret,
    { expiresIn: '24h' }
  );

  return res.status(200).json({
    token,
    message: 'Login exitoso.',
  });
}

module.exports = { login };
