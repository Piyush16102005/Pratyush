const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Customer catalog routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductDetails);

module.exports = router;
