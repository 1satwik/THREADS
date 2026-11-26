// routes/productRoutes.js
//
// Defines API endpoints for product operations.
// Mounts at /api/products in server.js.
//
// Endpoints:
//   GET    /api/products       - Public (list & filter)
//   GET    /api/products/:id   - Public (single product)
//   POST   /api/products       - Admin only
//   PUT    /api/products/:id   - Admin only
//   DELETE /api/products/:id   - Admin only

const express = require('express')
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController')
const { protect } = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')

const router = express.Router()

router
  .route('/')
  .get(getProducts)
  .post(protect, adminMiddleware, createProduct)

router
  .route('/:id')
  .get(getProductById)
  .put(protect, adminMiddleware, updateProduct)
  .delete(protect, adminMiddleware, deleteProduct)

module.exports = router

