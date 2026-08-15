const Issue = require("../models/Issue");
const User = require("../models/User");
const Notification = require("../models/Notification");

const POINTS_PER_REPORT = parseInt(process.env.POINTS_PER_REPORT || "1", 10);
const RESOLVED_PIN_RETENTION_DAYS = parseInt(process.env.RESOLVED_PIN_RETENTION_DAYS || "7", 10);
const STATUS_ORDER = ["pending", "in_progress", "resolved"];

// Citizens submit a new issue. Supports both GPS-detected and manually
// picked coordinates - the frontend sends `source: "gps"` or `"manual"`.
async function createIssue(req, res) {
  try {
    const { category, description, latitude, longitude, address, source } = req.body;

    if (!category || !description || !latitude || !longitude) {
      return res.status(400).json({
        message: "Category, description, and location (latitude & longitude) are required.",
      });
    }

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const issue = await Issue.create({
      category,
      description,
      photoUrl,
      address: address || "",
      location: {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
        source: source === "manual" ? "manual" : "gps",
      },
      reportedBy: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: POINTS_PER_REPORT } });

    res.status(201).json({ issue });
  } catch (err) {
    res.status(500).json({ message: "Could not submit the issue.", error: err.message });
  }
}

// Public: list all issues, optionally filtered by category/status,
// or by proximity using ?lat=&lng=&maxDistanceKm=
async function getIssues(req, res) {
  try {
    const { category, status, lat, lng, maxDistanceKm, mine, hideOldResolved } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (mine === "true" && req.user) filter.reportedBy = req.user._id;

    // Public map view: resolved pins disappear after RESOLVED_PIN_RETENTION_DAYS
    // so the map doesn't get cluttered - full history stays in /issues/resolved.
    if (hideOldResolved === "true") {
      const cutoff = new Date(Date.now() - RESOLVED_PIN_RETENTION_DAYS * 24 * 60 * 60 * 1000);
      filter.$or = [
        { status: { $ne: "resolved" } },
        { status: "resolved", resolvedAt: { $gte: cutoff } },
      ];
    }

    if (lat && lng) {
      filter.location = {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: (parseFloat(maxDistanceKm) || 5) * 1000, // km -> meters
        },
      };
    }

    const issues = await Issue.find(filter)
      .populate("reportedBy", "name")
      .sort({ createdAt: -1 })
      .limit(500);

    res.json({ issues, count: issues.length });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch issues.", error: err.message });
  }
}

// Dedicated endpoint for the Resolved Issues section - full history,
// filterable by year/month, never hidden after 7 days like the map is.
async function getResolvedIssues(req, res) {
  try {
    const { year, month } = req.query;
    const filter = { status: "resolved" };

    if (year) {
      const y = parseInt(year, 10);
      const start = new Date(y, month ? parseInt(month, 10) - 1 : 0, 1);
      const end = month ? new Date(y, parseInt(month, 10), 1) : new Date(y + 1, 0, 1);
      filter.resolvedAt = { $gte: start, $lt: end };
    }

    const issues = await Issue.find(filter)
      .populate("reportedBy", "name")
      .sort({ resolvedAt: -1 })
      .limit(1000);

    res.json({ issues, count: issues.length });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch resolved issues.", error: err.message });
  }
}

async function getIssueById(req, res) {
  try {
    const issue = await Issue.findById(req.params.id).populate("reportedBy", "name");
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    res.json({ issue });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch the issue.", error: err.message });
  }
}

// Citizens can upvote an existing issue instead of duplicate-reporting.
async function upvoteIssue(req, res) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found." });

    const alreadyUpvoted = issue.upvotes.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (alreadyUpvoted) {
      issue.upvotes.pull(req.user._id);
    } else {
      issue.upvotes.push(req.user._id);
    }
    await issue.save();

    res.json({ upvoteCount: issue.upvotes.length, upvoted: !alreadyUpvoted });
  } catch (err) {
    res.status(500).json({ message: "Could not update upvote.", error: err.message });
  }
}

// Staff-only: update the status of an issue (pending -> in_progress -> resolved)
async function updateIssueStatus(req, res) {
  try {
    const { status, note } = req.body;

    if (!STATUS_ORDER.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found." });

    // One-way transition only - pending -> in_progress -> resolved.
    // Prevents staff from rolling a status back once progress is recorded.
    const currentIndex = STATUS_ORDER.indexOf(issue.status);
    const newIndex = STATUS_ORDER.indexOf(status);
    if (newIndex <= currentIndex) {
      return res.status(400).json({
        message: `Status can only move forward: ${STATUS_ORDER.join(" -> ")}. Cannot go from "${issue.status}" to "${status}".`,
      });
    }

    issue.status = status;
    if (note) {
      issue.statusNote = note;
      if (status === "resolved") issue.resolutionNote = note;
    }
    if (status === "resolved") issue.resolvedAt = new Date();

    await issue.save();

    // Notify the citizen who reported it
    const statusLabel = status === "in_progress" ? "in progress" : status;
    await Notification.create({
      user: issue.reportedBy,
      issue: issue._id,
      message: `Your reported issue is now ${statusLabel}.${note ? ` Note: ${note}` : ""}`,
    });

    res.json({ issue });
  } catch (err) {
    res.status(500).json({ message: "Could not update issue status.", error: err.message });
  }
}

// Simple stats endpoint for the staff dashboard
async function getStats(req, res) {
  try {
    const [pending, inProgress, resolved, total] = await Promise.all([
      Issue.countDocuments({ status: "pending" }),
      Issue.countDocuments({ status: "in_progress" }),
      Issue.countDocuments({ status: "resolved" }),
      Issue.countDocuments({}),
    ]);
    res.json({ pending, inProgress, resolved, total });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch stats.", error: err.message });
  }
}

module.exports = {
  createIssue,
  getIssues,
  getResolvedIssues,
  getIssueById,
  upvoteIssue,
  updateIssueStatus,
  getStats,
};
