/* eslint-disable react/prop-types */
import { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import './Add.css'

const Add = ({ url }) => {
  const [image, setImage] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [data, setData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Salad',
    stockCount: '10',
    inStock: true,
    imageUrl: '',
  })

  const onChangeHandler = (event) => {
    const { name, value, type, checked } = event.target
    setData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    if (!image && !data.imageUrl.trim()) {
      toast.error('Upload a product image or paste an image URL.')
      return
    }
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('name', data.name)
      formData.append('description', data.description)
      formData.append('price', Number(data.price))
      formData.append('category', data.category)
      formData.append('stockCount', data.inStock ? Math.max(0, Number(data.stockCount || 0)) : 0)
      formData.append('inStock', String(data.inStock && Number(data.stockCount || 0) > 0))
      if (image) {
        formData.append('image', image)
      } else {
        formData.append('imageUrl', data.imageUrl.trim())
      }

      const response = await axios.post(`${url}/api/food/add`, formData)
      if (response.data.success) {
        setData({
          name: '',
          description: '',
          price: '',
          category: 'Salad',
          stockCount: '10',
          inStock: true,
          imageUrl: '',
        })
        setImage(null)
        toast.success('Product added to the live menu')
      } else {
        toast.error(response.data.message || 'Could not add product')
      }
    } catch {
      toast.error('Cannot reach backend API. Check MongoDB/Cloudinary settings.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">Menu library</p>
          <h1>Add a new product.</h1>
        </div>
        <p>
          Saved directly to MongoDB
          <br />
          and synced to FoodieZ.
        </p>
      </div>

      <form className="add-form" onSubmit={onSubmitHandler}>
        <div className="upload-row">
          <label className="upload-field">
            <span className="form-label">Product image</span>
            <input
              onChange={(event) => setImage(event.target.files?.[0] || null)}
              type="file"
              accept="image/*"
              hidden
            />
            <span className="upload-box">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="Preview" />
              ) : (
                <>
                  <b>＋</b>
                  <small>Upload image</small>
                </>
              )}
            </span>
          </label>
          <label className="url-field">
            Or paste image URL
            <input
              onChange={onChangeHandler}
              value={data.imageUrl}
              name="imageUrl"
              type="url"
              placeholder="https://res.cloudinary.com/..."
              disabled={Boolean(image)}
            />
            <small className="field-hint">
              {image
                ? 'Using uploaded file (clear to use URL instead).'
                : 'Optional if you upload a file.'}
            </small>
            {image && (
              <button type="button" className="clear-img-btn" onClick={() => setImage(null)}>
                Remove selected file
              </button>
            )}
          </label>
        </div>

        <label>
          Product name
          <input
            onChange={onChangeHandler}
            value={data.name}
            name="name"
            placeholder="e.g. Charred lemon greens"
            required
          />
        </label>

        <label>
          Description
          <textarea
            onChange={onChangeHandler}
            value={data.description}
            name="description"
            rows="3"
            placeholder="What makes this dish worth ordering?"
            required
          />
        </label>

        <div className="form-row-3">
          <label>
            Category
            <select onChange={onChangeHandler} value={data.category} name="category">
              <option value="Salad">Salad</option>
              <option value="Rolls">Rolls</option>
              <option value="Deserts">Desserts</option>
              <option value="Sandwich">Sandwich</option>
              <option value="Cake">Cake</option>
              <option value="Pure Veg">Pure veg</option>
              <option value="Pasta">Pasta</option>
              <option value="Noodles">Noodles</option>
            </select>
          </label>

          <label>
            Price ($)
            <input
              onChange={onChangeHandler}
              value={data.price}
              name="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              required
            />
          </label>

          <label>
            Stock qty
            <input
              onChange={onChangeHandler}
              value={data.stockCount}
              name="stockCount"
              type="number"
              min="0"
              step="1"
              required
            />
          </label>
        </div>

        <label className="stock-checkbox">
          <input
            type="checkbox"
            name="inStock"
            checked={data.inStock}
            onChange={onChangeHandler}
          />
          <span>Available for ordering (uncheck to list as Out of stock)</span>
        </label>

        <button className="admin-submit" type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Add product'} <span>↗</span>
        </button>
      </form>
    </section>
  )
}

export default Add
