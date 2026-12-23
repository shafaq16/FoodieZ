import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const Sidebar = () => (
  <aside className="admin-sidebar">
    <p className="sidebar-label">Workspace</p>
    <nav>
      <NavLink to="/" end>
        <span className="sidebar-icon">◫</span>
        <span>Overview</span>
      </NavLink>
      <NavLink to="/add">
        <span className="sidebar-icon">＋</span>
        <span>Add product</span>
      </NavLink>
      <NavLink to="/list">
        <span className="sidebar-icon">▤</span>
        <span>Menu library</span>
      </NavLink>
      <NavLink to="/out-of-stock">
        <span className="sidebar-icon">!</span>
        <span>Out of stock</span>
      </NavLink>
      <NavLink to="/orders">
        <span className="sidebar-icon">↗</span>
        <span>Active orders</span>
      </NavLink>
      <NavLink to="/history">
        <span className="sidebar-icon">◷</span>
        <span>Order history</span>
      </NavLink>
    </nav>
    <div className="sidebar-foot">
      <span>v2.0</span>
      <span>Live DB catalog</span>
    </div>
  </aside>
)

export default Sidebar
