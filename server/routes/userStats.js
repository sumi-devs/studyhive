const express = require("express");
const router = express.Router();
const { getUserStats } = require("../controllers/userStatsController");
const authMiddleware = require("../middleware/authMiddleware");

// Protected route
router.get("/", authMiddleware, getUserStats);

module.exports = router;
