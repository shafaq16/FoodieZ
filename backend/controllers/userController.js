import userModel from "../models/userModel.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import validator from 'validator'

//login user
const loginUser = async (req,res) =>{
    const {email, password} = req.body;
    try {
        const user = await userModel.findOne({email});

        if(!user){
           return res.json({success:false, message:'User does not exist'}) 
        }

        const isMatch = await bcrypt.compare(password,user.password)

        if(!isMatch){
            return res.json({success:false, message:'Invalid credentials'})
        }

        const token = createToken(user._id);
        res.json({
            success:true,
            token,
            user:{ name:user.name, email:user.email, favorites:user.favorites || [] }
        })
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

const createToken = (id) =>{
    return jwt.sign({id},process.env.JWT_SECRET)
}

//register user
const registerUser = async (req, res) =>{
    const {name,password,email} = req.body;
    try {

        // checking is user already exists
        const exists = await userModel.findOne({email});
        if(exists){
            return res.json({success:false, message:'User already exists'})
        }

        //validating email format and strong password
        if(!validator.isEmail(email)){
            return res.json({success:false, message:'Please enter a valid email'})
        }

        if(password.length<8){
            return res.json({success:false, message:'Please enter a strong password'})
        }

        // hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt);

        const newUser = new userModel({
            name:name,
            email:email,
            password:hashedPassword
        })

      const user =  await newUser.save()
      const token = createToken(user._id)
      res.json({
          success:true,
          token,
          user:{ name:user.name, email:user.email, favorites:user.favorites || [] }
      })

    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// get authenticated user profile
const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select('name email favorites');
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        res.json({
            success: true,
            user: { name: user.name, email: user.email, favorites: user.favorites || [] }
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Error' });
    }
};

// toggle favorite food item
const toggleFavorite = async (req, res) => {
    try {
        const { itemId } = req.body;
        if (!itemId) {
            return res.json({ success: false, message: 'Item ID is required' });
        }
        const user = await userModel.findById(req.body.userId);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        const current = Array.isArray(user.favorites) ? user.favorites : [];
        const exists = current.includes(itemId);
        const favorites = exists
            ? current.filter((id) => id !== itemId)
            : [...current, itemId];
        await userModel.findByIdAndUpdate(req.body.userId, { favorites });
        res.json({ success: true, favorites });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Error' });
    }
};

export {loginUser, registerUser, getProfile, toggleFavorite}