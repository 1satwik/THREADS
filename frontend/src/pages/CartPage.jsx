import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './CartPage.css'

function CartPage() {
  const { cartItems, cartCount, cartTotal, updateQuantity, removeFromCart } = useCart()

  if (cartItems.length === 0) {
    return (
      <section className="cart cart--empty">
        <div className="cart__inner">
          <h1 className="cart__title">Your cart</h1>
          <p className="cart__empty-text">Your cart is empty.</p>
          <Link to="/shop" className="cart__cta">
            Continue Shopping
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="cart">
      <div className="cart__inner">
        <header className="cart__header">
          <h1 className="cart__title">Your cart</h1>
          <p className="cart__subtitle">
            {cartCount} {cartCount === 1 ? 'item' : 'items'} ready for checkout.
          </p>
        </header>

        <div className="cart__layout">
          <ul className="cart__list">
            {cartItems.map((item) => (
              <li key={`${item.id}-${item.size}`} className="cart__item">
                <Link to={`/product/${item.id}`} className="cart__media">
                  <img src={item.image} alt={item.name} />
                </Link>

                <div className="cart__details">
                  <div className="cart__meta">
                    <h2 className="cart__name">
                      <Link to={`/product/${item.id}`}>{item.name}</Link>
                    </h2>
                    <p className="cart__size">Size {item.size}</p>
                    <p className="cart__price">${item.price}</p>
                  </div>

                  <div className="cart__actions">
                    <div className="cart__quantity">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="cart__remove"
                      onClick={() => removeFromCart(item.id, item.size)}
                    >
                      Remove
                    </button>
                  </div>

                  <p className="cart__line-total">
                    ${item.price * item.quantity}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <aside className="cart__summary">
            <h2 className="cart__summary-title">Order summary</h2>
            <div className="cart__summary-row">
              <span>Subtotal</span>
              <span>${cartTotal}</span>
            </div>
            <p className="cart__summary-note">Shipping calculated at checkout.</p>
            <button type="button" className="cart__checkout" disabled>
              Checkout coming soon
            </button>
            <Link to="/shop" className="cart__continue">
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default CartPage
