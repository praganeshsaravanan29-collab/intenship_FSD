const express = require("express")
const router = express.Router();

const { getUser, updateuserprofile, getProfilePhoto, uploadProfilePhoto} = require("../controller/userContoller")


const authmiddleware = require("../middleware/authmiddleware");
const authrollmiddleware = require("../middleware/rollmiddleware");
const upload=require("../middleware/uploadimagemiddleware")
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
router.patch("/updateprofile",authmiddleware,authrollmiddleware("admin"),updateuserprofile)

router.post(
  "/upload-profile-photo",
  authmiddleware,
  upload.single("profilePhoto"),
  uploadProfilePhoto
);
router.get(
  "/get-profile-photo",
  authmiddleware,
  getProfilePhoto
);


module.exports=router;