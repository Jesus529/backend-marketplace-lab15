const { Sequelize } = require('sequelize');
require('dotenv').config();

const options = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  dialect: 'mysql', logging: false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
  ...(process.env.DB_SSL === 'true' ? { dialectOptions: { ssl: { rejectUnauthorized: true } } } : {})
};
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, options)
  : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, options);
module.exports = sequelize;
