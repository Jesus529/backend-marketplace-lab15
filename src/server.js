require('dotenv').config({ path: ['.env', '/etc/secrets/marketplace.env'] });
const app = require('./app');
const sequelize = require('./config/database');
const { Role } = require('./models');
const PORT = process.env.PORT || 3001;
async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Configura JWT_SECRET con al menos 32 caracteres');
  await sequelize.authenticate();
  console.log('Conexión a base de datos establecida');
  await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' });
  await Role.findOrCreate({ where: { nombre: 'CUSTOMER' } });
  await Role.findOrCreate({ where: { nombre: 'ADMIN' } });
  console.log('Modelos sincronizados');
  const server = app.listen(PORT, '0.0.0.0', () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
  process.on('SIGTERM', () => server.close(() => sequelize.close().then(() => process.exit(0))));
}
startServer().catch(error => { console.error('Error al iniciar el servidor:', error.message); process.exit(1); });
