/* eslint-disable react/prop-types, react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import './Dashboard.css'

const isOutOfStock = (item) => item.inStock === false || Number(item.stockCount) === 0

const Dashboard = ({ url }) => {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const getImageSrc = (image = '') =>
    image.startsWith('http') || image.startsWith('/') || image.startsWith('data:')
      ? image
      : `${url}/images/${image}`

  const loadOverview = async () => {
    setLoading(true)
    try {
      const [foodRes, orderRes] = await Promise.all([
        axios.get(`${url}/api/food/list`),
        axios.get(`${url}/api/order/list`),
      ])
      if (foodRes.data.success) setProducts(foodRes.data.data || [])
      if (orderRes.data.success) setOrders(orderRes.data.data || [])
    } catch {
      toast.error('Cannot reach backend API. Check MongoDB connection.')
    } finally {
      setLoading(false)
    }
  }

  const restockItem = async (id) => {
    try {
      const response = await axios.post(`${url}/api/food/stock`, {
        id,
        inStock: true,
        stockCount: 10,
      })
      if (response.data.success) {
        toast.success('Restocked (+10)')
        loadOverview()
      } else {
        toast.error(response.data.message)
      }
    } catch {
      toast.error('Failed to update stock')
    }
  }

  useEffect(() => {
    loadOverview()
  }, [])

  const outItems = products.filter(isOutOfStock)
  const inStockCount = products.length - outItems.length
  const activeOrders = orders.filter((o) => o.status !== 'Delivered')
  const completedOrders = orders.filter((o) => o.status === 'Delivered')
  const revenue = completedOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0)

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">Operations overview</p>
          <h1>Run your kitchen live.</h1>
        </div>
        <div className="dash-actions">
          <Link to="/add" className="dash-btn primary">＋ Add product</Link>
          <button type="button" className="dash-btn" onClick={loadOverview}>
            Refresh
          </button>
        </div>
      </div>

      <div className="dash-kpis">
        <Link to="/list" className="kpi-card">
          <span>Total products</span>
          <strong>{loading ? '—' : products.length}</strong>
          <small>{inStockCount} in stock</small>
        </Link>
        <Link to="/out-of-stock" className={`kpi-card ${outItems.length > 0 ? 'is-alert' : ''}`}>
          <span>Out of stock</span>
          <strong>{loading ? '—' : outItems.length}</strong>
          <small>{outItems.length > 0 ? 'Needs restocking' : 'All items available'}</small>
        </Link>
        <Link to="/orders" className="kpi-card">
          <span>Active orders</span>
          <strong>{loading ? '—' : activeOrders.length}</strong>
          <small>Processing / en route</small>
        </Link>
        <Link to="/history" className="kpi-card">
          <span>Completed orders</span>
          <strong>{loading ? '—' : completedOrders.length}</strong>
          <small>${revenue.toFixed(2)} delivered</small>
        </Link>
      </div>

      <div className="dash-panels">
        <div className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <p className="admin-kicker">Inventory alerts</p>
              <h2>Out of stock items</h2>
            </div>
            <Link to="/out-of-stock">View all ↗</Link>
          </div>
          {outItems.length === 0 ? (
            <p className="dash-empty">
              {products.length === 0
                ? 'No products in database yet. Add your first product to get started.'
                : 'Every product on your menu is currently in stock.'}
            </p>
          ) : (
            <div className="dash-list">
              {outItems.slice(0, 5).map((item) => (
                <div className="dash-row" key={item._id}>
                  <img src={getImageSrc(item.image)} alt="" />
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.category} · ${Number(item.price).toFixed(2)}</small>
                  </div>
                  <button type="button" onClick={() => restockItem(item._id)}>
                    Restock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <p className="admin-kicker">Recent activity</p>
              <h2>Latest order history</h2>
            </div>
            <Link to="/history">View all ↗</Link>
          </div>
          {orders.length === 0 ? (
            <p className="dash-empty">No orders placed yet.</p>
          ) : (
            <div className="dash-list">
              {orders.slice(0, 5).map((order) => (
                <div className="dash-row" key={order._id}>
                  <span className="dash-order-badge">
                    {order.status === 'Delivered' ? '✓' : '•'}
                  </span>
                  <div>
                    <strong>
                      {order.address?.firstName} {order.address?.lastName}
                    </strong>
                    <small>
                      {order.items?.length || 0} items · {order.status}
                    </small>
                  </div>
                  <b className="dash-amount">${Number(order.amount || 0).toFixed(2)}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Dashboard
