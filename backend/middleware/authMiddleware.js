// middleware/authMiddleware.js
//
// This middleware "guards" protected routes.
// Any route that requires a logged-in user (e.g. checkout, profile)
// must pass through this middleware first.
//
// How it works:
//   1. The client sends a request with an Authorization header like:
//      Authorization: Bearer eyJhbGci...
//   2. We extract the token from that header.
//   3. We verify the token using our JWT_SECRET.
//   4. If valid, we attach the decoded user info to req.user and call next().
//   5. If invalid or missing, we return a 401 Unauthorized error.

const jwt = require('jsonwebtoken')
const User = require('../models/User')
const adminMiddleware = require('./adminMiddleware')

async function protect(req, res, next) {
  let token

  // Check if the Authorization header exists and starts with "Bearer "
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    // Extract the token part (everything after "Bearer ")
    token = req.headers.authorization.split(' ')[1]
  }

  // No token found — reject the request
  if (!token) {
    const error = new Error('You must be logged in to access this resource.')
    error.statusCode = 401
    return next(error)
  }

  try {
    // Verify the token — this throws an error if it's expired or tampered with
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Attach the user to the request object so downstream handlers can use it
    req.user = await User.findById(decoded.id)

    if (!req.user) {
      const error = new Error('The user belonging to this token no longer exists.')
      error.statusCode = 401
      return next(error)
    }

    next()
  } catch (error) {
    // jwt.verify throws JsonWebTokenError or TokenExpiredError
    const authError = new Error('Invalid or expired token. Please log in again.')
    authError.statusCode = 401
    next(authError)
  }
}

// ------------------------------------------------------------------
// Role-based authorization middleware
// Restricts access to specified roles (e.g., 'admin').
// Must be used AFTER protect middleware so req.user is populated.
// ------------------------------------------------------------------
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error('Forbidden: You do not have permission to perform this action.')
      error.statusCode = 403
      return next(error)
    }
    next()
  }
}

module.exports = {
  protect,
  authorize,
  admin: adminMiddleware,
  adminMiddleware,
}
