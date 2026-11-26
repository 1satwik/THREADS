// models/Product.js
//
// Defines the MongoDB schema for products in the THREADS store.
// Includes virtuals for `id`, `image`, and `sizes` so that existing
// frontend components (which expect `product.id`, `product.image`, and `product.sizes`)
// work smoothly alongside the schema's canonical fields.

const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price must be a positive number'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
      enum: {
        values: ['Men', 'Women', 'Accessories', 'Footwear'],
        message: '{VALUE} is not a supported category',
      },
    },
    gender: {
      type: String,
      required: [true, 'Gender target is required'],
      enum: {
        values: ['Men', 'Women', 'Unisex'],
        message: '{VALUE} is not a valid gender option',
      },
      default: 'Unisex',
    },
    images: {
      type: [String],
      required: [true, 'At least one product image URL is required'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0
        },
        message: 'A product must have at least one image',
      },
    },
    availableSizes: {
      type: [String],
      default: ['S', 'M', 'L', 'XL'],
    },
    stock: {
      type: Number,
      required: [true, 'Product stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 10,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString()
        return ret
      },
    },
    toObject: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString()
        return ret
      },
    },
  }
)

// ------------------------------------------------------------------
// Virtuals for seamless frontend compatibility:
// `image` points to the primary (first) image in the `images` array.
// `sizes` aliases `availableSizes`.
// ------------------------------------------------------------------
productSchema.virtual('image').get(function () {
  return this.images && this.images.length > 0 ? this.images[0] : ''
})

productSchema.virtual('sizes').get(function () {
  return this.availableSizes
})

module.exports = mongoose.model('Product', productSchema)

