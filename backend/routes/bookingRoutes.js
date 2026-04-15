const express = require("express");
const Booking = require("../models/Booking");
const Hall = require("../models/Hall");
const { protect, authorize } = require("../middleware/authMiddleware");
const Notification = require("../models/Notification");
const User = require("../models/user");

const router = express.Router();

/* ======================
   CREATE BOOKING (Faculty Only)
====================== */
router.post("/", protect, authorize("faculty"), async (req, res) => {
  try {
    const { hallId, date, startTime, endTime, purpose } = req.body;

    // Check if hall exists
    const hall = await Hall.findById(hallId);
    if (!hall) {
      return res.status(404).json({ message: "Hall not found" });
    }

    // 🔥 Conflict Detection
    const existingBookings = await Booking.find({
      hall: hallId,
      date,
      status: { $in: ["pending", "approved"] }
    });

    for (let booking of existingBookings) {
      if (
        startTime < booking.endTime &&
        endTime > booking.startTime
      ) {
        return res.status(400).json({
          message: "Time slot conflict with existing booking"
        });
      }
    }

    // Create booking
    const newBooking = new Booking({
      hall: hallId,
      faculty: req.user.id,
      date,
      startTime,
      endTime,
      purpose
    });

    await newBooking.save();

    // 🔥 REAL-TIME NOTIFICATION
    const io = req.app.get("io");
    io.to("estate").emit("notification", {
      message: `New hall booking request for ${hall.name} from ${req.user.name || 'Faculty'}`
    });
    // 🔔 Notify Estate Office (DB notification)
    const estateUsers = await User.find({ role: "estate" });

    if (estateUsers.length > 0) {
      const notifications = estateUsers.map(user => ({
        user: user._id,
        message: "New hall booking request submitted",
        type: "booking"
      }));

      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      message: "Booking request submitted",
      booking: newBooking
    });

  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   GET ALL BOOKINGS (Admin/Estate)
====================== */
router.get("/", protect, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("hall")
      .populate("faculty", "name email role");

    res.json(bookings);
  } catch (error) {
    console.error("GET BOOKINGS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   UPDATE BOOKING STATUS (Estate Only)
====================== */
router.put("/:id/status", protect, authorize("estate"), async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.status = status;
    await booking.save();

    // 🔥 REAL-TIME NOTIFICATION
    const io = req.app.get("io");
    io.to("faculty").emit("notification", {
      message: `Your hall booking for ${booking.hall ? booking.hall.name : 'a hall'} has been ${status}`
    });

    // 🔔 Notify Faculty (DB notification)
    await Notification.create({
      user: booking.faculty,
      message: `Your hall booking has been ${status}`,
      type: "booking"
    });

    res.json({
      message: `Booking ${status}`,
      booking
    });

  } catch (error) {
    console.error("UPDATE BOOKING ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;