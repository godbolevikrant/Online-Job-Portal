const mongoose = require("mongoose");

const STATUSES = ["Applied", "Shortlisted", "Rejected", "Hired"];

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coverLetter: { type: String, trim: true, maxlength: [3000, "Cover letter must be 3000 characters or fewer"] },
    resumeFile: { type: String, required: true }, // stored file name, never exposed publicly
    resumeName: { type: String, required: true }, // original name shown to the employer
    status: { type: String, enum: STATUSES, default: "Applied" },
  },
  { timestamps: true }
);

// One application per person per job
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);
Application.STATUSES = STATUSES;
module.exports = Application;
