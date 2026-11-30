const express=require("express")
const cors=require("cors")
const app=express()

const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes=require("./routes/userRoutes")
app.use(cors())
app.use(express.json())
app.use("/api/user",userRoutes);


app.listen(5001,()=>{
    console.log("server running on port 5001")
    console.log("success iso")
})