const UserGroupReport = require("../models/UserGroupReport");

exports.createReport = async (req, res) => {
  try {
    // Fix: Check for both userId and id to be compatible
    const userId = req.user?.userId || req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const {
      reportType,
      targetId,
      title,
      description,
      severity,
      reasons,
      urgency,
      anonymous,
    } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ success: false, message: "Title and description are required" });
    }

    const report = new UserGroupReport({
      reporter: userId,
      reportType,
      targetId: targetId || "",
      title,
      description,
      severity,
      reasons: Array.isArray(reasons) ? reasons : reasons ? [reasons] : [],
      urgency,
      anonymous: anonymous === "true" || anonymous === true,
    });

    const saved = await report.save();
    console.log("✅ Report saved successfully:", saved._id);
    
    res.status(201).json({ success: true, report: saved });
  } catch (err) {
    console.error("❌ Error creating report:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error", 
      error: err.message 
    });
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const reports = await UserGroupReport.find()
      .populate("reporter", "username email")
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    console.error("❌ Error fetching all reports:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getMyReports = async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const reports = await UserGroupReport.find({ reporter: userId })
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    console.error("❌ Error fetching my reports:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!["Open", "Reviewed", "Closed"].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid status value" 
      });
    }

    const updated = await UserGroupReport.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: "Report not found" 
      });
    }

    res.json({ success: true, updated });
  } catch (err) {
    console.error("❌ Error updating report status:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
