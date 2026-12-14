const bcrypt = require("bcryptjs");
const Hall = require("../models/Hall");
const Lab = require("../models/Lab");
const User = require("../models/user");
const { halls, labs } = require("./seedData");

// Populate an empty database with default halls, labs and an admin account.
// Never touches existing data.
const autoSeed = async () => {
  try {
    if ((await Hall.countDocuments()) === 0) {
      await Hall.insertMany(halls);
      console.log("Auto-seed: halls inserted");
    }
    if ((await Lab.countDocuments()) === 0) {
      await Lab.insertMany(labs);
      console.log("Auto-seed: labs inserted");
    }
    if (!(await User.exists({ role: "admin" }))) {
      const email = process.env.ADMIN_EMAIL || "admin@admin.com";
      const password = process.env.ADMIN_PASSWORD || "admin123";
      await User.create({
        name: "Super Admin",
        firstName: "Super",
        email,
        password: await bcrypt.hash(password, 10),
        role: "admin",
        isApproved: true
      });
      console.log(`Auto-seed: admin user created (${email})`);
    }
  } catch (err) {
    console.error("Auto-seed failed:", err.message);
  }
};

module.exports = autoSeed;
