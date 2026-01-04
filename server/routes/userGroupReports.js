const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const reportController = require("../controllers/userGroupReportController");

console.log("✅ userGroupReports route loaded");

router.post("/", authMiddleware, reportController.createReport);
router.get("/", authMiddleware, reportController.getAllReports);
router.get("/my", authMiddleware, reportController.getMyReports);
router.put("/:id", authMiddleware, reportController.updateReportStatus);

module.exports = router;
