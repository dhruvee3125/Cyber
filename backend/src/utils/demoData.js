/**
 * Demo Data Store - In-memory storage for testing without MongoDB
 */

class DemoDataStore {
  constructor() {
    this.users = new Map();
    this.wills = new Map();
    this.assets = new Map();
    this.auditLogs = [];
    this.nextUserId = 1;
    this.nextWillId = 1;
    this.nextAssetId = 1;
  }

  // User operations
  createUser(email, hashedPassword) {
    const userId = `user_${this.nextUserId++}`;
    const user = {
      _id: userId,
      email,
      password: hashedPassword,
      role: 'asset_owner',
      mfaEnabled: false,
      createdAt: new Date(),
      loginAttempts: 0,
      isLocked: false,
    };
    this.users.set(userId, user);
    return user;
  }

  getUserByEmail(email) {
    for (let user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  getUserById(id) {
    return this.users.get(id) || null;
  }

  // Will operations
  createWill(owner, title, description) {
    const willId = `will_${this.nextWillId++}`;
    const will = {
      _id: willId,
      owner,
      title,
      description,
      status: 'draft',
      beneficiaries: [],
      assets: [],
      executionConditions: { manualExecution: false },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.wills.set(willId, will);
    return will;
  }

  getUserWills(userId) {
    const userWills = [];
    for (let will of this.wills.values()) {
      if (will.owner === userId) userWills.push(will);
    }
    return userWills;
  }

  // Asset operations
  createAsset(owner, name, type, value) {
    const assetId = `asset_${this.nextAssetId++}`;
    const asset = {
      _id: assetId,
      owner,
      name,
      type, // crypto, digital, physical, account, document
      value,
      status: 'active',
      createdAt: new Date(),
    };
    this.assets.set(assetId, asset);
    return asset;
  }

  getUserAssets(userId) {
    const userAssets = [];
    for (let asset of this.assets.values()) {
      if (asset.owner === userId) userAssets.push(asset);
    }
    return userAssets;
  }

  // Audit logging
  logAction(userId, action, details) {
    this.auditLogs.push({
      userId,
      action,
      details,
      timestamp: new Date(),
      ipAddress: details?.ipAddress || '::1',
    });
  }

  getUserAuditLogs(userId, limit = 20) {
    return this.auditLogs
      .filter(log => log.userId === userId)
      .slice(-limit)
      .reverse();
  }
}

module.exports = new DemoDataStore();
