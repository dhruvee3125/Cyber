/**
 * User Model
 * Defines user schema with RBAC, MFA, and security features
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false,
    },
    role: {
      type: String,
      enum: ['asset_owner', 'beneficiary', 'legal_advisor', 'admin'],
      default: 'asset_owner',
      required: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String,
      default: null,
    },

    // MFA Configuration
    mfaEnabled: {
      type: Boolean,
      default: false,
    },
    mfaSecret: {
      type: String,
      select: false,
      default: null,
    },
    backupCodes: [{
      type: String,
      select: false,
    }],
    backupCodesUsed: [{
      type: String,
      select: false,
    }],

    // Account Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    emailVerificationExpires: Date,

    // Security
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: Date,
    lastLogin: Date,
    lastLoginIP: String,
    passwordChangedAt: Date,
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: Date,

    // Blockchain
    walletAddress: String,
    walletPrivateKey: {
      type: String,
      select: false,
    },

    // Audit
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    deletedAt: Date,

    // Activity Log
    activityLog: [{
      action: String,
      timestamp: { type: Date, default: Date.now },
      ipAddress: String,
      userAgent: String,
      status: String, // success, failure
    }],
  },
  {
    timestamps: true,
  },
);

/**
 * Hash password before saving
 */
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const rounds = parseInt(process.env.BCRYPT_ROUNDS, 10) || 12;
    this.password = await bcrypt.hash(this.password, rounds);
    this.passwordChangedAt = Date.now();
    return next();
  } catch (error) {
    return next(error);
  }
});

/**
 * Check if account is locked
 */
userSchema.virtual('isLocked').get(function checkLocked() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

/**
 * Compare password
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

/**
 * Increment login attempts
 */
userSchema.methods.incLoginAttempts = async function incLoginAttempts() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    /* eslint-disable-next-line no-return-assign */
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };
  const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS, 10) || 5;
  const lockTime = parseInt(process.env.LOCK_TIME, 10) || 900000;

  // Lock the account if we've reached max attempts
  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }

  return this.updateOne(updates);
};

/**
 * Reset login attempts
 */
userSchema.methods.resetLoginAttempts = async function resetLoginAttempts() {
  return this.updateOne({
    $set: { loginAttempts: 0, lastLogin: Date.now() },
    $unset: { lockUntil: 1 },
  });
};

/**
 * Log user activity
 */
userSchema.methods.logActivity = async function logActivity(action, { ipAddress, userAgent, status }) {
  this.activityLog.push({
    action,
    timestamp: new Date(),
    ipAddress,
    userAgent,
    status,
  });

  // Keep only last 100 activities
  if (this.activityLog.length > 100) {
    this.activityLog = this.activityLog.slice(-100);
  }

  return this.save();
};

/**
 * Get JWT payload
 */
userSchema.methods.getJWTPayload = function getJWTPayload() {
  return {
    id: this._id,
    email: this.email,
    role: this.role,
    firstName: this.firstName,
    lastName: this.lastName,
  };
};

module.exports = mongoose.model('User', userSchema);
