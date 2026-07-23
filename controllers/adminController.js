const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// @desc    Render Admin Dashboard
// @route   GET /admin/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const products = await Product.find().populate('category', 'name').populate('seller', 'name');
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    
    // Fetch orders and calculate total sales revenue
    const orders = await Order.find().populate('customer', 'name').sort({ createdAt: -1 });
    
    // Total revenue sum of completed orders
    const completedOrders = orders.filter(o => o.orderStatus === 'delivered');
    const totalSales = completedOrders.reduce((acc, curr) => acc + curr.pricing.total, 0);

    const metrics = {
      totalUsers: users.length,
      totalProducts: products.length,
      totalOrders: orders.length,
      totalSales
    };

    res.render('admin/dashboard', {
      pageTitle: 'Admin Dashboard',
      users,
      products,
      coupons,
      orders,
      metrics
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user status (Active / Suspend)
// @route   PUT /api/admin/users/:id/toggle-status
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Admins cannot suspend themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, error: 'You cannot suspend your own admin account!' });
    }

    user.active = !user.active;
    await user.save();

    res.status(200).json({ 
      success: true, 
      message: `User account has been ${user.active ? 'activated' : 'suspended'} successfully`, 
      user 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create promotional coupon code
// @route   POST /api/admin/coupons
exports.createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, minOrderValue, maxDiscount, expiryDate } = req.body;

    const couponExists = await Coupon.findOne({ code: code.toUpperCase() });
    if (couponExists) {
      return res.status(400).json({ success: false, error: 'A coupon with this code already exists' });
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: minOrderValue ? Number(minOrderValue) : 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
      expiryDate: new Date(expiryDate)
    });

    await coupon.save();

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(201).json({ success: true, message: 'Coupon created successfully!', coupon });
    }

    res.redirect('/admin/dashboard#coupons');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete coupon
// @route   DELETE /api/admin/coupons/:id
exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }
    res.status(200).json({ success: true, message: 'Coupon deleted successfully!' });
  } catch (error) {
    next(error);
  }
};
