// controllers/authController.js
//
// This file contains the actual business logic for authentication.
// Think of a controller as the "brain" behind each API route.
//
// Register flow: validate input → check for duplicate email → save user → send token
// Login flow:    validate input → find user → verify password → send token

const jwt = require('jsonwebtoken')
const User = require('../models/User')

// ─── Helper: create a signed JWT token ───────────────────────────────────────
// A JWT (JSON Web Token) is a small, signed string that proves who the user is.
// The server signs it with JWT_SECRET; the client sends it back on every request.
function signToken(userId) {
  return jwt.sign(
    { id: userId },                          // payload: what we embed in the token
    process.env.JWT_SECRET,                  // secret key used to sign the token
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } // token expires after 7 days
  )
}

// ─── Helper: send a token response ───────────────────────────────────────────
// Builds the standard response object we send after register or login.
// We never include the password — the User model has `select: false` on it,
// so it is automatically excluded from any query result.
function sendTokenResponse(user, statusCode, res) {
  const token = signToken(user._id)

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'customer',
    },
  })
}

// ─── POST /api/auth/register ──────────────────────────────────────────────────
// Creates a brand-new user account.
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body

    // 1. Basic input validation — make sure nothing is missing
    if (!name || !email || !password) {
      const error = new Error('Please provide your name, email and password.')
      error.statusCode = 400
      return next(error)
    }

    // 2. Password length check
    if (password.length < 6) {
      const error = new Error('Password must be at least 6 characters.')
      error.statusCode = 400
      return next(error)
    }

    // 3. Check if a user with this email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() })
    if (existingUser) {
      const error = new Error('An account with this email already exists.')
      error.statusCode = 409 // 409 Conflict
      return next(error)
    }

    // 4. Create the user — the User model's pre-save hook automatically hashes
    //    the password before it is written to the database (see models/User.js)
    const user = await User.create({ name: name.trim(), email, password })

    // 5. Send back the token and safe user info (no password)
    sendTokenResponse(user, 201, res)
  } catch (error) {
    next(error)
  }
}

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
// Verifies existing credentials and issues a new token.
async function login(req, res, next) {
  try {
    const { email, password } = req.body

    // 1. Both fields are required
    if (!email || !password) {
      const error = new Error('Please provide your email and password.')
      error.statusCode = 400
      return next(error)
    }

    // 2. Find the user by email.
    //    We use .select('+password') because the schema hides password by default.
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')

    // 3. User not found OR password is wrong — same generic message for security
    //    (never tell an attacker which one failed)
    if (!user) {
      const error = new Error('Invalid email or password.')
      error.statusCode = 401
      return next(error)
    }

    // 4. Compare the plain-text password against the stored hash
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      const error = new Error('Invalid email or password.')
      error.statusCode = 401
      return next(error)
    }

    // 5. Credentials are valid — send token
    sendTokenResponse(user, 200, res)
  } catch (error) {
    next(error)
  }
}

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
// Returns the currently logged-in user's profile.
// Protected by the authMiddleware — only reachable with a valid token.
async function getMe(req, res, next) {
  try {
    // req.user is set by authMiddleware after verifying the token
    const user = await User.findById(req.user.id)
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'customer',
      },
    })
  } catch (error) {
    next(error)
  }
}

module.exports = { register, login, getMe }
