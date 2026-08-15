const User = require("../models/User");
const Issue = require("../models/Issue");

const QUOTES = [
  "Every pothole you report is one less accident waiting to happen.",
  "Small reports, big change — your city notices.",
  "You didn't just see a problem. You did something about it.",
  "A better street starts with someone willing to point it out. That's you.",
  "Civic pride isn't a slogan here — it's every report you file.",
  "One fix at a time, your city gets a little safer.",
  "Thanks to people like you, this neighborhood keeps getting better.",
  "Reporting takes a minute. The impact lasts much longer.",
  "You're not just a citizen here — you're part of the fix.",
  "The city runs better when people like you pay attention.",
];

// Deterministic "random" quote that changes once per calendar day for everyone.
function getQuoteOfTheDay() {
  const dayNumber = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return QUOTES[dayNumber % QUOTES.length];
}

async function getProfile(req, res) {
  try {
    const reportCount = await Issue.countDocuments({ reportedBy: req.user._id });
    res.json({
      user: req.user,
      reportCount,
      quote: getQuoteOfTheDay(),
    });
  } catch (err) {
    res.status(500).json({ message: "Could not load profile.", error: err.message });
  }
}

async function updateProfile(req, res) {
  try {
    const { city, state } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { city: city || "", state: state || "" },
      { new: true }
    ).select("-password");
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Could not update profile.", error: err.message });
  }
}

// Leaderboard - filterable by city, state, or national (default)
async function getLeaderboard(req, res) {
  try {
    const { city, state } = req.query;
    const filter = { role: "citizen" };
    if (city) filter.city = city;
    if (state) filter.state = state;

    const leaders = await User.find(filter)
      .select("name city state points")
      .sort({ points: -1 })
      .limit(100);

    res.json({ leaders });
  } catch (err) {
    res.status(500).json({ message: "Could not load leaderboard.", error: err.message });
  }
}

module.exports = { getProfile, updateProfile, getLeaderboard };
