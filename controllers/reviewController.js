const Review = require('../models/Review');

// @desc    Add or update a product review
// @route   POST /api/reviews/:productId
exports.addReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;

    // Use update with upsert to prevent unique compound index crashes
    // and let users overwrite/update their existing reviews easily!
    const review = await Review.findOneAndUpdate(
      { product: productId, user: req.user._id },
      { 
        rating: Number(rating), 
        comment: comment.trim() 
      },
      { new: true, upsert: true, runValidators: true }
    );

    // Manually trigger the static calculation hook since findOneAndUpdate does not run post-save middleware by default!
    await Review.calculateAverageRating(productId);

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({
        success: true,
        message: 'Review saved successfully',
        review
      });
    }

    res.redirect(`/products/${productId}`);
  } catch (error) {
    next(error);
  }
};
