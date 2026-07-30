// server.js
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ---- Cloudinary config ----
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ---- Cloudinary signature route ----
app.get("/api/cloudinary-sign", (req, res) => {
  try {
    const timestamp = Math.round(Date.now() / 1000);

    const paramsToSign = {
      timestamp,
      upload_preset: process.env.UPLOAD_PRESET,
      folder: process.env.UPLOAD_FOLDER,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.CLOUDINARY_API_SECRET
    );

    res.json({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      signature,
      upload_preset: paramsToSign.upload_preset,
      folder: paramsToSign.folder,
    });
  } catch (err) {
    console.error("Signature error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ---- Chat (Socket.IO) setup ----
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // your React app or adjust as needed
    methods: ["GET", "POST"],
  }
});

io.on('connection', (socket) => {
  console.log('A user connected');

  socket.on('chat message', (msg) => {
    io.emit('chat message', msg);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// ---- Start server ----
const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
