const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/auth');

// Profile routes
router.get('/profile', isAuthenticated, userController.getProfile);
router.post('/profile', isAuthenticated, userController.updateProfile);

// Address management routes
router.get('/addresses', isAuthenticated, userController.getAddresses);
router.post('/addresses', isAuthenticated, userController.addAddress);
router.delete('/addresses/:id', isAuthenticated, userController.deleteAddress);
router.put('/addresses/:id/default', isAuthenticated, userController.setDefaultAddress);

module.exports = router;
