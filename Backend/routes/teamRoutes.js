const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rollmiddleware");
const {
  getMyTeams,
  getAllTeams,
  createTeam,
  sendTeamRequest,
  respondTeamRequest
} = require("../controller/teamcontroller");

router.use(authmiddleware);

router.get("/", getMyTeams);
router.get("/all", authorizedrole("admin"), getAllTeams);
router.post("/", createTeam);
router.post("/:teamId/invite", sendTeamRequest);
router.patch("/:teamId/respond", respondTeamRequest);

module.exports = router;
