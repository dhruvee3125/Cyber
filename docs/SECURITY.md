# Security Documentation - CyberWill

## Table of Contents

1. [Overview](#overview)
2. [Encryption](#encryption)
3. [Authentication & Authorization](#authentication--authorization)
4. [Smart Contract Security](#smart-contract-security)
5. [API Security](#api-security)
6. [Monitoring & Auditing](#monitoring--auditing)
7. [Incident Response](#incident-response)
8. [Compliance](#compliance)

---

## Overview

CyberWill implements a multi-layered security approach across all components:

```
┌────────────────────────────────────────────────────────────┐
│                    Security Layers                         │
├────────────────────────────────────────────────────────────┤
│ Layer 1: Network Security (TLS, DDoS Protection)          │
│ Layer 2: API Security (Rate Limiting, CORS, CSRF)         │
│ Layer 3: Authentication (JWT, MFA, Sessions)              │
│ Layer 4: Encryption (AES-256-GCM for data)                │
│ Layer 5: Access Control (RBAC, Authorization Checks)      │
│ Layer 6: Auditing (Logging, Monitoring, Alerts)           │
│ Layer 7: Blockchain Verification (Immutable Records)      │
└────────────────────────────────────────────────────────────┘
```

---

## Encryption

### 1. Data at Rest (AES-256-GCM)

**Implementation:**
```javascript
// Sensitive data is encrypted before storage
const encryption = new EncryptionService();
const encrypted = encryption.encrypt(sensitiveData);

// For multi-signature, beneficiary accounts, asset details
// Format: iv:encryptedData:authTag (all hex encoded)
```

**Key Management:**
- 32-byte (256-bit) encryption key stored in `ENCRYPTION_KEY` environment variable
- Never hardcoded in application
- Rotated every 90 days
- Backed up securely

**What's Encrypted:**
- ✅ Wallet private keys
- ✅ Payment account details
- ✅ Beneficiary sensitive information
- ✅ Asset access credentials
- ✅ Death certificate data

### 2. Data in Transit (TLS 1.2+)

**Configuration:**
```javascript
// Helmet.js enforces HSTS
app.use(helmet({
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }
}));
```

**Features:**
- ✅ All API calls use HTTPS
- ✅ TLS 1.2 minimum required
- ✅ Certificate pinning supported
- ✅ DNS over HTTPS (DoH)

### 3. Data Integrity (SHA-256)

**Hashing:**
```javascript
// All documents and assets are hashed
const hash = crypto.createHash('sha256')
  .update(document)
  .digest('hex');

// Hash is stored and verified later
// Prevents tampering with uploaded files
```

**Use Cases:**
- File integrity verification
- Document authenticity
- Blockchain event logging

---

## Authentication & Authorization

### 1. User Authentication (JWT)

**Token Structure:**
```javascript
{
  id: "user_id",
  email: "user@example.com",
  role: "asset_owner",
  firstName: "John",
  lastName: "Doe",
  iat: 1234567890,
  exp: 1234654290  // 7 days
}
```

**Token Management:**
- Access tokens: 7 days expiration
- Refresh tokens: 30 days expiration
- Stored in secure HTTP-only cookies
- Never stored in localStorage

**Implementation:**
```javascript
const token = AuthService.generateToken(payload);
// JWT signed with JWT_SECRET
// Verified on every protected request
```

### 2. Multi-Factor Authentication (TOTP)

**Setup Process:**
1. User requests MFA setup
2. System generates QR code using `speakeasy`
3. User scans in authenticator app (Google Authenticator, Authy, etc.)
4. User verifies with 6-digit code
5. Backup codes generated and stored (hashed)

**Implementation:**
```javascript
// Generate TOTP secret
const secret = speakeasy.generateSecret({
  name: 'CyberWill (user@example.com)',
  issuer: 'CyberWill',
  length: 32
});

// Verify during login
const verified = speakeasy.totp.verify({
  secret: user.mfaSecret,
  encoding: 'base32',
  token: userToken,
  window: 2  // ±2 grace period
});
```

**Backup Codes:**
- 8 randomly generated codes
- Hashed with bcrypt before storage
- Can be used once if TOTP device lost
- User must regenerate after use

### 3. Password Security

**Password Requirements:**
- Minimum 8 characters
- Must contain uppercase letters (A-Z)
- Must contain lowercase letters (a-z)
- Must contain numbers (0-9)
- Must contain special characters (recommended)

**Hashing:**
```javascript
// Bcrypt with 12 rounds
const hashedPassword = await bcrypt.hash(password, 12);

// 12 rounds = ~250ms hash time
// Brute force resistant
```

**Password Management:**
- Never logged or transmitted in plain text
- Changed immediately if compromised
- Password reset via email with token (expires 1 hour)
- Old passwords not allowed for new logins

### 4. Session Management

**Session Configuration:**
```javascript
const session = require('express-session');
const MongoStore = require('connect-mongo');

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: new MongoStore({
    mongoUrl: MONGODB_URI,
    touchAfter: 24 * 3600  // Lazy update
  }),
  cookie: {
    secure: true,          // HTTPS only
    httpOnly: true,        // No JS access
    sameSite: 'strict',    // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000  // 7 days
  }
}));
```

**Auto-Logout:**
- Sessions expire after 7 days
- Inactivity timeout: 30 minutes
- User warned before timeout
- Automatic cleanup on expiration

### 5. Role-Based Access Control (RBAC)

**Authorization Middleware:**
```javascript
const authorize = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      await AuditLog.logAction({
        userId: req.user._id,
        action: 'authorization_failed',
        severity: 'warning',
        parameters: { requiredRoles: allowedRoles }
      });
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};
```

**Role Permissions:**

| Resource | Asset Owner | Beneficiary | Legal Advisor | Admin |
|----------|:-:|:-:|:-:|:-:|
| Create Will | ✓ | ✗ | ✗ | ✓ |
| View Own Will | ✓ | ✗ | ✓ | ✓ |
| Approve Will | ✓ | ✗ | ✓ | ✓ |
| Execute Will | ✗ | ✗ | ✓ | ✓ |
| Verify Death | ✗ | ✗ | ✓ | ✓ |
| Manage Users | ✗ | ✗ | ✗ | ✓ |
| View Logs | ✓ | ✓ | ✓ | ✓ |

---

## Smart Contract Security

### 1. Re-entrancy Protection

**Vulnerability:** Attacker calls back into contract before state is updated

**Protection:** Mutex Guard Pattern
```solidity
uint256 private locked;

modifier nonReentrant() {
    require(locked == 0, "No re-entrancy");
    locked = 1;
    _;
    locked = 0;
}

function executeWill() public nonReentrant {
    // Protected function
}
```

### 2. Multi-Signature Authorization

**2-of-3 Required Pattern:**
```solidity
struct MultiSignature {
    uint256 signerCount;           // Total signers
    uint256 approvalsRequired;     // Threshold (e.g., 2)
    uint256 approvalsReceived;     // Current approvals
    mapping(address => Signer) signers;
    bool isComplete;               // Threshold met
}

function signWill(bytes32 willHash, bytes memory signature) 
    public 
{
    // Can only sign once
    require(!multiSig.signers[msg.sender].hasSigned, "Already signed");
    
    multiSig.signers[msg.sender].hasSigned = true;
    multiSig.approvalsReceived++;
    
    if (multiSig.approvalsReceived >= multiSig.approvalsRequired) {
        multiSig.isComplete = true;
    }
}
```

### 3. Execution Conditions

**Verified Conditions (Must be Met):**
- Death certificate verified by legal advisor
- Multi-signature threshold met
- Execution time conditions satisfied
- No malicious flags raised

```solidity
function checkExecutionConditions(bytes32 willHash) 
    public 
    view 
    returns (bool) 
{
    ExecutionCondition memory condition = executionConditions[willHash];
    
    if (condition.deathCertificateVerified && 
        multiSig.isComplete &&
        block.timestamp >= condition.timeLockDate) {
        return true;
    }
    return false;
}
```

### 4. Event Logging

**Immutable Audit Trail:**
```solidity
event WillCreated(bytes32 indexed willHash, address indexed owner, uint256 timestamp);
event WillSigned(bytes32 indexed willHash, address indexed signer, uint256 timestamp);
event EventLogged(bytes32 indexed willHash, string eventType, string data, uint256 timestamp);
event AnomalyDetected(address indexed user, string reason, uint256 timestamp);

function _logAudit(bytes32 willHash, address actor, string memory action) internal {
    auditLog[willHash].push(
        AuditEntry({
            actor: actor,
            action: action,
            timestamp: block.timestamp
        })
    );
    
    emit EventLogged(willHash, action, "", block.timestamp);
}
```

---

## API Security

### 1. Rate Limiting

**Configuration:**
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests
  message: 'Too many requests...',
  standardHeaders: true,
  legacyHeaders: false
});
```

**Stricter Limits for Sensitive Endpoints:**
```javascript
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,                    // 5 attempts
  skipSuccessfulRequests: true
});
```

### 2. CSRF Protection

**Token Generation & Validation:**
```javascript
// Generate CSRF token
app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  res.cookie('XSRF-TOKEN', req.session.csrfToken);
  next();
});

// Verify CSRF token
const verifyCsrfToken = (req, res, next) => {
  const token = req.headers['x-csrf-token'];
  if (token !== req.session.csrfToken) {
    return res.status(403).json({ message: 'CSRF validation failed' });
  }
  next();
};
```

### 3. Input Validation & Sanitization

**Validation:**
```javascript
const { body, validationResult } = require('express-validator');

router.post('/signup', [
  body('email').isEmail().normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  body('firstName').trim().notEmpty(),
], authController.signup);
```

**Sanitization:**
```javascript
const sanitizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        // Remove dangerous characters
        req.body[key] = req.body[key]
          .replace(/[<>\"']/g, '')
          .trim();
      }
    });
  }
  next();
};
```

### 4. Content Security Policy (CSP)

```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    }
  }
}));
```

### 5. CORS Configuration

```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## Monitoring & Auditing

