const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');
exports.authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) throw new Error('Sin token');
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'productstore', audience: 'productstore-web' });
    const user = await User.findByPk(payload.sub, { include: Role });
    if (!user) throw new Error('Usuario no encontrado');
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Inicia sesión para continuar', data: null });
  }
};
exports.requireRole = (role) => (req, res, next) => {
  if (req.user.Role.nombre !== role) return res.status(403).json({ success: false, message: 'Acceso exclusivo para ADMIN', data: null });
  next();
};
