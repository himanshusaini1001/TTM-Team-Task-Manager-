const express = require("express");
const Joi = require("joi");
const { signup, login, me } = require("../controllers/authController");
const asyncHandler = require("../middleware/asyncHandler");
const validate = require("../middleware/validate");
const { auth } = require("../middleware/auth");
const { USER_ROLES } = require("../models/User");

const router = express.Router();

const signupSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(72).required(),
    role: Joi.string().valid(...USER_ROLES).optional(),
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true),
});

const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(72).required(),
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true),
});

router.post("/signup", validate(signupSchema), asyncHandler(signup));
router.post("/login", validate(loginSchema), asyncHandler(login));
router.get("/me", auth, asyncHandler(me));

module.exports = router;

