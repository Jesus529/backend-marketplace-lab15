require('dotenv').config();
const bcrypt = require('bcryptjs');
const fs = require('node:fs');
const path = require('node:path');
const sequelize = require('./config/database');
const { Product, Category, Role, User } = require('./models');
async function seed() {
  await sequelize.authenticate(); await sequelize.sync();
  for (const roleName of ['CUSTOMER', 'ADMIN']) {
    const [role] = await Role.findOrCreate({ where: { nombre: roleName } });
    const email = process.env[`SEED_${roleName}_EMAIL`]; const password = process.env[`SEED_${roleName}_PASSWORD`];
    if (!email || !password || password.length < 10 || Buffer.byteLength(password) > 72) throw new Error(`Configura SEED_${roleName}_EMAIL y SEED_${roleName}_PASSWORD`);
    await User.findOrCreate({ where: { email }, defaults: { nombre: roleName === 'ADMIN' ? 'Administrador' : 'Cliente de prueba', passwordHash: await bcrypt.hash(password, 12), RoleId: role.id } });
  }
  const categories = {};
  for (const nombre of ['Computadoras', 'Accesorios', 'Monitores', 'Audio']) { const [category] = await Category.findOrCreate({ where: { nombre } }); categories[nombre] = category.id; }
  // Ejecuta el INSERT suministrado por el estudiante, conservando sus cinco
  // nombres, precios y descripciones. No reinserta datos en una base ya cargada.
  if (await Product.count() === 0) {
    const script = fs.readFileSync(path.join(__dirname, '../sql/init-1.sql'), 'utf8');
    const insert = script.split(';').find(statement => /^\s*INSERT\s+INTO\s+products\b/i.test(statement));
    if (!insert) throw new Error('El archivo SQL no contiene el INSERT de products');
    await sequelize.query(insert);
  }
  const supplements = [
    ['Laptop Lenovo IdeaPad 3', 'Computadoras', 'https://frontend-marketplace-lab15-indol.vercel.app/images/products/lenovo.jpg'],
    ['Mouse Logitech M280', 'Accesorios', 'https://frontend-marketplace-lab15-indol.vercel.app/images/products/logitech.png'],
    ['Monitor Samsung 27"', 'Monitores', 'https://frontend-marketplace-lab15-indol.vercel.app/images/products/samsung.jpg'],
    ['Teclado Redragon Kumara K552', 'Accesorios', 'https://frontend-marketplace-lab15-indol.vercel.app/images/products/redragon.png'],
    ['Audífonos Sony WH-CH510', 'Audio', 'https://frontend-marketplace-lab15-indol.vercel.app/images/products/sony.png']
  ];
  for (const [nombre, category, ImageUrl] of supplements) {
    const product = await Product.findOne({ where: { nombre } });
    if (product && !product.CategoryId) await product.update({ CategoryId: categories[category], ImageUrl });
  }
  console.log('SQL init-1 importado; categorías, imágenes y usuarios configurados');
}
seed().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => sequelize.close());
