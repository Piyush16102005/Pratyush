const Order = require('../models/Order');

// @desc    Get delivery partner dashboard
// @route   GET /delivery/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    // 1. Available orders in system (not assigned, status placed or processing)
    const availableOrders = await Order.find({
      orderStatus: { $in: ['placed', 'processing'] },
      deliveryPartner: { $exists: false }
    })
    .populate('customer', 'name email')
    .sort({ createdAt: -1 });

    // 2. Active order assigned to this delivery partner
    const activeOrder = await Order.findOne({
      deliveryPartner: req.user._id,
      orderStatus: { $in: ['placed', 'processing', 'out-for-delivery'] }
    })
    .populate('customer', 'name email phoneNumber')
    .populate('items.product', 'name image price unit');

    res.render('delivery/dashboard', {
      pageTitle: 'Delivery Partner Dashboard',
      availableOrders,
      activeOrder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept delivery order request
// @route   POST /api/delivery/accept/:id
exports.acceptOrder = async (req, res, next) => {
  try {
    // Check if delivery partner already has an active order
    const hasActive = await Order.findOne({
      deliveryPartner: req.user._id,
      orderStatus: { $in: ['placed', 'processing', 'out-for-delivery'] }
    });

    if (hasActive) {
      return res.status(400).json({ success: false, error: 'You already have an active order in progress' });
    }

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, deliveryPartner: { $exists: false } },
      { 
        deliveryPartner: req.user._id,
        orderStatus: 'processing' // Accepted and preparing
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not available or already accepted by another partner' });
    }

    // Socket emit notification
    req.io.to(`order_${order._id}`).emit('orderStatusChanged', { status: 'processing' });

    res.status(200).json({ success: true, message: 'Order accepted successfully', orderId: order._id });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark order as Picked Up (Out for Delivery)
// @route   POST /api/delivery/pickup/:id
exports.pickupOrder = async (req, res, next) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, deliveryPartner: req.user._id, orderStatus: 'processing' },
      { orderStatus: 'out-for-delivery' },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order cannot be picked up (must be assigned & preparing)' });
    }

    // Socket notify order room
    req.io.to(`order_${order._id}`).emit('orderStatusChanged', { status: 'out-for-delivery' });

    res.status(200).json({ success: true, message: 'Order picked up and out for delivery!', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify delivery OTP and complete order
// @route   POST /api/delivery/deliver/:id
exports.deliverOrder = async (req, res, next) => {
  try {
    const { otp } = req.body;
    const order = await Order.findOne({ _id: req.params.id, deliveryPartner: req.user._id });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.orderStatus !== 'out-for-delivery') {
      return res.status(400).json({ success: false, error: 'Order is not out for delivery yet' });
    }

    // OTP validation
    if (order.deliveryOtp !== otp) {
      return res.status(400).json({ success: false, error: 'Invalid delivery verification OTP' });
    }

    order.orderStatus = 'delivered';
    if (order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }
    await order.save();

    // Socket notify
    req.io.to(`order_${order._id}`).emit('orderStatusChanged', { status: 'delivered' });

    res.status(200).json({ success: true, message: 'Order delivered successfully!' });
  } catch (error) {
    next(error);
  }
};
