const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/sellerController');
const productController = require('../controllers/productController');
const { isAuthenticated, authorizeRoles } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// All seller routes require authentication and seller role
router.use(isAuthenticated, authorizeRoles('seller'));

// Seller Dashboard UI
router.get('/dashboard', sellerController.getDashboard);

// Seller Product API routes
router.get('/products', productController.getSellerProducts);
router.post('/products', upload.single('image'), productController.createProduct);
router.put('/products/:id', upload.single('image'), productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);

module.exports = router;
