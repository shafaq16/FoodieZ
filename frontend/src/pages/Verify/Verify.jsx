import { useContext, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { StoreContext } from '../../components/context/StoreContext'
import './Verify.css'

const Verify = () => {
  const [searchParams] = useSearchParams()
  const success = searchParams.get('success')
  const orderId = searchParams.get('orderId')
  const { url } = useContext(StoreContext)
  const navigate = useNavigate()

  const verifyPayment = async () => {
    try {
      const response = await axios.post(`${url}/api/order/verify`, { success, orderId })
      if (response.data.success) {
        navigate('/myorders')
      } else {
        navigate('/')
      }
    } catch (error) {
      console.log(error)
      navigate('/')
    }
  }

  useEffect(() => {
    verifyPayment()
  }, [])

  return (
    <div className="verify-page">
      <div className="verify-container">
        <span className="verify-loader" />
        <p>Confirming your order…</p>
      </div>
    </div>
  )
}

export default Verify
