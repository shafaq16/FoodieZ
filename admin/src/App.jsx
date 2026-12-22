import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/Navbar/Navbar'
import Sidebar from './components/Sidebar/Sidebar'
import Add from './pages/Add/Add'
import List from './pages/List/List'
import Orders from './pages/Orders/Orders'

const App = () => {
  const url = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '')
  const [theme, setTheme] = useState(() => localStorage.getItem('foodiez-admin-theme') || 'light')
  useEffect(() => { document.documentElement.dataset.adminTheme = theme; localStorage.setItem('foodiez-admin-theme', theme) }, [theme])
  return <div className="admin-shell"><ToastContainer position="bottom-right" theme={theme === 'dark' ? 'dark' : 'light'} /><Navbar theme={theme} toggleTheme={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} /><div className="admin-layout"><Sidebar /><main className="admin-main"><Routes><Route path="/add" element={<Add url={url} />} /><Route path="/list" element={<List url={url} />} /><Route path="/orders" element={<Orders url={url} />} /></Routes></main></div></div>
}
export default App
