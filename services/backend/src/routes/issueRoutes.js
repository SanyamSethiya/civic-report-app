const express = require("express");
const {
  createIssue,
  getIssues,
  getResolvedIssues,
  getIssueById,
  upvoteIssue,
  updateIssueStatus,
  getStats,
} = require("../controllers/issueController");
const { protect, staffOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/", getIssues);
router.get("/mine", protect, getIssues);
router.get("/resolved", getResolvedIssues);
router.get("/stats", protect, staffOnly, getStats);
router.get("/:id", getIssueById);
router.post("/", protect, upload.single("photo"), createIssue);
router.post("/:id/upvote", protect, upvoteIssue);
router.patch("/:id/status", protect, staffOnly, updateIssueStatus);

module.exports = router;
