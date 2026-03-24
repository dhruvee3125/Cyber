/**
 * Backend Server
 * Express.js server with security, authentication, and blockchain integration
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');

// Import middleware
const {
  securityHeaders,
  limiter,
  generateCSRFToken,
  verifyCsrfToken,
  requestLogger,
  contentTypeValidator,
} = require('./middleware/security');
const { authenticate, authorize } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/authRoutes');

// Initialize app
const app = express();

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Security Headers
app.use(securityHeaders);

// CORS Configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  }),
);

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Content Type Validation
app.use(contentTypeValidator);

// Session Configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    store: new MongoStore({
      mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberwill',
      touchAfter: 24 * 3600, // Lazy session update (in seconds)
    }),
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
    name: 'cyberwill_session',
  }),
);

// Rate Limiting
app.use(limiter);

// CSRF Protection
app.use(generateCSRFToken);
app.use(verifyCsrfToken);

// Request Logger
app.use(requestLogger);

// Database Connection
const connectDB = async () => {
  // In demo mode, skip database connection
  if (process.env.DEMO_MODE === 'true') {
    console.log('🎪 Demo mode enabled - using in-memory storage');
    return true;
  }

  try {
    // Prefer Atlas URI for demo/production, fallback to local
    const mongoUri = process.env.MONGODB_ATLAS_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberwill';

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
    });

    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (error) {
    console.warn('⚠️  MongoDB unavailable');
    if (process.env.DEMO_MODE !== 'true') {
      console.warn('   Please configure DEMO_MODE=true or connect to MongoDB');
      process.exit(1);
    }
    console.warn('   Using in-memory storage (demo mode)');
    return true;
  }
};

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    mode: process.env.DEMO_MODE === 'true' ? 'demo' : 'production',
    timestamp: new Date().toISOString(),
  });
});

// Demo endpoint info
app.get('/api/status', (req, res) => {
  res.status(200).json({
    success: true,
    server: 'CyberWill API Backend',
    status: 'running',
    mode: process.env.DEMO_MODE === 'true' ? '🎪 DEMO MODE (In-memory)' : 'Production (Database)',
    endpoints: {
      health: 'GET /health',
      auth: 'POST /api/auth/signup, /api/auth/login',
      demo: 'GET /api/status',
    },
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
// Additional routes will be added here:
// app.use('/api/wills', willRoutes);
// app.use('/api/assets', assetRoutes);
// app.use('/api/blockchain', blockchainRoutes);
// app.use('/api/audit', auditRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/admin', adminRoutes);
// app.use('/api/files', fileRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global Error Handler
app.use((error, req, res, next) => {
  console.error('Error:', error);

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🚀 CyberWill Backend Server`);
      console.log(`${'='.repeat(60)}`);
      console.log(`📡 Server: http://localhost:${PORT}`);
      console.log(`🌍 Frontend: http://localhost:3000`);
      console.log(`📊 Status: http://localhost:${PORT}/api/status`);
      console.log(`❤️  Health: http://localhost:${PORT}/health`);
      if (process.env.DEMO_MODE === 'true') {
        console.log(`\n🎪 Mode: DEMO (In-Memory Database)`);
        console.log(`📝 Note: All data is temporary and will reset on server restart`);
      }
      console.log(`${'='.repeat(60)}\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Server interrupted');
  process.exit(0);
});

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
