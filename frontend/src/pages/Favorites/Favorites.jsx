import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { StoreContext } from '../../components/context/StoreContext'
import FoodItem from '../../components/FoodItem/FoodItem'
import './Favorites.css'

const Favorites = () => {
  const { food_list, favorites } = useContext(StoreContext)
  const navigate = useNavigate()
  const favoriteItems = food_list.filter((item) => favorites.includes(item._id))

  return (
    <section className="favorites-page page-container">
      <div className="page-heading">
        <div>
          <p className="section-kicker">Saved dishes</p>
          <h1 className="section-title">Your favorites.</h1>
        </div>
        <span>
          {favoriteItems.length} {favoriteItems.length === 1 ? 'dish' : 'dishes'}
        </span>
      </div>

      {favoriteItems.length === 0 ? (
        <div className="empty-state">
          <span className="empty-mark">♡</span>
          <h2>No favorites yet.</h2>
          <p>Tap the heart icon on any dish to save it here for quick reordering.</p>
          <button className="primary-button" onClick={() => navigate('/#menu')}>
            Explore the menu <span>↘</span>
          </button>
        </div>
      ) : (
        <div className="favorites-grid">
          {favoriteItems.map((item) => (
            <FoodItem
              key={item._id}
              _id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default Favorites
