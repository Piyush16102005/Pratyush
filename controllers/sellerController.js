const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Render Seller Dashboard
// @route   GET /seller/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    const categories = await Category.find({ active: true });

    // Calculate metrics
    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.stock <= 5).length;
    const outOfStockCount = products.filter(p => p.stock === 0).length;
    
    // Total catalog valuation
    const totalValuation = products.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);

    // Mocking orders for now, will query Order collection in Phase 5/6
    let orders = [];
    try {
      const Order = require('../models/Order');
      orders = await Order.find({ 'items.product': { $in: products.map(p => p._id) } })
        .populate('customer', 'name email')
        .sort({ createdAt: -1 })
        .limit(10);
    } catch (e) {
      // Order model not loaded yet
    }

    res.render('seller/dashboard', {
      pageTitle: 'Seller Dashboard',
      products,
      categories,
      metrics: {
        totalProducts,
        lowStockCount,
        outOfStockCount,
        totalValuation
      },
      orders
    });
  } catch (error) {
    next(error);
  }
};
