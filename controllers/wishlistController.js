const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// Helper to get or create wishlist
const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = new Wishlist({ user: userId, products: [] });
    await wishlist.save();
  }
  return wishlist;
};

// @desc    Get user wishlist
// @route   GET /api/wishlist or HTML Render
exports.getWishlist = async (req, res, next) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user._id);
    await wishlist.populate({
      path: 'products',
      select: 'name price discountPrice image stock unit active'
    });

    // Filter out inactive products
    const activeProducts = wishlist.products.filter(p => p.active);
    if (activeProducts.length !== wishlist.products.length) {
      wishlist.products = activeProducts;
      await wishlist.save();
    }

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, wishlist });
    }

    res.render('customer/wishlist', {
      pageTitle: 'My Wishlist',
      wishlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle product in wishlist (Add/Remove)
// @route   POST /api/wishlist
exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    
    const product = await Product.findById(productId);
    if (!product || !product.active) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    
    const itemIndex = wishlist.products.indexOf(productId);
    let message = '';
    
    if (itemIndex > -1) {
      // Remove
      wishlist.products.splice(itemIndex, 1);
      message = 'Product removed from wishlist';
    } else {
      // Add
      wishlist.products.push(productId);
      message = 'Product added to wishlist';
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      message,
      wishlist
    });
  } catch (error) {
    next(error);
  }
};
