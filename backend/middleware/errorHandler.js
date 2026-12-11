module.exports = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    const errors = Object.fromEntries(
      Object.entries(err.errors).map(([field, e]) => [field, e.message])
    );
    return res.status(400).json({ message: "Please fix the highlighted fields.", errors });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Resume must be 5 MB or smaller." });
  }
  if (err.code === 11000) return res.status(409).json({ message: "That value is already in use." });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id." });

  if (err.status) return res.status(err.status).json({ message: err.message });

  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
};
