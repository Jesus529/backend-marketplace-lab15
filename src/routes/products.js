const router = require('express').Router();
const productController = require('../controllers/product.controller');
const { authenticate, requireRole } = require('../middleware/auth');
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', authenticate, requireRole('ADMIN'), productController.createProduct);
router.put('/:id', authenticate, requireRole('ADMIN'), productController.updateProduct);
router.delete('/:id', authenticate, requireRole('ADMIN'), productController.deleteProduct);
module.exports = router;
