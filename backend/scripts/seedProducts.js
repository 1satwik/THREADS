// scripts/seedProducts.js
//
// Populates MongoDB with the initial THREADS product catalog.
// Run with: node scripts/seedProducts.js
// Or with:  npm run seed

const dotenv = require('dotenv')
const dns = require('dns')
const mongoose = require('mongoose')
const path = require('path')

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '../.env') })

// DNS workaround for Atlas SRV lookup
dns.setServers(['8.8.8.8', '8.8.4.4'])

const Product = require('../models/Product')

const initialProducts = [
  {
    name: 'Oversized Linen Shirt',
    price: 89,
    category: 'Women',
    gender: 'Women',
    featured: true,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 15,
    description:
      'A breezy oversized shirt in stonewashed linen. Soft structure with a relaxed collar and curved hem for everyday polish.',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b81?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Tailored Wool Coat',
    price: 248,
    category: 'Men',
    gender: 'Men',
    featured: true,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 10,
    description:
      'A sharply tailored coat in Italian wool blend. Clean lines, notch lapels, and a mid-weight drape for transitional weather.',
    images: [
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Silk Slip Dress',
    price: 162,
    category: 'Women',
    gender: 'Women',
    featured: true,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 12,
    description:
      'Bias-cut silk slip with a delicate sheen. Minimal straps and a fluid silhouette that moves from day to evening.',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Minimal Leather Boots',
    price: 198,
    category: 'Men',
    gender: 'Men',
    featured: true,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 8,
    description:
      'Hand-finished leather Chelsea boots with a low stacked heel and soft round toe. Built for lasting everyday wear.',
    images: [
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Merino Crew Knit',
    price: 118,
    category: 'Men',
    gender: 'Men',
    featured: false,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 20,
    description:
      'Fine-gauge merino crewneck with a clean finish. Lightweight warmth without bulk, in a timeless neutral tone.',
    images: [
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'High-Rise Wide Trousers',
    price: 134,
    category: 'Women',
    gender: 'Women',
    featured: false,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 14,
    description:
      'High-rise trousers with a soft wide leg and pressed crease. Tailored comfort for office days and weekends alike.',
    images: [
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Structured Leather Tote',
    price: 176,
    category: 'Accessories',
    gender: 'Unisex',
    featured: false,
    availableSizes: ['One Size'],
    stock: 18,
    description:
      'A structured tote in smooth leather with clean hardware. Spacious interior and a refined everyday profile.',
    images: [
      'https://images.unsplash.com/photo-1590874103328-eac38a67437a?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Gold Hoop Earrings',
    price: 64,
    category: 'Accessories',
    gender: 'Unisex',
    featured: false,
    availableSizes: ['One Size'],
    stock: 25,
    description:
      'Polished gold-tone hoops with a medium diameter. Lightweight enough for all-day wear, bold enough to finish a look.',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Relaxed Cotton Tee',
    price: 48,
    category: 'Men',
    gender: 'Men',
    featured: false,
    availableSizes: ['S', 'M', 'L', 'XL'],
    stock: 30,
    description:
      'Organic cotton tee with a slightly boxy fit and softened collar. An elevated staple for layering or wearing alone.',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    name: 'Cashmere Wrap Scarf',
    price: 96,
    category: 'Accessories',
    gender: 'Unisex',
    featured: false,
    availableSizes: ['One Size'],
    stock: 16,
    description:
      'Feather-light cashmere wrap in a generous length. Soft hand-feel with raw edges for an understated finish.',
    images: [
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80',
    ],
  },
]

async function seedProducts() {
  try {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected!')

    // Check if products already exist
    const count = await Product.countDocuments()
    if (count > 0 && !process.argv.includes('--force')) {
      console.log(`ℹ️  Found ${count} existing products in database.`)
      console.log('   Use `node scripts/seedProducts.js --force` if you wish to wipe and reseed.')
      process.exit(0)
    }

    if (process.argv.includes('--force')) {
      console.log('Clearing existing products...')
      await Product.deleteMany({})
    }

    console.log(`Inserting ${initialProducts.length} curated THREADS products...`)
    await Product.insertMany(initialProducts)

    console.log('✅ Catalog successfully seeded into MongoDB Atlas!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error.message)
    process.exit(1)
  }
}

seedProducts()
