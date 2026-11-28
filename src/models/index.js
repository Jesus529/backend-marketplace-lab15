const Product = require('./Product');
const Category = require('./Category');
const User = require('./User');
const Role = require('./Role');
Category.hasMany(Product, { foreignKey: 'CategoryId' });
Product.belongsTo(Category, { foreignKey: 'CategoryId' });
Role.hasMany(User, { foreignKey: 'RoleId' });
User.belongsTo(Role, { foreignKey: 'RoleId' });
module.exports = { Product, Category, User, Role };
