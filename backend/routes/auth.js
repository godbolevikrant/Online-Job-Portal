const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const sign = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || "");
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");
    const role = req.body.role === "employer" ? "employer" : "seeker";
    const companyName = role === "employer" ? String(req.body.companyName || "") : undefined;

    if (await User.exists({ email })) {
      return res.status(409).json({
        message: "An account with this email already exists.",
        errors: { email: "An account with this email already exists" },
      });
    }

    const user = await User.create({ name, email, password, role, companyName });
    res.status(201).json({ token: sign(user), user });
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    res.json({ token: sign(user), user });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: "Account not found." });
    res.json({ user });
  })
);

module.exports = router;
