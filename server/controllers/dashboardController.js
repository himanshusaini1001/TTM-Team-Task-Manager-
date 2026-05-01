const Task = require("../models/Task");

async function dashboardStats(req, res) {
  const baseMatch =
    req.user.role === "admin"
      ? { createdBy: req.user._id }
      : { assignedTo: req.user._id };

  const now = new Date();

  const [total, completed, pending, overdue] = await Promise.all([
    Task.countDocuments(baseMatch),
    Task.countDocuments({ ...baseMatch, status: "Completed" }),
    Task.countDocuments({ ...baseMatch, status: { $ne: "Completed" } }),
    Task.countDocuments({
      ...baseMatch,
      status: { $ne: "Completed" },
      deadline: { $lt: now },
    }),
  ]);

  return res.json({
    stats: { total, completed, pending, overdue },
  });
}

module.exports = { dashboardStats };

