const express = require("express");
const Joi = require("joi");
const asyncHandler = require("../middleware/asyncHandler");
const validate = require("../middleware/validate");
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const { listUsers } = require("../controllers/userController");

const router = express.Router();

const listSchema = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object({
    role: Joi.string().valid("admin", "member").optional(),
    search: Joi.string().allow("").max(100).optional(),
  }).unknown(true),
  params: Joi.object().unknown(true),
});

router.get("/", auth, requireRole("admin"), validate(listSchema), asyncHandler(listUsers));

module.exports = router;

