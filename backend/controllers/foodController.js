import foodModel from '../models/foodModel.js'
import cloudinary from '../config/cloudinary.js'
import fs from 'fs'

const addFood = async (req, res) => {
    try {
        let imageUrl = req.body.imageUrl?.trim() || '';

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, { folder: "food_delivery" });
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path); // Delete temp local file
            }
            imageUrl = result.secure_url;
        }

        if (!imageUrl) {
            return res.json({ success: false, message: 'Product image or image URL is required' })
        }

        const parsedStock = req.body.stockCount !== undefined && req.body.stockCount !== ''
            ? Math.max(0, Number(req.body.stockCount))
            : 10;
        const rawInStock = req.body.inStock === undefined
            ? parsedStock > 0
            : String(req.body.inStock) === 'true' && parsedStock > 0;

        const food = new foodModel({
            name: req.body.name,
            description: req.body.description,
            price: Number(req.body.price),
            category: req.body.category,
            image: imageUrl,
            stockCount: rawInStock ? (parsedStock > 0 ? parsedStock : 1) : 0,
            inStock: rawInStock
        })
        await food.save();
        res.json({ success: true, message: 'Product Added', data: food })
    } catch (error) {
        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        console.log(error)
        res.json({ success: false, message: 'Failed to add product (check Cloudinary/image URL)' })
    }
}

// All food list

const listFood = async (req,res) =>{
    try {
        const foods = await foodModel.find({}).sort({ createdAt: -1 });
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// update product stock / availability

const updateStock = async (req, res) => {
    try {
        const { id, inStock, stockCount } = req.body;
        if (!id) {
            return res.json({ success: false, message: 'Product ID is required' });
        }
        const food = await foodModel.findById(id);
        if (!food) {
            return res.json({ success: false, message: 'Product not found' });
        }

        let nextStockCount = food.stockCount ?? 10;
        let nextInStock = food.inStock ?? true;

        if (stockCount !== undefined && stockCount !== '') {
            nextStockCount = Math.max(0, Number(stockCount));
            nextInStock = nextStockCount > 0;
        }
        if (typeof inStock === 'boolean') {
            nextInStock = inStock;
            if (!nextInStock) {
                nextStockCount = 0;
            } else if (nextStockCount === 0) {
                nextStockCount = 10;
            }
        }

        const updated = await foodModel.findByIdAndUpdate(
            id,
            { inStock: nextInStock, stockCount: nextStockCount },
            { new: true }
        );
        res.json({
            success: true,
            message: nextInStock ? 'Marked in stock' : 'Marked out of stock',
            data: updated
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Failed to update stock' });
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

export {addFood, listFood, removeFood, updateStock}