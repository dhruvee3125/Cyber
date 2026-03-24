/**
 * AES-256-GCM Encryption Utility
 * Provides secure encryption/decryption for sensitive data
 */

const crypto = require('crypto');

class EncryptionService {
  constructor(encryptionKey = process.env.ENCRYPTION_KEY) {
    // Convert hex string to Buffer if needed
    this.key = Buffer.isBuffer(encryptionKey)
      ? encryptionKey
      : Buffer.from(encryptionKey, 'hex');

    if (this.key.length !== 32) {
      throw new Error('Encryption key must be 32 bytes (256 bits)');
    }
  }

  /**
   * Encrypt data using AES-256-GCM
   * @param {string|Buffer} plaintext - Data to encrypt
   * @returns {string} Encrypted data in format: iv:encryptedData:authTag
   */
  encrypt(plaintext) {
    try {
      // Generate a random IV (Initialization Vector)
      const iv = crypto.randomBytes(12); // 96-bit IV for GCM is recommended

      // Create cipher instance
      const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);

      // Encrypt the plaintext
      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      // Get authentication tag
      const authTag = cipher.getAuthTag();

      // Return combined: iv:encryptedData:authTag
      return `${iv.toString('hex')}:${encrypted}:${authTag.toString('hex')}`;
    } catch (error) {
      throw new Error(`Encryption failed: ${error.message}`);
    }
  }

  /**
   * Decrypt data using AES-256-GCM
   * @param {string} encryptedData - Data in format: iv:encryptedData:authTag
   * @returns {string} Decrypted plaintext
   */
  decrypt(encryptedData) {
    try {
      const parts = encryptedData.split(':');

      if (parts.length !== 3) {
        throw new Error('Invalid encrypted data format');
      }

      const [ivHex, encrypted, authTagHex] = parts;
      const iv = Buffer.from(ivHex, 'hex');
      const authTag = Buffer.from(authTagHex, 'hex');

      // Create decipher instance
      const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, iv);

      // Set authentication tag for verification
      decipher.setAuthTag(authTag);

      // Decrypt the data
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      throw new Error(`Decryption failed: ${error.message}`);
    }
  }

  /**
   * Hash data using SHA-256
   * @param {string} data - Data to hash
   * @returns {string} SHA-256 hash
   */
  static hash(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generate secure random token
   * @param {number} length - Token length in bytes
   * @returns {string} Random token
   */
  static generateRandomToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate secure random string
   * @param {number} length - String length
   * @returns {string} Random string
   */
  static generateRandomString(length = 32) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i += 1) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }
}

module.exports = EncryptionService;
