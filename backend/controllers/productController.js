// controllers/productController.js
//
// Handles CRUD operations for Products in THREADS.
//
// Public routes:
//   GET /api/products       - list products with search, category filtering & sorting
//   GET /api/products/:id   - fetch a single product by ID
//
// Admin-only routes:
//   POST   /api/products    - create a new product
//   PUT    /api/products/:id - update an existing product
//   DELETE /api/products/:id - delete a product

const mongoose = require('mongoose')
const Product = require('../models/Product')

// ─── GET /api/products ────────────────────────────────────────────────────────
// Fetches products with optional filtering by category, search keyword, and sorting.
async function getProducts(req, res, next) {
  try {
    const { category, search, gender, featured, sort } = req.query

    // 1. Build query filters
    const query = {}

    // Filter by category (ignore 'All')
    if (category && category !== 'All') {
      query.category = category
    }

    // Filter by gender
    if (gender && gender !== 'All') {
      query.gender = gender
    }

    // Filter by featured flag
    if (featured === 'true') {
      query.featured = true
    }

    // Keyword search in name and description
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i')
      query.$or = [{ name: regex }, { description: regex }]
    }

    // 2. Build sorting criteria
    let sortOption = { featured: -1, createdAt: -1 } // default

    if (sort === 'price-asc') {
      sortOption = { price: 1 }
    } else if (sort === 'price-desc') {
      sortOption = { price: -1 }
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 }
    }

    // 3. Execute query
    const products = await Product.find(query).sort(sortOption)

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    })
  } catch (error) {
    next(error)
  }
}

// ─── GET /api/products/:id ────────────────────────────────────────────────────
// Returns a single product by MongoDB _id.
async function getProductById(req, res, next) {
  try {
    const { id } = req.params

    // Validate ID format before querying MongoDB
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Product not found.')
      error.statusCode = 404
      return next(error)
    }

    const product = await Product.findById(id)

    if (!product) {
      const error = new Error('Product not found.')
      error.statusCode = 404
      return next(error)
    }

    res.status(200).json({
      success: true,
      product,
    })
  } catch (error) {
    next(error)
  }
}

// ─── POST /api/products (Admin only) ──────────────────────────────────────────
// Creates a new product document.
async function createProduct(req, res, next) {
  try {
    const {
      name,
      description,
      price,
      category,
      gender = 'Unisex',
      images,
      image,
      availableSizes,
      sizes,
      stock = 10,
      featured = false,
    } = req.body

    // Basic validation
    if (!name || !description || price === undefined || !category) {
      const error = new Error('Please provide name, description, price, and category.')
      error.statusCode = 400
      return next(error)
    }

    // Normalize images: allow single `image` string or array `images`
    let imageList = []
    if (Array.isArray(images) && images.length > 0) {
      imageList = images
    } else if (typeof image === 'string' && image.trim()) {
      imageList = [image.trim()]
    }

    if (imageList.length === 0) {
      const error = new Error('At least one product image is required.')
      error.statusCode = 400
      return next(error)
    }

    // Normalize sizes: allow `availableSizes` or `sizes`
    const sizeList = availableSizes || sizes || ['S', 'M', 'L', 'XL']

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category: category.trim(),
      gender,
      images: imageList,
      availableSizes: Array.isArray(sizeList) ? sizeList : [sizeList],
      stock: Number(stock),
      featured: Boolean(featured),
    })

    res.status(201).json({
      success: true,
      product,
    })
  } catch (error) {
    next(error)
  }
}

// ─── PUT /api/products/:id (Admin only) ───────────────────────────────────────
// Updates an existing product.
async function updateProduct(req, res, next) {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Product not found.')
      error.statusCode = 404
      return next(error)
    }

    const updateData = { ...req.body }

    // Normalize images if provided as single `image`
    if (updateData.image && (!updateData.images || updateData.images.length === 0)) {
      updateData.images = [updateData.image]
    }

    // Normalize sizes if provided as `sizes`
    if (updateData.sizes && !updateData.availableSizes) {
      updateData.availableSizes = updateData.sizes
    }

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })

    if (!product) {
      const error = new Error('Product not found.')
      error.statusCode = 404
      return next(error)
    }

    res.status(200).json({
      success: true,
      product,
    })
  } catch (error) {
    next(error)
  }
}

// ─── DELETE /api/products/:id (Admin only) ────────────────────────────────────
// Permanently removes a product by ID.
async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Product not found.')
      error.statusCode = 404
      return next(error)
    }

    const product = await Product.findByIdAndDelete(id)

    if (!product) {
      const error = new Error('Product not found.')
      error.statusCode = 404
      return next(error)
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
}

