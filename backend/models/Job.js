const mongoose = require("mongoose");

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const WORK_MODES = ["On-site", "Hybrid", "Remote"];
const CATEGORIES = [
  "Engineering", "Design", "Marketing", "Sales", "Finance",
  "Operations", "Healthcare", "Education", "Other",
];
const EXPERIENCE = ["Entry level", "Mid level", "Senior"];

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: [true, "Job title is required"], trim: true, maxlength: 120 },
    company: { type: String, required: [true, "Company name is required"], trim: true, maxlength: 120 },
    location: { type: String, required: [true, "Location is required"], trim: true, maxlength: 120 },
    type: { type: String, enum: JOB_TYPES, required: [true, "Job type is required"] },
    workMode: { type: String, enum: WORK_MODES, default: "On-site" },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    experience: { type: String, enum: EXPERIENCE, default: "Entry level" },
    salaryMin: { type: Number, min: [0, "Salary can't be negative"] },
    salaryMax: { type: Number, min: [0, "Salary can't be negative"] },
    currency: { type: String, default: "INR", uppercase: true, maxlength: 3 },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [5000, "Description must be 5000 characters or fewer"],
    },
    skills: [{ type: String, trim: true, maxlength: 40 }],
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, createdAt: -1 });

jobSchema.pre("validate", function () {
  if (this.salaryMin != null && this.salaryMax != null && this.salaryMax < this.salaryMin) {
    this.invalidate("salaryMax", "Maximum salary must be at least the minimum");
  }
});

module.exports = mongoose.model("Job", jobSchema);
