require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const { connectRedis } = require("./utils/cache");
const feedRoutes = require("./routes/feed");

const app = express();
const httpServer = http.createServer(app);

// Socket.IO setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

// Middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "SyncUp backend is running!" });
});
// Routes
app.use("/feed", feedRoutes);

app.get("/health", (req, res) => res.json({ status: "ok" }));

// Socket.IO events
const connectedClients = new Map();

io.on("connection", (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);
  connectedClients.set(socket.id, socket);

  // Acknowledge connection
  socket.emit("connected", { socketId: socket.id });

  socket.on("disconnect", (reason) => {
    connectedClients.delete(socket.id);
    console.log(`❌ Client disconnected: ${socket.id} — ${reason}`);
  });

  // Prevent duplicate events: client sends ping, server replies
  socket.on("ping_server", () => {
    socket.emit("pong_server", { time: Date.now() });
  });
});

// Connect DB + Redis, then start server
async function bootstrap() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/syncup");
    console.log("✅ MongoDB connected");

    await connectRedis();

    const PORT = process.env.PORT || 4000;
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Bootstrap error:", err);
    process.exit(1);
  }
}

bootstrap();