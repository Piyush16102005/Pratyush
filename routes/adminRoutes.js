const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, authorizeRoles } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(isAuthenticated, authorizeRoles('admin'));

// Admin Dashboard UI
router.get('/dashboard', adminController.getDashboard);

// Admin APIs
router.put('/users/:id/toggle-status', adminController.toggleUserStatus);
router.post('/coupons', adminController.createCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

module.exports = router;
