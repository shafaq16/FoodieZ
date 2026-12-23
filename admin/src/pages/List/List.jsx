/* eslint-disable react/prop-types, react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import './List.css'

const isOutOfStock = (item) => item.inStock === false || Number(item.stockCount) === 0

const List = ({ url, mode = 'all' }) => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState(mode === 'out' ? 'out' : 'all')
  const [categoryFilter, setCategoryFilter] = useState('All')

  useEffect(() => {
    setStockFilter(mode === 'out' ? 'out' : 'all')
  }, [mode])

  const getImageSrc = (image = '') =>
    image.startsWith('http') || image.startsWith('/') || image.startsWith('data:')
      ? image
      : `${url}/images/${image}`

  const fetchList = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${url}/api/food/list`)
      if (response.data.success) {
        setList(response.data.data || [])
      } else {
        toast.error(response.data.message || 'Could not load products')
      }
    } catch {
      toast.error('Cannot reach backend API. Check MongoDB connection.')
    } finally {
      setLoading(false)
    }
  }

  const removeFood = async (foodId, name) => {
    try {
      const response = await axios.post(`${url}/api/food/remove`, { id: foodId })
      if (response.data.success) {
        toast.success(`${name} removed`)
        fetchList()
      } else {
        toast.error(response.data.message)
      }
    } catch {
      toast.error('Failed to remove product')
    }
  }

  const toggleStock = async (item) => {
    const currentlyOut = isOutOfStock(item)
    try {
      const response = await axios.post(`${url}/api/food/stock`, {
        id: item._id,
        inStock: currentlyOut,
        stockCount: currentlyOut ? 10 : 0,
      })
      if (response.data.success) {
        toast.success(response.data.message)
        fetchList()
      } else {
        toast.error(response.data.message)
      }
    } catch {
      toast.error('Failed to update stock status')
    }
  }

  const updateStockQty = async (item, delta) => {
    const currentQty = isOutOfStock(item) ? 0 : Number(item.stockCount ?? 10)
    const nextQty = Math.max(0, currentQty + delta)
    try {
      const response = await axios.post(`${url}/api/food/stock`, {
        id: item._id,
        stockCount: nextQty,
        inStock: nextQty > 0,
      })
      if (response.data.success) {
        fetchList()
      } else {
        toast.error(response.data.message)
      }
    } catch {
      toast.error('Failed to update quantity')
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  const outCount = list.filter(isOutOfStock).length
  const inCount = list.length - outCount
  const categories = ['All', ...new Set(list.map((item) => item.category).filter(Boolean))]

  const filtered = list.filter((item) => {
    const out = isOutOfStock(item)
    if (stockFilter === 'out' && !out) return false
    if (stockFilter === 'in' && out) return false
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return (
        item.name?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">{mode === 'out' ? 'Inventory alerts' : 'Menu library'}</p>
          <h1>{mode === 'out' ? 'Out of stock items.' : 'Every product, in view.'}</h1>
        </div>
        <div className="list-heading-meta">
          <p>
            {list.length} total · {inCount} in stock · {outCount} out of stock
          </p>
          <Link to="/add" className="list-add-link">＋ Add product</Link>
        </div>
      </div>

      <div className="list-toolbar">
        <div className="list-tabs" role="tablist">
          <button
            type="button"
            className={stockFilter === 'all' ? 'active' : ''}
            onClick={() => setStockFilter('all')}
          >
            All ({list.length})
          </button>
          <button
            type="button"
            className={stockFilter === 'in' ? 'active' : ''}
            onClick={() => setStockFilter('in')}
          >
            In stock ({inCount})
          </button>
          <button
            type="button"
            className={`${stockFilter === 'out' ? 'active' : ''} is-alert`}
            onClick={() => setStockFilter('out')}
          >
            Out of stock ({outCount})
          </button>
        </div>

        <div className="list-controls">
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'Deserts' ? 'Desserts' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="list-empty">Loading products from database...</p>
      ) : filtered.length === 0 ? (
        <div className="list-empty-card">
          <p>
            {list.length === 0
              ? 'No products in your database yet.'
              : 'No products match your current filter.'}
          </p>
          {list.length === 0 && (
            <Link to="/add" className="list-add-link">
              Add your first product ↗
            </Link>
          )}
        </div>
      ) : (
        <div className="menu-list">
          <div className="menu-list-head">
            <span>Product</span>
            <span>Category</span>
            <span>Price</span>
            <span>Stock</span>
            <span>Action</span>
            <span />
          </div>
          {filtered.map((item) => {
            const out = isOutOfStock(item)
            const qty = out ? 0 : Number(item.stockCount ?? 10)
            return (
              <div className={`menu-list-row ${out ? 'is-out' : ''}`} key={item._id}>
                <div className="menu-list-dish">
                  <img src={getImageSrc(item.image)} alt="" />
                  <div>
                    <strong>{item.name}</strong>
                    <span className={`stock-pill ${out ? 'out' : 'in'}`}>
                      {out ? 'Out of stock' : `${qty} in stock`}
                    </span>
                  </div>
                </div>
                <span>{item.category === 'Deserts' ? 'Desserts' : item.category}</span>
                <span>${Number(item.price).toFixed(2)}</span>
                <div className="qty-stepper">
                  <button
                    type="button"
                    onClick={() => updateStockQty(item, -1)}
                    disabled={qty === 0}
                    aria-label={`Decrease stock for ${item.name}`}
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateStockQty(item, 1)}
                    aria-label={`Increase stock for ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className={`stock-toggle-btn ${out ? 'restock' : 'mark-out'}`}
                  onClick={() => toggleStock(item)}
                >
                  {out ? 'Restock' : 'Mark out'}
                </button>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFood(item._id, item.name)}
                  aria-label={`Remove ${item.name}`}
                  title="Remove product"
                >
                  ×
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default List
