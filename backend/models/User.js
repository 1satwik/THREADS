// models/User.js
// This defines the "shape" of a user document in MongoDB.
// Mongoose uses this schema to validate data before saving it to the database.

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,           // removes leading/trailing whitespace
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,         // no two users can share the same email
      lowercase: true,      // always stored in lowercase
      trim: true,
      match: [
        /^\S+@\S+\.\S+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,        // IMPORTANT: never return password in queries by default
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps to every document
    timestamps: true,
  }
)

// ------------------------------------------------------------------
// Pre-save hook: hash the password before saving to the database.
// This runs automatically every time a user document is saved.
// We only re-hash if the password field was actually changed.
//
// NOTE: In Mongoose v9, async pre-hooks must NOT call next().
// Returning from the async function is enough to signal completion.
// ------------------------------------------------------------------
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return

  // 12 = work factor (higher = slower but more secure)
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
})

// ------------------------------------------------------------------
// Instance method: compare a plain-text password with the stored hash.
// Called during login to verify the user's password.
// ------------------------------------------------------------------
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model('User', userSchema)
