import { Link } from 'react-router-dom'
import './Hero.css'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=80'

function Hero() {
  return (
    <section className="hero" aria-label="Featured collection">
      <div className="hero__media" aria-hidden="true">
        <img src={HERO_IMAGE} alt="" className="hero__image" />
        <div className="hero__veil" />
      </div>

      <div className="hero__content">
        <p className="hero__brand">THREADS</p>
        <h1 className="hero__headline">Quiet luxury, made to last.</h1>
        <p className="hero__text">
          Timeless silhouettes in natural fabrics — designed for everyday elegance.
        </p>
        <Link className="hero__cta" to="/shop">
          Shop Now
        </Link>
      </div>
    </section>
  )
}

export default Hero
