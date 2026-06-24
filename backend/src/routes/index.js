const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes");
const blogRoutes = require("./blogRoutes");
const commentRoutes = require("./commentRoutes");

// Health check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is up and running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

router.use("/auth", authRoutes);
router.use("/blogs", blogRoutes);
router.use("/comments", commentRoutes);

module.exports = router;
