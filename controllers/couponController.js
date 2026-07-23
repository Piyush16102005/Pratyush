const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');

// @desc    Validate a coupon code
// @route   POST /api/coupons/validate
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, error: 'Please enter a coupon code' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true });

    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Invalid coupon code' });
    }

    // Expiry check
    if (Date.now() > coupon.expiryDate) {
      return res.status(400).json({ success: false, error: 'Coupon code has expired' });
    }

    // Minimum order value check
    const subtotalNum = Number(subtotal);
    if (subtotalNum < coupon.minOrderValue) {
      return res.status(400).json({ 
        success: false, 
        error: `This coupon requires a minimum purchase value of ₹${coupon.minOrderValue}` 
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (subtotalNum * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      // Flat
      discount = coupon.discountValue;
    }

    // Discount cannot exceed subtotal
    if (discount > subtotalNum) {
      discount = subtotalNum;
    }

    res.status(200).json({
      success: true,
      message: 'Coupon code applied successfully!',
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: Math.round(discount)
      }
    });
  } catch (error) {
    next(error);
  }
};
