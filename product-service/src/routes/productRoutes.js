const express = require('express');
const productController = require('../controllers/productController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public
router.get('/', productController.getAll);
router.get('/:id', productController.getById);

// Protected - logged-in users only
router.post('/', requireAuth, productController.create);
router.put('/:id', requireAuth, productController.update);

// Delete: only ADMIN or product owner (enforced in controller)
router.delete('/:id', requireAuth, productController.remove);

module.exports = router;
