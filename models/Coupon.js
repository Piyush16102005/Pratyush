const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  discountType: {
    type: String,
    enum: ['percentage', 'flat'],
    default: 'percentage'
  },
  discountValue: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: [0, 'Discount value must be positive']
  },
  minOrderValue: {
    type: Number,
    default: 0,
    min: [0, 'Minimum order value must be positive']
  },
  maxDiscount: {
    type: Number,
    min: [0, 'Max discount must be positive']
  },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required']
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Virtual to check if coupon has expired
couponSchema.virtual('isExpired').get(function() {
  return Date.now() > this.expiryDate;
});

couponSchema.set('toJSON', { virtuals: true });
couponSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Coupon', couponSchema);
