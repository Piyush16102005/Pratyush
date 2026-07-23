const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated } = require('../middleware/auth');

// Order APIs
router.use(isAuthenticated);
router.post('/', orderController.placeOrder);
router.post('/verify-payment', orderController.verifyRazorpayPayment);

module.exports = router;
