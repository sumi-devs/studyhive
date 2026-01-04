const mongoose = require("mongoose");

const userGroupReportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportType: {
      type: String,
      enum: ["User", "Group"],
      required: true,
    },
    targetId: {
      type: String,
      default: "",
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Low",
    },
    reasons: {
      type: [String],
      default: [],
    },
    urgency: {
      type: String,
      enum: ["Normal", "Urgent", "Critical"],
      default: "Normal",
    },
    anonymous: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Open", "Reviewed", "Closed"],
      default: "Open",
    },
  },
  { timestamps: true, collection: "user_report_master" }
);

module.exports = mongoose.model("UserGroupReport", userGroupReportSchema);
