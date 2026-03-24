# CyberWill - Secure Blockchain-Based Digital Will System

## Overview

CyberWill is a comprehensive, enterprise-grade digital will management system that leverages blockchain technology to ensure secure, tamper-proof storage and automated execution of digital wills. The system features military-grade encryption, multi-signature authentication, role-based access control, and complete audit trails.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                         │
│  - Role-based UI (Asset Owner, Beneficiary, Legal Advisor)   │
│  - MFA authentication with TOTP                              │
│  - Web3 blockchain integration (MetaMask)                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│            Backend API (Node.js/Express)                    │
│  - JWT Authentication & Authorization                       │
│  - AES-256-GCM Encryption                                   │
│  - Rate Limiting & DDoS Protection                          │
│  - Audit Logging & Anomaly Detection                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          │            │            │
┌─────────▼─────┐ ┌────▼────┐ ┌────▼──────────┐
│   MongoDB     │ │ Redis   │ │  Blockchain  │
│   (Data)      │ │ (Cache) │ │  (Contracts) │
└───────────────┘ └─────────┘ └──────────────┘
```

## Tech Stack

### Frontend
- **React 18** - UI framework
- **Axios** - HTTP client
- **Web3.js** - Blockchain interaction
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime
- **Express.js** - Server framework
- **MongoDB** - Primary database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email service

### Blockchain
- **Solidity** - Smart contract language
- **Hardhat** - Development environment
- **Ethers.js** - Blockchain interaction
- **Ethereum/Sepolia** - Network

## Security Features

### 1. Encryption
- **AES-256-GCM** for data at rest
- **TLS 1.2+** for data in transit
- **SHA-256** for data integrity verification
- Secure key management

### 2. Authentication & Authorization
- **JWT** tokens with 7-day expiration
- **MFA** (TOTP) support
- **Bcrypt** password hashing (12 rounds)
- **Role-Based Access Control (RBAC)**

### 3. Smart Contract Security
- **Re-entrancy Protection** (mutex guard)
- **Multi-Signature Verification** (2-of-3)
- **Time-Lock Mechanisms**
- **Event Logging** for transparency

### 4. API Security
- **Rate Limiting** (100 req/15min)
- **CSRF Protection** (token validation)
- **Input Validation** & Sanitization
- **SQL Injection** Prevention
- **XSS Protection** (CSP headers)

### 5. Monitoring & Auditing
- **Comprehensive Audit Logs** (all actions)
- **Anomaly Detection** (suspicious patterns)
- **Real-time Monitoring** (dashboards)
- **Blockchain Event Tracking**

## User Roles

### 1. Asset Owner
- Create and manage digital wills
- Add assets and beneficiaries
- Set execution conditions
- Initiate multi-signature approval
- View audit logs

### 2. Beneficiary
- Secure login
- View assigned assets (post-execution)
- Receive assets automatically
- Track transfer status

### 3. Legal Advisor
- Verify death certificates
- Approve/reject execution requests
- Participate in multi-signature process
- Review will documents

### 4. System Admin
- Manage users and roles
- Monitor system activity
- Configure security settings
- Handle system-wide anomalies

## Installation & Setup

### Prerequisites
- Node.js v16+
- MongoDB v4.4+
- npm or yarn
- MetaMask wallet (for blockchain)
- Git

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/cyberwill.git
cd C_Will
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure environment variables
# Edit .env with your settings:
# - MongoDB URI
# - JWT secret
# - Encryption key
# - Blockchain provider
# - Email service credentials

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure environment variables
# REACT_APP_API_URL=http://localhost:5000

# Start development server
npm start
```

### 4. Blockchain Setup

```bash
cd blockchain

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure with your Infura/Alchemy key
# Deploy contracts to Sepolia testnet
npm run deploy:sepolia
```

## Environment Variables

### Backend (.env)
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/cyberwill
MONGODB_ATLAS_URI=mongodb+srv://user:pass@cluster.mongodb.net/cyberwill

# JWT
JWT_SECRET=your_super_secure_key_here
JWT_EXPIRE=7d

# Blockchain
INFURA_PROJECT_ID=your_infura_id
BLOCKCHAIN_PROVIDER=http://localhost:7545
BLOCKCHAIN_NETWORK=sepolia

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Encryption
ENCRYPTION_KEY=your_32_char_hex_key_here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_BLOCKCHAIN_PROVIDER=http://localhost:7545
REACT_APP_SMART_CONTRACT_ADDRESS=0x...
REACT_APP_INFURA_PROJECT_ID=your_id
```

## Running Tests

### Backend Tests
```bash
cd backend
npm test
npm run test:watch
```

### Smart Contract Tests
```bash
cd blockchain
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Production Deployment

#### Backend (Render/Heroku)
```bash
# 1. Push to GitHub
git push origin main

# 2. Connect to Render/Heroku
# Create new Web Service from GitHub repo
# Set environment variables in dashboard

# 3. Deploy
# Will automatically deploy on push
```

#### Frontend (Vercel/Netlify)
```bash
# 1. Connect to Vercel/Netlify
# Import your GitHub repo

# 2. Configure environment variables
# Add REACT_APP_* variables

# 3. Deploy
# Will automatically deploy on push
```

#### Smart Contracts (Mainnet)
```bash
# 1. Fund wallet with Ethereum

# 2. Deploy to Ethereum mainnet
npm run deploy:mainnet

# 3. Verify on Etherscan
npm run verify
```

## API Documentation

### Authentication Endpoints

#### POST /api/auth/signup
Register new user
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "asset_owner"
}
```

#### POST /api/auth/login
Login user
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "mfaToken": "123456" // Optional
}
```

#### POST /api/auth/setup-mfa
Setup MFA (requires authentication)
Returns QR code for authenticator app

#### POST /api/auth/verify-mfa
Verify MFA token
```json
{
  "mfaToken": "123456"
}
```

### Will Endpoints

#### POST /api/wills/create
Create new will
```json
{
  "title": "My Will",
  "description": "...",
  "executionConditions": {
    "type": "death_verified",
    "inactivityDays": 180
  },
  "beneficiaries": [...],
  "assets": [...]
}
```

#### GET /api/wills/my-wills
Get user's wills

#### GET /api/wills/:willId
Get specific will

#### POST /api/wills/:willId/execute
Execute will

## Smart Contract Functions

### createWill()
Create new digital will

### addSigners()
Add signers for multi-signature approval

### signWill()
Sign will as a signer

### verifyDeathCertificate()
Admin verifies death certificate

### executeWill()
Execute will and transfer assets

### revokeWill()
Owner revokes will

## Security Best Practices

1. **Never share private keys** - Always use environment variables
2. **Use strong passwords** - At least 12 characters, mixed case
3. **Enable MFA** - Protect all accounts with 2FA
4. **Regular backups** - Backup critical data regularly
5. **Monitor activity** - Check audit logs regularly
6. **Update dependencies** - Keep packages up to date
7. **Use HTTPS** - Always use HTTPS in production
8. **Rotate keys** - Periodically rotate security keys

## Troubleshooting

### MongoDB Connection Failed
- Check MongoDB service is running
- Verify connection string in .env
- Check firewall rules for port 27017

### Blockchain Deployment Failed
- Ensure wallet has sufficient ETH
- Verify Infura credentials
- Check gas limits and prices

### MFA Not Working
- Verify time is synchronized on device
- Check TOTP secret was saved correctly
- Try regenerating QR code

## Support & Contribution

For issues, questions, or contributions:
1. Email: support@cyberwill.com
2. GitHub Issues: github.com/cyberwill/issues
3. Discord: https://discord.gg/cyberwill

## License

MIT License - See LICENSE.md

## Disclaimer

This system handles sensitive financial and legal information. Users are responsible for:
- Complying with local laws and regulations
- Regular security updates
- Proper key management
- Data backups

CyberWill is provided as-is without warranty.

## Changelog

### v1.0.0 (Initial Release)
- Core will management
- MFA authentication
- Blockchain integration
- Audit logging
- Multi-signature support
