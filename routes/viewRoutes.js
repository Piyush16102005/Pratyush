const express = require('express');
const router = express.Router();
const { isGuest, isAuthenticated } = require('../middleware/auth');
const userController = require('../controllers/userController');
const cartController = require('../controllers/cartController');
const wishlistController = require('../controllers/wishlistController');
const orderController = require('../controllers/orderController');
const Category = require('../models/Category');
const Product = require('../models/Product');

// Home page
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find({ active: true });
    const products = await Product.find({ active: true }).populate('category').limit(8);
    res.render('customer/home', { 
      pageTitle: 'Welcome to Pratyush',
      categories,
      products
    });
  } catch (error) {
    next(error);
  }
});

// Auth view routes
router.get('/login', isGuest, (req, res) => {
  res.render('auth/login', { pageTitle: 'Log In', error: null, success: null });
});

router.get('/signup', isGuest, (req, res) => {
  res.render('auth/signup', { pageTitle: 'Sign Up', error: null });
});

router.get('/verify-otp', (req, res) => {
  res.render('auth/verify-otp', { pageTitle: 'Verify Email', email: req.query.email || '', error: null });
});

router.get('/forgot-password', isGuest, (req, res) => {
  res.render('auth/forgot-password', { pageTitle: 'Forgot Password', error: null, success: null });
});

router.get('/reset-password/:token', isGuest, (req, res) => {
  res.render('auth/reset-password', { pageTitle: 'Reset Password', token: req.params.token, error: null });
});

// Profile & Address book route
router.get('/profile', isAuthenticated, userController.getProfile);

// Cart & Wishlist pages
router.get('/cart', isAuthenticated, cartController.getCart);
router.get('/wishlist', isAuthenticated, wishlistController.getWishlist);

// Checkout & Order Tracking pages
router.get('/checkout', isAuthenticated, orderController.getCheckout);
router.get('/orders/track/:id', isAuthenticated, orderController.getOrderTracking);
router.get('/orders', isAuthenticated, orderController.getCustomerOrders);

module.exports = router;
