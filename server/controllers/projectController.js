const Project = require("../models/Project");
const Task = require("../models/Task");

async function createProject(req, res) {
  const { name, description, memberIds } = req.body;

  const members = Array.isArray(memberIds) ? memberIds : [];
  const project = await Project.create({
    name,
    description: description || "",
    createdBy: req.user._id,
    members,
  });

  return res.status(201).json({ project });
}

async function listProjects(req, res) {
  // Admin: projects they created. Member: projects where they're a member.
  const filter =
    req.user.role === "admin"
      ? { createdBy: req.user._id }
      : { members: req.user._id };

  const projects = await Project.find(filter)
    .sort({ createdAt: -1 })
    .populate("members", "name email role");

  return res.json({ projects });
}

async function getProject(req, res) {
  const project = await Project.findById(req.params.projectId).populate(
    "members",
    "name email role"
  );
  if (!project) return res.status(404).json({ message: "Project not found" });

  if (req.user.role !== "admin") {
    const isMember = project.members.some((m) => String(m._id) === String(req.user._id));
    if (!isMember) return res.status(403).json({ message: "Forbidden" });
  } else if (String(project.createdBy) !== String(req.user._id)) {
    // Admins only manage their own projects in this app
    return res.status(403).json({ message: "Forbidden" });
  }

  return res.json({ project });
}

async function updateProject(req, res) {
  const project = await Project.findById(req.params.projectId);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (String(project.createdBy) !== String(req.user._id))
    return res.status(403).json({ message: "Forbidden" });

  const { name, description } = req.body;
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  await project.save();

  return res.json({ project });
}

async function deleteProject(req, res) {
  const project = await Project.findById(req.params.projectId);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (String(project.createdBy) !== String(req.user._id))
    return res.status(403).json({ message: "Forbidden" });

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  return res.json({ message: "Project deleted" });
}

async function addMember(req, res) {
  const project = await Project.findById(req.params.projectId);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (String(project.createdBy) !== String(req.user._id))
    return res.status(403).json({ message: "Forbidden" });

  const { userId } = req.body;
  if (!project.members.some((m) => String(m) === String(userId))) {
    project.members.push(userId);
    await project.save();
  }

  const populated = await Project.findById(project._id).populate(
    "members",
    "name email role"
  );
  return res.json({ project: populated });
}

async function removeMember(req, res) {
  const project = await Project.findById(req.params.projectId);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (String(project.createdBy) !== String(req.user._id))
    return res.status(403).json({ message: "Forbidden" });

  const { userId } = req.body;
  project.members = project.members.filter((m) => String(m) !== String(userId));
  await project.save();

  // Unassign tasks from removed member within this project (optional safety)
  await Task.updateMany(
    { project: project._id, assignedTo: userId },
    { $set: { assignedTo: req.user._id } }
  );

  const populated = await Project.findById(project._id).populate(
    "members",
    "name email role"
  );
  return res.json({ project: populated });
}

module.exports = {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};

