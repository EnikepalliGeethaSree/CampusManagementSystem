const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const Hall = require("./models/Hall");
const Lab = require("./models/Lab");
const User = require("./models/user");
const connectDB = require("./config/db");

// Load env vars
dotenv.config({ path: __dirname + '/.env' });

const halls = [
  { name: "Rama Hall", capacity: 50, building: "Main Block" },
  { name: "Vyasa Hall", capacity: 50, building: "Main Block" },
  { name: "Amriteshwari Hall", capacity: 100, building: "Main Block" },
  { name: "Sudhamani Hall", capacity: 200, building: "Main Block" },
  { name: "Valmiki Hall", capacity: 80, building: "Block A" },
  { name: "Krishna Hall", capacity: 60, building: "Block B" },
  { name: "e-learning centre", capacity: 120, building: "Library Block" }
];

const labs = [
  { name: "CSE lab 1", capacity: 60, building: "Block A" },
  { name: "CSE lab 2", capacity: 60, building: "Block A" },
  { name: "CSE lab 3", capacity: 60, building: "Block A" },
  { name: "CSE lab 4", capacity: 60, building: "Block A" },
  { name: "AIE lab", capacity: 50, building: "Block B" },
  { name: "Robotics lab", capacity: 40, building: "Block B" },
  { name: "CAD lab", capacity: 60, building: "Block C" },
  { name: "Mechanical lab", capacity: 40, building: "Block C" },
  { name: "ECE lab", capacity: 50, building: "Block D" },
  { name: "AMOL lab", capacity: 40, building: "Block D" }
];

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
