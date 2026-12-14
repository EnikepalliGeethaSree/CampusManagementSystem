const mongoose = require("mongoose");

const URI_NAMES = ["MONGO_URI", "MONGODB_URI", "MONGO_URL", "MONGODB_URL", "DATABASE_URL", "DB_URI"];

// Find the MongoDB connection string, tolerating stray spaces/case in the
// variable name or a value that was pasted under an unexpected name.
const findMongoUri = () => {
  for (const [key, value] of Object.entries(process.env)) {
    if (URI_NAMES.includes(key.trim().toUpperCase()) && value && value.trim()) {
      return value.trim();
    }
  }
  for (const value of Object.values(process.env)) {
    if (value && /^\s*mongodb(\+srv)?:\/\//.test(value)) return value.trim();
  }
  return undefined;
};

const connectDB = async () => {
  const uri = findMongoUri();
  if (!uri) {
    const related = Object.keys(process.env).filter((k) => /mongo|uri|url|db|database/i.test(k));
    console.error("Database connection failed: no MongoDB connection string found.");
    console.error("Set an environment variable named MONGO_URI. Related variable names present:", related);
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
