import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { StoreContext } from '../../components/context/StoreContext'
import './Cart.css'

const Cart = () => {
  const { cartItems, food_list, removeFromCart, getTotalCartAmount, url } = useContext(StoreContext)
  const getImageSrc = (image) => (image.startsWith('http') || image.startsWith('/') || image.startsWith('data:') ? image : `${url}/images/${image}`)
  const navigate = useNavigate()
  const subtotal = getTotalCartAmount()
  const delivery = subtotal === 0 ? 0 : 2
  const itemsInCart = food_list.filter((item) => cartItems[item._id] > 0)
  return <section className="cart-page page-container"><div className="page-heading"><div><p className="section-kicker">Your table</p><h1 className="section-title">The good stuff you picked.</h1></div><span>{itemsInCart.length} {itemsInCart.length === 1 ? 'line' : 'lines'}</span></div>{itemsInCart.length === 0 ? <div className="empty-state"><span className="empty-mark">＋</span><h2>Your cart is waiting.</h2><p>Start with a dish from the menu and we will take it from there.</p><button className="primary-button" onClick={() => navigate('/#menu')}>Explore the menu <span>↘</span></button></div> : <><div className="cart-table"><div className="cart-table-head"><span>Dish</span><span>Price</span><span>Qty</span><span>Total</span><span /></div>{itemsInCart.map((item) => <div className="cart-row" key={item._id}><div className="cart-dish"><img src={getImageSrc(item.image)} alt="" /><span>{item.name}</span></div><span>${item.price.toFixed(2)}</span><span>{cartItems[item._id]}</span><span>${(item.price * cartItems[item._id]).toFixed(2)}</span><button onClick={() => removeFromCart(item._id)} aria-label={`Remove ${item.name}`}>×</button></div>)}</div><div className="cart-lower"><div className="promo-box"><p className="section-kicker">A little extra</p><h2>Have a code?</h2><p className="muted-copy">Promo codes are applied at checkout. This box is ready when you are.</p><div><input placeholder="Enter promo code" aria-label="Promo code" /><button type="button">Apply</button></div></div><div className="summary-card"><p className="section-kicker">Order summary</p><div className="summary-line"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div><div className="summary-line"><span>Delivery</span><span>${delivery.toFixed(2)}</span></div><div className="summary-line summary-total"><strong>Total</strong><strong>${(subtotal + delivery).toFixed(2)}</strong></div><button className="primary-button" onClick={() => navigate('/order')}>Continue to checkout <span>↗</span></button></div></div></>}</section>
}
export default Cart
