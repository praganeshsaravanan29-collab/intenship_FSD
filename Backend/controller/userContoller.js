const User=require("../models/user")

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
const getuserbyId=async(req,res,next)=>{
    try{
        const userdata=await User.findById(req.user.id).select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched successfully",
            data:userdata
        })
    }catch(error){
      next(error)
    }
}
module.exports = {getUser,getuserbyId}