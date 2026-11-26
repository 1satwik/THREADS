// middleware/errorHandler.js
// A global error-handling middleware for Express.
//
// How it works:
// If ANY route or controller calls `next(error)`, Express skips all normal
// middleware and lands here. We format clean JSON error responses, including
// handling specific Mongoose validation and CastErrors gracefully.

function errorHandler(err, req, res, next) {
  let error = { ...err }
  error.message = err.message

  // Log the full error on the server for debugging
  console.error(`[Error] ${err.message}`)

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError') {
    error.message = 'Resource not found.'
    error.statusCode = 404
  }

  // Mongoose validation error (e.g., missing required fields, enum failure)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message)
    error.message = messages.join('. ')
    error.statusCode = 400
  }

  // Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    error.message = 'Duplicate field value entered.'
    error.statusCode = 409
  }

  const statusCode = error.statusCode || err.statusCode || 500

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

module.exports = errorHandler
