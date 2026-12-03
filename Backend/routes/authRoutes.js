const express = require("express")
const router = express.Router();

const {registerUser} = require("../controller/authController")
const  {loginUser} = require("../controller/authController")
const authmiddleware = require("../middleware/authmiddleware");
//const authrollmiddleware = require("../middleware/rollmiddleware");

router.post("/register",registerUser);
router.post("/login",loginUser);



module.exports = router;


