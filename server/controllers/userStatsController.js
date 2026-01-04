const User = require("../models/User");

// Aggregates user preferences (branch, year, interests)
exports.getUserStats = async (req, res) => {
  try {
    const branchStats = await User.aggregate([
      { $group: { _id: "$branch", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const yearStats = await User.aggregate([
      { $group: { _id: "$year", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const interestStats = await User.aggregate([
      { $unwind: "$interests" },
      { $group: { _id: "$interests", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    res.json({
      success: true,
      branches: branchStats,
      years: yearStats,
      interests: interestStats,
    });
  } catch (err) {
    console.error("Error fetching user stats:", err);
    res.status(500).json({ success: false, message: "Error fetching user stats" });
  }
};
