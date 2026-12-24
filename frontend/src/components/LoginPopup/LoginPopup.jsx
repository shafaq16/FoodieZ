/* eslint-disable react/prop-types */
import { useContext, useState } from 'react'
import axios from 'axios'
import { StoreContext } from '../context/StoreContext'
import './LoginPopup.css'

const LoginPopup = ({ setShowLogin }) => {
  const { url, setToken, setUser, loadUserProfile } = useContext(StoreContext)
  // Modes: 'Login' | 'Sign Up' | 'Forgot' | 'Reset'
  const [currentState, setCurrentState] = useState('Login')
  const [data, setData] = useState({
    name: '',
    email: '',
    password: '',
    resetCode: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [feedback, setFeedback] = useState({ type: '', message: '' })
  const [demoCode, setDemoCode] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const switchMode = (nextMode) => {
    setCurrentState(nextMode)
    setFeedback({ type: '', message: '' })
    if (nextMode !== 'Reset') setDemoCode('')
  }

  const onChangeHandler = (event) =>
    setData((current) => ({ ...current, [event.target.name]: event.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setFeedback({ type: '', message: '' })
    setSubmitting(true)

    try {
      if (currentState === 'Login' || currentState === 'Sign Up') {
        const response = await axios.post(
          `${url}/api/user/${currentState === 'Login' ? 'login' : 'register'}`,
          { name: data.name, email: data.email, password: data.password }
        )
        if (response.data.success) {
          setToken(response.data.token)
          localStorage.setItem('token', response.data.token)
          if (response.data.user) {
            const profile = { name: response.data.user.name, email: response.data.user.email }
            setUser(profile)
            localStorage.setItem('user', JSON.stringify(profile))
            if (Array.isArray(response.data.user.favorites)) {
              localStorage.setItem('foodiez-favorites', JSON.stringify(response.data.user.favorites))
            }
          }
          loadUserProfile(response.data.token)
          setShowLogin(false)
        } else {
          setFeedback({ type: 'error', message: response.data.message || 'Authentication failed.' })
        }
      } else if (currentState === 'Forgot') {
        const response = await axios.post(`${url}/api/user/forgot-password`, {
          email: data.email,
        })
        if (response.data.success) {
          setDemoCode(response.data.emailPreview ? response.data.resetCode : '')
          setCurrentState('Reset')
          setFeedback({
            type: 'success',
            message: response.data.emailPreview
              ? 'Demo mode: your 6-digit reset code is shown below (expires in 15 min).'
              : 'Reset code sent! Check your email inbox.',
          })
        } else {
          setFeedback({ type: 'error', message: response.data.message || 'Could not request reset code.' })
        }
      } else if (currentState === 'Reset') {
        if (data.newPassword.length < 8) {
          setFeedback({ type: 'error', message: 'New password must be at least 8 characters.' })
          setSubmitting(false)
          return
        }
        if (data.newPassword !== data.confirmPassword) {
          setFeedback({ type: 'error', message: 'Passwords do not match.' })
          setSubmitting(false)
          return
        }
        const response = await axios.post(`${url}/api/user/reset-password`, {
          email: data.email,
          resetCode: data.resetCode,
          newPassword: data.newPassword,
        })
        if (response.data.success) {
          setDemoCode('')
          setData((current) => ({
            ...current,
            password: '',
            resetCode: '',
            newPassword: '',
            confirmPassword: '',
          }))
          setCurrentState('Login')
          setFeedback({
            type: 'success',
            message: response.data.message || 'Password reset successfully. Please sign in.',
          })
        } else {
          setFeedback({ type: 'error', message: response.data.message || 'Invalid or expired reset code.' })
        }
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        (error.request
          ? 'Cannot reach the server. Please check that the backend is deployed and VITE_API_URL is configured.'
          : 'We could not complete that request.')
      setFeedback({ type: 'error', message })
    } finally {
      setSubmitting(false)
    }
  }

  const heading = {
    Login: 'Good to see you.',
    'Sign Up': 'Make yourself at home.',
    Forgot: 'Forgot your password?',
    Reset: 'Set a new password.',
  }[currentState]

  const intro = {
    Login: 'Sign in to keep your favourites close.',
    'Sign Up': 'Create an account for a faster next order.',
    Forgot: 'Enter your registered email to get a 6-digit reset code.',
    Reset: `Enter the reset code for ${data.email} and choose a new password.`,
  }[currentState]

  const submitLabel = {
    Login: submitting ? 'Signing in...' : 'Sign in',
    'Sign Up': submitting ? 'Creating...' : 'Create account',
    Forgot: submitting ? 'Sending...' : 'Get reset code',
    Reset: submitting ? 'Resetting...' : 'Reset password',
  }[currentState]

  return (
    <div
      className="login-popup"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && setShowLogin(false)}
    >
      <form onSubmit={onSubmit} className="login-popup-container">
        <button
          className="popup-close"
          type="button"
          onClick={() => setShowLogin(false)}
          aria-label="Close"
        >
          ×
        </button>
        <p className="section-kicker">Welcome to FoodieZ</p>
        <h2>{heading}</h2>
        <p className="popup-intro">{intro}</p>

        {feedback.message && (
          <div className={`popup-alert is-${feedback.type}`} role="alert">
            {feedback.message}
          </div>
        )}

        {currentState === 'Reset' && demoCode && (
          <div className="popup-demo-code">
            <span>Demo reset code:</span>
            <strong>{demoCode}</strong>
          </div>
        )}

        {currentState === 'Sign Up' && (
          <label>
            Name
            <input
              name="name"
              onChange={onChangeHandler}
              value={data.name}
              type="text"
              placeholder="Your name"
              required
            />
          </label>
        )}

        {(currentState === 'Login' || currentState === 'Sign Up' || currentState === 'Forgot') && (
          <label>
            Email
            <input
              name="email"
              onChange={onChangeHandler}
              value={data.email}
              type="email"
              placeholder="you@example.com"
              required
            />
          </label>
        )}

        {(currentState === 'Login' || currentState === 'Sign Up') && (
          <label>
            Password
            <input
              name="password"
              onChange={onChangeHandler}
              value={data.password}
              type="password"
              placeholder={currentState === 'Sign Up' ? 'At least 8 characters' : 'Your password'}
              required
            />
          </label>
        )}

        {currentState === 'Login' && (
          <div className="popup-forgot-row">
            <button type="button" onClick={() => switchMode('Forgot')}>
              Forgot password?
            </button>
          </div>
        )}

        {currentState === 'Reset' && (
          <>
            <label>
              6-digit reset code
              <input
                name="resetCode"
                onChange={onChangeHandler}
                value={data.resetCode}
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit code"
                maxLength={6}
                required
              />
            </label>
            <label>
              New password
              <input
                name="newPassword"
                onChange={onChangeHandler}
                value={data.newPassword}
                type="password"
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
            </label>
            <label>
              Confirm new password
              <input
                name="confirmPassword"
                onChange={onChangeHandler}
                value={data.confirmPassword}
                type="password"
                placeholder="Re-enter new password"
                minLength={8}
                required
              />
            </label>
          </>
        )}

        <button className="popup-submit" type="submit" disabled={submitting}>
          {submitLabel} <span>↗</span>
        </button>

        {(currentState === 'Login' || currentState === 'Sign Up') && (
          <label className="consent">
            <input type="checkbox" required />
            <span>I agree to the terms of use and privacy policy.</span>
          </label>
        )}

        {currentState === 'Login' && (
          <p className="popup-switch">
            New here?{' '}
            <button type="button" onClick={() => switchMode('Sign Up')}>
              Create an account
            </button>
          </p>
        )}
        {currentState === 'Sign Up' && (
          <p className="popup-switch">
            Already have an account?{' '}
            <button type="button" onClick={() => switchMode('Login')}>
              Sign in
            </button>
          </p>
        )}
        {(currentState === 'Forgot' || currentState === 'Reset') && (
          <p className="popup-switch">
            Remembered it?{' '}
            <button type="button" onClick={() => switchMode('Login')}>
              Back to sign in
            </button>
          </p>
        )}
      </form>
    </div>
  )
}

export default LoginPopup
