const User=require("../models/user")
const registerUser=async(req,res)=>{
    try{
        const{name,email,password,age}=req.body
        if(!name||!email||!password||!age){
            return res.status(400).json({
                success:false,
                message:"All file must required"
            });
        }

      
        const existinguser=await User.findOne({email})
        if(existinguser){
            return res.status(409) .json({
                success:false,
                message:"user already exists",
                exist:true

            })
        }
          const data=new User({
            name,
            email,
            password,
            age
        })
        
          await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }

    }
module.exports = {registerUser}