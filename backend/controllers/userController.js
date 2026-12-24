import userModel from "../models/userModel.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import validator from 'validator'

const hashResetCode = (code) =>
    crypto.createHash('sha256').update(String(code).trim()).digest('hex')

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

// change password for authenticated user
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.json({ success: false, message: 'Please enter both current and new passwords' });
        }
        if (newPassword.length < 8) {
            return res.json({ success: false, message: 'New password must be at least 8 characters' });
        }
        if (currentPassword === newPassword) {
            return res.json({ success: false, message: 'New password must be different from current password' });
        }

        const user = await userModel.findById(req.body.userId);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: 'Current password is incorrect' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Could not update password' });
    }
};

// request password reset code (6-digit, hashed with SHA-256, 15 min expiry)
const forgotPassword = async (req, res) => {
    try {
        const email = String(req.body.email || '').trim();
        if (!email || !validator.isEmail(email)) {
            return res.json({ success: false, message: 'Please enter a valid email address' });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'No account found with that email' });
        }

        const resetCode = String(crypto.randomInt(100000, 999999));
        user.resetPasswordToken = hashResetCode(resetCode);
        user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();

        // NOTE: No SMTP/email provider is configured in this project yet.
        // Returning the code directly allows testing the full reset flow in demo mode.
        // Replace this with an email transport (e.g., Nodemailer / Resend) before public launch.
        res.json({
            success: true,
            message: 'Reset code generated (valid for 15 minutes).',
            resetCode,
            emailPreview: true
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Could not generate reset code' });
    }
};

// reset password using 6-digit code
const resetPassword = async (req, res) => {
    try {
        const email = String(req.body.email || '').trim();
        const resetCode = String(req.body.resetCode || '').trim();
        const newPassword = String(req.body.newPassword || '');

        if (!email || !resetCode || !newPassword) {
            return res.json({ success: false, message: 'All fields are required' });
        }
        if (newPassword.length < 8) {
            return res.json({ success: false, message: 'New password must be at least 8 characters' });
        }

        const user = await userModel.findOne({ email });
        if (!user || !user.resetPasswordToken || !user.resetPasswordExpires) {
            return res.json({ success: false, message: 'Invalid or expired reset code' });
        }
        if (new Date(user.resetPasswordExpires).getTime() < Date.now()) {
            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;
            await user.save();
            return res.json({ success: false, message: 'Reset code has expired. Please request a new one.' });
        }

        const providedHash = hashResetCode(resetCode);
        if (providedHash !== user.resetPasswordToken) {
            return res.json({ success: false, message: 'Invalid reset code' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();

        res.json({ success: true, message: 'Password reset successfully. You can now sign in.' });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Could not reset password' });
    }
};

export {
    loginUser,
    registerUser,
    getProfile,
    toggleFavorite,
    changePassword,
    forgotPassword,
    resetPassword
}