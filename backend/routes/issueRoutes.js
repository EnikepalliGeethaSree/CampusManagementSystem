const express = require("express");
const Issue = require("../models/Issue");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

/* ======================
   CREATE ISSUE (CR & Faculty)
====================== */
router.post("/", protect, authorize("cr", "faculty", "labtech"), async (req, res) => {
  try {
    const {
      locationType,
      locationName,
      category,
      assetNumber,
      description
    } = req.body;

    const newIssue = new Issue({
      reportedBy: req.user.id,
      locationType,
      locationName,
      category,
      assetNumber,
      description
    });

    await newIssue.save();

    res.status(201).json({
      message: "Issue reported successfully",
      issue: newIssue
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   GET ISSUES (Role-Based + Filter)
====================== */
router.get("/", protect, async (req, res) => {
  try {
    let filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    let issues;

    if (req.user.role === "faculty" || req.user.role === "cr" || req.user.role === "labtech") {
      filter.reportedBy = req.user.id;
      issues = await Issue.find(filter)
        .populate("reportedBy", "name email role");
    }
    else if (req.user.role === "estate" || req.user.role === "admin") {
      issues = await Issue.find(filter)
        .populate("reportedBy", "name email role");
    }
    else {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(issues);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   UPDATE ISSUE STATUS (Estate Only)
====================== */
router.put("/:id/status", protect, authorize("estate"), async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["open", "in-progress", "resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    issue.status = status;
    await issue.save();

    res.json({
      message: `Issue status updated to ${status}`,
      issue
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;