/**
 * Will Model
 * Stores digital will information with encryption and blockchain tracking
 */

const mongoose = require('mongoose');

const willSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Will title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'active', 'executed', 'revoked'],
      default: 'draft',
    },

    // Execution Conditions
    executionConditions: {
      type: {
        type: String,
        enum: ['death_verified', 'inactivity', 'time_locked', 'manual'],
        required: true,
      },
      inactivityDays: {
        type: Number,
        min: 1,
        max: 3650, // 10 years
      },
      timeLockDate: Date,
      lastActivityDate: Date,
      deathCertificateUrl: String,
      deathCertificateVerified: {
        type: Boolean,
        default: false,
      },
      verificationDeadline: Date,
    },

    // Multi-Signature Configuration
    multiSignature: {
      required: {
        type: Boolean,
        default: true,
      },
      signers: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          email: String,
          role: String,
          status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
          },
          signedAt: Date,
          signatureHash: String,
        },
      ],
      threshold: {
        type: Number,
        default: 2,
        min: 1,
      },
      approvedAt: Date,
      rejectionReason: String,
    },

    // Assets
    assets: [
      {
        assetId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Asset',
        },
        title: String,
        type: {
          type: String,
          enum: ['crypto', 'digital', 'physical', 'account', 'other'],
        },
        description: String,
        value: Number,
        currency: String,
        location: String, // For physical assets
      },
    ],

    // Beneficiaries
    beneficiaries: [
      {
        beneficiaryId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        name: String,
        email: String,
        relationship: String,
        percentage: {
          type: Number,
          min: 0,
          max: 100,
        },
        instructions: String,
        receiveAssets: [
          {
            assetId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'Asset',
            },
            amount: Number,
          },
        ],
      },
    ],

    // Blockchain Integration
    blockchain: {
      contractAddress: String,
      transactionHash: String,
      blockNumber: Number,
      deployedAt: Date,
      chainId: {
        type: Number,
        default: 11155111, // Sepolia testnet
      },
      smartContractVersion: String,
      events: [
        {
          eventName: String,
          transactionHash: String,
          blockNumber: Number,
          timestamp: Date,
          details: mongoose.Schema.Types.Mixed,
        },
      ],
    },

    // Document Management
    documents: [
      {
        title: String,
        type: {
          type: String,
          enum: ['will', 'death_certificate', 'power_of_attorney', 'other'],
        },
        url: String,
        hash: String, // SHA-256 hash for integrity
        uploadedAt: Date,
        verified: Boolean,
        verifiedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],

    // Encryption
    isEncrypted: {
      type: Boolean,
      default: true,
    },
    encryptionMethod: {
      type: String,
      default: 'AES-256-GCM',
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
    executedAt: Date,
    deletedAt: Date,
    executionLog: [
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
 * Check if execution conditions are met
 */
willSchema.methods.checkExecutionConditions = async function checkExecutionConditions() {
  const conditions = this.executionConditions;

  switch (conditions.type) {
    case 'death_verified':
      return (
        conditions.deathCertificateVerified
        && new Date() >= (conditions.verificationDeadline || new Date())
      );

    case 'inactivity': {
      const lastActive = conditions.lastActivityDate || this.owner.lastLogin;
      const inactivityMs = conditions.inactivityDays * 24 * 60 * 60 * 1000;
      return new Date() - lastActive >= inactivityMs;
    }

    case 'time_locked':
      return new Date() >= conditions.timeLockDate;

    case 'manual':
      return this.multiSignature.approvedAt !== undefined;

    default:
      return false;
  }
};

/**
 * Get signer status
 */
willSchema.methods.getSignerStatus = function getSignerStatus() {
  const signers = this.multiSignature.signers;
  const approved = signers.filter((s) => s.status === 'approved');
  const rejected = signers.filter((s) => s.status === 'rejected');
  const pending = signers.filter((s) => s.status === 'pending');

  return {
    total: signers.length,
    approved: approved.length,
    rejected: rejected.length,
    pending: pending.length,
    thresholdMet: approved.length >= this.multiSignature.threshold,
  };
};

/**
 * Log execution action
 */
willSchema.methods.logExecution = async function logExecution(action, { performedBy, details }) {
  this.executionLog.push({
    action,
    performedBy,
    timestamp: new Date(),
    details,
  });
  return this.save();
};

module.exports = mongoose.model('Will', willSchema);
