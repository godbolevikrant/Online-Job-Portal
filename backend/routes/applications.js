const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const Application = require("../models/Application");
const Job = require("../models/Job");
const asyncHandler = require("../middleware/asyncHandler");
const { requireAuth, requireRole } = require("../middleware/auth");
const { upload, RESUME_DIR } = require("../middleware/upload");

const router = express.Router();

const removeFile = (name) => fs.unlink(path.join(RESUME_DIR, name)).catch(() => {});

// ----- Seeker: apply with a resume -----
router.post(
  "/job/:jobId",
  requireAuth,
  requireRole("seeker"),
  upload.single("resume"),
  asyncHandler(async (req, res) => {
    const file = req.file;
    const job = await Job.findById(req.params.jobId);

    if (!job || job.status !== "open") {
      if (file) await removeFile(file.filename);
      return res.status(404).json({ message: "This job is no longer accepting applications." });
    }
    if (!file) {
      return res.status(400).json({ message: "Please attach your resume.", errors: { resume: "Resume is required" } });
    }

    try {
      const application = await Application.create({
        job: job._id,
        applicant: req.user.id,
        coverLetter: String(req.body.coverLetter || ""),
        resumeFile: file.filename,
        resumeName: file.originalname,
      });
      res.status(201).json(application);
    } catch (err) {
      await removeFile(file.filename);
      if (err.code === 11000) {
        return res.status(409).json({ message: "You have already applied to this job." });
      }
      throw err;
    }
  })
);

// ----- Seeker: my applications -----
router.get(
  "/mine",
  requireAuth,
  requireRole("seeker"),
  asyncHandler(async (req, res) => {
    const applications = await Application.find({ applicant: req.user.id })
      .select("-resumeFile")
      .populate("job", "title company location type status")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ applications });
  })
);

// ----- Employer: applicants for one of my jobs -----
router.get(
  "/job/:jobId",
  requireAuth,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.jobId).select("title employer").lean();
    if (!job) return res.status(404).json({ message: "Job not found." });
    if (String(job.employer) !== req.user.id) {
      return res.status(403).json({ message: "You can only view applicants for your own jobs." });
    }
    const applications = await Application.find({ job: job._id })
      .select("-resumeFile")
      .populate("applicant", "name email")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ job: { _id: job._id, title: job.title }, applications });
  })
);

// ----- Employer: change an applicant's status -----
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const application = await Application.findById(req.params.id).populate("job", "employer");
    if (!application) return res.status(404).json({ message: "Application not found." });
    if (String(application.job.employer) !== req.user.id) {
      return res.status(403).json({ message: "You can only manage your own applicants." });
    }
    if (!Application.STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status." });
    }
    application.status = req.body.status;
    await application.save();
    res.json({ status: application.status });
  })
);

// ----- Resume download: only the applicant or the job's employer -----
router.get(
  "/:id/resume",
  requireAuth,
  asyncHandler(async (req, res) => {
    const application = await Application.findById(req.params.id).populate("job", "employer");
    if (!application) return res.status(404).json({ message: "Application not found." });

    const isApplicant = String(application.applicant) === req.user.id;
    const isEmployer = application.job && String(application.job.employer) === req.user.id;
    if (!isApplicant && !isEmployer) {
      return res.status(403).json({ message: "You don't have access to this resume." });
    }
    res.download(path.join(RESUME_DIR, application.resumeFile), application.resumeName);
  })
);

module.exports = router;
