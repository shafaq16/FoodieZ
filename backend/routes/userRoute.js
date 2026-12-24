import express from 'express'
import {
    changePassword,
    forgotPassword,
    getProfile,
    loginUser,
    registerUser,
    resetPassword,
    toggleFavorite
} from '../controllers/userController.js'
import authMiddleware from '../middleware/auth.js'

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/profile', authMiddleware, getProfile)
userRouter.post('/favorites/toggle', authMiddleware, toggleFavorite)
userRouter.post('/change-password', authMiddleware, changePassword)
userRouter.post('/forgot-password', forgotPassword)
userRouter.post('/reset-password', resetPassword)

export default userRouter;
