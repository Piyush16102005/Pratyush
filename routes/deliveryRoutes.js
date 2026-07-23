const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');
const { isAuthenticated, authorizeRoles } = require('../middleware/auth');

// All delivery partner routes require authentication and delivery role
router.use(isAuthenticated, authorizeRoles('delivery'));

// Delivery Dashboard UI
router.get('/dashboard', deliveryController.getDashboard);

// Delivery APIs
router.post('/accept/:id', deliveryController.acceptOrder);
router.post('/pickup/:id', deliveryController.pickupOrder);
router.post('/deliver/:id', deliveryController.deliverOrder);

module.exports = router;
