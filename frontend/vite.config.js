import { defineConfig } from "vite";

// In development, forward API / socket / upload requests to the backend.
export default defineConfig({
  server: {
    proxy: {
      "/api": "http://localhost:5000",
      "/uploads": "http://localhost:5000",
      "/socket.io": { target: "http://localhost:5000", ws: true }
    }
  }
});
