// scripts/makeAdmin.js
//
// Secure administrative tool to grant admin privileges to an existing user.
//
// Why this approach is secure:
//   1. Admin roles CANNOT be chosen or set during user registration (/api/auth/register).
//      The register API always defaults new users to 'customer'.
//   2. Admin status can only be granted directly via direct database access
//      or through this server-side script run by a database administrator / dev with server access.
//   3. This prevents privilege escalation vulnerabilities.
//
// Usage:
//   node scripts/makeAdmin.js <user-email>
//
// Example:
//   node scripts/makeAdmin.js admin@threads.com

const dotenv = require('dotenv')
const dns = require('dns')
const mongoose = require('mongoose')
const path = require('path')

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '../.env') })

// DNS workaround for Atlas SRV lookup
dns.setServers(['8.8.8.8', '8.8.4.4'])

const User = require('../models/User')

async function makeAdmin() {
  const email = process.argv[2]

  if (!email) {
    console.error('❌ Please provide a user email.')
    console.error('   Usage: node scripts/makeAdmin.js <user-email>')
    process.exit(1)
  }

  try {
    console.log(`Connecting to MongoDB...`)
    await mongoose.connect(process.env.MONGO_URI)

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      console.error(`❌ No user found with email: ${email}`)
      console.error(`   Please register this user account first on the website or via /api/auth/register.`)
      process.exit(1)
    }

    if (user.role === 'admin') {
      console.log(`ℹ️  User "${user.name}" (${user.email}) is already an admin.`)
      process.exit(0)
    }

    user.role = 'admin'
    await user.save()

    console.log(`✅ Success! User "${user.name}" (${user.email}) has been granted ADMIN privileges.`)
    await mongoose.disconnect()
    process.exit(0)
  } catch (error) {
    console.error(`❌ Error updating user:`, error.message)
    await mongoose.disconnect().catch(() => {})
    process.exit(1)
  }
}

makeAdmin()
