import { assets } from '../../assets/assets'
import './Header.css'

const Header = () => (
  <section className="hero page-container">
    <div className="hero-copy">
      <p className="section-kicker">Good food, no theatre</p>
      <h1>Make tonight<br /><em>worth sitting down for.</em></h1>
      <p className="hero-description">Thoughtful plates from independent kitchens, delivered while they are still at their best.</p>
      <div className="hero-actions"><a className="primary-button" href="#menu">Browse the menu <span>↘</span></a><span className="hero-note"><strong>35–45 min</strong><small>average delivery</small></span></div>
      <div className="hero-proof"><span>—</span> No minimum order <span>—</span> Packed with care</div>
    </div>
    <div className="hero-visual">
      <div className="hero-image-frame"><img src={assets.header_img} alt="A colourful bowl of fresh food" /></div>
      <div className="hero-stamp"><span>EST.</span><strong>2018</strong><span>LOCAL FIRST</span></div>
      <div className="hero-caption"><span>01</span><span>Seasonal kitchen picks</span></div>
    </div>
  </section>
)

export default Header
