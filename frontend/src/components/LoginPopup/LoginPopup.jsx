/* eslint-disable react/prop-types */
import { useContext, useState } from 'react'
import axios from 'axios'
import { StoreContext } from '../context/StoreContext'
import './LoginPopup.css'

const LoginPopup = ({ setShowLogin }) => {
  const { url, setToken, setUser, loadUserProfile } = useContext(StoreContext)
  const [currentState, setCurrentState] = useState('Login')
  const [data, setData] = useState({ name: '', email: '', password: '' })

  const onChangeHandler = (event) => setData((current) => ({ ...current, [event.target.name]: event.target.value }))
  const onLogin = async (event) => {
    event.preventDefault()
    try {
      const response = await axios.post(`${url}/api/user/${currentState === 'Login' ? 'login' : 'register'}`, data)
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
      }
      else alert(response.data.message)
    } catch (error) {
      const message = error.response?.data?.message
        || (error.request
          ? 'Cannot reach the server. Please check that the backend is deployed and VITE_API_URL is configured.'
          : 'We could not complete that request.')
      alert(message)
    }
  }

  return <div className="login-popup" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowLogin(false)}><form onSubmit={onLogin} className="login-popup-container"><button className="popup-close" type="button" onClick={() => setShowLogin(false)} aria-label="Close">×</button><p className="section-kicker">Welcome to FoodieZ</p><h2>{currentState === 'Login' ? 'Good to see you.' : 'Make yourself at home.'}</h2><p className="popup-intro">{currentState === 'Login' ? 'Sign in to keep your favourites close.' : 'Create an account for a faster next order.'}</p>{currentState !== 'Login' && <label>Name<input name="name" onChange={onChangeHandler} value={data.name} type="text" placeholder="Your name" required /></label>}<label>Email<input name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="you@example.com" required /></label><label>Password<input name="password" onChange={onChangeHandler} value={data.password} type="password" placeholder="Your password" required /></label><button className="popup-submit" type="submit">{currentState === 'Login' ? 'Sign in' : 'Create account'} <span>↗</span></button><label className="consent"><input type="checkbox" required /><span>I agree to the terms of use and privacy policy.</span></label><p className="popup-switch">{currentState === 'Login' ? 'New here?' : 'Already have an account?'} <button type="button" onClick={() => setCurrentState(currentState === 'Login' ? 'Sign Up' : 'Login')}>{currentState === 'Login' ? 'Create an account' : 'Sign in'}</button></p></form></div>
}

export default LoginPopup
