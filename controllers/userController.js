const User = require('../models/User');
const Address = require('../models/Address');

// @desc    Get user profile details
// @route   GET /api/users/profile or UI Render
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const addresses = await Address.find({ user: req.user._id });

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, user, addresses });
    }

    res.render('customer/profile', {
      pageTitle: 'My Profile',
      user,
      addresses,
      success: null,
      error: null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile details
// @route   POST /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phoneNumber } = req.body;
    
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (phoneNumber) user.phoneNumber = phoneNumber;

    await user.save();

    const addresses = await Address.find({ user: req.user._id });
    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, message: 'Profile updated successfully', user });
    }

    res.render('customer/profile', {
      pageTitle: 'My Profile',
      user,
      addresses,
      success: 'Profile updated successfully',
      error: null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get list of addresses
// @route   GET /api/users/addresses
exports.getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id });
    res.status(200).json({ success: true, addresses });
  } catch (error) {
    next(error);
  }
};

// @desc    Add new delivery address
// @route   POST /api/users/addresses
exports.addAddress = async (req, res, next) => {
  try {
    const { title, addressLine1, addressLine2, city, state, postalCode, isDefault } = req.body;

    // If setting as default, unset previous default addresses
    if (isDefault === 'true' || isDefault === true) {
      await Address.updateMany({ user: req.user._id }, { isDefault: false });
    }

    const isFirstAddress = (await Address.countDocuments({ user: req.user._id })) === 0;

    const address = new Address({
      user: req.user._id,
      title,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      isDefault: isFirstAddress ? true : (isDefault === 'true' || isDefault === true)
    });

    await address.save();

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(201).json({ success: true, message: 'Address added successfully', address });
    }

    res.redirect('/profile');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete delivery address
// @route   DELETE /api/users/addresses/:id
exports.deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
    if (!address) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }

    const wasDefault = address.isDefault;
    await address.deleteOne();

    // If deleted address was default, make another one default
    if (wasDefault) {
      const nextAddress = await Address.findOne({ user: req.user._id });
      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    res.status(200).json({ success: true, message: 'Address deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Set address as default
// @route   PUT /api/users/addresses/:id/default
exports.setDefaultAddress = async (req, res, next) => {
  try {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
    
    const address = await Address.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isDefault: true },
      { new: true }
    );

    if (!address) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }

    res.status(200).json({ success: true, message: 'Default address updated', address });
  } catch (error) {
    next(error);
  }
};
