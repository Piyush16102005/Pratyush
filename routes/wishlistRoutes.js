const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);
router.get('/', wishlistController.getWishlist);
router.post('/', wishlistController.toggleWishlist);

module.exports = router;
