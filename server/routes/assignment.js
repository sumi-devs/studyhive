const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentStats, // 👈 add this
} = require("../controllers/assignmentController");

router.get("/", authMiddleware, getAssignments);
router.post("/", authMiddleware, addAssignment);
router.put("/:id", authMiddleware, updateAssignment);
router.delete("/:id", authMiddleware, deleteAssignment);

// 👇 NEW STATS ROUTE
router.get("/stats", authMiddleware, getAssignmentStats);

module.exports = router;
