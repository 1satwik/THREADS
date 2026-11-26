// config/db.js
// This file is responsible for connecting to MongoDB using Mongoose.
// We call this function once when the server starts.

const mongoose = require('mongoose')
const dns = require('dns')

// Node.js on this machine uses 127.0.0.1 as its DNS resolver by default.
// That local stub resolver does not support MongoDB's SRV record lookups.
// nslookup works because it queries 8.8.8.8 directly, bypassing Node's resolver.
// This override tells Node.js to use Google's public DNS for all lookups,
// which correctly resolves the _mongodb._tcp SRV records that Atlas requires.
dns.setServers(['8.8.8.8', '8.8.4.4'])

async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)
    console.log(`✅ MongoDB connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`)
    // Exit the process with failure code so the server doesn't run without a DB
    process.exit(1)
  }
}

module.exports = connectDB
