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
app.use(cors())
app.use(express.json())
app.use("/api/auth",authRoutes);
app.use("/api/user",userRoutes);
app.use(errorhandling)

app.listen(5001,()=>{
    console.log("server running on port 5001")
    console.log("success iso")
})