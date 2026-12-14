import { io } from "socket.io-client";

// The endpoint provided by the user is locally localhost:5173 or the backend port. 
// Using a relative or standard backend port fallback if not served from same origin.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        transports: ["websocket"],
      });

      this.socket.on("connect", () => {
        console.log("Connected to WebSocket Server:", this.socket.id);
      });

      // Listen for global notifications
      this.socket.on("notification", (data) => {
        this.showToast(data.message, data.type || "info");
      });
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast`;

    let icon = "🔔";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    // Remove toast after 4 seconds
    setTimeout(() => {
      toast.style.animation = "fadeOut 0.3s ease-out forwards";
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 4000);
  }
}

export const socketService = new SocketService();
