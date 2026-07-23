const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to extract token from request
const getToken = (req) => {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

// Middleware to deserialize user from token (optional auth)
const deserializeUser = async (req, res, next) => {
  try {
    const token = getToken(req);
    if (!token) {
      req.user = null;
      res.locals.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_pratyush_quick_commerce_2026');
    const user = await User.findById(decoded.id).select('-password');

    if (user && user.active) {
      req.user = user;
      res.locals.user = user;
    } else {
      req.user = null;
      res.locals.user = null;
    }
    next();
  } catch (error) {
    req.user = null;
    res.locals.user = null;
    next();
  }
};

// Guard middleware - Must be logged in
const isAuthenticated = async (req, res, next) => {
  await deserializeUser(req, res, () => {
    if (!req.user) {
      const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
      if (isApi) {
        return res.status(401).json({ success: false, error: 'Not authorized, please log in' });
      }
      return res.redirect('/login');
    }
    next();
  });
};

// Guard middleware - Must not be logged in (e.g. login/register pages)
const isGuest = (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_pratyush_quick_commerce_2026');
      return res.redirect('/');
    } catch (e) {
      res.clearCookie('token');
    }
  }
  next();
};

// Role authorization guard
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
      if (isApi) {
        return res.status(403).json({ success: false, error: 'Forbidden: Access denied' });
      }
      return res.status(403).render('error', {
        pageTitle: 'Forbidden',
        statusCode: 403,
        message: 'You do not have permission to access this page.'
      });
    }
    next();
  };
};

module.exports = {
  deserializeUser,
  isAuthenticated,
  isGuest,
  authorizeRoles
};
