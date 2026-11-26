import { Link } from 'react-router-dom'
import './ProductCard.css'

function ProductCard({ product }) {
  const productId = product.id || product._id
  const productImage = product.image || (product.images && product.images[0]) || ''
  const { name, price, category } = product

  return (
    <article className="product-card">
      <Link to={`/product/${productId}`} className="product-card__media">
        <img src={productImage} alt={name} loading="lazy" />
      </Link>
      <div className="product-card__body">
        <p className="product-card__category">{category}</p>
        <h3 className="product-card__name">
          <Link to={`/product/${productId}`}>{name}</Link>
        </h3>
        <p className="product-card__price">${price}</p>
      </div>
    </article>
  )
}

export default ProductCard
