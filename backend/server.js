const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const { protect, authorize } = require("./middleware/authMiddleware");
const hallRoutes = require("./routes/hallRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const labRoutes = require("./routes/labRoutes");
const issueRoutes = require("./routes/issueRoutes");
const eventRoutes = require("./routes/eventRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

dotenv.config({ path: __dirname + "/.env" });
connectDB().then(() => require("./utils/autoSeed")());

const app = express();

// 🔥 CREATE HTTP SERVER (IMPORTANT)
const server = http.createServer(app);

// 🔥 SOCKET.IO SETUP
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// 🔥 MAKE io AVAILABLE EVERYWHERE
app.set("io", io);

// 🔌 SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log("⚡ User connected:", socket.id);

  // 🔥 JOIN ROOM BASED ON ROLE
  socket.on("join", (role) => {
    socket.join(role);
    console.log(`User joined room: ${role}`);
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// STATIC FILES (for uploads)
app.use("/uploads", express.static(require("path").join(__dirname, "uploads")));

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/halls", hallRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/labs", labRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/notifications", notificationRoutes);

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.send("Campus Management API Running");
});

// PROTECTED ROUTE
app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "You accessed protected route",
    user: req.user
  });
});

// ADMIN ROUTE
app.get("/api/admin-only", protect, authorize("admin"), (req, res) => {
  res.json({ message: "Welcome Admin" });
});

// SERVE BUILT FRONTEND (production)
const path = require("path");
const fs = require("fs");
const distPath = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/^\/(?!api\/|uploads\/|socket\.io\/).*/, (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// 🔥 USE server.listen (NOT app.listen)
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});