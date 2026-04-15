const express = require("express");
const Notification = require("../models/Notification");
const User = require("../models/user");
const multer = require("multer");
const path = require("path");
const Event = require("../models/Event");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

/* ======================
   MULTER CONFIG
====================== */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "image/png") {
      cb(null, true);
    } else {
      cb(new Error("Only PNG files allowed"), false);
    }
  }
});

/* ======================
   CREATE EVENT
====================== */
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("flyer"),
  async (req, res) => {
    try {
      const {
        title,
        venue,
        agenda,
        date,
        startTime,
        endTime,
        organizedBy,
        registrationStatus,
        registrationFee,
        extraDetails
      } = req.body;

      const newEvent = new Event({
        title,
        venue,
        agenda,
        date,
        startTime,
        endTime,
        organizedBy,
        registrationStatus,
        registrationFee,
        extraDetails,
        flyerImage: req.file ? req.file.filename : null
      });

      await newEvent.save();

      // 🔔 Notify students + faculty + CR
      const users = await User.find({
        role: { $in: ["student", "faculty", "cr"] }
      });

      const notifications = users.map(user => ({
        user: user._id,
        message: `New event created: ${newEvent.title}`,
        type: "event"
      }));

      await Notification.insertMany(notifications);

      // 🔥 REAL-TIME
      const io = req.app.get("io");
      io.emit("notification", {
        message: `New event: ${newEvent.title}`
      });

      res.status(201).json({
        message: "Event created successfully",
        event: newEvent
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/* ======================
   GET EVENTS
====================== */
router.get("/", protect, async (req, res) => {
  try {
    const events = await Event.find({ status: { $ne: "completed" } });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   COMPLETED EVENTS
====================== */
router.get("/completed", protect, async (req, res) => {
  try {
    const events = await Event.find({ status: "completed" });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   MARK COMPLETE
====================== */
router.put("/:id/complete", protect, authorize("admin"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    event.status = "completed";
    await event.save();

    res.json({
      message: "Event marked as completed",
      event
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   UPDATE EVENT
====================== */
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      message: "Event updated",
      event
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   DELETE EVENT
====================== */
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;