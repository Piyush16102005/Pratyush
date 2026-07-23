const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper to fetch or create a user's cart
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
    await cart.save();
  }
  return cart;
};

// @desc    Get user cart details
// @route   GET /api/cart
exports.getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate({
        path: 'items.product',
        select: 'name price discountPrice image stock unit active description category seller',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'seller', select: 'name email' }
        ]
      });

    // Clean up cart items if a product was deleted or deactivated
    if (cart) {
      const activeItems = cart.items.filter(item => item.product && item.product.active);
      if (activeItems.length !== cart.items.length) {
        cart.items = activeItems;
        await cart.save();
      }
    }

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, cart: cart || { items: [] } });
    }

    res.render('customer/cart', {
      pageTitle: 'My Cart',
      cart: cart || { items: [] }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to cart
// @route   POST /api/cart
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    
    const product = await Product.findById(productId);
    if (!product || !product.active) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const cart = await getOrCreateCart(req.user._id);

    // Find if item already exists in cart
    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
    
    const requestedQty = Number(quantity);
    let finalQty = requestedQty;

    if (itemIndex > -1) {
      finalQty = cart.items[itemIndex].quantity + requestedQty;
    }

    // Verify stock availability
    if (product.stock < finalQty) {
      return res.status(400).json({
        success: false,
        error: `Only ${product.stock} units available in stock. Cannot add requested quantity.`
      });
    }

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = finalQty;
    } else {
      cart.items.push({ product: productId, quantity: requestedQty });
    }

    await cart.save();
    
    res.status(200).json({
      success: true,
      message: 'Item added to cart',
      cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    if (Number(quantity) > product.stock) {
      return res.status(400).json({
        success: false,
        error: `Insufficient stock. Only ${product.stock} units available.`
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
    if (itemIndex > -1) {
      if (Number(quantity) <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = Number(quantity);
      }
      await cart.save();
      
      const populatedCart = await Cart.findOne({ user: req.user._id })
        .populate({
          path: 'items.product',
          select: 'name price discountPrice image stock unit active description category seller',
          populate: [
            { path: 'category', select: 'name' },
            { path: 'seller', select: 'name email' }
          ]
        });

      return res.status(200).json({
        success: true,
        message: 'Cart updated successfully',
        cart: populatedCart
      });
    } else {
      return res.status(404).json({ success: false, error: 'Item not found in cart' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
exports.removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item.product.toString() !== productId);
    await cart.save();

    const populatedCart = await Cart.findOne({ user: req.user._id })
      .populate({
        path: 'items.product',
        select: 'name price discountPrice image stock unit active description category seller',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'seller', select: 'name email' }
        ]
      });

    res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      cart: populatedCart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
exports.clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.status(200).json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    next(error);
  }
};
