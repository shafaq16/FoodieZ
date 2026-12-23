/* eslint-disable react/prop-types */
import { assets } from "../../assets/assets";
import "./Navbar.css";
const Navbar = ({ theme, toggleTheme }) => (
  <header className="admin-navbar">
    <div className="admin-brand">
      <span className="admin-brand-mark">Z</span>
      <div>
        <strong>FoodieZ</strong>
        <small>operations desk</small>
      </div>
    </div>
    <div className="admin-navbar-actions">
      <span className="admin-status">
        <i /> Kitchen online
      </span>
      <a
        href="https://foodie-z.vercel.app"
        target="_blank"
        rel="noreferrer"
        style={{ fontSize: "11px", fontWeight: 700, color: "var(--admin-accent)" }}
      >
        Storefront ↗
      </a>
      <button
        className="admin-theme"
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
      >
        {theme === "light" ? "☾" : "☼"}
      </button>
      <div className="admin-profile">
        <img src={assets.profile_image} alt="Admin profile" />
        <span>Admin</span>
      </div>
    </div>
  </header>
);
export default Navbar;
