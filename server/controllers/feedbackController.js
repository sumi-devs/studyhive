const Feedback = require("../models/Feedback");

// ✅ CREATE feedback
exports.createFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.create({
      ...req.body,
      user: req.user?.userId || null,
    });
    res
      .status(201)
      .json({ success: true, message: "Feedback submitted successfully", feedback });
  } catch (error) {
    console.error("Error creating feedback:", error);
    res.status(500).json({ success: false, message: "Error submitting feedback" });
  }
};

// ✅ READ all feedbacks
exports.getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json({ success: true, feedbacks });
  } catch (error) {
    console.error("Error fetching feedback:", error);
    res.status(500).json({ success: false, message: "Error fetching feedback" });
  }
};

// ✅ UPDATE feedback
exports.updateFeedback = async (req, res) => {
  try {
    const updated = await Feedback.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: "Feedback updated successfully", feedback: updated });
  } catch (error) {
    console.error("Error updating feedback:", error);
    res.status(500).json({ success: false, message: "Error updating feedback" });
  }
};

// ✅ DELETE feedback
exports.deleteFeedback = async (req, res) => {
  try {
    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Feedback deleted successfully" });
  } catch (error) {
    console.error("Error deleting feedback:", error);
    res.status(500).json({ success: false, message: "Error deleting feedback" });
  }
};

// ✅ ANALYTICS endpoint for visualization
exports.getFeedbackAnalytics = async (req, res) => {
  try {
    const feedbacks = await Feedback.find();

    // Average satisfaction
    const avgSatisfaction =
      feedbacks.length > 0
        ? feedbacks.reduce((sum, f) => sum + (f.satisfaction || 0), 0) /
          feedbacks.length
        : 0;

    // Rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map((r) => ({
      rating: r,
      count: feedbacks.filter((f) => Number(f.rating) === r).length,
    }));

    // Feature popularity
    const featuresList = ["Pomodoro", "Dashboard", "Notes", "StudyGroups"];
    const featurePopularity = featuresList.map((f) => ({
      feature: f,
      count: feedbacks.filter((fb) => fb.features?.includes(f)).length,
    }));

    // Satisfaction over time
    const satisfactionOverTime = feedbacks
      .filter((f) => f.feedbackDate && f.satisfaction)
      .map((f) => ({
        date: f.feedbackDate,
        satisfaction: f.satisfaction,
      }));

    res.json({
      success: true,
      data: {
        avgSatisfaction,
        ratingDistribution,
        featurePopularity,
        satisfactionOverTime,
      },
    });
  } catch (error) {
    console.error("Error generating analytics:", error);
    res.status(500).json({ success: false, message: "Error generating analytics" });
  }
};
