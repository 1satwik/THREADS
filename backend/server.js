// server.js — The entry point for the entire backend.
//
// Think of this file as the "reception desk" of the server.
// It brings everything together:
//   1. Loads environment variables from .env
//   2. Connects to MongoDB
//   3. Creates the Express app with all middleware
//   4. Registers all API routes
//   5. Starts listening for incoming requests

const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const errorHandler = require('./middleware/errorHandler')

// ─── 1. Load environment variables ────────────────────────────────────────────
// This reads the .env file and makes all the values available via process.env
dotenv.config()

// ─── 2. Connect to MongoDB ────────────────────────────────────────────────────
connectDB()

// ─── 3. Create the Express application ───────────────────────────────────────
const app = express()

// ─── 4. Core Middleware ───────────────────────────────────────────────────────

// CORS: Allow requests from the React frontend
// Supports localhost, 127.0.0.1, alternative local dev ports (5173, 5174, etc.),
// and any custom CLIENT_URL specified in .env.
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean)

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (e.g. mobile apps, curl, Postman)
      if (!origin) return callback(null, true)

      // Allow if explicitly in whitelist or if matching any local dev host (localhost / 127.0.0.1 on any port)
      if (
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true)
      }

      callback(new Error(`CORS policy does not allow access from origin: ${origin}`))
    },
    credentials: true, // allows cookies/auth headers to be sent
  })
)

// JSON body parser: Lets us read req.body from incoming JSON requests
app.use(express.json())

// URL-encoded body parser: Handles form submissions
app.use(express.urlencoded({ extended: false }))

// ─── 5. API Routes ────────────────────────────────────────────────────────────

// Health-check endpoint — a simple way to confirm the server is alive.
// Visit http://localhost:5000/api/health in your browser or Postman to test it.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '✅ THREADS API is up and running.',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  })
})

// Auth routes (register / login) — mounted at /api/auth
app.use('/api/auth', authRoutes)

// Product routes (catalog & management) — mounted at /api/products
app.use('/api/products', productRoutes)

// Catch-all for any routes that don't exist
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// ─── 6. Global Error Handler ─────────────────────────────────────────────────
// MUST be registered AFTER all routes — Express identifies error-handling
// middleware by its 4 parameters: (err, req, res, next)
app.use(errorHandler)

// ─── 7. Start the Server ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 THREADS server running on http://localhost:${PORT}`)
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`)
  console.log(`   Health check: http://localhost:${PORT}/api/health`)
})
