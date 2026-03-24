#!/usr/bin/env node
/**
 * Simple Express server wrapper for demo mode
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

console.log('\n🎪 CyberWill Demo Server\n');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Demo routes
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: '✅ Backend running in DEMO MODE',
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    server: 'CyberWill Backend',
    mode: '🎪 DEMO (In-Memory Database)',
    endpoints: {
      health: 'GET /health',
      status: 'GET /api/status',
      signup: 'POST /api/auth/signup',
      login: 'POST /api/auth/login',
    },
    notes: 'All data is temporary and resets on server restart',
  });
});

// Demo auth signup
app.post('/api/auth/signup', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password required',
    });
  }
  
  res.json({
    success: true,
    message: 'Demo signup successful',
    user: { email, role: 'asset_owner', id: 'demo_user_' + Date.now() },
    accessToken: 'demo_token_' + Math.random().toString(36).substr(2),
  });
});

// Demo auth login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password required',
    });
  }

  res.json({
    success: true,
    message: 'Demo login successful',
    user: { email, role: 'asset_owner', id: 'demo_user_' + Date.now() },
    accessToken: 'demo_token_' + Math.random().toString(36).substr(2),
    refreshToken: 'demo_refresh_' + Math.random().toString(36).substr(2),
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
  });
});

// Start
app.listen(PORT, () => {
  console.log('============================================================');
  console.log('🚀 CyberWill Backend Server');
  console.log('============================================================');
  console.log(`📡 API Server:     http://localhost:${PORT}`);
  console.log(`🌍 Frontend:       http://localhost:3000`);
  console.log(`💚 Health Check:   http://localhost:${PORT}/health`);
  console.log(`📊 Server Status:  http://localhost:${PORT}/api/status`);
  console.log(`\n🎪 DEMO MODE - Using In-Memory Database`);
  console.log('    All data is temporary and will reset on restart\n');
  console.log('============================================================\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down gracefully...');
  process.exit(0);
});
