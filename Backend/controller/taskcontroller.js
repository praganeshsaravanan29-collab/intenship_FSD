const Task = require("../models/task");
const User = require("../models/user");

// GET: admin sees all allocated tasks; regular user sees only tasks allocated to them
const getTasks = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user.id };

    const tasks = await Task.find(filter)
      .populate("user", "name email role")
      .populate("assignedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST: admin allocates a task to a specific user
const createTask = async (req, res) => {
  try {
    const { title, description, userId, user } = req.body;
    const targetUserId = userId || user;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Task title is required" });
    }

    if (!targetUserId) {
      return res.status(400).json({ success: false, message: "Please select a user to allocate the task" });
    }

    const assignedUser = await User.findById(targetUserId).select("_id name email role");
    if (!assignedUser) {
      return res.status(404).json({ success: false, message: "Assigned user not found" });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : "",
      user: assignedUser._id,
      assignedBy: req.user.id
    });

    await task.populate([
      { path: "user", select: "name email role" },
      { path: "assignedBy", select: "name email" }
    ]);

    res.status(201).json({ success: true, message: "Task allocated successfully", task });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT: admin can update/reallocate any task; assigned user can toggle completion status
const updateTask = async (req, res) => {
  try {
    const { title, description, completed, userId, user } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    if (req.user.role === "admin") {
      if (title !== undefined) {
        if (!title.trim()) {
          return res.status(400).json({ success: false, message: "Task title cannot be empty" });
        }
        task.title = title.trim();
      }
      if (description !== undefined) task.description = description.trim();
      if (completed !== undefined) task.completed = Boolean(completed);

      const targetUserId = userId || user;
      if (targetUserId !== undefined) {
        const assignedUser = await User.findById(targetUserId).select("_id");
        if (!assignedUser) {
          return res.status(404).json({ success: false, message: "Assigned user not found" });
        }
        task.user = assignedUser._id;
      }
    } else {
      if (task.user.toString() !== req.user.id.toString()) {
        return res.status(403).json({ success: false, message: "You do not have permission to update this task" });
      }

      if (title !== undefined || description !== undefined || userId !== undefined || user !== undefined) {
        return res.status(403).json({ success: false, message: "Only admin can edit or reassign tasks" });
      }

      if (completed !== undefined) {
        task.completed = Boolean(completed);
      }
    }

    await task.save();
    await task.populate([
      { path: "user", select: "name email role" },
      { path: "assignedBy", select: "name email" }
    ]);

    res.status(200).json({ success: true, message: "Task updated", task });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE: admin deletes a task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.status(200).json({ success: true, message: "Task deleted" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
