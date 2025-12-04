/**
 * Error Handling Middleware
 * ------------------------
 * Catches errors from routes and controllers and returns a structured JSON response.
 */

const errorHandler = (err, req, res, next) => {
  // Log error stack to console (useful for debugging)
  console.error(err.stack);

  // Set default status code and message
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Send JSON response
  res.status(statusCode).json({
    success: false,
    error: message,
  });
};

module.exports = errorHandler;
