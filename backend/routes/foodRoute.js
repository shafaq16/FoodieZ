import express from 'express'
import fs from 'fs'
import os from 'os'
import { addFood, listFood, removeFood, updateStock } from '../controllers/foodController.js'
import multer from 'multer'

const foodRouter = express.Router();

const uploadDir = process.env.VERCEL ? os.tmpdir() : 'uploads';
if (!process.env.VERCEL && !fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Image Storage Engine

const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (req,file,cb)=>{
        return cb(null,`${Date.now()}${file.originalname}`)
    }
})

const upload = multer({storage:storage})
foodRouter.post('/add',upload.single('image'),addFood)
foodRouter.get('/list',listFood)
foodRouter.post('/remove', removeFood)
foodRouter.post('/stock', updateStock)

export default foodRouter;