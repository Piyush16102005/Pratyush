const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
    return res.status(statusCode).json({
      success: false,
      error: message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
  
  res.status(statusCode).render('error', {
    pageTitle: 'Error',
    message,
    statusCode,
    user: req.user || null,
    path: req.originalUrl
  });
};

const notFound = (req, res, next) => {
  const err = new Error(`Page Not Found - ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

module.exports = {
  errorHandler,
  notFound
};
