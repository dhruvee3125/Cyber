/**
 * Authentication Routes
 * Defines all authentication endpoints
 */

const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/security');

const router = express.Router();

/**
 * POST /api/auth/signup
 * Register a new user
 */
router.post(
  '/signup',
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Invalid email format'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and numbers'),
    body('firstName')
      .trim()
      .notEmpty()
      .withMessage('First name is required'),
    body('lastName')
      .trim()
      .notEmpty()
      .withMessage('Last name is required'),
    body('role')
      .optional()
      .isIn(['asset_owner', 'beneficiary', 'legal_advisor', 'admin'])
      .withMessage('Invalid role'),
  ],
  authController.signup,
);

/**
 * POST /api/auth/login
 * Login user with optional MFA
 */
router.post(
  '/login',
  loginLimiter,
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Invalid email format'),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
  ],
  authController.login,
);

/**
 * POST /api/auth/setup-mfa
 * Setup MFA for the authenticated user
 */
router.post('/setup-mfa', authenticate, authController.setupMFA);

/**
 * POST /api/auth/verify-mfa
 * Verify and enable MFA
 */
router.post(
  '/verify-mfa',
  authenticate,
  [
    body('mfaToken')
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage('Invalid MFA token format'),
  ],
  authController.verifyMFA,
);

/**
 * POST /api/auth/refresh-token
 * Refresh access token
 */
router.post(
  '/refresh-token',
  [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required'),
  ],
  authController.refreshToken,
);

/**
 * POST /api/auth/logout
 * Logout user (requires authentication)
 */
router.post('/logout', authenticate, authController.logout);

module.exports = router;
