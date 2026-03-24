# Quick Start Guide - CyberWill

## ⚡ Get Started in 5 Minutes

### Option 1: Automated Setup (Recommended)

#### Windows
```bash
cd C_Will
setup.bat
```

#### macOS/Linux
```bash
cd C_Will
chmod +x setup.sh
./setup.sh
```

### Option 2: Manual Setup

#### Step 1: Backend Setup (5 min)
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev
# Server running on http://localhost:5000
```

#### Step 2: Frontend Setup (5 min)
```bash
cd frontend
npm install
cp .env.example .env
npm start
# App running on http://localhost:3000
```

#### Step 3: Blockchain Setup (5 min)
```bash
cd blockchain
npm install
npm run compile
# Optional: npm run deploy:sepolia
```

---

## 🔐 First-Time User Setup

### 1. Create Admin Account

```bash
# Backend exposes admin creation endpoint
# POST http://localhost:5000/api/auth/signup
{
  "email": "admin@cyberwill.com",
  "password": "AdminSecure123!",
  "firstName": "Admin",
  "lastName": "User",
  "role": "admin"
}
```

### 2. Create Test Asset Owner Account

Login page: http://localhost:3000/signup

```
Email: owner@example.com
Password: OwnerPass123
Role: Asset Owner
```

### 3. Enable MFA (Optional)

In dashboard: Settings → Security → Enable MFA

1. Scan QR code with authenticator app
2. Enter 6-digit code
3. Save backup codes safely

---

## 📋 Test Scenarios

### Scenario 1: Create a Will

```
1. Login as Asset Owner
2. Dashboard → Create Will
3. Fill out:
   - Title: "My Digital Will"
   - Beneficiaries: Add 1-2 beneficiaries
   - Assets: Add some sample assets
   - Signers: Add legal advisor
4. Save as Draft
5. Publish (requires signatures)
```

### Scenario 2: Multi-Signature Approval

```
1. Asset Owner creates and publishes will
2. Legal Advisor receives notification
3. Legal Advisor logs in and views will
4. Legal Advisor clicks "Sign Will"
5. Signature submitted to blockchain
6. Admin verifies death certificate (if needed)
7. Will execution ready
```

### Scenario 3: Execute Will

```
1. Pre-requisite: All signatures collected
2. Admin: Dashboard → Manage Wills
3. Click "Execute Will" on target will
4. Confirm execution
5. Smart contract processes transfer
6. Beneficiaries notified
7. Assets transferred (simulated in testnet)
```

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# macOS/Linux: Find and kill process
lsof -ti:5000 | xargs kill -9

# Windows: Find process using port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Error

```bash
# Check MongoDB is running
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
# Windows: net start MongoDB

# Verify connection string in .env
MONGODB_URI=mongodb://localhost:27017/cyberwill
```

### Blockchain Network Issues

```bash
# Ensure using Sepolia testnet
# Update blockchain/.env
BLOCKCHAIN_NETWORK=sepolia
INFURA_PROJECT_ID=your_key_here

# Get test ETH from faucet
# https://sepoliafaucet.com
```

### MFA Code Invalid

```bash
1. Check time is synchronized on device
2. Verify authenticator app shows CyberWill
3. Use code within 30 seconds
4. Try backup code if primary fails
```

---

## 📚 Key Files & Locations

```
Frontend
├── src/App.js                 # Main app component
├── src/pages/LoginPage.js     # Login/signup
├── src/pages/DashboardPage.js # Dashboard
└── src/context/AuthContext.js # Auth state

Backend
├── src/server.js              # Express server
├── src/models/                # Database schemas
├── src/controllers/           # Request handlers
├── src/middleware/auth.js     # Authentication
└── src/utils/encryption.js    # AES-256-GCM

Blockchain
├── contracts/DigitalWill.sol  # Main contract
├── test/                      # Contract tests
└── hardhat.config.js          # Hardhat config
```

---

## 🚀 Next Steps

### 1. Customize UI
- Update logo/branding
- Customize color scheme
- Add company details

### 2. Configure Email
- Set up SMTP credentials
- Create email templates
- Test email delivery

### 3. Deploy to Production
- See [DEPLOYMENT.md](../docs/DEPLOYMENT.md)
- Configure domain
- Set up SSL certificates

### 4. Security Hardening
- Update all secrets
- Configure firewall
- Enable WAF (CloudFlare)
- Set up monitoring

### 5. Integration Testing
- Test all user flows
- Verify blockchain interaction
- Check email notifications
- Monitor system performance

---

## 📞 Support

- **Docs**: [Full Documentation](../docs/README.md)
- **FAQ**: [Frequently Asked Questions](./FAQ.md)
- **Email**: support@cyberwill.com
- **Issues**: GitHub Issues

---

## ✅ Pre-Deployment Checklist

- [ ] All services running without errors
- [ ] Login/signup working
- [ ] Will creation working
- [ ] MFA setup and verification working
- [ ] Blockchain transactions processing
- [ ] Email notifications sending
- [ ] Audit logs recording all actions
- [ ] No console errors
- [ ] Database populated with test data
- [ ] API documentation reviewed

---

## 🎉 You're Ready!

Your CyberWill instance is now ready for development and testing!

Start with creating a will and testing the full flow.

Questions? Check the full documentation or contact support.

Happy coding! 🚀
