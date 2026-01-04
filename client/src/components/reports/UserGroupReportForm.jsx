import React, { useState } from "react";
import axios from "axios";
import Navbar from "../common/Navbar";
import "../../App.css";

export default function ReportUserGroupForm() {
  const [formData, setFormData] = useState({
    reportType: "User",
    targetId: "",
    title: "",
    description: "",
    severity: "Low",
    reasons: [],
    anonymous: false,
    urgency: "Normal",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox" && name === "reasons") {
      setFormData((prev) => ({
        ...prev,
        reasons: checked
          ? [...prev.reasons, value]
          : prev.reasons.filter((r) => r !== value),
      }));
    } else if (type === "checkbox" && name === "anonymous") {
      setFormData((prev) => ({ ...prev, anonymous: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("⚠️ Please login first.");
        setLoading(false);
        return;
      }

      const res = await axios.post(
        "http://localhost:5000/api/userGroupReports",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Report saved:", res.data);
      setMessage("✅ Report submitted successfully!");
      setFormData({
        reportType: "User",
        targetId: "",
        title: "",
        description: "",
        severity: "Low",
        reasons: [],
        anonymous: false,
        urgency: "Normal",
      });
    } catch (err) {
      console.error("❌ Error submitting report:", err.response || err);
      setMessage("❌ Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="report-container">
          <h2>📝 Report Users / Groups</h2>

          <form onSubmit={handleSubmit} className="report-form">
            <div className="form-section">
              <label>Report Type:</label>
              <select
                name="reportType"
                value={formData.reportType}
                onChange={handleChange}
              >
                <option value="User">User</option>
                <option value="Group">Group</option>
              </select>
            </div>

            <div className="form-section">
              <label>Target ID (optional):</label>
              <input
                type="text"
                name="targetId"
                value={formData.targetId}
                onChange={handleChange}
                placeholder="Enter user or group ID"
              />
            </div>

            <div className="form-section">
              <label>Title:</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-section">
              <label>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <div className="form-section">
              <label>Severity:</label>
              <div className="radio-group">
                {["Low", "Medium", "High"].map((level) => (
                  <label key={level}>
                    <input
                      type="radio"
                      name="severity"
                      value={level}
                      checked={formData.severity === level}
                      onChange={handleChange}
                    />{" "}
                    {level}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-section">
              <label>Urgency:</label>
              <select
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="form-section">
              <label>Reasons:</label>
              <div className="checkbox-group">
                {["Spam", "Harassment", "Inappropriate Content", "Fake Account", "Other"].map(
                  (reason) => (
                    <label key={reason}>
                      <input
                        type="checkbox"
                        name="reasons"
                        value={reason}
                        checked={formData.reasons.includes(reason)}
                        onChange={handleChange}
                      />{" "}
                      {reason}
                    </label>
                  )
                )}
              </div>
            </div>

            <div className="form-section checkbox-inline">
              <label>
                <input
                  type="checkbox"
                  name="anonymous"
                  checked={formData.anonymous}
                  onChange={handleChange}
                />{" "}
                Submit anonymously
              </label>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Report"}
            </button>

            {message && <p className="form-message">{message}</p>}
          </form>
        </div>
      </main>
    </div>
  );
}
