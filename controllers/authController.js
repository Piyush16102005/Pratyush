const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { generateOTP } = require('../utils/otp');
const { sendOtpEmail, sendPasswordResetEmail } = require('../utils/mailHelper');
const { isConfigured } = require('../config/mail');

// Helper to sign JWT
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_key_pratyush_quick_commerce_2026', {
    expiresIn: '7d'
  });
};

// Helper to set cookie
const sendTokenCookie = (user, statusCode, req, res) => {
  const token = signToken(user._id);

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production'
  };

  res.cookie('token', token, cookieOptions);

  const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
  if (isApi) {
    return res.status(statusCode).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified
      }
    });
  }

  // Redirect based on role
  if (user.role === 'admin') {
    res.redirect('/admin/dashboard');
  } else if (user.role === 'seller') {
    res.redirect('/seller/dashboard');
  } else if (user.role === 'delivery') {
    res.redirect('/delivery/dashboard');
  } else {
    res.redirect('/');
  }
};

// @desc    Register a new user
// @route   POST /api/auth/signup or Form submit
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, role, phoneNumber } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      const errorMsg = 'An account with this email already exists';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(400).json({ success: false, error: errorMsg });
      }
      return res.render('auth/signup', { pageTitle: 'Sign Up', error: errorMsg, body: req.body });
    }

    // Create User
    user = new User({
      name,
      email,
      password,
      role: role || 'customer',
      phoneNumber,
      isVerified: false
    });

    await user.save();

    // Generate and send OTP
    const otpCode = generateOTP();
    await OTP.create({ email, code: otpCode });
    await sendOtpEmail(email, name, otpCode);

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(201).json({
        success: true,
        message: 'Registration successful. OTP sent to your email.',
        email,
        dev_otp: !isConfigured ? otpCode : undefined
      });
    }

    // Standard MVC Flow: Save temporary signup email in session or query string to verify
    const otpQuery = !isConfigured ? `&dev_otp=${otpCode}` : '';
    res.redirect(`/verify-otp?email=${encodeURIComponent(email)}${otpQuery}`);
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      const errorMsg = 'Please provide email and verification code';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(400).json({ success: false, error: errorMsg });
      }
      return res.render('auth/verify-otp', { pageTitle: 'Verify OTP', email, error: errorMsg });
    }

    // Find latest OTP code for the email
    const record = await OTP.findOne({ email }).sort({ createdAt: -1 });
    if (!record || record.code !== code) {
      const errorMsg = 'Invalid or expired OTP code';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(400).json({ success: false, error: errorMsg });
      }
      return res.render('auth/verify-otp', { pageTitle: 'Verify OTP', email, error: errorMsg });
    }

    // Update User
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.isVerified = true;
    await user.save();

    // Remove used OTP
    await OTP.deleteMany({ email });

    // Authenticate user
    sendTokenCookie(user, 200, req, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
exports.resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Delete existing OTPs
    await OTP.deleteMany({ email });

    // Generate new OTP
    const newOtp = generateOTP();
    await OTP.create({ email, code: newOtp });
    await sendOtpEmail(email, user.name, newOtp);

    return res.status(200).json({
      success: true,
      message: 'A new verification OTP has been sent to your email.',
      dev_otp: !isConfigured ? newOtp : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const errorMsg = 'Please enter both email and password';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(400).json({ success: false, error: errorMsg });
      }
      return res.render('auth/login', { pageTitle: 'Login', error: errorMsg });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      const errorMsg = 'Invalid email or password';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(401).json({ success: false, error: errorMsg });
      }
      return res.render('auth/login', { pageTitle: 'Login', error: errorMsg });
    }

    if (!user.active) {
      const errorMsg = 'Your account has been suspended. Please contact support.';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(403).json({ success: false, error: errorMsg });
      }
      return res.render('auth/login', { pageTitle: 'Login', error: errorMsg });
    }

    // If registered but not verified, redirect to verify
    if (!user.isVerified) {
      const otpCode = generateOTP();
      await OTP.deleteMany({ email });
      await OTP.create({ email, code: otpCode });
      await sendOtpEmail(email, user.name, otpCode);

      const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
      if (isApi) {
        return res.status(403).json({
          success: false,
          error: 'Please verify your email before logging in. An OTP has been sent.',
          redirect: '/verify-otp',
          email,
          dev_otp: !isConfigured ? otpCode : undefined
        });
      }
      const otpQuery = !isConfigured ? `&dev_otp=${otpCode}` : '';
      return res.redirect(`/verify-otp?email=${encodeURIComponent(email)}${otpQuery}`);
    }

    sendTokenCookie(user, 200, req, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user & clear cookie
// @route   GET /api/auth/logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
  if (isApi) {
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  }
  res.redirect('/login');
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      const errorMsg = 'No user registered with this email';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(404).json({ success: false, error: errorMsg });
      }
      return res.render('auth/forgot-password', { pageTitle: 'Forgot Password', error: errorMsg });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set expiry (1 hour)
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    // Send email
    const resetUrl = `${req.protocol}://${req.get('host')}/reset-password/${resetToken}`;
    await sendPasswordResetEmail(user.email, user.name, resetUrl);

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, message: 'Password reset link sent to your email.' });
    }

    res.render('auth/forgot-password', {
      pageTitle: 'Forgot Password',
      success: 'A link has been sent to your email to reset your password.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      const errorMsg = 'Password reset token is invalid or has expired';
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(400).json({ success: false, error: errorMsg });
      }
      return res.render('auth/forgot-password', { pageTitle: 'Forgot Password', error: errorMsg });
    }

    // Update password (pre-save hook hashes this)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, message: 'Password reset successful. You can log in now.' });
    }

    res.render('auth/login', {
      pageTitle: 'Login',
      success: 'Password reset successful. Please login with your new password.'
    });
  } catch (error) {
    next(error);
  }
};
