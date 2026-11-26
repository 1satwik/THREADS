// routes/authRoutes.js
//
// This file maps URL paths to controller functions.
// The server mounts this router at /api/auth (see server.js).
//
// Final URLs:
//   POST /api/auth/register  → create a new account
//   POST /api/auth/login     → log in with existing credentials
//   GET  /api/auth/me        → get the logged-in user's profile (protected)

const express = require('express')
const { register, login, getMe } = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', protect, getMe)   // protect runs first, then getMe

module.exports = router
