/* eslint-disable react/prop-types */
import { assets } from "../../assets/assets";
import "./Navbar.css";
const Navbar = ({ theme, toggleTheme }) => (
  <header className="admin-navbar">
    <div className="admin-brand">
      <span className="admin-brand-mark">V</span>
      <div>
        <strong>FoodieZ</strong>
        <small>operations desk</small>
      </div>
    </div>
    <div className="admin-navbar-actions">
      <span className="admin-status">
        <i /> Kitchen online
      </span>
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
