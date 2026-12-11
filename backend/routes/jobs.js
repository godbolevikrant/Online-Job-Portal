const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const Job = require("../models/Job");
const User = require("../models/User");
const Application = require("../models/Application");
const asyncHandler = require("../middleware/asyncHandler");
const { requireAuth, optionalAuth, requireRole } = require("../middleware/auth");
const { RESUME_DIR } = require("../middleware/upload");

const router = express.Router();
const PAGE_SIZE = 10;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const FIELDS = [
  "title", "company", "location", "type", "workMode", "category", "experience",
  "salaryMin", "salaryMax", "currency", "description", "skills", "status",
];

// Takes only allowed fields from the request body
function pickJobFields(body) {
  const data = {};
  for (const key of FIELDS) {
    if (body[key] === undefined) continue;
    data[key] = body[key];
  }
  if (typeof data.skills === "string") data.skills = data.skills.split(",");
  if (Array.isArray(data.skills)) {
    data.skills = data.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 15);
  }
  for (const key of ["salaryMin", "salaryMax"]) {
    if (data[key] === "" || data[key] === null) data[key] = undefined;
    else if (data[key] !== undefined) data[key] = Number(data[key]);
  }
  return data;
}

// ----- Public list with search, filters and pagination -----
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { q, location, type, workMode, category, experience, minSalary, sort } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const filter = { status: "open" };
    if (type) filter.type = String(type);
    if (workMode) filter.workMode = String(workMode);
    if (category) filter.category = String(category);
    if (experience) filter.experience = String(experience);
    if (minSalary) filter.salaryMax = { $gte: Number(minSalary) || 0 };
    if (location) filter.location = new RegExp(escapeRegex(String(location).slice(0, 60)), "i");
    if (q) {
      const rx = new RegExp(escapeRegex(String(q).slice(0, 60)), "i");
      filter.$or = [{ title: rx }, { company: rx }, { skills: rx }];
    }

    const order = sort === "salary" ? { salaryMax: -1, createdAt: -1 } : { createdAt: -1 };

    const [jobs, total] = await Promise.all([
      Job.find(filter).sort(order).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
      Job.countDocuments(filter),
    ]);

    res.json({ jobs, total, page, pages: Math.max(Math.ceil(total / PAGE_SIZE), 1) });
  })
);

// ----- Seeker: saved jobs (must come before /:id) -----
router.get(
  "/saved",
  requireAuth,
  requireRole("seeker"),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).populate({ path: "savedJobs", options: { lean: true } });
    res.json({ jobs: (user?.savedJobs || []).filter(Boolean) });
  })
);

// ----- Employer: own jobs with applicant counts (must come before /:id) -----
router.get(
  "/employer/mine",
  requireAuth,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const jobs = await Job.find({ employer: req.user.id }).sort({ createdAt: -1 }).lean();
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: "$job", n: { $sum: 1 } } },
    ]);
    const byJob = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json({ jobs: jobs.map((j) => ({ ...j, applicantCount: byJob[String(j._id)] || 0 })) });
  })
);

// ----- Single job -----
router.get(
  "/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ message: "Job not found." });

    let hasApplied = false;
    let isSaved = false;
    if (req.user && req.user.role === "seeker") {
      hasApplied = !!(await Application.exists({ job: job._id, applicant: req.user.id }));
      isSaved = !!(await User.exists({ _id: req.user.id, savedJobs: job._id }));
    }
    res.json({ job, hasApplied, isSaved });
  })
);

// ----- Employer: create -----
router.post(
  "/",
  requireAuth,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const data = pickJobFields(req.body);
    if (!data.company) {
      const user = await User.findById(req.user.id);
      data.company = user?.companyName;
    }
    delete data.status; // new jobs always start open
    const job = await Job.create({ ...data, employer: req.user.id });
    res.status(201).json(job);
  })
);

// ----- Employer: update (own jobs only) -----
router.put(
  "/:id",
  requireAuth,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found." });
    if (String(job.employer) !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own jobs." });
    }
    job.set(pickJobFields(req.body));
    await job.save();
    res.json(job);
  })
);

// ----- Employer: delete (also removes its applications and resume files) -----
router.delete(
  "/:id",
  requireAuth,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found." });
    if (String(job.employer) !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own jobs." });
    }
    const apps = await Application.find({ job: job._id }).select("resumeFile");
    await Promise.all(
      apps.map((a) => fs.unlink(path.join(RESUME_DIR, a.resumeFile)).catch(() => {}))
    );
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.json({ message: "Job deleted." });
  })
);

// ----- Seeker: save / unsave -----
router.post(
  "/:id/save",
  requireAuth,
  requireRole("seeker"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id).select("_id");
    if (!job) return res.status(404).json({ message: "Job not found." });

    const already = await User.exists({ _id: req.user.id, savedJobs: job._id });
    await User.updateOne(
      { _id: req.user.id },
      already ? { $pull: { savedJobs: job._id } } : { $addToSet: { savedJobs: job._id } }
    );
    res.json({ saved: !already });
  })
);

module.exports = router;
