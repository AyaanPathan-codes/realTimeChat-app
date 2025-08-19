import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js"; // Adjust path if utils.js is in another folder
import cloudinary from "../lib/cloudinary.js"


export const checkAuth = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        res.status(200).json(user);
    } catch (error) {
        console.log("Error in checkAuth controller", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};


export const signup = async(req,res)=> {
 const {fullName,email,password} = req.body
 console.log("Received body:", req.body); 
    try{    
        if(!fullName || !email || !password) {
            return res.status(400).json({message : "Please fill in all fields required"});
        }   
        //hash password
        if (!password || password.length < 6 ){
            return res.status(400).json({msg: "Password should be at least 6 characters"});
        }
        const user = await User.findOne({email})

        if (user) return res.status(400).json({msg: "Email already exists"});

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt)
        
        const newUser = new User ({
            fullName,
            email,
            password:hashedPassword
        })

        if(newUser){
            //generate jwt token here 
            await newUser.save();
            generateToken(newUser._id,res)
            

            res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                profilePic: newUser.profilePic,
            });

        } else {
            res.status(400).json({message : "Invalid user data"});
        }
   }
   catch (error) {
    console.log("Error in signup controller", error.message);
    res.status(400).json({msg: "Internal server Error"});
   }
};

export const login = async(req,res)=> {
    const {email, password} = req.body
    try{
          const user = await User.findOne ({email})

          if(!user){
            return res.status(400).json({message:"Invalid credentials"})
          }

          const isPasswordCorrect = await bcrypt.compare(password,user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({message:"Invalid credentials"})
             }

          generateToken(user._id,res)
          res.status(200).json({
            _id:user.id,
            fullName: user.fullName,
            email:user.email,
            profilePic:user.profilePic,
          })
    }catch(error){
        console.log("Error in login credentials",error.message);
        res.status(500).json({ message: "Internal server error"})
    }

};

export const logout = (req,res)=> {
   try{
    res.cookie("jwt","",{maxAge:0})
    res.status(200).json({message:"Logged out succesfully"});

   }catch(error){
    console.log("Error in logout credentials",error.message);
    res.status(500).json({ message: "Internal server error"})
   }
};



export const updateProfile = async(req,res) =>{
      try{
        const {profilePic} = req.body;
     const userId = req.user._id;

        if(!profilePic){
            return res.status(400).json({message : "Profile pic is required"});

        }
       const uploadResponse = await cloudinary.uploader.upload(profilePic)
       const updatedUser = await User.findByIdAndUpdate(userId,{profilePic:uploadResponse.secure_url},{new:true})

       return res.status(200).json(updatedUser);

      }catch(error){
        console.log("Error in update profile:" ,error);
        res.status(500).json({ message: "Internal server error"})
      }
};

