const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isGuest } = require('../middleware/auth');

// Auth API endpoints & form handlers
router.post('/signup', isGuest, authController.signup);
router.post('/verify-otp', authController.verifyOtp);
router.post('/resend-otp', authController.resendOtp);
router.post('/login', isGuest, authController.login);
router.get('/logout', authController.logout);
router.post('/forgot-password', isGuest, authController.forgotPassword);
router.post('/reset-password/:token', isGuest, authController.resetPassword);

module.exports = router;
