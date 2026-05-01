const jwt = require("jsonwebtoken");
const { getEnv } = require("../config/env");
const User = require("../models/User");

async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [, token] = header.split(" ");

    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = jwt.verify(token, getEnv("JWT_SECRET"));
    const user = await User.findById(payload.sub).select("-passwordHash");

    if (!user) return res.status(401).json({ message: "Unauthorized" });

    req.user = user;
    return next();
  } catch (e) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

module.exports = { auth };

