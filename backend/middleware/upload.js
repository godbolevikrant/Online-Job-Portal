const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const RESUME_DIR = path.join(__dirname, "..", "uploads", "resumes");
const ALLOWED = [".pdf", ".doc", ".docx"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, RESUME_DIR),
  // Random file names: nobody can guess a resume's location
  filename: (req, file, cb) =>
    cb(null, crypto.randomBytes(16).toString("hex") + path.extname(file.originalname).toLowerCase()),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    const err = new Error("Resume must be a PDF, DOC or DOCX file.");
    err.status = 400;
    cb(err);
  },
});

module.exports = { upload, RESUME_DIR };
