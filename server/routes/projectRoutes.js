const express = require("express");
const Joi = require("joi");
const asyncHandler = require("../middleware/asyncHandler");
const validate = require("../middleware/validate");
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require("../controllers/projectController");

const router = express.Router();

const objectId = () => Joi.string().hex().length(24);

const createSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    description: Joi.string().allow("").max(2000).optional(),
    memberIds: Joi.array().items(objectId()).default([]),
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true),
});

const updateSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).optional(),
    description: Joi.string().allow("").max(2000).optional(),
  }).min(1).required(),
  query: Joi.object().unknown(true),
  params: Joi.object({
    projectId: objectId().required(),
  }).required(),
});

const projectIdParams = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object().unknown(true),
  params: Joi.object({
    projectId: objectId().required(),
  }).required(),
});

const memberSchema = Joi.object({
  body: Joi.object({
    userId: objectId().required(),
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object({
    projectId: objectId().required(),
  }).required(),
});

router.use(auth);

router.get("/", asyncHandler(listProjects));
router.get("/:projectId", validate(projectIdParams), asyncHandler(getProject));

router.post("/", requireRole("admin"), validate(createSchema), asyncHandler(createProject));
router.patch("/:projectId", requireRole("admin"), validate(updateSchema), asyncHandler(updateProject));
router.delete("/:projectId", requireRole("admin"), validate(projectIdParams), asyncHandler(deleteProject));

router.post("/:projectId/members/add", requireRole("admin"), validate(memberSchema), asyncHandler(addMember));
router.post(
  "/:projectId/members/remove",
  requireRole("admin"),
  validate(memberSchema),
  asyncHandler(removeMember)
);

module.exports = router;

