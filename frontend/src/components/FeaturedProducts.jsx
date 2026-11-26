import { useEffect, useState } from 'react'
import ProductCard from './ProductCard'
import './FeaturedProducts.css'

const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE = rawApiBase.replace(/\/+$/, '')

function FeaturedProducts() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    fetch(`${API_BASE}/products?featured=true`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load featured products')
        return res.json()
      })
      .then((data) => {
        if (isMounted) {
          setFeatured(data.products || [])
          setLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  if (!loading && featured.length === 0) {
    return null
  }

  return (
    <section className="featured" id="featured">
      <div className="featured__inner">
        <header className="featured__header">
          <h2 className="featured__title">Featured pieces</h2>
          <p className="featured__subtitle">
            A curated edit of essentials for the season ahead.
          </p>
        </header>

        <div className="featured__grid">
          {featured.map((product) => (
            <ProductCard key={product.id || product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
