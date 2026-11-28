const { Product, Category } = require('../models');
const respond = (res, status, message, data = null) => res.status(status).json({ success: status < 400, message, data });
function validate(body) {
  if (typeof body.nombre !== 'string' || !body.nombre.trim() || body.nombre.trim().length > 100) return 'Nombre requerido de hasta 100 caracteres';
  if (!['number', 'string'].includes(typeof body.precio) || String(body.precio).trim() === '' || !Number.isFinite(Number(body.precio)) || Number(body.precio) <= 0 || Number(body.precio) > 99999999.99) return 'El precio debe ser mayor a 0 y menor a 100000000';
  if (!Number.isInteger(Number(body.CategoryId)) || Number(body.CategoryId) < 1) return 'Selecciona una categoría válida';
  if (body.descripcion != null && (typeof body.descripcion !== 'string' || body.descripcion.length > 10000)) return 'Descripción inválida';
  if (body.ImageUrl) {
    try { const url = new URL(body.ImageUrl); if (!['https:', 'http:'].includes(url.protocol) || body.ImageUrl.length > 2048) return 'URL de imagen inválida'; } catch { return 'URL de imagen inválida'; }
  }
  return null;
}
exports.getAllProducts = async (req, res) => {
  const category = req.query.category;
  if (category && (!/^\d+$/.test(String(category)) || Number(category) < 1)) return respond(res, 400, 'Categoría inválida');
  const products = await Product.findAll({ where: category ? { CategoryId: Number(category) } : {}, include: Category, order: [['id', 'ASC']] });
  respond(res, 200, 'Productos obtenidos correctamente', products);
};
exports.getProductById = async (req, res) => {
  const product = await Product.findByPk(req.params.id, { include: Category });
  if (!product) return respond(res, 404, 'Producto no encontrado');
  respond(res, 200, 'Producto obtenido correctamente', product);
};
async function save(req, res, existing) {
  if (existing && !await Product.findByPk(req.params.id)) return respond(res, 404, 'Producto no encontrado');
  const message = validate(req.body);
  if (message) return respond(res, 400, message);
  if (!await Category.findByPk(req.body.CategoryId)) return respond(res, 400, 'La categoría no existe');
  const { nombre, precio, descripcion, CategoryId, ImageUrl } = req.body;
  const values = { nombre: nombre.trim(), precio: Number(precio), descripcion: descripcion || null, CategoryId: Number(CategoryId), ImageUrl: ImageUrl || null };
  const product = existing ? await Product.findByPk(req.params.id) : await Product.create(values);
  if (existing) await product.update(values);
  respond(res, existing ? 200 : 201, existing ? 'Producto actualizado correctamente' : 'Producto creado correctamente', product);
}
exports.createProduct = (req, res) => save(req, res, false);
exports.updateProduct = (req, res) => save(req, res, true);
exports.deleteProduct = async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return respond(res, 404, 'Producto no encontrado');
  await product.destroy();
  respond(res, 200, 'Producto eliminado correctamente');
};
