const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // Obtener el token del header
  const token = req.header('authorization');

  // Verificar si no hay token
  if (!token) {
    return res.status(401).json({ msg: 'No hay token, autorización denegada' });
  }

  // El token viene como "Bearer <token>", lo separamos
  const tokenValue = token.split(' ')[1];

  // Verificar el token
  try {
    const decoded = jwt.verify(tokenValue, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'El token no es válido' });
  }
};