/* eslint-disable react/prop-types */
import { menu_list } from '../../assets/assets'
import './ExploreMenu.css'

const ExploreMenu = ({ category, setCategory }) => (
  <section id="menu" className="explore-section page-container">
    <div className="explore-heading"><div><p className="section-kicker">Choose your starting point</p><h2 className="section-title">What are you in the mood for?</h2></div><p className="muted-copy">A short list of very good things. Pick a lane, then make it yours.</p></div>
    <div className="category-scroller" role="list" aria-label="Food categories">
      <button className={`category-card ${category === 'All' ? 'selected' : ''}`} onClick={() => setCategory('All')}><span className="category-all">All</span><span>Everything</span></button>
      {menu_list.map((item) => <button key={item.menu_name} className={`category-card ${category === item.menu_name ? 'selected' : ''}`} onClick={() => setCategory(item.menu_name)}><img src={item.menu_image} alt="" /><span>{item.menu_name === 'Deserts' ? 'Desserts' : item.menu_name}</span></button>)}
    </div>
  </section>
)

export default ExploreMenu
