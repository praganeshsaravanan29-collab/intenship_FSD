const express = require("express")
const router = express.Router();

const { getUser} = require("../controller/userContoller")


const authmiddleware = require("../middleware/authmiddleware");
const authrollmiddleware = require("../middleware/rollmiddleware");
const { getuserbyId } = require("../controller/userContoller");

router.get("/getUsers",
    authmiddleware,
    authrollmiddleware("admin"),
    getUser
)
router.get("/getuserbyid",
    authmiddleware,
    getuserbyId,
)


module.exports=router;