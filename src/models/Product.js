const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true } },
  precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0.01 } },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  ImageUrl: { type: DataTypes.STRING(2048), allowNull: true },
  // El INSERT original de la guía no incluye categoría; seed la asigna después.
  CategoryId: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'products', timestamps: true });
module.exports = Product;
