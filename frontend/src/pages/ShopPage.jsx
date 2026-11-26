import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import './ShopPage.css'

const categories = ['All', 'Men', 'Women', 'Accessories']
const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE = rawApiBase.replace(/\/+$/, '')

function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeCategory = searchParams.get('category') || 'All'
  const sortOrder = searchParams.get('sort') || 'default'
  const searchParam = searchParams.get('search') || ''

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState(searchParam)

  // Sync local search input if URL changes externally
  useEffect(() => {
    setSearchInput(searchParam)
  }, [searchParam])

  // Fetch products from backend whenever filters or search in URL change
  useEffect(() => {
    let isMounted = true
    setLoading(true)
    setError(null)

    const params = new URLSearchParams()
    if (activeCategory && activeCategory !== 'All') {
      params.append('category', activeCategory)
    }
    if (sortOrder && sortOrder !== 'default') {
      params.append('sort', sortOrder)
    }
    if (searchParam.trim()) {
      params.append('search', searchParam.trim())
    }

    const url = `${API_BASE}/products${params.toString() ? `?${params.toString()}` : ''}`

    fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load products.')
        }
        return res.json()
      })
      .then((data) => {
        if (isMounted) {
          setProducts(data.products || [])
          setLoading(false)
        }
      })
      .catch((err) => {
        if (isMounted) {
          let userMessage = err.message
          if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
            userMessage =
              'Unable to connect to the THREADS backend API at http://localhost:5000/api. Please ensure the backend is running (`npm run dev` in the backend folder).'
          }
          setError(userMessage)
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [activeCategory, sortOrder, searchParam])

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams)

    if (
      (key === 'category' && value === 'All') ||
      (key === 'sort' && value === 'default') ||
      (key === 'search' && !value)
    ) {
      next.delete(key)
    } else {
      next.set(key, value)
    }

    setSearchParams(next)
  }

  function handleSearchSubmit(e) {
    e.preventDefault()
    updateParam('search', searchInput.trim())
  }

  function handleClearSearch() {
    setSearchInput('')
    updateParam('search', '')
  }

  return (
    <section className="shop">
      <div className="shop__inner">
        <header className="shop__header">
          <h1 className="shop__title">Shop</h1>
          <p className="shop__subtitle">
            Browse the full THREADS collection across men, women, and accessories.
          </p>
        </header>

        <div className="shop__controls">
          <div className="shop__filters" role="group" aria-label="Filter by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`shop__filter${
                  activeCategory === category ? ' is-active' : ''
                }`}
                onClick={() => updateParam('category', category)}
              >
                {category}
              </button>
            ))}
          </div>

          <form className="shop__search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="shop__search-input"
              placeholder="Search collection..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search collection"
            />
            {searchInput && (
              <button
                type="button"
                className="shop__search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </form>

          <label className="shop__sort">
            <span className="shop__sort-label">Sort</span>
            <select
              value={sortOrder}
              onChange={(event) => updateParam('sort', event.target.value)}
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </label>
        </div>

        {/* Status display */}
        {loading ? (
          <div className="shop__loading">
            <p>Loading pieces…</p>
          </div>
        ) : error ? (
          <div className="shop__error">
            <p>{error}</p>
            <button
              type="button"
              className="shop__retry-btn"
              onClick={() => updateParam('category', activeCategory)}
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <p className="shop__count">
              {products.length} {products.length === 1 ? 'piece' : 'pieces'}
              {searchParam && ` matching "${searchParam}"`}
            </p>

            {products.length > 0 ? (
              <div className="shop__grid">
                {products.map((product) => (
                  <ProductCard key={product.id || product._id} product={product} />
                ))}
              </div>
            ) : (
              <p className="shop__empty">No pieces found matching your criteria.</p>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default ShopPage
