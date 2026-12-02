const User=require("../models/user")
const bcrypt=require("bcrypt")
const JWT=require("jsonwebtoken")
const registerUser=async(req,res)=>{
    try{
        const{name,email,password,age}=req.body
     //   if(!name||!email||!password||!age){
     //       return res.status(400).json({
       //         success:false,
         //       message:"All file must required"
       //     });
    //    }

       
        const existinguser=await User.findOne({email})
        if(existinguser){
            return res.status(409) .json({
                success:false,
                message:"user already exists",
                exist:true

            })
        }
        const hashedpassword=await bcrypt.hash(password,10);
          const data=new User({
            name,
            email,
            password:hashedpassword,
            age
        })
        
          await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){

        if(error.response==="ValidationError"
        ){
            return res.status(400).json({
                success:false,
                message:response.error.message
            })
        }
        if(error.code===11000){
            return res.status(409).json({
            success:false,
            message:"user already exist"
        })
    }
       res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }

    }
const loginUser = async(req,res) =>{
    try{
        
        const{email,password} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success: false,
                message: "no user id found"
            })
        }
        const validatepass=await bcrypt.compare(password,user.password)
        if(!validatepass){
            return res.status(400).json({
                sucess: false,
                message:"no user id found"
            })
        }
const token = JWT.sign(
    {
        id: user._id,
        email: user.email,
        role: user.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: process.env.JWT_EXPIRES
    }
);
        res.status(200).json({
                success: true,
        message: "login success",
        token:token,
        role:user.role,
        user: {
            username: user.name,
           // password: user.password,
            email: user.email
        }
        })
    } catch(error){
        res.status(500).json({
              success:false,
            message: error
        })
    }
}
const getUser=async(req,res) =>{
    try{
        const user=await User.find().select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched",
            data:user
        })

    }catch(error){
        res.status(500).json({
            success:false,
            message:"failed to fetch"
        })

    }
}

module.exports = {registerUser, loginUser,getUser}