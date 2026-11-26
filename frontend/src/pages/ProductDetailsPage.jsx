import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './ProductDetailsPage.css'

const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE = rawApiBase.replace(/\/+$/, '')

function ProductDetailsPage() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    setSelectedSize('')
    setQuantity(1)
    setMessage('')
    setActiveImageIndex(0)
    setLoading(true)
    setError(null)

    let isMounted = true

    fetch(`${API_BASE}/products/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Product not found.')
        }
        return res.json()
      })
      .then((data) => {
        if (isMounted) {
          setProduct(data.product)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (isMounted) {
          let userMessage = err.message
          if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
            userMessage =
              'Unable to connect to the THREADS backend API at http://localhost:5000/api. Please ensure the backend is running.'
          }
          setError(userMessage || 'The piece you are looking for is unavailable.')
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [id])

  if (loading) {
    return (
      <section className="product-details product-details--empty">
        <div className="product-details__inner">
          <p>Loading piece details…</p>
        </div>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="product-details product-details--empty">
        <div className="product-details__inner">
          <h1>Product not found</h1>
          <p>{error || 'The piece you are looking for is unavailable.'}</p>
          <Link to="/shop" className="product-details__back">
            Back to Shop
          </Link>
        </div>
      </section>
    )
  }

  const sizes = product.availableSizes || product.sizes || []
  const images = (product.images && product.images.length > 0) ? product.images : [product.image]
  const currentImage = images[activeImageIndex] || product.image
  const isOutOfStock = product.stock === 0
  const maxPurchaseQuantity = Math.min(10, Math.max(1, product.stock || 1))

  function decreaseQuantity() {
    setQuantity((value) => Math.max(1, value - 1))
  }

  function increaseQuantity() {
    setQuantity((value) => Math.min(maxPurchaseQuantity, value + 1))
  }

  function handleAddToCart() {
    if (isOutOfStock) return

    if (sizes.length > 0 && !selectedSize) {
      setMessage('Please select a size.')
      return
    }

    addToCart({
      product: {
        id: product.id || product._id,
        name: product.name,
        price: product.price,
        image: currentImage,
      },
      size: selectedSize || 'One Size',
      quantity,
    })

    setMessage(
      `Added ${quantity} × ${product.name} ${selectedSize ? `(Size ${selectedSize}) ` : ''}to cart.`
    )
  }

  return (
    <section className="product-details">
      <div className="product-details__inner">
        <Link to="/shop" className="product-details__back">
          ← Back to Shop
        </Link>

        <div className="product-details__layout">
          <div className="product-details__media">
            <img src={currentImage} alt={product.name} />
          </div>

          <div className="product-details__info">
            <p className="product-details__category">
              {product.category} {product.gender && product.gender !== 'Unisex' ? `· ${product.gender}` : ''}
            </p>
            <h1 className="product-details__name">{product.name}</h1>
            <p className="product-details__price">${product.price}</p>
            <p className="product-details__description">{product.description}</p>

            {/* Sizes option */}
            {sizes.length > 0 && (
              <div className="product-details__option">
                <p className="product-details__label">Size</p>
                <div className="product-details__sizes" role="group" aria-label="Select size">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`product-details__size${
                        selectedSize === size ? ' is-active' : ''
                      }`}
                      onClick={() => {
                        setSelectedSize(size)
                        setMessage('')
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="product-details__option">
              <p className="product-details__label">Quantity</p>
              <div className="product-details__quantity">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  aria-label="Decrease quantity"
                  disabled={isOutOfStock}
                >
                  −
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={increaseQuantity}
                  aria-label="Increase quantity"
                  disabled={isOutOfStock || quantity >= maxPurchaseQuantity}
                >
                  +
                </button>
              </div>
            </div>

            {/* Stock indicator */}
            <p
              style={{
                fontSize: '0.82rem',
                marginBottom: '1rem',
                color: isOutOfStock ? '#8a3b2f' : product.stock <= 5 ? '#b8860b' : 'var(--ink-soft)',
                fontWeight: 500,
              }}
            >
              {isOutOfStock
                ? 'Out of stock'
                : product.stock <= 5
                ? `Only ${product.stock} remaining in stock`
                : 'In stock · Ready to ship'}
            </p>

            {/* Add to Cart button */}
            <button
              type="button"
              className="product-details__cart-btn"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              style={isOutOfStock ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
            >
              {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
            </button>

            {message ? (
              <p
                className={`product-details__message${
                  message.startsWith('Added') ? ' is-success' : ' is-error'
                }`}
                role="status"
              >
                {message}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductDetailsPage
