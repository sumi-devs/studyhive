import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../common/Navbar.jsx";
import "../../App.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from "recharts";

const API = "http://localhost:5000/api/feedback";

const COLORS = ["#4CAF50", "#FF9800", "#2196F3", "#E91E63", "#9C27B0"];

const FeedbackForm = () => {
  const [form, setForm] = useState({
    user_name: "",
    email: "",
    phone: "",
    password: "",
    rating: "",
    comments: "",
    userType: "",
    features: [],
    feedbackDate: new Date().toISOString().split("T")[0],
    studyTime: "",
    satisfaction: 5,
    themeColor: "#4CAF50",
    subjects: [],
    recommend: false,
    attachment: null,
    emotion: "😊",
    feedbackCategory: "",
  });

  const [feedbacks, setFeedbacks] = useState([]);
  const [editId, setEditId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setMessage("⚠️ Please login first");
      setMessageType("error");
      return;
    }
    fetchFeedbacks();
  }, [token]);

  const fetchFeedbacks = async () => {
    try {
      console.log("📡 Fetching feedbacks...");
      
      const res = await axios.get(API, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("✅ Feedbacks received:", res.data);

      if (res.data.success) {
        setFeedbacks(res.data.feedbacks);
      }
    } catch (err) {
      console.error("❌ Error fetching feedbacks:", err.response || err);
      setMessage(err.response?.data?.message || "Failed to fetch feedbacks");
      setMessageType("error");
    }
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 4000);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const arrayFields = ["features", "subjects"];

    if (type === "checkbox" && arrayFields.includes(name)) {
      setForm((prev) => ({
        ...prev,
        [name]: checked
          ? [...prev[name], value]
          : prev[name].filter((item) => item !== value),
      }));
    } else if (type === "checkbox") {
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else if (type === "file") {
      setForm((prev) => ({ ...prev, attachment: e.target.files[0]?.name || null }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      showMessage("⚠️ Please login first", "error");
      return;
    }

    try {
      console.log("📤 Submitting feedback:", form);

      const url = editId ? `${API}/${editId}` : API;
      const method = editId ? "put" : "post";

      const res = await axios[method](url, form, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("✅ Response:", res.data);

      if (res.data.success) {
        showMessage(res.data.message, "success");
        resetForm();
        fetchFeedbacks();
      }
    } catch (err) {
      console.error("❌ Error submitting feedback:", err.response || err);
      showMessage(
        err.response?.data?.message || "Failed to submit feedback",
        "error"
      );
    }
  };

  const resetForm = () => {
    setForm({
      user_name: "",
      email: "",
      phone: "",
      password: "",
      rating: "",
      comments: "",
      userType: "",
      features: [],
      feedbackDate: new Date().toISOString().split("T")[0],
      studyTime: "",
      satisfaction: 5,
      themeColor: "#4CAF50",
      subjects: [],
      recommend: false,
      attachment: null,
      emotion: "😊",
      feedbackCategory: "",
    });
    setEditId(null);
  };

  const handleEdit = (fb) => {
    setForm({
      user_name: fb.user_name || "",
      email: fb.email || "",
      phone: fb.phone || "",
      password: "",
      rating: fb.rating || "",
      comments: fb.comments || "",
      userType: fb.userType || "",
      features: fb.features || [],
      feedbackDate: fb.feedbackDate || new Date().toISOString().split("T")[0],
      studyTime: fb.studyTime || "",
      satisfaction: fb.satisfaction || 5,
      themeColor: fb.themeColor || "#4CAF50",
      subjects: fb.subjects || [],
      recommend: fb.recommend || false,
      attachment: fb.attachment || null,
      emotion: fb.emotion || "😊",
      feedbackCategory: fb.feedbackCategory || "",
    });
    setEditId(fb._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this feedback?")) {
      try {
        console.log("🗑️ Deleting feedback:", id);

        await axios.delete(`${API}/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        showMessage("Feedback deleted successfully", "success");
        fetchFeedbacks();
      } catch (err) {
        console.error("❌ Error deleting:", err.response || err);
        showMessage("Error deleting feedback", "error");
      }
    }
  };

  const filteredFeedbacks = feedbacks.filter(
    (f) =>
      f.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.userType?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // -------------------------
  // 📊 Visualization Data
  // -------------------------
  const ratingData = [1, 2, 3, 4, 5].map((rating) => ({
    rating,
    count: feedbacks.filter((f) => Number(f.rating) === rating).length,
  }));

  const userTypeData = ["Student", "Teacher", "Other"].map((type) => ({
    name: type,
    value: feedbacks.filter((f) => f.userType === type).length,
  }));

  const avgSatisfaction =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, f) => sum + (Number(f.satisfaction) || 0), 0) /
          feedbacks.length
        ).toFixed(1)
      : 0;

  const totalRecommendations = feedbacks.filter((f) => f.recommend).length;

  const satisfactionEmojis = ["😡", "😞", "😐", "😊", "🤩"];
  const satisfactionEmoji = satisfactionEmojis[Math.floor((form.satisfaction - 1) / 2)];

  return (
    <div className="full-page-container">
      <Navbar />

      <main className="main-content">
        <div className="top-navbar enhanced-topbar">
          <h1>Feedback</h1>
        </div>

        <div className="dashboard-page">
          <div className="feedback-container">
            <h2>📋 StudyHive Feedback Portal</h2>

            {/* Message */}
            {message && (
              <div
                className={`feedback-message ${
                  messageType === "success"
                    ? "success-message"
                    : "error-message"
                }`}
              >
                {message}
              </div>
            )}

            {/* FORM START */}
            <form className="feedback-form" onSubmit={handleSubmit}>
              {/* Personal Info */}
              <div className="form-section">
                <h3>👤 Personal Information</h3>
                <div className="form-row">
                  <input
                    type="text"
                    name="user_name"
                    value={form.user_name}
                    placeholder="Full Name"
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    placeholder="Email Address"
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    placeholder="Phone Number (10 digits)"
                    onChange={handleChange}
                    required
                    pattern="[0-9]{10}"
                  />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    placeholder="Password"
                    onChange={handleChange}
                    required={!editId}
                  />
                </div>
              </div>

              {/* User Details */}
              <div className="form-section">
                <h3>🎓 User Details</h3>
                <label>User Type:</label>
                <div className="radio-group">
                  {["Student", "Teacher", "Other"].map((type) => (
                    <label key={type}>
                      <input
                        type="radio"
                        name="userType"
                        value={type}
                        checked={form.userType === type}
                        onChange={handleChange}
                      />{" "}
                      {type}
                    </label>
                  ))}
                </div>

                <label>Feedback Category:</label>
                <select
                  name="feedbackCategory"
                  value={form.feedbackCategory}
                  onChange={handleChange}
                >
                  <option value="">Select Category</option>
                  <option value="UI/UX">UI / UX</option>
                  <option value="Performance">Performance</option>
                  <option value="Features">Features</option>
                  <option value="Support">Support</option>
                  <option value="Other">Other</option>
                </select>

                <label>Study Time (HH:MM):</label>
                <input
                  type="time"
                  name="studyTime"
                  value={form.studyTime}
                  onChange={handleChange}
                />

                <label>Theme Color Preference:</label>
                <input
                  type="color"
                  name="themeColor"
                  value={form.themeColor}
                  onChange={handleChange}
                />
              </div>

              {/* Feedback Details */}
              <div className="form-section">
                <h3>💡 Feedback Details</h3>
                <label>Emotion:</label>
                <div className="emotion-group">
                  {["🤩", "😊", "😐", "😞", "😡"].map((emo) => (
                    <span
                      key={emo}
                      className={`emotion-option ${
                        form.emotion === emo ? "selected" : ""
                      }`}
                      onClick={() => setForm({ ...form, emotion: emo })}
                    >
                      {emo}
                    </span>
                  ))}
                </div>

                <label>Features Liked:</label>
                <div className="checkbox-group">
                  {["Pomodoro", "Dashboard", "Notes", "StudyGroups"].map(
                    (f) => (
                      <label key={f}>
                        <input
                          type="checkbox"
                          name="features"
                          value={f}
                          checked={form.features.includes(f)}
                          onChange={handleChange}
                        />{" "}
                        {f}
                      </label>
                    )
                  )}
                </div>

                <label>Subjects:</label>
                <div className="checkbox-group">
                  {[
                    "Math",
                    "Science",
                    "History",
                    "English",
                    "Programming",
                    "Art",
                  ].map((s) => (
                    <label key={s}>
                      <input
                        type="checkbox"
                        name="subjects"
                        value={s}
                        checked={form.subjects.includes(s)}
                        onChange={handleChange}
                      />{" "}
                      {s}
                    </label>
                  ))}
                </div>

                <div className="form-row">
                  <div>
                    <label>Date of Feedback:</label>
                    <input
                      type="date"
                      name="feedbackDate"
                      value={form.feedbackDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div>
                    <label>Upload File (optional):</label>
                    <input
                      type="file"
                      name="attachment"
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* Rating & Comments */}
              <div className="form-section">
                <h3>⭐ Rating & Comments</h3>
                <label>Rating:</label>
                <select
                  name="rating"
                  value={form.rating}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Rating</option>
                  <option value="1">⭐ Poor</option>
                  <option value="2">⭐⭐ Fair</option>
                  <option value="3">⭐⭐⭐ Good</option>
                  <option value="4">⭐⭐⭐⭐ Very Good</option>
                  <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                </select>

                <label>
                  Satisfaction Level: {form.satisfaction}/10 {satisfactionEmoji}
                </label>
                <input
                  type="range"
                  name="satisfaction"
                  min="1"
                  max="10"
                  value={form.satisfaction}
                  onChange={handleChange}
                />

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="recommend"
                    checked={form.recommend}
                    onChange={handleChange}
                  />{" "}
                  Would you recommend StudyHive to others?
                </label>

                <label>Comments:</label>
                <textarea
                  name="comments"
                  value={form.comments}
                  maxLength="300"
                  placeholder="Please share your thoughts..."
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="submit-btn">
                {editId ? "Update Feedback" : "Submit Feedback"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="cancel-btn"
                >
                  Cancel Edit
                </button>
              )}
            </form>
            {/* FORM END */}

            {/* -------- VISUALIZATIONS -------- */}
            {feedbacks.length > 0 && (
              <div className="charts-section" style={{ marginTop: "50px" }}>
                <h2>📊 Feedback Insights</h2>

                {/* Summary Cards */}
                <div className="summary-cards">
                  <div className="card">
                    <h3>🧾 Total Feedbacks</h3>
                    <p>{feedbacks.length}</p>
                  </div>
                  <div className="card">
                    <h3>⭐ Avg Satisfaction</h3>
                    <p>{avgSatisfaction}/10</p>
                  </div>
                  <div className="card">
                    <h3>💬 Recommendations</h3>
                    <p>{totalRecommendations}</p>
                  </div>
                </div>

                {/* Charts Container */}
                <div
                  className="charts-grid"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
                    gap: "30px",
                    marginTop: "30px",
                  }}
                >
                  {/* Bar Chart for Ratings */}
                  <div className="chart-card">
                    <h4>⭐ Ratings Overview</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={ratingData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="rating" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#4CAF50" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Pie Chart for User Types */}
                  <div className="chart-card">
                    <h4>👥 User Type Distribution</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={userTypeData}
                          dataKey="value"
                          nameKey="name"
                          outerRadius={100}
                          label
                        >
                          {userTypeData.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Legend />
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default FeedbackForm;