import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './AdminDashboard.css'

const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE = rawApiBase.replace(/\/+$/, '')
const PRODUCT_CATEGORIES = ['Men', 'Women', 'Accessories', 'Footwear']
const PRODUCT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const initialProductForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  availableSizes: ['S', 'M', 'L', 'XL'],
  stock: '10',
}
const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function AdminDashboard() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [isAddingProduct, setIsAddingProduct] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [productForm, setProductForm] = useState(initialProductForm)
  const [submitting, setSubmitting] = useState(false)
  const [deletingProductId, setDeletingProductId] = useState(null)
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        const response = await fetch(`${API_BASE}/products`, {
          signal: controller.signal,
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load products.')
        }

        if (!Array.isArray(data.products)) {
          throw new Error('The product list could not be read.')
        }

        setProducts(data.products)
      } catch (requestError) {
        if (requestError.name === 'AbortError') return

        setError(
          requestError.message === 'Failed to fetch'
            ? 'Unable to connect to the THREADS product service. Please try again.'
            : requestError.message
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [refreshKey])

  function refreshProducts() {
    setLoading(true)
    setError('')
    setRefreshKey((key) => key + 1)
  }

  function updateProductForm(event) {
    const { name, value } = event.target
    setProductForm((current) => ({ ...current, [name]: value }))
  }

  function toggleSize(size) {
    setProductForm((current) => ({
      ...current,
      availableSizes: current.availableSizes.includes(size)
        ? current.availableSizes.filter((selectedSize) => selectedSize !== size)
        : [...current.availableSizes, size],
    }))
  }

  function openProductForm() {
    setProductForm(initialProductForm)
    setEditingProductId(null)
    setFormError('')
    setActionError('')
    setNotice('')
    setIsAddingProduct(true)
  }

  function openEditProductForm(product) {
    const sizes = Array.isArray(product.availableSizes)
      ? product.availableSizes
      : Array.isArray(product.sizes)
        ? product.sizes
        : []

    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price === undefined || product.price === null
        ? ''
        : String(product.price),
      category: product.category || '',
      image: product.image || product.images?.[0] || '',
      availableSizes: sizes,
      stock: product.stock === undefined || product.stock === null
        ? ''
        : String(product.stock),
    })
    setEditingProductId(product.id || product._id)
    setIsAddingProduct(false)
    setFormError('')
    setActionError('')
    setNotice('')
  }

  function cancelProductForm() {
    setIsAddingProduct(false)
    setEditingProductId(null)
    setFormError('')
    setProductForm(initialProductForm)
  }

  async function saveProduct(event) {
    event.preventDefault()
    setFormError('')
    setNotice('')

    const price = Number(productForm.price)
    const stock = Number(productForm.stock)

    if (
      !productForm.name.trim() ||
      !productForm.description.trim() ||
      !productForm.category ||
      !productForm.image.trim() ||
      productForm.price.trim() === '' ||
      productForm.stock.trim() === ''
    ) {
      setFormError('Please complete all required fields.')
      return
    }

    if (!Number.isFinite(price) || price < 0) {
      setFormError('Enter a valid price of zero or more.')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Enter a whole-number stock quantity of zero or more.')
      return
    }

    if (!token) {
      setFormError('Your admin session could not be verified. Please sign in again.')
      return
    }

    setSubmitting(true)
    const isEditing = Boolean(editingProductId)

    try {
      const endpoint = isEditing
        ? `${API_BASE}/products/${editingProductId}`
        : `${API_BASE}/products`
      const response = await fetch(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: productForm.name.trim(),
          description: productForm.description.trim(),
          price,
          category: productForm.category,
          image: productForm.image.trim(),
          availableSizes: productForm.availableSizes,
          stock,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || `Unable to ${isEditing ? 'update' : 'create'} the product.`)
      }

      setIsAddingProduct(false)
      setEditingProductId(null)
      setProductForm(initialProductForm)
      setNotice(isEditing ? 'Product updated successfully.' : 'Product added successfully.')
      refreshProducts()
    } catch (requestError) {
      setFormError(
        requestError.message === 'Failed to fetch'
          ? 'Unable to connect to the THREADS product service. Please try again.'
          : requestError.message
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    const productId = product.id || product._id
    if (!productId) {
      setActionError('This product cannot be deleted because it has no valid ID.')
      return
    }

    if (!token) {
      setActionError('Your admin session could not be verified. Please sign in again.')
      return
    }

    setDeletingProductId(productId)
    setActionError('')
    setNotice('')

    try {
      const response = await fetch(`${API_BASE}/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete the product.')
      }

      setNotice(data.message || `${product.name} deleted successfully.`)
      refreshProducts()
    } catch (requestError) {
      setActionError(
        requestError.message === 'Failed to fetch'
          ? 'Unable to connect to the THREADS product service. Please try again.'
          : requestError.message
      )
    } finally {
      setDeletingProductId(null)
    }
  }

  return (
    <section className="admin-dashboard">
      <div className="admin-dashboard__inner">
        <header className="admin-dashboard__header">
          <div>
            <p className="admin-dashboard__eyebrow">THREADS / ADMINISTRATION</p>
            <h1 className="admin-dashboard__title">Product catalogue</h1>
            <p className="admin-dashboard__subtitle">
              A clear view of every piece currently in the store.
            </p>
          </div>
          <div className="admin-dashboard__actions">
            <button
              className="admin-dashboard__add"
              type="button"
              onClick={openProductForm}
              disabled={
                isAddingProduct ||
                Boolean(editingProductId) ||
                Boolean(deletingProductId)
              }
            >
              Add product
            </button>
            <button
              className="admin-dashboard__refresh"
              type="button"
              onClick={refreshProducts}
              disabled={loading}
            >
              <span aria-hidden="true">↻</span>
              {loading ? 'Refreshing' : 'Refresh'}
            </button>
          </div>
        </header>

        {notice && (
          <p className="admin-dashboard__notice" role="status">
            {notice}
          </p>
        )}
        {actionError && (
          <p className="admin-dashboard__action-error" role="alert">
            {actionError}
          </p>
        )}

        {(isAddingProduct || editingProductId) && (
          <form className="admin-dashboard__form" onSubmit={saveProduct}>
            <div className="admin-dashboard__form-heading">
              <div>
                <p className="admin-dashboard__eyebrow">
                  {editingProductId ? 'UPDATE LISTING' : 'NEW LISTING'}
                </p>
                <h2>{editingProductId ? 'Edit product' : 'Add a product'}</h2>
              </div>
              <p>Fields marked with * are required.</p>
            </div>

            {formError && (
              <p className="admin-dashboard__form-message" role="alert">
                {formError}
              </p>
            )}

            <div className="admin-dashboard__form-grid">
              <label className="admin-dashboard__field">
                <span>Product name *</span>
                <input
                  name="name"
                  value={productForm.name}
                  onChange={updateProductForm}
                  maxLength={120}
                  required
                />
              </label>

              <label className="admin-dashboard__field">
                <span>Category *</span>
                <select
                  name="category"
                  value={productForm.category}
                  onChange={updateProductForm}
                  required
                >
                  <option value="" disabled>Select a category</option>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label className="admin-dashboard__field admin-dashboard__field--wide">
                <span>Description *</span>
                <textarea
                  name="description"
                  value={productForm.description}
                  onChange={updateProductForm}
                  rows={4}
                  required
                />
              </label>

              <label className="admin-dashboard__field">
                <span>Price (USD) *</span>
                <input
                  name="price"
                  type="number"
                  value={productForm.price}
                  onChange={updateProductForm}
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label className="admin-dashboard__field">
                <span>Stock quantity *</span>
                <input
                  name="stock"
                  type="number"
                  value={productForm.stock}
                  onChange={updateProductForm}
                  min="0"
                  step="1"
                  required
                />
              </label>

              <label className="admin-dashboard__field admin-dashboard__field--wide">
                <span>Image URL *</span>
                <input
                  name="image"
                  type="url"
                  value={productForm.image}
                  onChange={updateProductForm}
                  placeholder="https://"
                  required
                />
              </label>

              <fieldset className="admin-dashboard__field admin-dashboard__field--wide admin-dashboard__size-field">
                <legend>Available sizes</legend>
                <div className="admin-dashboard__size-options">
                  {[...new Set([...PRODUCT_SIZES, ...productForm.availableSizes])].map((size) => (
                    <label key={size} className="admin-dashboard__size-option">
                      <input
                        type="checkbox"
                        checked={productForm.availableSizes.includes(size)}
                        onChange={() => toggleSize(size)}
                      />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="admin-dashboard__form-actions">
              <button
                className="admin-dashboard__cancel"
                type="button"
                onClick={cancelProductForm}
                disabled={submitting}
              >
                Cancel
              </button>
              <button className="admin-dashboard__submit" type="submit" disabled={submitting}>
                {submitting
                  ? (editingProductId ? 'Saving changes…' : 'Adding product…')
                  : (editingProductId ? 'Save changes' : 'Create product')}
              </button>
            </div>
          </form>
        )}

        <div className="admin-dashboard__summary" aria-live="polite">
          <span>PRODUCTS</span>
          <strong>{loading ? '—' : products.length}</strong>
        </div>

        {loading ? (
          <div className="admin-dashboard__state" role="status">
            <span className="admin-dashboard__state-mark" aria-hidden="true" />
            <p>Loading the product catalogue…</p>
          </div>
        ) : error ? (
          <div className="admin-dashboard__state admin-dashboard__state--error" role="alert">
            <p className="admin-dashboard__state-title">Catalogue unavailable</p>
            <p>{error}</p>
            <button
              className="admin-dashboard__retry"
              type="button"
              onClick={refreshProducts}
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="admin-dashboard__state">
            <p className="admin-dashboard__state-title">No products yet</p>
            <p>Products will appear here once they are added to the store.</p>
          </div>
        ) : (
          <div className="admin-dashboard__table-wrap">
            <table className="admin-dashboard__table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Available sizes</th>
                  <th scope="col">Stock</th>
                  <th scope="col">
                    <span className="admin-dashboard__visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => {
                  const image = product.image || product.images?.[0]
                  const sizes = Array.isArray(product.availableSizes)
                    ? product.availableSizes
                    : Array.isArray(product.sizes)
                      ? product.sizes
                      : []
                  const productKey = product.id || product._id || `${product.name}-${index}`

                  return (
                    <tr key={productKey}>
                      <td>
                        <div className="admin-dashboard__product">
                          <div className="admin-dashboard__image">
                            {image ? (
                              <img src={image} alt="" loading="lazy" />
                            ) : (
                              <span>No image</span>
                            )}
                          </div>
                          <span className="admin-dashboard__product-name">
                            {product.name || 'Untitled product'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="admin-dashboard__category">
                          {product.category || '—'}
                        </span>
                      </td>
                      <td className="admin-dashboard__price">
                        {typeof product.price === 'number'
                          ? priceFormatter.format(product.price)
                          : '—'}
                      </td>
                      <td>
                        {sizes.length ? (
                          <div className="admin-dashboard__sizes">
                            {sizes.map((size) => (
                              <span key={size}>{size}</span>
                            ))}
                          </div>
                        ) : (
                          <span className="admin-dashboard__muted">—</span>
                        )}
                      </td>
                      <td>
                        {typeof product.stock === 'number' ? (
                          <span
                            className={`admin-dashboard__stock${
                              product.stock === 0 ? ' is-out' : ''
                            }`}
                          >
                            {product.stock} {product.stock === 1 ? 'unit' : 'units'}
                          </span>
                        ) : (
                          <span className="admin-dashboard__muted">—</span>
                        )}
                      </td>
                      <td>
                        <div className="admin-dashboard__row-actions">
                          <button
                            className="admin-dashboard__edit"
                            type="button"
                            onClick={() => openEditProductForm(product)}
                            disabled={
                              isAddingProduct ||
                              Boolean(editingProductId) ||
                              Boolean(deletingProductId)
                            }
                            aria-label={`Edit ${product.name || 'product'}`}
                          >
                            Edit
                          </button>
                          <button
                            className="admin-dashboard__delete"
                            type="button"
                            onClick={() => deleteProduct(product)}
                            disabled={
                              isAddingProduct ||
                              Boolean(editingProductId) ||
                              Boolean(deletingProductId)
                            }
                            aria-label={`Delete ${product.name || 'product'}`}
                          >
                            {deletingProductId === (product.id || product._id)
                              ? 'Deleting…'
                              : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default AdminDashboard
