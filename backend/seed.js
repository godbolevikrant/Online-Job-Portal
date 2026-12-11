// Adds demo accounts and sample jobs: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Job = require("./models/Job");

const DEMO_EMAILS = ["employer@demo.com", "seeker@demo.com"];

(async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/jobportal");

  const old = await User.find({ email: { $in: DEMO_EMAILS } }).select("_id");
  await Job.deleteMany({ employer: { $in: old.map((u) => u._id) } });
  await User.deleteMany({ email: { $in: DEMO_EMAILS } });

  const employer = await User.create({
    name: "Demo Employer", email: "employer@demo.com", password: "password123",
    role: "employer", companyName: "Northwind Labs",
  });
  await User.create({ name: "Demo Seeker", email: "seeker@demo.com", password: "password123", role: "seeker" });

  const base = { employer: employer._id, company: "Northwind Labs", currency: "INR" };
  await Job.insertMany([
    { ...base, title: "Frontend Developer", location: "Bengaluru", type: "Full-time", workMode: "Hybrid", category: "Engineering", experience: "Mid level", salaryMin: 800000, salaryMax: 1400000, skills: ["React", "JavaScript", "CSS"], description: "Build and ship user-facing features in React.\n\nYou will work with designers and backend engineers, review code, and own features end to end." },
    { ...base, title: "Node.js Backend Engineer", location: "Hyderabad", type: "Full-time", workMode: "On-site", category: "Engineering", experience: "Mid level", salaryMin: 900000, salaryMax: 1600000, skills: ["Node.js", "Express", "MongoDB"], description: "Design and maintain REST APIs and background jobs.\n\nExperience with MongoDB and testing is a plus." },
    { ...base, title: "UI/UX Designer", location: "Remote", type: "Contract", workMode: "Remote", category: "Design", experience: "Mid level", salaryMin: 600000, salaryMax: 1000000, skills: ["Figma", "Prototyping"], description: "Design clean, accessible interfaces for our web products and run small user tests." },
    { ...base, title: "Marketing Intern", location: "Pune", type: "Internship", workMode: "On-site", category: "Marketing", experience: "Entry level", salaryMin: 120000, salaryMax: 240000, skills: ["Social media", "Writing"], description: "Help plan campaigns, write posts and track results. A great first role in marketing." },
    { ...base, title: "Accounts Executive", location: "Chennai", type: "Full-time", workMode: "On-site", category: "Finance", experience: "Entry level", salaryMin: 300000, salaryMax: 450000, skills: ["Tally", "Excel"], description: "Handle daily bookkeeping, invoices and monthly reconciliations." },
    { ...base, title: "Senior Sales Manager", location: "Mumbai", type: "Full-time", workMode: "Hybrid", category: "Sales", experience: "Senior", salaryMin: 1800000, salaryMax: 2600000, skills: ["B2B sales", "Negotiation"], description: "Lead a small sales team, own the regional target and build long-term client relationships." },
  ]);

  console.log("Seeded. Employer: employer@demo.com / password123, Seeker: seeker@demo.com / password123");
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
