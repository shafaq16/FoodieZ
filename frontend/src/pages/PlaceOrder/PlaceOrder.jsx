import { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { StoreContext } from '../../components/context/StoreContext'
import './PlaceOrder.css'

const PlaceOrder = () => {
  const { getTotalCartAmount, token, food_list, cartItems, url } = useContext(StoreContext)
  const [data, setData] = useState({ firstName: '', lastName: '', email: '', street: '', city: '', state: '', zipcode: '', country: '', phone: '' })
  const navigate = useNavigate()
  const subtotal = getTotalCartAmount()
  const onChangeHandler = (event) => setData((current) => ({ ...current, [event.target.name]: event.target.value }))
  const placeOrder = async (event) => {
    event.preventDefault()
    const orderItems = food_list.filter((item) => cartItems[item._id] > 0).map((item) => ({ ...item, quantity: cartItems[item._id] }))
    const response = await axios.post(`${url}/api/order/place`, { address: data, items: orderItems, amount: subtotal + 2 }, { headers: { token } })
    if (response.data.success) window.location.replace(response.data.session_url)
    else alert('We could not place that order.')
  }
  useEffect(() => { if (!token || subtotal === 0) navigate('/cart') }, [token, subtotal, navigate])
  return <form onSubmit={placeOrder} className="place-order page-container"><div className="checkout-intro"><p className="section-kicker">Almost there</p><h1 className="section-title">Where should we send it?</h1><p className="muted-copy">Your order is prepared with care. Add the details below and we will take care of the rest.</p></div><div className="checkout-grid"><div className="address-card"><h2>Delivery details</h2><div className="field-grid"><label>First name<input required name="firstName" onChange={onChangeHandler} value={data.firstName} /></label><label>Last name<input required name="lastName" onChange={onChangeHandler} value={data.lastName} /></label></div><label>Email address<input required name="email" onChange={onChangeHandler} value={data.email} type="email" /></label><label>Street address<input required name="street" onChange={onChangeHandler} value={data.street} /></label><div className="field-grid"><label>City<input required name="city" onChange={onChangeHandler} value={data.city} /></label><label>State<input required name="state" onChange={onChangeHandler} value={data.state} /></label></div><div className="field-grid"><label>Postal code<input required name="zipcode" onChange={onChangeHandler} value={data.zipcode} /></label><label>Country<input required name="country" onChange={onChangeHandler} value={data.country} /></label></div><label>Phone number<input required name="phone" onChange={onChangeHandler} value={data.phone} /></label></div><aside className="summary-card checkout-summary"><p className="section-kicker">Ready when you are</p><h2>Your order</h2><div className="summary-line"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div><div className="summary-line"><span>Delivery</span><span>$2.00</span></div><div className="summary-line summary-total"><strong>Total</strong><strong>${(subtotal + 2).toFixed(2)}</strong></div><button className="primary-button" type="submit">Continue to payment <span>↗</span></button><p className="secure-note">Secure payment powered by Stripe.</p></aside></div></form>
}
export default PlaceOrder
