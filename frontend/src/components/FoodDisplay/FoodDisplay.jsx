/* eslint-disable react/prop-types */
import { useContext } from 'react'
import { StoreContext } from '../context/StoreContext'
import FoodItem from '../FoodItem/FoodItem'
import './FoodDisplay.css'

const FoodDisplay = ({ category }) => {
  const { food_list } = useContext(StoreContext)
  const filtered = category === 'All' ? food_list : food_list.filter((item) => item.category === category)
  return (
    <section className="food-display page-container">
      <div className="food-display-heading"><div><p className="section-kicker">From the pass</p><h2 className="section-title">Plates worth repeating</h2></div><span className="result-count">{filtered.length} dishes</span></div>
      <div className="food-grid">{filtered.map((item) => <FoodItem key={item._id} {...item} />)}</div>
    </section>
  )
}

export default FoodDisplay
