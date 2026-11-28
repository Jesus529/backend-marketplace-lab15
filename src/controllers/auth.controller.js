const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');
const publicUser = (u) => ({ id: u.id, nombre: u.nombre, email: u.email, role: u.Role.nombre });
function session(user) {
  const token = jwt.sign({ role: user.Role.nombre }, process.env.JWT_SECRET, {
    algorithm: 'HS256', subject: String(user.id), expiresIn: '2h', issuer: 'productstore', audience: 'productstore-web'
  });
  return { token, user: publicUser(user) };
}
exports.register = async (req, res) => {
  const { nombre, email, password } = req.body;
  if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 100 || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== 'string' || password.length < 10 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Ingresa nombre, correo válido y contraseña de 10 a 72 bytes', data: null });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ where: { email: normalizedEmail } })) return res.status(409).json({ success: false, message: 'El correo ya está registrado', data: null });
  const role = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
  const user = await User.create({ nombre: nombre.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12), RoleId: role.id });
  user.Role = role;
  res.status(201).json({ success: true, message: 'Registro completado', data: session(user) });
};
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72) return res.status(400).json({ success: false, message: 'Credenciales inválidas', data: null });
  const user = await User.findOne({ where: { email: email.trim().toLowerCase() }, include: Role });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos', data: null });
  res.json({ success: true, message: 'Sesión iniciada', data: session(user) });
};
exports.me = (req, res) => res.json({ success: true, message: 'Usuario autenticado', data: publicUser(req.user) });
