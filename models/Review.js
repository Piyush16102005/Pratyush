const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Please provide a rating between 1 and 5'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Review comment cannot be empty'],
    trim: true
  }
}, {
  timestamps: true
});

// Avoid duplicate reviews by the same user on the same product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Static method to calculate rating stats on Product model
reviewSchema.statics.calculateAverageRating = async function(productId) {
  const stats = await this.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        numOfReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      await mongoose.model('Product').findByIdAndUpdate(productId, {
        numOfReviews: stats[0].numOfReviews,
        averageRating: Math.round(stats[0].averageRating * 10) / 10 // Round to 1 decimal place
      });
    } else {
      await mongoose.model('Product').findByIdAndUpdate(productId, {
        numOfReviews: 0,
        averageRating: 0
      });
    }
  } catch (err) {
    console.error('⚠️ Error updating product rating statistics:', err.message);
  }
};

// Post save hook
reviewSchema.post('save', function() {
  this.constructor.calculateAverageRating(this.product);
});

// Post delete hook
reviewSchema.post('deleteOne', { document: true, query: false }, function() {
  this.constructor.calculateAverageRating(this.product);
});

module.exports = mongoose.model('Review', reviewSchema);
