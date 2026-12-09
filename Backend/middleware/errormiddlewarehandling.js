const errorhandling=async(res,req,err,next)=>{
 const statuscode=err.statusCode || 500;
 res.status(statuscode).json({
    success:false,
    message:err.message || "Internal Server Error"
 })

}
module.exports=errorhandling;