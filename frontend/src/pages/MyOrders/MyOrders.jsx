import { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { StoreContext } from '../../components/context/StoreContext'
import { assets } from '../../assets/assets'
import './MyOrders.css'

const MyOrders = () => {
  const [data, setData] = useState([])
  const [trackingId, setTrackingId] = useState(null)
  const { url, token } = useContext(StoreContext)

  const fetchOrders = async () => {
    const response = await axios.post(`${url}/api/order/userorders`, {}, { headers: { token } })
    setData(response.data.data || [])
  }

  const toggleTracking = (id) => {
    setTrackingId(trackingId === id ? null : id)
    fetchOrders()
  }

  useEffect(() => {
    if (token) fetchOrders()
  }, [token])

  const getStatusStep = (status) => {
    if (status === 'Food Processing') return 1
    if (status === 'Out for delivery') return 2
    if (status === 'Delivered') return 3
    return 0
  }

  const formatOrderDate = (value) => {
    if (!value) return 'Placed recently'
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return 'Placed recently'
    return d.toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <section className="orders-page page-container">
      <div className="page-heading">
        <div>
          <p className="section-kicker">Your history</p>
          <h1 className="section-title">Orders made well.</h1>
        </div>
        <span>{data.length} orders</span>
      </div>
      {data.length === 0 ? (
        <div className="empty-state">
          <span className="empty-mark">○</span>
          <h2>No orders yet.</h2>
          <p>Your next favourite could be a few clicks away.</p>
        </div>
      ) : (
        <div className="orders-list">
          {data.map((order) => (
            <article className={`order-card ${trackingId === order._id ? 'is-tracking' : ''}`} key={order._id}>
              <div className="order-card-top">
                <div className="order-items">
                  <img src={assets.parcel_icon} alt="" />
                  <div>
                    {order.items.map((item, itemIndex) => (
                      <span key={itemIndex}>
                        {item.name} × {item.quantity}
                        {itemIndex < order.items.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="order-total">${order.amount}</span>
              </div>
              <div className="order-card-bottom">
                <span className="status-dot" /> <span>{order.status}</span>
                <span className="order-date">{formatOrderDate(order.date || order.createdAt)}</span>
                <button type="button" onClick={() => toggleTracking(order._id)}>
                  {trackingId === order._id ? 'Close tracking' : 'Track order'} <span>{trackingId === order._id ? '↑' : '↗'}</span>
                </button>
              </div>
              {trackingId === order._id && (
                <div className="tracking-ui">
                  <div className="tracker-steps">
                    <div className={`step ${getStatusStep(order.status) >= 1 ? 'active' : ''}`}>
                      <span className="step-dot" />
                      <span className="step-label">Kitchen</span>
                    </div>
                    <div className={`step ${getStatusStep(order.status) >= 2 ? 'active' : ''}`}>
                      <span className="step-dot" />
                      <span className="step-label">On the way</span>
                    </div>
                    <div className={`step ${getStatusStep(order.status) >= 3 ? 'active' : ''}`}>
                      <span className="step-dot" />
                      <span className="step-label">Delivered</span>
                    </div>
                    <div className="tracker-bar">
                      <div className="tracker-progress" style={{ width: `${(getStatusStep(order.status) / 3) * 100}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default MyOrders
