const express=require("express")
const cors=require("cors")
const app=express()

const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const authRoutes=require("./routes/authRoutes")
const userRoutes=require("./routes/userRoutes")
const errorhandling = require("./middleware/errormiddlewarehandling")

const allowedorigins=["http://localhost:5173",
    "intenship-fsd.vercel.app"
]
const limiter=require("../Backend/middleware/ratelimitmiddleware")
const corsOption={
    origin:function(origin,callback){
        if(!origin){
          return  callback(null,true)
        }
         if(allowedorigins.includes(origin)){
             callback(null,true)
         }else{
            callback(new Error("not allowed by CORS"))
         }
},

    methods:["GET","POST","PUSH","PATCH","DELETE"],
    allowedHeader:["content_type","Authorization"]
  }

app.use(cors(corsOption))
app.use(express.json())
app.use(limiter);
app.use("/api/auth",limiter,authRoutes);
app.use("/api/user",limiter,userRoutes);
app.use(errorhandling)

app.listen(5001,()=>{
    console.log("server running on port 5001")
    console.log("success iso")
})