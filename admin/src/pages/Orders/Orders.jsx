/* eslint-disable react/prop-types, react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import './Orders.css'

const formatOrderDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const Orders = ({ url, mode = 'active' }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [view, setView] = useState(mode)

  useEffect(() => {
    setView(mode)
  }, [mode])

  const fetchAllOrders = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${url}/api/order/list`)
      if (response.data.success) {
        setOrders(response.data.data || [])
      } else {
        toast.error(response.data.message || 'Could not load orders')
      }
    } catch {
      toast.error('Cannot reach backend API. Check MongoDB connection.')
    } finally {
      setLoading(false)
    }
  }

  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(`${url}/api/order/status`, {
        orderId,
        status: event.target.value,
      })
      if (response.data.success) {
        await fetchAllOrders()
        toast.success('Order status updated')
      } else {
        toast.error(response.data.message)
      }
    } catch {
      toast.error('Failed to update order status')
    }
  }

  useEffect(() => {
    fetchAllOrders()
  }, [])

  const activeOrders = orders.filter((o) => o.status !== 'Delivered')
  const historyOrders = orders.filter((o) => o.status === 'Delivered')
  const baseList = view === 'history' ? historyOrders : view === 'active' ? activeOrders : orders

  const filtered = baseList.filter((order) => {
    if (!search.trim()) return true
    const q = search.trim().toLowerCase()
    const name = `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.toLowerCase()
    const phone = String(order.address?.phone || '').toLowerCase()
    const items = (order.items || []).map((i) => i.name).join(' ').toLowerCase()
    return name.includes(q) || phone.includes(q) || items.includes(q) || String(order._id).toLowerCase().includes(q)
  })

  const revenueTotal = filtered.reduce((sum, o) => sum + Number(o.amount || 0), 0)

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">{view === 'history' ? 'Completed ledger' : 'Live operations'}</p>
          <h1>{view === 'history' ? 'Order history.' : 'Keep the plates moving.'}</h1>
        </div>
        <div className="orders-summary">
          <p>{filtered.length} {filtered.length === 1 ? 'order' : 'orders'}</p>
          <strong>${revenueTotal.toFixed(2)} total</strong>
        </div>
      </div>

      <div className="orders-toolbar">
        <div className="list-tabs" role="tablist">
          <button
            type="button"
            className={view === 'active' ? 'active' : ''}
            onClick={() => setView('active')}
          >
            Active ({activeOrders.length})
          </button>
          <button
            type="button"
            className={view === 'history' ? 'active' : ''}
            onClick={() => setView('history')}
          >
            History / Delivered ({historyOrders.length})
          </button>
          <button
            type="button"
            className={view === 'all' ? 'active' : ''}
            onClick={() => setView('all')}
          >
            All ({orders.length})
          </button>
        </div>

        <div className="orders-controls">
          <input
            type="search"
            placeholder="Search customer, dish, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search orders"
          />
          <button type="button" className="orders-refresh" onClick={fetchAllOrders}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <p className="list-empty">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <div className="list-empty-card">
          <p>
            {view === 'history'
              ? 'No delivered orders in history yet.'
              : view === 'active'
                ? 'No active orders right now.'
                : 'No orders found.'}
          </p>
        </div>
      ) : (
        <div className="admin-orders">
          {filtered.map((order, index) => (
            <article className="admin-order-card" key={order._id || index}>
              <div className="order-index">{String(index + 1).padStart(2, '0')}</div>
              <div className="order-detail">
                <h2>
                  {order.address?.firstName} {order.address?.lastName}
                </h2>
                <p>
                  {order.address?.street}, {order.address?.city}
                </p>
                <p>{order.address?.phone}</p>
                <p className="order-date-meta">{formatOrderDate(order.date || order.createdAt)}</p>
              </div>
              <div className="admin-order-items">
                {(order.items || []).map((item, itemIndex) => (
                  <span key={itemIndex}>
                    {item.name} × {item.quantity}
                  </span>
                ))}
              </div>
              <div className="admin-order-total">
                <span>Total</span>
                <strong>${Number(order.amount || 0).toFixed(2)}</strong>
                <em className={`pay-pill ${order.payment ? 'paid' : 'pending'}`}>
                  {order.payment ? 'Paid' : 'Pending'}
                </em>
              </div>
              <select
                onChange={(event) => statusHandler(event, order._id)}
                value={order.status}
                aria-label={`Order status for ${order.address?.firstName || 'customer'}`}
              >
                <option value="Food Processing">Food Processing</option>
                <option value="Out for delivery">Out for delivery</option>
                <option value="Delivered">Delivered</option>
              </select>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Orders
