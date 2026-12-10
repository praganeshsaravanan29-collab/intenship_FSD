const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rollmiddleware");
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} = require("../controller/taskcontroller");

// All task routes require a valid login token
router.use(authmiddleware);

// Users view their allocated tasks; admin views all allocated tasks
router.get("/", getTasks);
// Only admin can allocate or delete tasks
router.post("/", authorizedrole("admin"), createTask);
router.put("/:id", updateTask);
router.delete("/:id", authorizedrole("admin"), deleteTask);

module.exports = router;
