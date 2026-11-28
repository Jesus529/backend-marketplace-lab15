const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
module.exports = sequelize.define('Role', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.ENUM('CUSTOMER', 'ADMIN'), allowNull: false, unique: true }
}, { tableName: 'roles', timestamps: false });
