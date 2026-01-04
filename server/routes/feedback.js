const express = require("express");
const router = express.Router();
const {
  createFeedback,
  getAllFeedback,
  updateFeedback,
  deleteFeedback,
  getFeedbackAnalytics,
} = require("../controllers/feedbackController");
const authMiddleware = require("../middleware/authMiddleware");

// CRUD Routes
router.post("/", authMiddleware, createFeedback);
router.get("/", authMiddleware, getAllFeedback);
router.put("/:id", authMiddleware, updateFeedback);
router.delete("/:id", authMiddleware, deleteFeedback);

// Analytics Route
router.get("/analytics", authMiddleware, getFeedbackAnalytics);

module.exports = router;
