const express = require("express")
const router = express.Router();

const {registerUser, getUser} = require("../controller/userController")
const  {loginUser} = require("../controller/userController")
const authmiddleware = require("../middleware/authmiddleware");
const authrollmiddleware = require("../middleware/rollmiddleware");

router.post("/register",registerUser);
router.post("/login",loginUser);
router.get("/getUsers", authmiddleware,(req, res)=>{
    res.status(200).json({
        success: true,
        message: "Profile accessed successfully",
        user: req.user
    })
})
router.get("/getUsers",
    authmiddleware,
    authrollmiddleware("admin"),
    getUser
)

module.exports = router;