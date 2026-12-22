import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import foodRouter from './routes/foodRoute.js'
import userRouter from './routes/userRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'

//app config
const app = express()
const port = process.env.PORT || 4000

// middleware
app.use(express.json())
app.use(cors())

//db connection
app.use(async (req, res, next) => {
    if (req.path === '/health' || req.path === '/') {
        return next()
    }
    try {
        await connectDB()
        next()
    } catch (error) {
        res.status(500).json({ success: false, message: 'Database connection failed' })
    }
})

// api endpoints
app.use("/api/food", foodRouter)
app.use("/images", express.static('uploads'))
app.use('/api/user', userRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)

app.get("/health", (req, res) => {
    res.json({ status: "ok" })
})

app.get("/", (req, res) => {
    res.send("API working")
})

if (!process.env.VERCEL) {
    connectDB().catch(() => {})
    app.listen(port, () => {
        console.log(`Server started on http://localhost:${port}`)
    })
}

export default app
