import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <p className="footer__logo">THREADS</p>
          <p className="footer__tagline">
            Premium essentials crafted for modern life.
          </p>
        </div>

        <div className="footer__columns">
          <div className="footer__col">
            <p className="footer__heading">Shop</p>
            <Link to="/shop">New Arrivals</Link>
            <Link to="/shop?category=Men">Men</Link>
            <Link to="/shop?category=Women">Women</Link>
            <Link to="/shop?category=Accessories">Accessories</Link>
          </div>
          <div className="footer__col">
            <p className="footer__heading">Help</p>
            <a href="#">Contact</a>
            <a href="#">Shipping</a>
            <a href="#">Returns</a>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <p>&copy; {new Date().getFullYear()} THREADS. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
