const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Address = require('../models/Address');
const Payment = require('../models/Payment');
const Coupon = require('../models/Coupon');

// Initialize Razorpay if keys are available
let razorpayInstance = null;
const isRazorpayConfigured = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

if (isRazorpayConfigured) {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

// @desc    Render checkout page
// @route   GET /checkout
exports.getCheckout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.redirect('/cart');
    }

    // Verify stock first
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        return res.render('customer/cart', {
          pageTitle: 'My Cart',
          cart,
          error: `Insufficient stock for product "${item.product.name}". Only ${item.product.stock} units available.`
        });
      }
    }

    const addresses = await Address.find({ user: req.user._id });
    const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0] || null;

    res.render('customer/checkout', {
      pageTitle: 'Checkout',
      cart,
      addresses,
      defaultAddress,
      isRazorpayConfigured,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || ''
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Place Order (Start Payment / COD checkout)
// @route   POST /api/orders
exports.placeOrder = async (req, res, next) => {
  try {
    const { addressId, paymentMethod, couponCode } = req.body;

    if (!addressId || !paymentMethod) {
      return res.status(400).json({ success: false, error: 'Please choose shipping address and payment method' });
    }

    // 1. Get Cart
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, error: 'Your cart is empty' });
    }

    // 2. Validate Address
    const address = await Address.findOne({ _id: addressId, user: req.user._id });
    if (!address) {
      return res.status(404).json({ success: false, error: 'Shipping address not found' });
    }

    // 3. Verify Product Stocks
    for (const item of cart.items) {
      if (!item.product.active || item.product.stock < item.quantity) {
        return res.status(400).json({ 
          success: false, 
          error: `Product "${item.product.name}" has insufficient stock. Only ${item.product.stock} left.` 
        });
      }
    }

    // 4. Calculate prices
    let subtotal = 0;
    const orderItems = [];

    cart.items.forEach(item => {
      const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
      subtotal += price * item.quantity;
      orderItems.push({
        product: item.product._id,
        quantity: item.quantity,
        price: price
      });
    });

    // Handle coupon code discount if applicable
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
      if (coupon && Date.now() <= coupon.expiryDate && subtotal >= coupon.minOrderValue) {
        if (coupon.discountType === 'percentage') {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
        } else {
          discount = coupon.discountValue;
        }
        discount = Math.round(discount);
      }
    }

    const packaging = 15;
    const delivery = subtotal > 200 ? 0 : 20;
    const total = subtotal - discount + packaging + delivery;

    // 5. Create Order Document
    const order = new Order({
      customer: req.user._id,
      items: orderItems,
      deliveryAddress: {
        title: address.title,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country
      },
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: paymentMethod === 'cod' ? 'placed' : 'pending',
      pricing: {
        subtotal,
        discount,
        packaging,
        delivery,
        total
      },
      couponApplied: couponCode || undefined
    });

    await order.save();

    // 6. Handle COD Checkout immediately
    if (paymentMethod === 'cod') {
      // Decrement inventory stock
      for (const item of cart.items) {
        item.product.stock -= item.quantity;
        await item.product.save();
      }

      // Empty Cart
      cart.items = [];
      await cart.save();

      // Log COD payment pending record
      await Payment.create({
        order: order._id,
        user: req.user._id,
        paymentMethod: 'cod',
        amount: total,
        status: 'pending'
      });

      // Socket notification trigger for delivery partner
      req.io.emit('newOrderAvailable', { orderId: order._id, city: order.deliveryAddress.city });

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully via Cash on Delivery!',
        orderId: order._id
      });
    }

    // 7. Handle Razorpay Payment flow
    if (paymentMethod === 'razorpay') {
      // Check if real API is active
      if (isRazorpayConfigured) {
        const options = {
          amount: total * 100, // amount in paisa
          currency: 'INR',
          receipt: `receipt_order_${order._id}`
        };

        const razorpayOrder = await razorpayInstance.orders.create(options);
        
        return res.status(200).json({
          success: true,
          gateway: 'razorpay',
          razorpayOrder,
          orderId: order._id,
          amount: total,
          user: {
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phoneNumber
          }
        });
      } else {
        // Razorpay is not configured -> return Mock Razorpay checkout payload
        return res.status(200).json({
          success: true,
          gateway: 'mock_razorpay',
          orderId: order._id,
          amount: total,
          user: {
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phoneNumber
          }
        });
      }
    }

    res.status(400).json({ success: false, error: 'Invalid payment method' });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/orders/verify-payment
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, isMock } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    // MOCK Payment bypass (if no Razorpay keys configured)
    if (isMock) {
      order.paymentStatus = 'paid';
      order.orderStatus = 'placed';
      await order.save();

      // Log success payment
      await Payment.create({
        order: order._id,
        user: req.user._id,
        paymentMethod: 'razorpay',
        transactionId: `mock-txn-${Date.now()}`,
        amount: order.pricing.total,
        status: 'success'
      });

      // Deduct product stock
      if (cart) {
        for (const item of cart.items) {
          const product = await Product.findById(item.product._id);
          if (product) {
            product.stock = Math.max(0, product.stock - item.quantity);
            await product.save();
          }
        }
        // Empty Cart
        cart.items = [];
        await cart.save();
      }

      // Socket notify
      req.io.emit('newOrderAvailable', { orderId: order._id, city: order.deliveryAddress.city });

      return res.status(200).json({
        success: true,
        message: 'Mock payment verified and order placed successfully!',
        orderId: order._id
      });
    }

    // REAL Razorpay Signature Verification
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(razorpayOrderId + '|' + razorpayPaymentId)
      .digest('hex');

    if (generatedSignature !== razorpaySignature) {
      // Payment Failed status
      order.paymentStatus = 'failed';
      await order.save();
      return res.status(400).json({ success: false, error: 'Payment signature verification failed' });
    }

    // Signature verified successfully -> update order status
    order.paymentStatus = 'paid';
    order.orderStatus = 'placed';
    await order.save();

    // Log success payment
    await Payment.create({
      order: order._id,
      user: req.user._id,
      paymentMethod: 'razorpay',
      transactionId: razorpayPaymentId,
      amount: order.pricing.total,
      status: 'success'
    });

    // Deduct stocks
    if (cart) {
      for (const item of cart.items) {
        const product = await Product.findById(item.product._id);
        if (product) {
          product.stock = Math.max(0, product.stock - item.quantity);
          await product.save();
        }
      }
      // Empty Cart
      cart.items = [];
      await cart.save();
    }

    // Socket alert
    req.io.emit('newOrderAvailable', { orderId: order._id, city: order.deliveryAddress.city });

    res.status(200).json({
      success: true,
      message: 'Razorpay payment verified successfully!',
      orderId: order._id
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Track Order status & live delivery location
// @route   GET /orders/track/:id
exports.getOrderTracking = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('deliveryPartner', 'name phoneNumber')
      .populate('items.product', 'name image price unit');

    if (!order) {
      return res.status(404).render('error', {
        pageTitle: 'Order Not Found',
        statusCode: 404,
        message: 'The requested order tracking detail was not found.'
      });
    }

    // Ownership check (Customer can only view their own)
    if (order.customer.toString() !== req.user._id.toString() && req.user.role === 'customer') {
      return res.status(403).render('error', {
        pageTitle: 'Forbidden',
        statusCode: 403,
        message: 'You do not have permission to track this order.'
      });
    }

    res.render('customer/order-tracking', {
      pageTitle: 'Track Order',
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer's orders history
// @route   GET /orders
exports.getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.product', 'name image price unit')
      .sort({ createdAt: -1 });

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, orders });
    }

    res.render('customer/orders', {
      pageTitle: 'My Orders',
      orders
    });
  } catch (error) {
    next(error);
  }
};
