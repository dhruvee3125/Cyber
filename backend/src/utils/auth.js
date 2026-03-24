/**
 * Authentication Service
 * Handles JWT, password hashing, and MFA
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const crypto = require('crypto');

class AuthService {
  /**
   * Hash password using bcrypt
   * @param {string} password - Plain password
   * @returns {Promise<string>} Hashed password
   */
  static async hashPassword(password) {
    try {
      const rounds = parseInt(process.env.BCRYPT_ROUNDS, 10) || 12;
      return await bcrypt.hash(password, rounds);
    } catch (error) {
      throw new Error(`Password hashing failed: ${error.message}`);
    }
  }

  /**
   * Compare password with hash
   * @param {string} password - Plain password
   * @param {string} hash - Password hash
   * @returns {Promise<boolean>} Match result
   */
  static async comparePassword(password, hash) {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      throw new Error(`Password comparison failed: ${error.message}`);
    }
  }

  /**
   * Generate JWT token
   * @param {object} payload - Token payload
   * @param {string} secret - JWT secret
   * @param {string} expiresIn - Expiration time
   * @returns {string} JWT token
   */
  static generateToken(payload, secret = process.env.JWT_SECRET, expiresIn = process.env.JWT_EXPIRE) {
    try {
      return jwt.sign(payload, secret, { expiresIn });
    } catch (error) {
      throw new Error(`Token generation failed: ${error.message}`);
    }
  }

  /**
   * Verify and decode JWT token
   * @param {string} token - JWT token
   * @param {string} secret - JWT secret
   * @returns {object} Decoded payload
   */
  static verifyToken(token, secret = process.env.JWT_SECRET) {
    try {
      return jwt.verify(token, secret);
    } catch (error) {
      throw new Error(`Token verification failed: ${error.message}`);
    }
  }

  /**
   * Generate refresh token
   * @param {object} payload - Token payload
   * @returns {string} Refresh token
   */
  static generateRefreshToken(payload) {
    try {
      return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRE,
      });
    } catch (error) {
      throw new Error(`Refresh token generation failed: ${error.message}`);
    }
  }

  /**
   * Generate MFA Secret and QR Code
   * @param {string} userEmail - User email for label
   * @returns {Promise<object>} Secret and QR code URL
   */
  static async generateMFASecret(userEmail) {
    try {
      const secret = speakeasy.generateSecret({
        name: `CyberWill (${userEmail})`,
        issuer: 'CyberWill',
        length: 32,
      });

      const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

      return {
        secret: secret.base32,
        qrCode: qrCodeUrl,
        backupCodes: this.generateBackupCodes(),
      };
    } catch (error) {
      throw new Error(`MFA secret generation failed: ${error.message}`);
    }
  }

  /**
   * Verify MFA token
   * @param {string} secret - User's MFA secret
   * @param {string} token - OTP token from user
   * @returns {boolean} Verification result
   */
  static verifyMFAToken(secret, token) {
    try {
      const verified = speakeasy.totp.verify({
        secret,
        encoding: 'base32',
        token,
        window: parseInt(process.env.MFA_WINDOW, 10) || 2,
      });

      return verified;
    } catch (error) {
      throw new Error(`MFA verification failed: ${error.message}`);
    }
  }

  /**
   * Generate backup codes for MFA
   * @returns {array} Array of backup codes
   */
  static generateBackupCodes(count = 8) {
    const codes = [];
    for (let i = 0; i < count; i += 1) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  /**
   * Verify backup code
   * @param {string} code - Backup code
   * @param {array} hashes - Hashed backup codes
   * @returns {boolean} Verification result
   */
  static async verifyBackupCode(code, hashes) {
    try {
      for (let i = 0; i < hashes.length; i += 1) {
        const isValid = await bcrypt.compare(code, hashes[i]);
        if (isValid) {
          return true;
        }
      }
      return false;
    } catch (error) {
      throw new Error(`Backup code verification failed: ${error.message}`);
    }
  }

  /**
   * Hash backup codes
   * @param {array} codes - Plain backup codes
   * @returns {Promise<array>} Hashed backup codes
   */
  static async hashBackupCodes(codes) {
    try {
      const hashedCodes = [];
      for (let i = 0; i < codes.length; i += 1) {
        hashedCodes.push(await bcrypt.hash(codes[i], 10));
      }
      return hashedCodes;
    } catch (error) {
      throw new Error(`Backup code hashing failed: ${error.message}`);
    }
  }

  /**
   * Generate secure session ID
   * @returns {string} Session ID
   */
  static generateSessionId() {
    return crypto.randomBytes(32).toString('hex');
  }
}

module.exports = AuthService;
