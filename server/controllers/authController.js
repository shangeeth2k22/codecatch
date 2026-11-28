import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client();

const makeToken = (userId) => 
    jwt.sign({id : userId} , process.env.JWT_SECRET , { expiresIn : "1d"});

const publicUser = (user) => ({id : user._id , name : user.name , email : user.email});

export const signup = async (req , res) => {
    try{
        const { name , email , password } = req.body;

        if(!name || !email || !password){
            return res.status(400).json({message : "Please fill in all fields"});
        }

        if(password.length < 8){
            return res.status(400).json({message : "Password must be at least 8 characters"});
        }

        const exists = await User.findOne({email : email.trim().toLowerCase()});
        if(exists){
            return res.status(400).json({message : "This email is already used"});
        }

        const passwordHash = await bcrypt.hash(password , 10);
        const user = await User.create({name , email , passwordHash});

        res.status(201).json({ token : makeToken(user._id), user : publicUser(user)});
    }
    catch(err){
        res.status(500).json({message : "Something went wrong"});
    }
};

export const login = async (req,res) => {
    try{
        const { email , password } = req.body;

        if(!email || !password) {
            return res.status(400).json({message : "Please fill in all fields"});
        }

        const user = await User.findOne({email : email.trim().toLowerCase()});

        if(!user || !user.passwordHash){
            return res.status(401).json({message : "Email or password is wrong"});
        }

        const correct = await bcrypt.compare(password , user.passwordHash);

        if(!correct){
            return res.status(401).json({ message : "Email or password is wrong"});
        }

        res.json({token : makeToken(user._id) , user : publicUser(user)});
    }
    catch(err) {
        res.status(500).json({ message : "Something went wrong"})
    }
}

export const me = (req,res) =>{
    res.json({user : publicUser(req.user)});
};

export const googleLogin = async (req,res) => {
    try{
        const { credential } = req.body;

        if(!credential){
            return res.status(400).json({message : "Google login failed"});
        }

        // 1. ask Google : is this id card real, and made for Codecatch ?
        const ticket = await googleClient.verifyIdToken({
            idToken : credential,
            audience : process.env.GOOGLE_CLIENT_ID,
        });

        const { sub : googleId , email , name , email_verified} = ticket.getPayload();

        if(!email_verified){
            return res.status(401).json({message : "Your google email is not verified"});
        }

        let user = await User.findOne({googleId});

        if(!user){
            user = await User.findOne({email : email.toLowerCase()});

            if(user){
                user.googleId = googleId;
                await user.save();
            }
            else{
                const safeName = ( name || email.split("@")[0] ).slice(0,50);
                user = await User.create({name : safeName , email , googleId });
            }
        }

        res.json({token : makeToken(user._id), user : publicUser(user)});
    }
    catch(err){
        console.error("Google login error:", err.message);
        res.status(401).json({message : "Google login failed. Please try again later"});
    }
};
