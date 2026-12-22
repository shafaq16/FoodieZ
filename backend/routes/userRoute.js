import express from 'express'
import { getProfile, loginUser, registerUser, toggleFavorite } from '../controllers/userController.js'
import authMiddleware from '../middleware/auth.js'

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/profile', authMiddleware, getProfile)
userRouter.post('/favorites/toggle', authMiddleware, toggleFavorite)

export default userRouter;
