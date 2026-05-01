const express = require("express");
const { dashboardStats } = require("../controllers/dashboardController");
const asyncHandler = require("../middleware/asyncHandler");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.get("/stats", auth, asyncHandler(dashboardStats));

module.exports = router;

