const mongoose=require("mongoose")
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        require:true,
        minlength:[3,"minimum length is 3"],
        trim:true
    },
    email:{
        type:String,
        require:true,
        unique:true,
        trim:true

    },
    password:{
        type:String,
        minlength:[6,"minimum length must be 6"],
        require:true
    },
    age:{
        type:Number,
        require:true
    },
    role:{
        type:String,
        default:"user"
    },
    profilePhotoKey:{
        type:String,
        default:null
    }
})
module.exports=mongoose.model("User",userSchema);