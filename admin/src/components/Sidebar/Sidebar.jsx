import { NavLink } from 'react-router-dom'
import './Sidebar.css'
const Sidebar = () => <aside className="admin-sidebar"><p className="sidebar-label">Workspace</p><nav><NavLink to="/add"><span className="sidebar-icon">＋</span><span>Add dish</span></NavLink><NavLink to="/list"><span className="sidebar-icon">▤</span><span>Menu library</span></NavLink><NavLink to="/orders"><span className="sidebar-icon">↗</span><span>Orders</span></NavLink></nav><div className="sidebar-foot"><span>v1.0</span><span>Quietly excellent</span></div></aside>
export default Sidebar
