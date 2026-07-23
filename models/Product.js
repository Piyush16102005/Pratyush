const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Product original price is required'],
    min: [0, 'Price must be positive']
  },
  discountPrice: {
    type: Number,
    default: 0,
    validate: {
      validator: function(val) {
        return val <= this.price;
      },
      message: 'Discount price ({VALUE}) must be less than or equal to the original price'
    }
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Product category is required']
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Product must belong to a seller']
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  unit: {
    type: String,
    required: [true, 'Package unit (e.g., 500g, 1L, 1 pack) is required'],
    default: '1 unit',
    trim: true
  },
  image: {
    type: String,
    required: [true, 'Product image is required']
  },
  averageRating: {
    type: Number,
    default: 0
  },
  numOfReviews: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Virtual for checking if the product has a discount active
productSchema.virtual('hasDiscount').get(function() {
  return this.discountPrice > 0 && this.discountPrice < this.price;
});

// Virtual for getting active selling price
productSchema.virtual('sellingPrice').get(function() {
  if (this.discountPrice > 0 && this.discountPrice < this.price) {
    return this.discountPrice;
  }
  return this.price;
});

// Configure schemas to output virtuals on JSON/Object calls
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
