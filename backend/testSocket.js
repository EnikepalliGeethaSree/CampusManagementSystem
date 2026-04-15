const io = require("socket.io-client");

const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("✅ Connected to server");

// 🔥 JOIN LAB ROOM
  socket.emit("join", "lab");

  //foor favulty test: 
  //socket.emit("join", "faculty");
});

socket.on("notification", (data) => {
  console.log("🔔 REAL-TIME:", data.message);
});