// middleware/adminMiddleware.js
//
// Standalone admin authorization middleware.
// Verifies that the authenticated user has the 'admin' role.
//
// IMPORTANT: This middleware must always be placed AFTER `protect`
// (e.g., router.post('/', protect, adminMiddleware, ...))
// because `protect` verifies the JWT and attaches `req.user`.

function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    const error = new Error('Forbidden: You do not have permission to perform this action.')
    error.statusCode = 403 // 403 Forbidden
    return next(error)
  }

  next()
}

module.exports = adminMiddleware