### 1. Comprehensive Audit Logging

**Every Action Tracked:**
```javascript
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
  timestamp: new Date()
});
```

**Logged Information:**
- ✓ User identity
- ✓ Action performed
- ✓ Resource affected
- ✓ Status (success/failure)
- ✓ Timestamp
- ✓ IP address
- ✓ User agent
- ✓ Request/Response details

### 2. Anomaly Detection

**Suspicious Patterns:**
```javascript
// Multiple IP addresses
if (ips.size > 3) {
  anomalies.push('multiple-ip-addresses');
}

// Multiple user agents
if (agents.size > 2) {
  anomalies.push('multiple-user-agents');
}

// Brute force attempts
if (failedLogins > 5) {
  anomalies.push('brute-force-attempt');
}
```

**Response Actions:**
- Alert system administrator
- Lock account temporarily
- Force re-authentication
- Log incident

### 3. Real-time Monitoring

**Dashboards:**
- Login attempts (success/failure)
- Failed API requests
- Rate limit violations
- Anomalies detected
- System health metrics

**Alerts Triggered:**
- High error rate (>5%)
- Too many failed logins
- Unusual access patterns
- Database connection drops
- Smart contract errors

---

## Incident Response

### 1. Security Incident Reporting

**Process:**
1. User detects suspicious activity
2. Immediate notification to support
3. Investigation initiated
4. Remediation actions taken
5. User notified of resolution

