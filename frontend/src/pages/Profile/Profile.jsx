/* eslint-disable react/prop-types */
import { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { StoreContext } from '../../components/context/StoreContext'
import './Profile.css'

const Profile = ({ setShowLogin }) => {
  const { token, user, favorites, cartItems, loadUserProfile, logout } = useContext(StoreContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (token) {
      loadUserProfile(token)
    }
  }, [token])

  const cartCount = Object.values(cartItems).reduce((sum, count) => sum + count, 0)
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'

  if (!token) {
    return (
      <section className="profile-page page-container">
        <div className="empty-state">
          <span className="empty-mark">○</span>
          <h2>Sign in to view your profile.</h2>
          <p>Keep your orders, saved favorites, and account details in one place.</p>
          <button className="primary-button" onClick={() => setShowLogin(true)}>
            Sign in <span>↗</span>
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="profile-page page-container">
      <div className="page-heading">
        <div>
          <p className="section-kicker">Your account</p>
          <h1 className="section-title">My Profile.</h1>
        </div>
        <button
          type="button"
          className="profile-logout-link"
          onClick={() => {
            logout()
            navigate('/')
          }}
        >
          Sign out
        </button>
      </div>

      <div className="profile-grid">
        <div className="profile-card">
          <div className="profile-hero">
            <span className="profile-avatar">{initial}</span>
            <div>
              <h2>{user?.name || 'FoodieZ Member'}</h2>
              <p>{user?.email || 'Email available after syncing with server'}</p>
            </div>
          </div>

          <div className="profile-stats">
            <button type="button" onClick={() => navigate('/myorders')}>
              <strong>Orders</strong>
              <span>Track and review history</span>
            </button>
            <button type="button" onClick={() => navigate('/favorites')}>
              <strong>{favorites.length} Favorites</strong>
              <span>Saved dishes you love</span>
            </button>
            <button type="button" onClick={() => navigate('/cart')}>
              <strong>{cartCount} In Cart</strong>
              <span>Ready for checkout</span>
            </button>
          </div>
        </div>

        <div className="profile-side-card">
          <p className="section-kicker">Quick links</p>
          <button type="button" onClick={() => navigate('/myorders')}>
            <span>Orders</span>
            <span>↗</span>
          </button>
          <button type="button" onClick={() => navigate('/favorites')}>
            <span>Favorites</span>
            <span>↗</span>
          </button>
          <button type="button" onClick={() => navigate('/#menu')}>
            <span>Browse menu</span>
            <span>↗</span>
          </button>
          <button
            type="button"
            className="is-danger"
            onClick={() => {
              logout()
              navigate('/')
            }}
          >
            <span>Sign out</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default Profile
