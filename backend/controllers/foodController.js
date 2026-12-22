import foodModel from '../models/foodModel.js'
import cloudinary from '../config/cloudinary.js'
import fs from 'fs'

const addFood = async (req, res) => {
    try {
        if (!req.file) {
            return res.json({ success: false, message: 'Image is required' })
        }

        const result = await cloudinary.uploader.upload(req.file.path, { folder: "food_delivery" });
        if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path); // Delete temp local file
        }

        const food = new foodModel({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: req.body.category,
            image: result.secure_url // Save the Cloudinary URL
        })
        await food.save();
        res.json({ success: true, message: 'Food Added' })
    } catch (error) {
        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        console.log(error)
        res.json({ success: false, message: 'Cloudinary Upload Error' })
    }
}

// All food list

const listFood = async (req,res) =>{
    try {
        const foods = await foodModel.find({});
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// remove food item

const removeFood = async (req,res)=>{
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) {
            return res.json({success:false, message:'Food item not found'})
        }
        if (!process.env.VERCEL && food.image && !food.image.startsWith('http')) {
            fs.unlink(`uploads/${food.image}`,()=>{})
        }

        await foodModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:'Food Removed'})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

export {addFood, listFood, removeFood}