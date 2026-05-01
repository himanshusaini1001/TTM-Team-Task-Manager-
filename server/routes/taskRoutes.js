const express = require("express");
const Joi = require("joi");
const asyncHandler = require("../middleware/asyncHandler");
const validate = require("../middleware/validate");
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { TASK_STATUS, TASK_PRIORITY } = require("../models/Task");

const router = express.Router();
const objectId = () => Joi.string().hex().length(24);

const createSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().trim().min(2).max(200).required(),
    description: Joi.string().allow("").max(5000).optional(),
    status: Joi.string().valid(...TASK_STATUS).optional(),
    priority: Joi.string().valid(...TASK_PRIORITY).optional(),
    deadline: Joi.date().iso().required(),
    assignedTo: objectId().required(),
    project: objectId().required(),
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true),
});

const listSchema = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object({
    projectId: objectId().optional(),
    status: Joi.string().valid(...TASK_STATUS).optional(),
    priority: Joi.string().valid(...TASK_PRIORITY).optional(),
    search: Joi.string().allow("").max(100).optional(),
    overdue: Joi.string().valid("true", "false").optional(),
  }).unknown(true),
  params: Joi.object().unknown(true),
});

const taskIdParams = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object().unknown(true),
  params: Joi.object({
    taskId: objectId().required(),
  }).required(),
});

const updateSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().trim().min(2).max(200).optional(),
    description: Joi.string().allow("").max(5000).optional(),
    status: Joi.string().valid(...TASK_STATUS).optional(),
    priority: Joi.string().valid(...TASK_PRIORITY).optional(),
    deadline: Joi.date().iso().optional(),
    assignedTo: objectId().optional(),
  })
    .min(1)
    .required(),
  query: Joi.object().unknown(true),
  params: Joi.object({
    taskId: objectId().required(),
  }).required(),
});

router.use(auth);

router.get("/", validate(listSchema), asyncHandler(listTasks));
router.get("/:taskId", validate(taskIdParams), asyncHandler(getTask));

router.post("/", requireRole("admin"), validate(createSchema), asyncHandler(createTask));
router.patch("/:taskId", validate(updateSchema), asyncHandler(updateTask));
router.delete("/:taskId", requireRole("admin"), validate(taskIdParams), asyncHandler(deleteTask));

module.exports = router;

