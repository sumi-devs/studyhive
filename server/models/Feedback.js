const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    user_name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    userType: String,
    feedbackCategory: String,
    comments: String,
    rating: { type: Number, min: 1, max: 5 },
    satisfaction: { type: Number, min: 1, max: 10 },
    recommend: Boolean,
    emotion: String,
    features: [String],
    subjects: [String],
    studyTime: String,
    feedbackDate: String,
    attachment: String,
    themeColor: String,
  },
  { timestamps: true, collection: "feedbacks" }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