**Contact:**
- Email: security@cyberwill.com (immediate)
- Phone: +1-XXX-XXX-XXXX (emergency)

### 2. Compromised Credentials

**Immediate Actions:**
```javascript
// Force logout from all sessions
await User.updateOne(
  { _id: userId },
  { lastLogin: null, sessionIds: [] }
);

// Reset password
const resetToken = AuthService.generateToken(
  { userId },
  process.env.JWT_SECRET,
  '1h'
);

// Notify user
await sendEmail({
  to: user.email,
  subject: 'Security Alert: Password Reset Required',
  template: 'password-reset'
});
```

### 3. Database Breach

**Response:**
1. Identify compromised data
2. Notify affected users
3. Rotate encryption keys
4. Review access logs
5. Force re-authentication

---

## Compliance

### 1. Legal Compliance

- **GDPR**: Data privacy and user rights
- **CCPA**: California consumer privacy
- **SOC 2**: Service organization compliance
- **HIPAA**: Health information (if applicable)

### 2.  Data Protection

**User Data:**
- Encrypted at rest (AES-256-GCM)
- Encrypted in transit (TLS 1.2+)
- Never sold or shared
- User can request deletion

**Retention Policies:**
- Active user data: As long as account active
- Deleted user data: Purged after 30 days
- Audit logs: Retained for 1 year
- Backups: Retained for 90 days

### 3. Security Updates

**Patch Schedule:**
- Critical: 24 hours
- High: 1 week
- Medium: 2 weeks
- Low: 1 month

**Updates Include:**
- Dependency updates
- Security patches
- Bug fixes
- Performance improvements

---

## Conclusion

CyberWill implements defense-in-depth security with:
- ✅ Military-grade encryption
- ✅ Multi-factor authentication
- ✅ Role-based access control
- ✅ Smart contract verification
- ✅ Comprehensive auditing
- ✅ Real-time monitoring
- ✅ Incident response procedures

For security questions or to report vulnerabilities, contact: `security@cyberwill.com`
