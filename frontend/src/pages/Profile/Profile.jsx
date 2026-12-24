/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { StoreContext } from '../../components/context/StoreContext'
import './Profile.css'

const Profile = ({ setShowLogin }) => {
  const { url, token, user, favorites, cartItems, loadUserProfile, logout } = useContext(StoreContext)
  const navigate = useNavigate()

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [status, setStatus] = useState({ type: '', message: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (token) {
      loadUserProfile(token)
    }
  }, [token])

  const handlePasswordChange = (event) => {
    setPasswords((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const submitPasswordChange = async (event) => {
    event.preventDefault()
    setStatus({ type: '', message: '' })

    if (passwords.newPassword.length < 8) {
      setStatus({ type: 'error', message: 'New password must be at least 8 characters.' })
      return
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match.' })
      return
    }

    setSaving(true)
    try {
      const response = await axios.post(
        `${url}/api/user/change-password`,
        {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
        { headers: { token } }
      )
      if (response.data.success) {
        setStatus({ type: 'success', message: response.data.message || 'Password updated successfully.' })
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        setStatus({ type: 'error', message: response.data.message || 'Could not update password.' })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.response?.data?.message || 'Cannot reach server. Please try again.',
      })
    } finally {
      setSaving(false)
    }
  }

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
        <div className="profile-main-col">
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

          <div className="profile-card">
            <p className="section-kicker">Security</p>
            <h2 className="profile-card-title">Change password</h2>
            <p className="profile-card-sub">
              Update your account password. Use at least 8 characters.
            </p>

            {status.message && (
              <div className={`profile-alert is-${status.type}`} role="alert">
                {status.message}
              </div>
            )}

            <form className="password-form" onSubmit={submitPasswordChange}>
              <label>
                Current password
                <input
                  type="password"
                  name="currentPassword"
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                />
              </label>
              <div className="password-row">
                <label>
                  New password
                  <input
                    type="password"
                    name="newPassword"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                  />
                </label>
                <label>
                  Confirm new password
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Re-enter new password"
                    minLength={8}
                    required
                  />
                </label>
              </div>
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Updating...' : 'Update password'} <span>↗</span>
              </button>
            </form>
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
