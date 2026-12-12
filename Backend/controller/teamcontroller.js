const Team = require("../models/team");
const User = require("../models/user");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function findUserByEmail(email) {
  const trimmed = email.trim();
  return User.findOne({
    email: new RegExp(`^${escapeRegex(trimmed)}$`, "i")
  }).select("_id name email role");
}

function parseEmails(emails, singleEmail) {
  const rawList = [];
  if (Array.isArray(emails)) {
    rawList.push(...emails);
  } else if (typeof emails === "string") {
    rawList.push(...emails.split(","));
  }
  if (typeof singleEmail === "string") {
    rawList.push(...singleEmail.split(","));
  }

  const seen = new Set();
  const unique = [];
  for (const item of rawList) {
    const cleaned = String(item || "").trim();
    const key = cleaned.toLowerCase();
    if (cleaned && !seen.has(key)) {
      seen.add(key);
      unique.push(cleaned);
    }
  }
  return unique;
}

const populateTeam = [
  { path: "createdBy", select: "name email" },
  { path: "members", select: "name email" },
  { path: "invitations.user", select: "name email" },
  { path: "invitations.invitedBy", select: "name email" }
];

// GET /api/teams: get user's teams and incoming pending requests
const getMyTeams = async (req, res) => {
  try {
    const teams = await Team.find({ members: req.user.id })
      .populate(populateTeam)
      .sort({ createdAt: -1 });

    const invitedTeams = await Team.find({
      invitations: {
        $elemMatch: { user: req.user.id, status: "pending" }
      }
    })
      .populate(populateTeam)
      .sort({ createdAt: -1 });

    const pendingInvites = invitedTeams.map((team) => {
      const invite = team.invitations.find(
        (inv) =>
          inv.user &&
          inv.user._id.toString() === req.user.id.toString() &&
          inv.status === "pending"
      );
      return {
        _id: invite?._id,
        teamId: team._id,
        teamName: team.name,
        invitedBy: invite?.invitedBy || team.createdBy,
        members: team.members,
        status: invite?.status || "pending"
      };
    });

    res.status(200).json({ success: true, teams, pendingInvites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/teams: create a team and send request email(s) to other user(s)
const createTeam = async (req, res) => {
  try {
    const { name, emails, email } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Team name is required" });
    }

    const emailList = parseEmails(emails, email);
    if (emailList.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Enter at least one user email to send a team request"
      });
    }

    const invitations = [];
    for (const targetEmail of emailList) {
      const targetUser = await findUserByEmail(targetEmail);
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: `No registered user found with email: ${targetEmail}`
        });
      }

      if (targetUser._id.toString() === req.user.id.toString()) {
        return res.status(400).json({
          success: false,
          message: "You cannot send a team request to yourself"
        });
      }

      const alreadyAdded = invitations.some(
        (inv) => inv.user.toString() === targetUser._id.toString()
      );
      if (!alreadyAdded) {
        invitations.push({
          user: targetUser._id,
          email: targetUser.email,
          status: "pending",
          invitedBy: req.user.id
        });
      }
    }

    const team = await Team.create({
      name: name.trim(),
      createdBy: req.user.id,
      members: [req.user.id],
      invitations
    });

    await team.populate(populateTeam);

    res.status(201).json({
      success: true,
      message: "Team created and request email(s) sent",
      team
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/teams/:teamId/invite: invite another user by email to an existing team
const sendTeamRequest = async (req, res) => {
  try {
    const { email, emails } = req.body;
    const team = await Team.findById(req.params.teamId);

    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found" });
    }

    const isMember = team.members.some(
      (memberId) => memberId.toString() === req.user.id.toString()
    );
    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "Only team members can send team requests"
      });
    }

    const emailList = parseEmails(emails, email);
    if (emailList.length === 0) {
      return res.status(400).json({ success: false, message: "User email is required" });
    }

    for (const targetEmail of emailList) {
      const targetUser = await findUserByEmail(targetEmail);
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: `No registered user found with email: ${targetEmail}`
        });
      }

      const alreadyMember = team.members.some(
        (memberId) => memberId.toString() === targetUser._id.toString()
      );
      if (alreadyMember) {
        return res.status(400).json({
          success: false,
          message: `${targetUser.email} is already in this team`
        });
      }

      const existingInvite = team.invitations.find(
        (inv) => inv.user.toString() === targetUser._id.toString()
      );
      if (existingInvite) {
        if (existingInvite.status === "pending") {
          return res.status(400).json({
            success: false,
            message: `Request already pending for ${targetUser.email}`
          });
        }
        existingInvite.status = "pending";
        existingInvite.invitedBy = req.user.id;
        existingInvite.respondedAt = null;
      } else {
        team.invitations.push({
          user: targetUser._id,
          email: targetUser.email,
          status: "pending",
          invitedBy: req.user.id
        });
      }
    }

    await team.save();
    await team.populate(populateTeam);

    res.status(200).json({
      success: true,
      message: "Team request sent successfully",
      team
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid team ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/teams/:teamId/respond: accept or reject a team request
const respondTeamRequest = async (req, res) => {
  try {
    const { action } = req.body;
    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be 'accept' or 'reject'"
      });
    }

    const team = await Team.findById(req.params.teamId);
    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found" });
    }

    const invite = team.invitations.find(
      (inv) =>
        inv.user.toString() === req.user.id.toString() &&
        inv.status === "pending"
    );

    if (!invite) {
      return res.status(404).json({
        success: false,
        message: "Pending team request not found"
      });
    }

    invite.status = action === "accept" ? "accepted" : "rejected";
    invite.respondedAt = new Date();

    if (action === "accept") {
      const alreadyMember = team.members.some(
        (memberId) => memberId.toString() === req.user.id.toString()
      );
      if (!alreadyMember) {
        team.members.push(req.user.id);
      }
    }

    await team.save();
    await team.populate(populateTeam);

    res.status(200).json({
      success: true,
      message:
        action === "accept"
          ? "Team request accepted. You are now part of the team!"
          : "Team request rejected",
      team
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid team ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/teams/all: admin sees all teams and their details
const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find({})
      .populate(populateTeam)
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, teams });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyTeams,
  getAllTeams,
  createTeam,
  sendTeamRequest,
  respondTeamRequest
};

