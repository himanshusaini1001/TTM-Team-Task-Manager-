const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");

function canAccessTask(user, task) {
  if (user.role === "admin") return String(task.createdBy) === String(user._id);
  return String(task.assignedTo) === String(user._id);
}

async function createTask(req, res) {
  const { title, description, status, priority, deadline, assignedTo, project } = req.body;

  const proj = await Project.findById(project);
  if (!proj) return res.status(404).json({ message: "Project not found" });
  if (String(proj.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  // Assigned user must be admin (creator) or a project member
  const isMember = proj.members.some((m) => String(m) === String(assignedTo));
  if (!isMember && String(assignedTo) !== String(req.user._id)) {
    return res.status(400).json({ message: "Assigned user must be in project members" });
  }

  const task = await Task.create({
    title,
    description: description || "",
    status,
    priority,
    deadline,
    assignedTo,
    project,
    createdBy: req.user._id,
  });

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email role")
    .populate("project", "name");

  return res.status(201).json({ task: populated });
}

async function listTasks(req, res) {
  const { projectId, status, priority, search, overdue } = req.query;

  const filter = {};
  if (req.user.role === "admin") {
    filter.createdBy = req.user._id;
  } else {
    filter.assignedTo = req.user._id;
  }

  if (projectId) filter.project = projectId;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: String(search), $options: "i" };
  if (overdue === "true") {
    filter.deadline = { $lt: new Date() };
    filter.status = { $ne: "Completed" };
  }

  const tasks = await Task.find(filter)
    .sort({ deadline: 1 })
    .populate("assignedTo", "name email role")
    .populate("project", "name");

  return res.json({ tasks });
}

async function getTask(req, res) {
  const task = await Task.findById(req.params.taskId)
    .populate("assignedTo", "name email role")
    .populate("project", "name createdBy");
  if (!task) return res.status(404).json({ message: "Task not found" });

  if (!canAccessTask(req.user, task)) return res.status(403).json({ message: "Forbidden" });
  return res.json({ task });
}

async function updateTask(req, res) {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: "Task not found" });

  // Admin can edit tasks they created. Member can only change their own task status.
  if (req.user.role === "admin") {
    if (String(task.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { title, description, status, priority, deadline, assignedTo } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (deadline !== undefined) task.deadline = deadline;
    if (assignedTo !== undefined) {
      // Validate new assignee is in project members or admin
      const proj = await Project.findById(task.project);
      if (!proj) return res.status(404).json({ message: "Project not found" });
      const isMember = proj.members.some((m) => String(m) === String(assignedTo));
      if (!isMember && String(assignedTo) !== String(req.user._id)) {
        return res.status(400).json({ message: "Assigned user must be in project members" });
      }
      task.assignedTo = assignedTo;
    }
  } else {
    if (String(task.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { status } = req.body;
    if (status !== undefined) task.status = status;
  }

  await task.save();

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email role")
    .populate("project", "name");

  return res.json({ task: populated });
}

async function deleteTask(req, res) {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: "Task not found" });
  if (req.user.role !== "admin" || String(task.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  await task.deleteOne();
  return res.json({ message: "Task deleted" });
}

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };

