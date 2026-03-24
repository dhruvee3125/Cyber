# CyberWill - Secure Blockchain-Based Digital Will System

![CyberWill Banner](https://img.shields.io/badge/Blockchain-Ethereum-blue?style=flat-square) ![Security](https://img.shields.io/badge/Security-Military%20Grade-green?style=flat-square) ![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

---

## 🎯 Project Overview

**CyberWill** is an enterprise-grade digital will management system that combines blockchain technology, military-grade encryption, and role-based access control to ensure secure, tamper-proof storage and automated execution of digital wills.

### ✨ Key Features

✅ **Blockchain-Powered** - Immutable record of all transactions  
✅ **Military Encryption** - AES-256-GCM for all sensitive data  
✅ **Multi-Signature Auth** - 2-of-3 approval for critical actions  
✅ **MFA Support** - Time-based One-Time Passwords (TOTP)  
✅ **Role-Based Access** - 4 distinct user roles with specific permissions  
✅ **Smart Contracts** - Automated execution with conditions  
✅ **Audit Logging** - Complete activity tracking & anomaly detection  
✅ **Zero-Trust Security** - Verify everything, trust nothing  

---

## 🏗️ Project Structure

```
C_Will/
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── components/      # UI Components
│   │   ├── pages/           # Page components
│   │   ├── context/         # Auth context
│   │   ├── services/        # API & Blockchain services
│   │   └── styles/          # CSS files
│   └── package.json
│
├── backend/                  # Node.js/Express API
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # MongoDB schemas
│   │   ├── middleware/      # Auth, security, logging
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API endpoints
│   │   └── utils/           # Encryption, auth utilities
│   ├── tests/               # Test suites
│   └── package.json
│
├── blockchain/              # Solidity Smart Contracts
│   ├── contracts/           # Smart contract files
│   ├── test/                # Contract tests
│   ├── scripts/             # Deployment scripts
│   └── hardhat.config.js    # Hardhat configuration
│
└── docs/                    # Documentation
    ├── README.md            # Full documentation
    ├── DEPLOYMENT.md        # Deployment guide
    └── SECURITY.md          # Security details
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v16+ 
- **MongoDB**: v4.4+ (or MongoDB Atlas)
- **Git**: v2.30+
- **npm/yarn**: Latest version

### 1️⃣ Clone & Install

```bash
# Clone repository
git clone https://github.com/yourusername/cyberwill.git
cd C_Will

# Install dependencies for all services
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd blockchain && npm install && cd ..
```

### 2️⃣ Setup Environment Variables

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your settings

# Frontend
cd frontend
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:5000

# Blockchain
cd blockchain
cp .env.example .env
# Set INFURA_PROJECT_ID and PRIVATE_KEY_OWNER
```

### 3️⃣ Start Services

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start

# Terminal 3: Database (if local)
mongod
```

### 4️⃣ Access Application

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000
- **API Docs**: http://localhost:5000/api/docs (Swagger)

---

## 🔐 Security Highlights

### Encryption
- **AES-256-GCM** for sensitive data encryption
- **SHA-256** for data integrity
- **TLS 1.2+** for transport security

### Authentication
- **JWT** with 7-day expiration
- **Bcrypt** password hashing (12 rounds)
- **MFA (TOTP)** for enhanced security
- **Session management** with auto-timeout

### Smart Contract Security
- **Re-entrancy protection** using mutex pattern
- **Multi-signature authorization** (2-of-3 threshold)
- **Time-lock mechanisms** for conditional execution
- **Event logging** for all actions

### API Security
- **Rate limiting**: 100 req/15 min
- **CSRF protection**: Token validation
- **Input validation**: All parameters checked
- **SQL injection prevention**: Parameterized queries
- **XSS protection**: CSP headers + sanitization

### Monitoring
- **Audit logs**: Every action tracked
- **Anomaly detection**: Suspicious pattern alerts
- **Audit trails**: Immutable blockchain records
- **Activity monitoring**: Real-time dashboards

---

## 👥 User Roles

| Role | Permissions | Access |
|------|-------------|--------|
| **Asset Owner** | Create/manage wills, add assets, set conditions | Full will management |
| **Beneficiary** | View assigned assets, track transfer status | Read-only after execution |
| **Legal Advisor** | Verify documents, approve execution | Verification & approval only |
| **System Admin** | Manage all users, monitor system, configure settings | Full system access |

---

## 📊 Core Features & Flows

### 1. Will Creation Flow
```
Asset Owner → Create Will → Add Beneficiaries → Set Assets → 
Add Signers → Initiate Approval → Published
```

### 2. Multi-Signature Approval
```
Signer 1 Signs → Signer 2 Signs → Threshold Met → Status: Approved
```

### 3. Execution Conditions
- ✅ Death Verified (Admin confirms)
- ✅ Inactivity Period (No login for 180 days)
- ✅ Time-Locked (Specific date reached)
- ✅ Manual Trigger (Immediate execution)

### 4. Asset Transfer
```
Conditions Met → Smart Contract Executes → Assets Transferred → 
Blockchain Confirmed → Beneficiary Notified
```

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test                 # Run all tests
npm run test:watch      # Watch mode
npm run coverage        # Coverage report
```

### Smart Contract Tests
```bash
cd blockchain
npm run compile         # Compile contracts
npm test               # Run test suite
npm run test:coverage  # Coverage report
```

### Frontend Tests
```bash
cd frontend
npm test               # Run test suite
npm run build          # Production build
```

---

## 📈 Deployment

### Production Deployment (Recommended Stack)

| Component | Platform | Link |
|-----------|----------|------|
| Backend API | Render | [Deploy](https://render.com) |
| Frontend | Vercel | [Deploy](https://vercel.com) |
| Database | MongoDB Atlas | [Cloud](https://www.mongodb.com/cloud/atlas) |
| Smart Contracts | Ethereum Mainnet | [Deploy](#) |
| CDN | CloudFlare | [Setup](https://www.cloudflare.com) |

### Quick Deploy Links

- **Backend**: [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com)
- **Frontend**: [![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new)

### Detailed Instructions

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for step-by-step production deployment guide.

---

## 📚 API Documentation

### Authentication
```bash
POST   /api/auth/signup          # Register
POST   /api/auth/login           # Login
POST   /api/auth/setup-mfa       # Enable MFA
POST   /api/auth/verify-mfa      # Verify MFA code
POST   /api/auth/refresh-token   # Refresh token
POST   /api/auth/logout          # Logout
```

### Wills
```bash
POST   /api/wills/create         # Create will
GET    /api/wills/my-wills       # Get user's wills
GET    /api/wills/:id            # Get specific will
PUT    /api/wills/:id            # Update will
POST   /api/wills/:id/publish    # Publish will
POST   /api/wills/:id/execute    # Execute will
```

### Assets
```bash
POST   /api/assets/create        # Create asset
GET    /api/assets/my-assets     # Get user's assets
GET    /api/assets/:id           # Get specific asset
PUT    /api/assets/:id           # Update asset
```

### Admin
```bash
GET    /api/admin/users          # List all users
GET    /api/admin/logs           # View audit logs
GET    /api/admin/anomalies      # Detect anomalies
GET    /api/admin/stats          # System statistics
```

---

## 🐛 Troubleshooting

### MongoDB Connection Issue
```bash
# Ensure MongoDB is running
# Linux/Mac: mongod
# Windows: net start MongoDB

# Check connection string in .env
MONGODB_URI=mongodb://localhost:27017/cyberwill
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in .env
PORT=5001
```

### Blockchain Network Issues
```bash
# Check Infura key is valid
# Ensure wallet has sufficient ETH for gas
# Verify network is Sepolia testnet
```

### MFA Not Working
- Verify time is synced on device
- Regenerate QR code
- Check authenticator app has correct time

---

## 🔒 Security Best Practices

1. **Never commit .env files** - Use .env.example as template
2. **Strong passwords** - Minimum 12 characters with mixed case
3. **Enable MFA** - Always use 2FA on all accounts
4. **Regular backups** - Backup database and private keys
5. **Update dependencies** - Run `npm audit` regularly
6. **Use HTTPS** - Always in production
7. **Rotate keys** - Every 90 days
8. **Monitor logs** - Check for anomalies daily

---

## 📞 Support & Community

- **Documentation**: [Full Docs](./docs/README.md)
- **Issues**: [GitHub Issues](#)
- **Email**: support@cyberwill.com
- **Discord**: [Join Community](#)
- **Twitter**: [@CyberWill](#)

---

## 📝 License

This project is licensed under the **MIT License** - see [LICENSE](./LICENSE) file for details.

---

## ⚠️ Disclaimer

CyberWill handles sensitive financial and legal information. Users are responsible for:
- Complying with local regulations
- Proper key/password management
- Regular security updates
- Data backups

**Use at your own risk.** The developers are not liable for loss of funds or data.

---

## 🙏 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Open Pull Request

---

## 🎉 Acknowledgments

- Ethereum community for blockchain standards
- OpenZeppelin for smart contract libraries
- Node.js ecosystem for robust backend
- React community for frontend excellence

---

**⭐ Star this repository if you find it helpful!**

---

**Last Updated**: 2024 | **Version**: 1.0.0 | **Status**: Production Ready
#   C y b e r  
 