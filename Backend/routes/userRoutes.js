const express = require("express")
const router = express.Router();

const {registerUser, getUser} = require("../controller/userController")
const  {loginUser} = require("../controller/userController")
router.post("/register",registerUser);
router.post("/login",loginUser);
router.get("/getuser",getUser)


module.exports = router;