/**
 * Asset Model
 * Stores asset information for will allocation
 */

const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Asset title is required'],
      trim: true,
    },
    description: String,
    type: {
      type: String,
      enum: ['crypto', 'digital', 'physical', 'account', 'document', 'other'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'transferred', 'locked', 'archived'],
      default: 'active',
    },

    // Asset Details
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    valuationDate: {
      type: Date,
      default: Date.now,
    },

    // Crypto Assets
    blockchain: {
      chainId: Number,
      tokenAddress: String,
      walletAddress: String,
      balance: String,
      decimals: Number,
      isERC20: Boolean,
    },

    // Digital Assets (Files, Accounts, etc.)
    digital: {
      provider: String, // Gmail, OneDrive, etc.
      accountIdentifier: String,
      accessInstructions: String,
      attachmentUrls: [String],
    },

    // Physical Assets
    physical: {
      location: String,
      description: String,
      condition: {
        type: String,
        enum: ['excellent', 'good', 'fair', 'poor'],
      },
      accessInstructions: String,
    },

    // Account Assets (Bank, Investment, etc.)
    account: {
      accountType: {
        type: String,
        enum: ['bank', 'investment', 'retirement', 'other'],
      },
      institution: String,
      accountNumber: String, // Encrypted
      routingNumber: String, // Encrypted
      accessDetails: String, // Encrypted
    },

    // Encryption
    isEncrypted: {
      type: Boolean,
      default: true,
    },

    // Transfer Information
    transfer: {
      status: {
        type: String,
        enum: ['pending', 'executing', 'completed', 'failed'],
        default: 'pending',
      },
      transferredTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      transferredAt: Date,
      transferHash: String, // Blockchain transaction hash
      failureReason: String,
    },

    // Audit
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    deletedAt: Date,
    transferLog: [
      {
        action: String,
        performedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: { type: Date, default: Date.now },
        details: mongoose.Schema.Types.Mixed,
      },
    ],
  },
  {
    timestamps: true,
  },
);

/**
 * Log asset transfer
 */
assetSchema.methods.logTransfer = async function logTransfer(action, { performedBy, details }) {
  this.transferLog.push({
    action,
    performedBy,
    timestamp: new Date(),
    details,
  });
  return this.save();
};

/**
 * Mark as transferred
 */
assetSchema.methods.markTransferred = async function markTransferred(
  transferredTo,
  transferHash,
) {
  this.status = 'transferred';
  this.transfer.status = 'completed';
  this.transfer.transferredTo = transferredTo;
  this.transfer.transferredAt = new Date();
  this.transfer.transferHash = transferHash;
  return this.save();
};

module.exports = mongoose.model('Asset', assetSchema);
