/* eslint-disable react/prop-types */
import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useTheme } from "../context/ThemeContext";
import "./Navbar.css";

const Navbar = ({ setShowLogin }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { getTotalCartAmount, cartItems, token, setToken } =
    useContext(StoreContext);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);
  const isHome = location.pathname === "/";

  return (
    <header className="navbar-wrap">
      <div className="navbar page-container">
        <Link
          to="/"
          className="brand"
          aria-label="FoodieZ home"
          onClick={closeMenu}
        >
          <span className="brand-mark">Z</span>
          <span>
            <strong>FoodieZ</strong>
            <small>food, considered</small>
          </span>
        </Link>
        <button
          className="mobile-menu"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav
          className={`navbar-menu ${menuOpen ? "is-open" : ""}`}
          aria-label="Primary navigation"
        >
          <Link className={isHome ? "active" : ""} to="/" onClick={closeMenu}>
            Discover
          </Link>
          <a className={isHome ? "" : ""} href="/#menu" onClick={closeMenu}>
            Menu
          </a>
          <a href="/#app-download" onClick={closeMenu}>
            Our promise
          </a>
          <a href="#footer" onClick={closeMenu}>
            Contact
          </a>
        </nav>
        <div className="navbar-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            <span>{theme === "light" ? "☾" : "☼"}</span>
          </button>
          <Link className="cart-link" to="/cart" aria-label="View cart">
            <span className="cart-icon" aria-hidden="true">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </span>
            {getTotalCartAmount() > 0 && (
              <span className="cart-count">
                {Object.values(cartItems).reduce(
                  (sum, amount) => sum + amount,
                  0,
                )}
              </span>
            )}
          </Link>
          {!token ? (
            <button className="sign-in" onClick={() => setShowLogin(true)}>
              Sign in
            </button>
          ) : (
            <div className="profile-menu">
              <button
                className="profile-trigger"
                type="button"
                aria-label="Open account menu"
              >
                <span className="profile-initial">M</span>
                <span className="profile-chevron">⌄</span>
              </button>
              <div className="profile-dropdown">
                <button onClick={() => navigate("/myorders")}>
                  Your orders
                </button>
                <button onClick={logout}>Sign out</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
