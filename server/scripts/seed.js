require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const { getEnv } = require("../config/env");
const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");

async function upsertUser({ name, email, role, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { name, email: email.toLowerCase(), role, passwordHash },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
}

async function runSeed() {
  await connectDB(getEnv("MONGO_URI"));

  const admin = await upsertUser({
    name: "Admin Demo",
    email: "admin@ttm.dev",
    role: "admin",
    password: "Admin@12345",
  });

  const memberA = await upsertUser({
    name: "Alice Member",
    email: "alice@ttm.dev",
    role: "member",
    password: "Member@12345",
  });

  const memberB = await upsertUser({
    name: "Bob Member",
    email: "bob@ttm.dev",
    role: "member",
    password: "Member@12345",
  });

  const project = await Project.findOneAndUpdate(
    { name: "Website Revamp", createdBy: admin._id },
    {
      name: "Website Revamp",
      description: "Revamp marketing website with new design system",
      createdBy: admin._id,
      members: [memberA._id, memberB._id],
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  const now = new Date();
  const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);

  const tasks = [
    {
      title: "Create landing page wireframes",
      description: "Prepare responsive wireframes for hero and pricing sections.",
      status: "In Progress",
      priority: "High",
      deadline: in3Days,
      assignedTo: memberA._id,
      project: project._id,
      createdBy: admin._id,
    },
    {
      title: "Set up reusable button components",
      description: "Create Tailwind-based button variants with documentation.",
      status: "Pending",
      priority: "Medium",
      deadline: in7Days,
      assignedTo: memberB._id,
      project: project._id,
      createdBy: admin._id,
    },
    {
      title: "Fix legacy footer spacing",
      description: "Address overflow issue on 320px width.",
      status: "Pending",
      priority: "Low",
      deadline: yesterday,
      assignedTo: memberA._id,
      project: project._id,
      createdBy: admin._id,
    },
  ];

  for (const t of tasks) {
    await Task.findOneAndUpdate(
      { title: t.title, project: t.project, createdBy: t.createdBy },
      t,
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
  }

  // eslint-disable-next-line no-console
  console.log("Seed completed.");
  // eslint-disable-next-line no-console
  console.log("Admin login: admin@ttm.dev / Admin@12345");
  // eslint-disable-next-line no-console
  console.log("Member login: alice@ttm.dev / Member@12345");
  // eslint-disable-next-line no-console
  console.log("Member login: bob@ttm.dev / Member@12345");
}

runSeed()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });

