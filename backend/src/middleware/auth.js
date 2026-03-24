/**
 * Authentication Middleware
 * Handles JWT verification and user authentication
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Extract token from header
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      await AuditLog.logAction({
        action: 'authentication_failed',
        resourceType: 'user',
        severity: 'warning',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        suspiciousFlags: ['missing_token'],
      });

      return res.status(401).json({
        success: false,
        message: 'No authorization token provided',
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      await AuditLog.logAction({
        action: 'authentication_failed',
        resourceType: 'user',
        severity: 'warning',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        suspiciousFlags: ['user_not_found_or_inactive'],
      });

      return res.status(401).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      await AuditLog.logAction({
        userId: user._id,
        userEmail: user.email,
        action: 'authentication_failed',
        resourceType: 'user',
        severity: 'critical',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        suspiciousFlags: ['account_locked'],
      });

      return res.status(401).json({
        success: false,
        message: 'Account is locked. Please try again later.',
      });
    }

    // Attach user to request
    req.user = user;

    // Log successful authentication
    await AuditLog.logAction({
      userId: user._id,
      userEmail: user.email,
      action: 'authentication_success',
      resourceType: 'user',
      severity: 'info',
      status: 'success',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired',
        code: 'TOKEN_EXPIRED',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

/**
 * Authorize based on role
 */
const authorize = (...allowedRoles) => async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      await AuditLog.logAction({
        userId: req.user._id,
        userEmail: req.user.email,
        action: 'authorization_failed',
        resourceType: 'user',
        severity: 'warning',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        parameters: { requiredRoles: allowedRoles, userRole: req.user.role },
      });

      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    return next();
  } catch (error) {
    console.error('Authorization error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authorization check failed',
    });
  }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }

    return next();
  } catch (error) {
    // Continue even if auth fails
    return next();
  }
};

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
};
