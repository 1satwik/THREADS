import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Men', to: '/shop?category=Men' },
  { label: 'Women', to: '/shop?category=Women' },
]

function isLinkActive(label, to, pathname, search) {
  if (to === '/') return pathname === '/'
  if (label === 'Shop') return pathname === '/shop' && !new URLSearchParams(search).get('category')
  if (label === 'Men') return pathname === '/shop' && new URLSearchParams(search).get('category') === 'Men'
  if (label === 'Women') {
    return pathname === '/shop' && new URLSearchParams(search).get('category') === 'Women'
  }
  return false
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname, search } = useLocation()
  const { cartCount } = useCart()

  // Pull auth state and the logout function from AuthContext.
  // isAuthenticated → true when a user is logged in
  // user            → { id, name, email } of the logged-in user
  // logout          → clears the token and resets user to null
  const { isAuthenticated, user, logout } = useAuth()

  // Close the mobile menu then log out.
  // We don't need to redirect manually — the Navbar re-renders when
  // isAuthenticated flips to false, which is immediate.
  function handleLogout() {
    setMenuOpen(false)
    logout()
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link className="navbar__logo" to="/" onClick={() => setMenuOpen(false)}>
          THREADS
        </Link>

        <nav className={`navbar__nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={`navbar__link${
                isLinkActive(link.label, link.to, pathname, search) ? ' is-active' : ''
              }`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions">
          {/* ── Auth controls ────────────────────────────────────────────────
              Logged out → "Sign in" link
              Logged in  → user's first name + "Sign out" button

              We only use the FIRST word of the name (e.g. "Satwik" not
              "Satwik Sharma") so it fits neatly in the navbar on all screens. */}
          {isAuthenticated ? (
            <div className="navbar__user">
              <span className="navbar__user-name">
                {user.name.split(' ')[0]}
              </span>
              <button
                type="button"
                className="navbar__auth-btn"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="navbar__auth-btn"
              onClick={() => setMenuOpen(false)}
            >
              Sign in
            </Link>
          )}

          {/* ── Cart icon (unchanged) ── */}
          <Link
            to="/cart"
            className="navbar__cart"
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M6 6h15l-1.5 9h-12z" />
              <path d="M6 6l-1-3H2" />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            {cartCount > 0 ? <span className="navbar__cart-count">{cartCount}</span> : null}
          </Link>

          <button
            type="button"
            className={`navbar__toggle ${menuOpen ? 'is-open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
