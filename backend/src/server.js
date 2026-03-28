/**
 * ResQ-AI Backend Server
 * Express server with Socket.io for real-time updates
 */

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
require('dotenv').config();

const incidentRoutes = require('./routes/incidentRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/incidents', incidentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/ai', aiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'resq-ai-backend' });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('subscribe:incidents', () => {
    socket.join('incidents');
    console.log('Client subscribed to incidents');
  });
  
  socket.on('subscribe:resources', () => {
    socket.join('resources');
    console.log('Client subscribed to resources');
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server function
const PORT = process.env.PORT || 5000;
let serverStarted = false;

function startServer(port, withMongo = true) {
  if (serverStarted) return;
  
  server.listen(port, () => {
    serverStarted = true;
    console.log(`\n🚀 Server running on http://localhost:${port}`);
    console.log(`⚡ Socket.io ready for connections`);
    if (!withMongo) {
      console.log(`⚠️  Running without MongoDB - using mock data`);
    }
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE' && !serverStarted) {
      console.log(`Port ${port} busy, trying ${port + 1}...`);
      startServer(port + 1, withMongo);
    } else if (!serverStarted) {
      console.error('Server error:', err);
    }
  });
}

// MongoDB connection (optional)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resqai';

mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 })
  .then(() => {
    console.log('✅ Connected to MongoDB');
    startServer(PORT, true);
  })
  .catch((err) => {
    console.log('⚠️  MongoDB not available - running in demo mode');
    startServer(PORT, false);
  });

module.exports = { app, io };
