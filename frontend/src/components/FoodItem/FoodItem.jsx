import { useContext } from 'react'
import { StoreContext } from '../context/StoreContext'
import './FoodItem.css'

const FoodItem = ({ _id, name, price, description, image }) => {
  const { cartItems, addToCart, removeFromCart, favorites, toggleFavorite, url } = useContext(StoreContext)
  const quantity = cartItems[_id] || 0
  const isFavorite = favorites.includes(_id)
  
  // This logic checks if the image is a Cloudinary URL (starts with http ) 
  // or a local filename from your backend.
  const imageSrc =
  image.startsWith('http') || image.startsWith('/') || image.startsWith('data:')
    ? image
    : `${url}/images/${image}`;

  return (
    <article className="food-card">
      <div className="food-card-image">
        <img src={imageSrc} alt={name} />
        <span className="food-card-tag">Kitchen pick</span>
        <button
          type="button"
          className={`favorite-button ${isFavorite ? 'is-active' : ''}`}
          onClick={() => toggleFavorite(_id)}
          aria-label={isFavorite ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
          aria-pressed={isFavorite}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
        {quantity === 0 ? (
          <button className="add-button" onClick={() => addToCart(_id)} aria-label={`Add ${name} to cart`}>+</button>
        ) : (
          <div className="quantity-control">
            <button onClick={() => removeFromCart(_id)} aria-label={`Remove one ${name}`}>−</button>
            <strong>{quantity}</strong>
            <button onClick={() => addToCart(_id)} aria-label={`Add one ${name}`}>+</button>
          </div>
        )}
      </div>
      <div className="food-card-copy">
        <div className="food-card-top">
          <h3>{name}</h3>
          <span className="food-rating">★ 4.8</span>
        </div>
        <p>{description}</p>
        <strong className="food-price">${Number(price).toFixed(2)}</strong>
      </div>
    </article>
  )
}

export default FoodItem
