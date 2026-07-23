const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { isAuthenticated, authorizeRoles } = require('../middleware/auth');

router.post('/:productId', isAuthenticated, authorizeRoles('customer'), reviewController.addReview);

module.exports = router;
