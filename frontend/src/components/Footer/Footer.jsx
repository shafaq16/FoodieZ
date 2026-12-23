import "./Footer.css";

const Footer = () => (
  <footer id="footer" className="footer">
    <div className="footer-inner page-container">
      <div className="footer-brand">
        <span className="brand-mark">Z</span>
        <h2>FoodieZ</h2>
        <p>Food with a point of view. Delivered with none of the fuss.</p>
      </div>
      <div className="footer-column">
        <p className="footer-label">Explore</p>
        <a href="/#menu">Menu</a>
        <a href="/#app-download">Our promise</a>
        <a href="/myorders">Your orders</a>
        <a
          href={import.meta.env.VITE_ADMIN_URL || "https://foodiez-admin-nu.vercel.app"}
          target="_blank"
          rel="noreferrer"
        >
          Admin dashboard ↗
        </a>
      </div>
      <div className="footer-column">
        <p className="footer-label">Say hello</p>
        <a href="mailto:hello@FoodieZ.food">hello@FoodieZ.food</a>
        <span>Mon–Sun, 11am–11pm</span>
        <span>Made for your neighbourhood</span>
      </div>
    </div>
    <div className="footer-bottom page-container">
      <span>© 2026 FoodieZ Food Co.</span>
      <span>Good taste, less noise.</span>
    </div>
  </footer>
);

export default Footer;
