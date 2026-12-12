const Project = require("../models/project");
const Team = require("../models/team");

const ALLOWED_STATUSES = ["Pending", "In Progress", "Completed", "On Hold"];

const populateProject = [
  { path: "createdBy", select: "name email" },
  {
    path: "team",
    select: "name members",
    populate: { path: "members", select: "name email" }
  }
];

async function canAccessProject(project, user) {
  if (user.role === "admin") return true;
  if (project.createdBy.toString() === user.id.toString()) return true;

  if (project.team) {
    const teamId = project.team._id || project.team;
    const team = await Team.findById(teamId).select("members");
    if (team && team.members.some((m) => m.toString() === user.id.toString())) {
      return true;
    }
  }
  return false;
}

// GET /api/projects: admin sees all projects & statuses; users see their own/team projects
const getProjects = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== "admin") {
      const userTeams = await Team.find({ members: req.user.id }).select("_id");
      const teamIds = userTeams.map((t) => t._id);
      filter = {
        $or: [{ createdBy: req.user.id }, { team: { $in: teamIds } }]
      };
    }

    const projects = await Project.find(filter)
      .populate(populateProject)
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/projects: create a project with a user-provided projectId
const createProject = async (req, res) => {
  try {
    const { projectId, title, description, status, teamId } = req.body;

    if (!projectId || !projectId.trim()) {
      return res.status(400).json({ success: false, message: "Project ID is required" });
    }
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Project title is required" });
    }

    const cleanProjectId = projectId.trim();
    const existing = await Project.findOne({ projectId: cleanProjectId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Project ID "${cleanProjectId}" already exists`
      });
    }

    const projectStatus = status || "Pending";
    if (!ALLOWED_STATUSES.includes(projectStatus)) {
      return res.status(400).json({ success: false, message: "Invalid project status" });
    }

    let validTeamId = null;
    if (teamId) {
      const team = await Team.findById(teamId);
      if (!team) {
        return res.status(404).json({ success: false, message: "Selected team not found" });
      }
      const isMember =
        req.user.role === "admin" ||
        team.members.some((m) => m.toString() === req.user.id.toString());
      if (!isMember) {
        return res.status(403).json({
          success: false,
          message: "You are not a member of the selected team"
        });
      }
      validTeamId = team._id;
    }

    const project = await Project.create({
      projectId: cleanProjectId,
      title: title.trim(),
      description: description ? description.trim() : "",
      status: projectStatus,
      team: validTeamId,
      createdBy: req.user.id
    });

    await project.populate(populateProject);

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Project ID already exists"
      });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid team ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/projects/:id: update a project
const updateProject = async (req, res) => {
  try {
    const { projectId, title, description, status, teamId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const allowed = await canAccessProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this project"
      });
    }

    if (projectId !== undefined) {
      if (!projectId.trim()) {
        return res.status(400).json({ success: false, message: "Project ID cannot be empty" });
      }
      const cleanProjectId = projectId.trim();
      if (cleanProjectId !== project.projectId) {
        const duplicate = await Project.findOne({ projectId: cleanProjectId });
        if (duplicate) {
          return res.status(409).json({
            success: false,
            message: `Project ID "${cleanProjectId}" already exists`
          });
        }
        project.projectId = cleanProjectId;
      }
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: "Project title cannot be empty" });
      }
      project.title = title.trim();
    }

    if (description !== undefined) {
      project.description = description.trim();
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid project status" });
      }
      project.status = status;
    }

    if (teamId !== undefined) {
      if (!teamId) {
        project.team = null;
      } else {
        const team = await Team.findById(teamId);
        if (!team) {
          return res.status(404).json({ success: false, message: "Selected team not found" });
        }
        const isMember =
          req.user.role === "admin" ||
          team.members.some((m) => m.toString() === req.user.id.toString());
        if (!isMember) {
          return res.status(403).json({
            success: false,
            message: "You are not a member of the selected team"
          });
        }
        project.team = team._id;
      }
    }

    await project.save();
    await project.populate(populateProject);

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Project ID already exists" });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/projects/:id: delete a project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const allowed = await canAccessProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this project"
      });
    }

    await project.deleteOne();
    res.status(200).json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid project ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject
};

