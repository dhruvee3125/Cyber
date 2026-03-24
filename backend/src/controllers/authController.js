/**
 * Authentication Controller
 * Handles user registration, login, and MFA
 */

const User = require('../models/User');
const AuthService = require('../utils/auth');
const EncryptionService = require('../utils/encryption');
const AuditLog = require('../models/AuditLog');
const { body, validationResult } = require('express-validator');

/**
 * User Registration
 */
exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const {
      email, password, firstName, lastName, role, phoneNumber,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      await AuditLog.logAction({
        action: 'signup_failed',
        resourceType: 'user',
        severity: 'warning',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        parameters: { email },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        suspiciousFlags: ['duplicate_email'],
      });

      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Create new user
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
      role: role || 'asset_owner',
      phoneNumber,
      emailVerificationToken: AuthService.generateToken(
        { email },
        process.env.JWT_SECRET,
        '24h',
      ),
    });

    // Hash wallet private key if needed (securely generated)
    const encryption = new EncryptionService();

    // Log signup
    await AuditLog.logAction({
      userId: user._id,
      userEmail: user.email,
      action: 'user_signup',
      resourceType: 'user',
      severity: 'info',
      status: 'success',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    // Generate tokens
    const accessToken = AuthService.generateToken(user.getJWTPayload());
    const refreshToken = AuthService.generateRefreshToken(user.getJWTPayload());

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);

    await AuditLog.logAction({
      action: 'signup_error',
      resourceType: 'user',
      severity: 'critical',
      status: 'failure',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      error: {
        message: error.message,
        code: error.code,
      },
    });

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });
  }
};

/**
 * User Login
 */
exports.login = async (req, res) => {
  try {
    const { email, password, mfaToken } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password +mfaSecret');

    if (!user) {
      await AuditLog.logAction({
        action: 'login_failed',
        resourceType: 'user',
        severity: 'warning',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        parameters: { email },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        suspiciousFlags: ['user_not_found'],
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      await AuditLog.logAction({
        userId: user._id,
        userEmail: user.email,
        action: 'login_failed',
        resourceType: 'user',
        severity: 'critical',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        suspiciousFlags: ['account_locked'],
      });

      return res.status(429).json({
        success: false,
        message: 'Account is locked. Please try again later.',
      });
    }

    // Compare password
    const isPasswordValid = await AuthService.comparePassword(password, user.password);

    if (!isPasswordValid) {
      await user.incLoginAttempts();

      await AuditLog.logAction({
        userId: user._id,
        userEmail: user.email,
        action: 'login_failed',
        resourceType: 'user',
        severity: 'warning',
        status: 'failure',
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        parameters: { loginAttempts: user.loginAttempts },
        suspiciousFlags: ['invalid_password'],
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if MFA is enabled
    if (user.mfaEnabled) {
      if (!mfaToken) {
        return res.status(200).json({
          success: true,
          message: 'MFA token required',
          data: {
            mfaRequired: true,
            tempToken: AuthService.generateToken(
              { id: user._id, mfaVerificationPending: true },
              process.env.JWT_SECRET,
              '10m',
            ),
          },
        });
      }

      // Verify MFA token
      const isMFAValid = AuthService.verifyMFAToken(user.mfaSecret, mfaToken);

      if (!isMFAValid) {
        await AuditLog.logAction({
          userId: user._id,
          userEmail: user.email,
          action: 'mfa_verification_failed',
          resourceType: 'user',
          severity: 'warning',
          status: 'failure',
          method: req.method,
          endpoint: req.path,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          suspiciousFlags: ['invalid_mfa_token'],
        });

        return res.status(401).json({
          success: false,
          message: 'Invalid MFA token',
        });
      }
    }

    // Reset login attempts
    await user.resetLoginAttempts();

    // Generate tokens
    const accessToken = AuthService.generateToken(user.getJWTPayload());
    const refreshToken = AuthService.generateRefreshToken(user.getJWTPayload());

    // Log successful login
    await AuditLog.logAction({
      userId: user._id,
      userEmail: user.email,
      action: 'user_login',
      resourceType: 'user',
      severity: 'info',
      status: 'success',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          mfaEnabled: user.mfaEnabled,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Login error:', error);

    await AuditLog.logAction({
      action: 'login_error',
      resourceType: 'user',
      severity: 'critical',
      status: 'failure',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      error: {
        message: error.message,
      },
    });

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
};

/**
 * Setup MFA
 */
exports.setupMFA = async (req, res) => {
  try {
    const user = req.user;

    if (user.mfaEnabled) {
      return res.status(400).json({
        success: false,
        message: 'MFA is already enabled',
      });
    }

    const { secret, qrCode, backupCodes } = await AuthService.generateMFASecret(user.email);

    // Store temporarily in session (not persisted until verified)
    req.session.tempMFASecret = secret;
    req.session.tempBackupCodes = backupCodes;

    return res.status(200).json({
      success: true,
      message: 'MFA setup initiated',
      data: {
        qrCode,
        backupCodes,
        secret, // For manual entry
      },
    });
  } catch (error) {
    console.error('MFA setup error:', error);
    return res.status(500).json({
      success: false,
      message: 'MFA setup failed',
    });
  }
};

/**
 * Verify and enable MFA
 */
exports.verifyMFA = async (req, res) => {
  try {
    const { mfaToken } = req.body;
    const user = req.user;

    if (!req.session.tempMFASecret) {
      return res.status(400).json({
        success: false,
        message: 'MFA setup not initiated',
      });
    }

    const isValid = AuthService.verifyMFAToken(req.session.tempMFASecret, mfaToken);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid MFA token',
      });
    }

    // Hash backup codes
    const hashedCodes = await AuthService.hashBackupCodes(req.session.tempBackupCodes);

    // Save MFA details to user
    user.mfaEnabled = true;
    user.mfaSecret = req.session.tempMFASecret;
    user.backupCodes = hashedCodes;
    await user.save();

    // Clear temporary session data
    delete req.session.tempMFASecret;
    delete req.session.tempBackupCodes;

    await AuditLog.logAction({
      userId: user._id,
      userEmail: user.email,
      action: 'mfa_enabled',
      resourceType: 'user',
      severity: 'info',
      status: 'success',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'MFA enabled successfully',
    });
  } catch (error) {
    console.error('MFA verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'MFA verification failed',
    });
  }
};

/**
 * Refresh access token
 */
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    try {
      const decoded = AuthService.verifyToken(refreshToken, process.env.REFRESH_TOKEN_SECRET);
      const newAccessToken = AuthService.generateToken({
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      });

      return res.status(200).json({
        success: true,
        data: {
          accessToken: newAccessToken,
        },
      });
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token refresh failed',
    });
  }
};

/**
 * Logout
 */
exports.logout = async (req, res) => {
  try {
    const user = req.user;

    await AuditLog.logAction({
      userId: user._id,
      userEmail: user.email,
      action: 'user_logout',
      resourceType: 'user',
      severity: 'info',
      status: 'success',
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Logout failed',
    });
  }
};

module.exports = exports;
