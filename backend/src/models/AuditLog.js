/**
 * Audit Log Model
 * Tracks all system activities for security and compliance
 */

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    userEmail: String,
    action: {
      type: String,
      required: true,
      index: true,
    },
    resourceType: {
      type: String,
      enum: ['user', 'will', 'asset', 'beneficiary', 'document', 'system'],
      index: true,
    },
    resourceId: mongoose.Schema.Types.ObjectId,
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical'],
      default: 'info',
      index: true,
    },
    status: {
      type: String,
      enum: ['success', 'failure', 'anomaly'],
      default: 'success',
      index: true,
    },
    method: String, // GET, POST, PUT, DELETE, etc.
    endpoint: String,
    parameters: mongoose.Schema.Types.Mixed,
    requestBody: mongoose.Schema.Types.Mixed,
    response: mongoose.Schema.Types.Mixed,

    // Request Information
    ipAddress: String,
    userAgent: String,
    referer: String,
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },

    // Error Information
    error: {
      message: String,
      code: String,
      stack: String,
    },

    // Anomaly Detection
    isAnomaly: {
      type: Boolean,
      default: false,
      index: true,
    },
    anomalyReason: String, // brute-force, suspicious-location, etc.
    suspiciousFlags: [String],

    // Blockchain Events
    blockchainEvent: {
      contractAddress: String,
      transactionHash: String,
      blockNumber: Number,
      eventName: String,
    },

    // Response Time
    responseTime: Number, // in ms
  },
  {
    timestamps: true,
  },
);

/**
 * Create Index for common queries
 */
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ ipAddress: 1, timestamp: -1 });
auditLogSchema.index({ status: 1, timestamp: -1 });
auditLogSchema.index({ isAnomaly: 1, timestamp: -1 });

/**
 * Log action
 */
auditLogSchema.statics.logAction = async function logAction({
  userId,
  userEmail,
  action,
  resourceType,
  resourceId,
  severity = 'info',
  status = 'success',
  method,
  endpoint,
  parameters,
  requestBody,
  response,
  ipAddress,
  userAgent,
  referer,
  isAnomaly = false,
  anomalyReason,
  suspiciousFlags = [],
  error = null,
  blockchainEvent = null,
  responseTime = 0,
}) {
  try {
    const log = new this({
      userId,
      userEmail,
      action,
      resourceType,
      resourceId,
      severity,
      status,
      method,
      endpoint,
      parameters,
      requestBody,
      response,
      ipAddress,
      userAgent,
      referer,
      isAnomaly,
      anomalyReason,
      suspiciousFlags,
      error,
      blockchainEvent,
      responseTime,
      timestamp: new Date(),
    });

    return await log.save();
  } catch (err) {
    console.error('Failed to log action:', err);
    return null;
  }
};

/**
 * Get user activity summary
 */
auditLogSchema.statics.getUserActivitySummary = async function getUserActivitySummary(
  userId,
  days = 7,
) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const summary = await this.aggregate([
    {
      $match: {
        userId: mongoose.Types.ObjectId(userId),
        timestamp: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: '$action',
        count: { $sum: 1 },
        lastOccurred: { $max: '$timestamp' },
      },
    },
    { $sort: { count: -1 } },
  ]);

  return summary;
};

/**
 * Detect anomalies
 */
auditLogSchema.statics.detectAnomalies = async function detectAnomalies(userId, ipAddress, userAgent) {
  const recentLogs = await this.find(
    {
      userId,
      status: { $in: ['success', 'anomaly'] },
      timestamp: { $gte: new Date(Date.now() - 1000 * 60 * 60) }, // Last hour
    },
    { ipAddress: 1, userAgent: 1, timestamp: 1 },
  ).limit(100);

  const anomalies = [];
  const ips = new Set(recentLogs.map((log) => log.ipAddress));
  const agents = new Set(recentLogs.map((log) => log.userAgent));

  // Check for new IP
  if (ips.size > 3) {
    anomalies.push('multiple-ip-addresses');
  }

  // Check for new user agent
  if (agents.size > 2) {
    anomalies.push('multiple-user-agents');
  }

  // Check for failed login attempts
  const failedLogins = await this.countDocuments({
    userId,
    action: 'login',
    status: 'failure',
    timestamp: { $gte: new Date(Date.now() - 1000 * 60 * 30) }, // Last 30 minutes
  });

  if (failedLogins > 5) {
    anomalies.push('brute-force-attempt');
  }

  return anomalies;
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
