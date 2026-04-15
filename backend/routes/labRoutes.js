const express = require("express");
const Lab = require("../models/Lab");
const LabBooking = require("../models/LabBooking");
const { protect, authorize } = require("../middleware/authMiddleware");
const Notification = require("../models/Notification");
const User = require("../models/user");

const router = express.Router();

/* ======================
   CREATE LAB (Admin Only)
====================== */
router.post("/", protect, authorize("admin"), async (req, res) => {
  try {
    const { name, building, capacity } = req.body;

    const existingLab = await Lab.findOne({ name });
    if (existingLab) {
      return res.status(400).json({ message: "Lab already exists" });
    }

    const lab = new Lab({ name, building, capacity });
    await lab.save();

    res.status(201).json({
      message: "Lab created successfully",
      lab
    });

  } catch (error) {
    console.error("CREATE LAB ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   GET ALL LABS
====================== */
router.get("/", protect, async (req, res) => {
  try {
    const labs = await Lab.find();
    res.json(labs);
  } catch (error) {
    console.error("GET LABS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   GET ALL LAB BOOKINGS
====================== */
router.get("/book", protect, async (req, res) => {
  try {
    const bookings = await LabBooking.find()
      .populate("lab")
      .populate("faculty", "name email role");

    res.json(bookings);
  } catch (error) {
    console.error("GET LAB BOOKINGS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   CREATE LAB BOOKING (Faculty Only)
====================== */
router.post("/book", protect, authorize("faculty"), async (req, res) => {
  try {
    const { labId, date, startTime, endTime, purpose } = req.body;

    const lab = await Lab.findById(labId);
    if (!lab) {
      return res.status(404).json({ message: "Lab not found" });
    }

    // 🔥 Conflict Detection
    const existingBookings = await LabBooking.find({
      lab: labId,
      date,
      status: { $in: ["pending", "approved"] }
    });

    for (let booking of existingBookings) {
      if (
        startTime < booking.endTime &&
        endTime > booking.startTime
      ) {
        return res.status(400).json({
          message: "Time slot conflict with existing lab booking"
        });
      }
    }

    const newBooking = new LabBooking({
      lab: labId,
      faculty: req.user.id,
      date,
      startTime,
      endTime,
      purpose
    });

    await newBooking.save();

    // 🔥 REAL-TIME EMIT
    const io = req.app.get("io");
    io.to("labtech").emit("notification", {
      message: `New lab booking request for ${lab.name} from ${req.user.name || 'Faculty'}`
    });

    // 🔔 Notify Lab Technicians (CORRECT)
    const labUsers = await User.find({ role: "labtech" });

    if (labUsers.length > 0) {
      const notifications = labUsers.map(user => ({
        user: user._id,
        message: "New lab booking request submitted",
        type: "labtech"
      }));

      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      message: "Lab booking request submitted",
      booking: newBooking
    });

  } catch (error) {
    console.error("LAB BOOKING ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   APPROVE LAB BOOKING (Lab Technician Only)
====================== */
router.put("/book/:id/status", protect, authorize("labtech"), async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await LabBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Lab booking not found" });
    }

    booking.status = status;
    await booking.save();

    // 🔥 REAL-TIME EMIT
    const io = req.app.get("io");
    io.to("faculty").emit("notification", {
      message: `Your lab booking has been ${status}`
    });

    // 🔔 Notify Faculty (CORRECT)
    await Notification.create({
      user: booking.faculty,
      message: `Your lab booking has been ${status}`,
      type: "lab"
    });

    res.json({
      message: `Lab booking ${status}`,
      booking
    });
  } catch (error) {
    console.error("LAB STATUS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;