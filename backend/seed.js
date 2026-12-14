const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const Hall = require("./models/Hall");
const Lab = require("./models/Lab");
const User = require("./models/user");
const connectDB = require("./config/db");
const { halls, labs } = require("./utils/seedData");

// Load env vars
dotenv.config({ path: __dirname + '/.env' });



const seedData = async () => {
  try {
    await connectDB();
    console.log("Connected to DB...");

    // Seed Halls
    await Hall.deleteMany();
    await Hall.insertMany(halls);
    console.log("Halls seeded!");

    // Seed Labs
    await Lab.deleteMany();
    await Lab.insertMany(labs);
    console.log("Labs seeded!");

    // Seed Admin User
    const existingAdmin = await User.findOne({ email: "admin@admin.com" });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("admin123", salt);

      const adminUser = new User({
        name: "Super Admin",
        firstName: "Super",
        email: "admin@admin.com",
        password: hashedPassword,
        role: "admin",
        isApproved: true
      });
      await adminUser.save();
      console.log("Admin user seeded! (admin@admin.com / admin123)");
    } else {
      console.log("Admin user already exists.");
    }

    console.log("Data Seeding Completed.");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
