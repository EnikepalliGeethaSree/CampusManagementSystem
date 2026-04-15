const express = require("express");
const Hall = require("../models/Hall");
const { protect, authorize } = require("../middleware/authMiddleware");
const Notification = require("../models/Notification");
const User = require("../models/user");

const router = express.Router();

/* ======================
   CREATE HALL (Admin Only)
====================== */
router.post("/", protect, authorize("admin"), async (req, res) => {
  try {
    const { name, building, capacity } = req.body;

    const existingHall = await Hall.findOne({ name });
    if (existingHall) {
      return res.status(400).json({ message: "Hall already exists" });
    }

    const hall = new Hall({
      name,
      building,
      capacity
    });

    await hall.save();

    res.status(201).json({
      message: "Hall created successfully",
      hall
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   GET ALL HALLS
====================== */
router.get("/", protect, async (req, res) => {
  try {
    const halls = await Hall.find();
    res.json(halls);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;