const User = require("../models/User");

async function listUsers(req, res) {
  const { role, search } = req.query;

  const filter = {};
  if (role) filter.role = role;
  if (search) filter.name = { $regex: String(search), $options: "i" };

  const users = await User.find(filter)
    .select("name email role")
    .sort({ name: 1 });

  return res.json({ users });
}

module.exports = { listUsers };

