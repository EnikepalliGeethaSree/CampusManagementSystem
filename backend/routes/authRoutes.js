const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const Notification = require("../models/Notification");
const { protect, authorize } = require("../middleware/authMiddleware");
const { sendApprovalEmail, sendRejectionEmail, sendRegistrationReceivedEmail, sendOTPEmail } = require("../utils/mailer");

const router = express.Router();

/* ======================
   REGISTER
====================== */
router.post("/register", async (req, res) => {
  try {
    const { name, firstName, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.isRejected) {
        // Allow re-application or simply block? Let's just allow it for now by updating
        existingUser.isRejected = false;
        existingUser.name = name;
        existingUser.firstName = firstName;
        const salt = await bcrypt.genSalt(10);
        existingUser.password = await bcrypt.hash(password, salt);
        existingUser.role = role || "student";
        await existingUser.save();
        return res.status(201).json({ message: "Registration re-submitted successfully." });
      }
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user (pending approval)
    const newUser = new User({
      name,
      firstName,
      email,
      password: hashedPassword,
      role: role || "student",
      isApproved: false,
      isRejected: false
    });

    await newUser.save();

    // Send confirmation email
    await sendRegistrationReceivedEmail(newUser.email, newUser.firstName, newUser.role);

    // Notify admins
    const admins = await User.find({ role: "admin" });
    if (admins.length > 0) {
      const notifications = admins.map(adm => ({
        user: adm._id,
        message: `${name} (${role}) has applied for access.`,
        type: "registration"
      }));
      await Notification.insertMany(notifications);
    }

    const io = req.app.get("io");
    if (io) {
      io.to("admin").emit("notification", { 
        message: `New registration: ${name} (${role})`,
        type: "registration"
      });
      io.to("admin").emit("new_registration_pending");
    }

    res.status(201).json({
      message: "Registration submitted successfully. The admin will review your application."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   LOGIN
====================== */
router.post("/login", async (req, res) => {
  try {
    const { loginId, password } = req.body;

    const user = await User.findOne({
      $or: [{ email: loginId }, { username: loginId }]
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (user.isRejected) {
      return res.status(403).json({ message: "Your application was rejected. Please contact admin." });
    }

    if (!user.isApproved) {
      return res.status(401).json({ message: "Your registration is still pending approval." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name,
        firstName: user.firstName
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: GET PENDING
====================== */
router.get("/pending", protect, authorize("admin"), async (req, res) => {
  try {
    const users = await User.find({ isApproved: false, isRejected: false }).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: GET APPROVED
====================== */
router.get("/approved", protect, authorize("admin"), async (req, res) => {
  try {
    const users = await User.find({ isApproved: true }).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: GET REJECTED
====================== */
router.get("/rejected", protect, authorize("admin"), async (req, res) => {
  try {
    const users = await User.find({ isRejected: true }).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: APPROVE
====================== */
router.put("/approve/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const baseUsername = `${user.name.replace(/\s+/g, '').toLowerCase()}@${user.role.toLowerCase()}`;
    let finalUsername = baseUsername;
    let count = 1;
    while (await User.findOne({ username: finalUsername })) {
      finalUsername = `${baseUsername}${count}`;
      count++;
    }

    user.isApproved = true;
    user.isRejected = false;
    user.username = finalUsername;
    await user.save();

    await sendApprovalEmail(user.email, user.firstName, user.username);
    res.json({ message: "User approved", username: user.username });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: REJECT
====================== */
router.put("/reject/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isRejected = true;
    user.isApproved = false;
    await user.save();

    await sendRejectionEmail(user.email, user.firstName);
    res.json({ message: "Application rejected" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: DELETE PERMANENTLY
====================== */
router.delete("/users/:id", protect, authorize("admin"), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User record deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   ADMIN: UPDATE USER
====================== */
router.put("/users/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const { name, firstName, username, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, firstName, username, role },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   FORGOT PASSWORD — Send OTP
====================== */
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    // Always return 200 to avoid email enumeration
    if (!user) {
      return res.status(200).json({ message: "If that email is registered, an OTP has been sent." });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash OTP before storing
    const salt = await bcrypt.genSalt(10);
    user.resetPasswordOTP = await bcrypt.hash(otp, salt);
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    await sendOTPEmail(email, otp);

    res.status(200).json({ message: "If that email is registered, an OTP has been sent." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================
   RESET PASSWORD — Verify OTP & Update
====================== */
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.resetPasswordOTP || !user.resetPasswordExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new one." });
    }

    // Check expiry
    if (user.resetPasswordExpires < new Date()) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    // Verify OTP
    const isMatch = await bcrypt.compare(otp, user.resetPasswordOTP);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect OTP. Please try again." });
    }

    // Update password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ message: "Password updated successfully. You can now log in." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;