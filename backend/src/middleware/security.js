/**
 * Security Middleware
 * Implements security headers, CSRF protection, and input validation
 */

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const AuditLog = require('../models/AuditLog');

/**
 * Apply Helmet security headers
 */
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  noSniff: true,
  xssFilter: true,
  hidePoweredBy: true,
  permittedCrossDomainPolicies: true,
});

/**
 * Rate limiting middleware
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  skip: (req) => {
    // Don't rate limit admin users
    return req.user?.role === 'admin';
  },
  onLimitReached: async (req) => {
    await AuditLog.logAction({
      userId: req.user?._id,
      action: 'rate_limit_exceeded',
      resourceType: 'system',
      severity: 'warning',
      status: 'failure',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      suspiciousFlags: ['rate_limit_exceeded'],
    });
  },
});

/**
 * Login rate limiting (stricter)
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per windowMs
  message: 'Too many login attempts, please try again later.',
  skipSuccessfulRequests: true, // Don't count successful requests
});

/**
 * CSRF token generation middleware
 */
const generateCSRFToken = (req, res, next) => {
  if (!req.session) {
    return next();
  }

  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }

  // Attach CSRF token to response
  res.cookie('XSRF-TOKEN', req.session.csrfToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  return next();
};

/**
 * CSRF token verification middleware
 */
const verifyCsrfToken = (req, res, next) => {
  // Skip CSRF check for GET/HEAD/OPTIONS requests
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const token = req.headers['x-csrf-token'] || req.body._csrf;

  if (!token || token !== req.session?.csrfToken) {
    console.warn('CSRF token mismatch');

    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed',
    });
  }

  return next();
};

/**
 * Input validation middleware
 */
const validateInput = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  return next();
};

/**
 * Sanitize request body to prevent injection attacks
 */
const sanitizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === 'string') {
        // Remove potential XSS characters
        req.body[key] = req.body[key]
          .replace(/[<>\"']/g, '')
          .trim();
      }
    });
  }

  return next();
};

/**
 * Request logging middleware
 */
const requestLogger = async (req, res, next) => {
  const start = Date.now();

  res.on('finish', async () => {
    const responseTime = Date.now() - start;

    // Don't log health checks
    if (req.path === '/health') {
      return;
    }

    const logData = {
      method: req.method,
      endpoint: req.path,
      statusCode: res.statusCode,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?._id,
      userEmail: req.user?.email,
    };

    // Log errors
    if (res.statusCode >= 400) {
      console.warn('Request error:', logData);
    }
  });

  return next();
};

/**
 * Content type validation
 */
const contentTypeValidator = (req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.get('Content-Type');

    if (!contentType || (!contentType.includes('application/json') && !contentType.includes('multipart/form-data'))) {
      return res.status(415).json({
        success: false,
        message: 'Content-Type must be application/json or multipart/form-data',
      });
    }
  }

  return next();
};

module.exports = {
  securityHeaders,
  limiter,
  loginLimiter,
  generateCSRFToken,
  verifyCsrfToken,
  validateInput,
  sanitizeInput,
  requestLogger,
  contentTypeValidator,
};
