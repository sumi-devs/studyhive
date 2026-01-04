import React, { Component } from "react";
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
  LineChart,
  Line,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  AreaChart,
  Area,
} from "recharts";

const API = "http://localhost:5000/api";
const COLORS = ["#4CAF50", "#FF9800", "#2196F3", "#E91E63", "#9C27B0"];

class StudyBuddy extends Component {
  state = {
    buddies: [],
    user_id: "",
    email: "",
    preferred_subjects: "",
    availability: [],
    gender_preference: "Both",
    study_date: "",
    time_period: "",
    study_mode: "",
    editingId: null,
    searchQuery: "",
    loading: false,
  };

  get auth() {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  }

  componentDidMount() {
    this.fetchBuddies();
  }

  fetchBuddies = async () => {
    try {
      this.setState({ loading: true });
      const res = await axios.get(`${API}/buddies`);
      this.setState({ buddies: res.data });
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to fetch buddies");
    } finally {
      this.setState({ loading: false });
    }
  };

  handleChange = (e) => this.setState({ [e.target.name]: e.target.value });

  handleAvailability = (e) => {
    const { value, checked } = e.target;
    this.setState((s) => ({
      availability: checked
        ? [...s.availability, value]
        : s.availability.filter((v) => v !== value),
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const {
      user_id,
      email,
      preferred_subjects,
      availability,
      gender_preference,
      study_date,
      time_period,
      study_mode,
      editingId,
    } = this.state;

    if (!email || !preferred_subjects || availability.length === 0) {
      return alert("Please fill Email, Subject and at least one Availability.");
    }

    const payload = {
      user_id: user_id || undefined,
      email,
      preferred_subjects,
      availability,
      gender_preference,
      study_date: study_date || undefined,
      time_period,
      study_mode,
    };

    try {
      if (editingId) {
        await axios.put(`${API}/buddies/${editingId}`, payload, this.auth);
      } else {
        await axios.post(`${API}/buddies`, payload, this.auth);
      }
      this.resetForm();
      this.fetchBuddies();
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to save buddy");
    }
  };

  resetForm = () => {
    this.setState({
      user_id: "",
      email: "",
      preferred_subjects: "",
      availability: [],
      gender_preference: "Both",
      study_date: "",
      time_period: "",
      study_mode: "",
      editingId: null,
    });
  };

  handleEdit = (b) => {
    this.setState({
      user_id: b.user_id || "",
      email: b.email || "",
      preferred_subjects: b.preferred_subjects || "",
      availability: b.availability || [],
      gender_preference: b.gender_preference || "Both",
      study_date: b.study_date ? String(b.study_date).slice(0, 10) : "",
      time_period: b.time_period || "",
      study_mode: b.study_mode || "",
      editingId: b._id,
    });
  };

  handleDelete = async (id) => {
    if (!window.confirm("Delete this buddy entry?")) return;
    try {
      await axios.delete(`${API}/buddies/${id}`, this.auth);
      this.fetchBuddies();
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to delete");
    }
  };

  handleSearch = async () => {
    const q = this.state.searchQuery.trim();
    if (!q) return this.fetchBuddies();
    try {
      const res = await axios.get(
        `${API}/buddies/search?subject=${encodeURIComponent(q)}`
      );
      this.setState({ buddies: res.data });
    } catch (e) {
      alert(e?.response?.data?.message || "Search failed");
    }
  };

  render() {
    const {
      buddies,
      user_id,
      email,
      preferred_subjects,
      availability,
      gender_preference,
      study_date,
      time_period,
      study_mode,
      editingId,
      searchQuery,
      loading,
    } = this.state;

    // -------------------------------
    // 📊 Visualization Data
    // -------------------------------
    const subjectData = Object.entries(
      buddies.reduce((acc, b) => {
        acc[b.preferred_subjects] = (acc[b.preferred_subjects] || 0) + 1;
        return acc;
      }, {})
    ).map(([subject, count]) => ({ subject, count }));

    const genderData = ["Male", "Female", "Both"].map((g) => ({
      name: g,
      value: buddies.filter((b) => b.gender_preference === g).length,
    }));

    const studyModeData = ["In Person", "Online", "Hybrid"].map((mode) => ({
      mode,
      count: buddies.filter((b) => b.study_mode === mode).length,
    }));

    const availabilityData = ["Mornings", "Evenings", "Weekdays", "Weekends"].map((slot) => ({
      slot,
      count: buddies.filter((b) => b.availability?.includes(slot)).length,
    }));

    const genderTrendData = ["Male", "Female", "Both"].map((g) => ({
      gender: g,
      count: buddies.filter((b) => b.gender_preference === g).length,
    }));

    return (
      <div className="full-page-container">
        <Navbar />
        <main className="main-content">
          <div className="top-navbar">
            <h1>Study Buddy Finder</h1>
          </div>

          <div className="dashboard-page">
            {/* Add/Edit Form */}
            <div className="form-card">
              <h2>{editingId ? "Edit Study Buddy" : "Add Study Buddy"}</h2>
              <form onSubmit={this.handleSubmit}>
                <div className="form-row">
                  <input
                    className="input-lg"
                    type="text"
                    name="user_id"
                    placeholder="User ID (optional)"
                    value={user_id}
                    onChange={this.handleChange}
                  />
                  <input
                    className="input-lg"
                    type="email"
                    name="email"
                    placeholder="Email *"
                    value={email}
                    onChange={this.handleChange}
                    required
                  />
                </div>

                <input
                  className="input-lg"
                  type="text"
                  name="preferred_subjects"
                  placeholder="Preferred Subject *"
                  value={preferred_subjects}
                  onChange={this.handleChange}
                  required
                />

                <div className="checkbox-group">
                  <label>Availability *:</label>
                  {["Mornings", "Evenings", "Weekdays", "Weekends"].map((slot) => (
                    <label key={slot}>
                      <input
                        type="checkbox"
                        value={slot}
                        checked={availability.includes(slot)}
                        onChange={this.handleAvailability}
                      />
                      {slot}
                    </label>
                  ))}
                </div>

                <div className="form-row">
                  <select
                    className="input-lg"
                    name="gender_preference"
                    value={gender_preference}
                    onChange={this.handleChange}
                  >
                    <option value="Both">Both</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>

                  <input
                    className="input-lg"
                    type="date"
                    name="study_date"
                    value={study_date}
                    onChange={this.handleChange}
                  />
                </div>

                <div className="form-row">
                  <input
                    className="input-lg"
                    type="text"
                    name="time_period"
                    placeholder="Time Period (e.g., Morning)"
                    value={time_period}
                    onChange={this.handleChange}
                  />
                  <select
                    className="input-lg"
                    name="study_mode"
                    value={study_mode}
                    onChange={this.handleChange}
                  >
                    <option value="">Select Study Mode</option>
                    <option value="In Person">In Person</option>
                    <option value="Online">Online</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? "Update" : "Add"} Buddy
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={this.resetForm}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Search */}
            <div className="form-card" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                className="input-lg"
                type="text"
                placeholder="Search by subject (e.g., DBMS)"
                value={searchQuery}
                onChange={(e) => this.setState({ searchQuery: e.target.value })}
              />
              <button className="btn btn-secondary" onClick={this.handleSearch}>Search</button>
            </div>

            {/* Results */}
            {loading ? (
              <div className="skeleton-list" />
            ) : (
              <div className="card-list">
                {buddies.length === 0 ? (
                  <div className="empty-state">No results found</div>
                ) : (
                  buddies.map((b) => (
                    <div className="card" key={b._id}>
                      <div className="item-main">
                        <div className="item-title">
                          {(b.user_id || "User")} — {b.preferred_subjects}
                        </div>
                        <div className="item-sub">{b.email}</div>
                        <div className="item-sub">{(b.availability || []).join(", ")}</div>
                        <div className="item-sub">
                          {b.gender_preference} • {b.time_period} • {b.study_mode}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <a
                          className="btn btn-primary"
                          href={`mailto:${b.email}?subject=Study Buddy - ${encodeURIComponent(
                            b.preferred_subjects || ""
                          )}`}
                        >
                          Contact
                        </a>
                        <button className="btn btn-secondary" onClick={() => this.handleEdit(b)}>
                          Edit
                        </button>
                        <button className="btn btn-danger" onClick={() => this.handleDelete(b._id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ----------------- Enhanced Charts Section ----------------- */}
            {buddies.length > 0 && (
              <div className="charts-section" style={{ marginTop: 50 }}>
                <h2>📊 Study Buddy Insights</h2>

                <div className="summary-cards">
                  <div className="card"><h3>👥 Total Buddies</h3><p>{buddies.length}</p></div>
                  <div className="card"><h3>📚 Unique Subjects</h3><p>{subjectData.length}</p></div>
                </div>

                <div className="charts-grid" style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
                  gap: "30px",
                  marginTop: "30px",
                }}>
                   
                  {/* 📈 Study Mode Trend - Line Chart */}
                  <div className="chart-card">
                    <h4>📈 Study Mode Trend</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={studyModeData}>
                        <defs>
                          <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00C49F" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#0088FE" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mode" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="count" 
                          stroke="#0088FE" 
                          strokeWidth={3} 
                          dot={{ r: 5 }} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* 🕓 Availability Patterns - Radar Chart */}
                  <div className="chart-card">
                    <h4>🕓 Availability Patterns</h4>
                    <ResponsiveContainer width="100%" height={350}>
                      <RadarChart outerRadius={90} data={availabilityData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="slot" />
                        <PolarRadiusAxis />
                        <Radar
                          name="Availability"
                          dataKey="count"
                          stroke="#9C27B0"
                          fill="#9C27B0"
                          fillOpacity={0.6}
                        />
                        <Legend />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }
}

export default StudyBuddy;