# 🎪 CyberWill - Complete Local Setup Guide

## ✅ System Status

**Backend (Demo Server)**
- 🚀 Server: http://localhost:5000
- 💚 Health: http://localhost:5000/health
- 📊 Status: http://localhost:5000/api/status
- 🔐 Port: 5000
- 📝 Mode: In-Memory Database (Demo)

**Frontend**
- 🌍 App: http://localhost:3000
- 🔐 Port: 3000
- 📝 Mode: React Development Server

**Blockchain**
- ⛓️ Network: Ethereum Sepolia (testnet)
- 📝 Status: Ready for deployment
- 🔗 Contract: Ready to deploy

---

## 🚀 Quick Start Commands

### Terminal 1: Start Backend
```bash
cd backend
node demo-server.js
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm start
```

### Terminal 3: Optional - Test Blockchain
```bash
cd blockchain
npm test
```

---

## 🧪 Testing the System

### 1. **Backend API Testing** (No Login Required)

**Health Check:**
```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "success": true,
  "status": "✅ Backend running in DEMO MODE",
  "message": "Server is healthy",
  "timestamp": "2026-03-24T..."
}
```

**Server Status:**
```bash
curl http://localhost:5000/api/status
```

### 2. **Demo Authentication**

**Sign Up:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Demo signup successful",
  "user": {
    "email": "test@example.com",
    "role": "asset_owner",
    "id": "demo_user_1234567"
  },
  "accessToken": "demo_token_abc123..."
}
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123"}'
```

### 3. **Frontend Application**

Open in browser: **http://localhost:3000**

**Demo Credentials (After Signup):**
- Email: test@example.com
- Password: TestPass123

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│           CyberWill Integrated System                   │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  CLIENT LAYER                                            │
│  ┌──────────────────┐                                    │
│  │ React Frontend   │ (Port 3000)                        │
│  │ - Login/Signup   │                                    │
│  │ - Dashboard      │                                    │
│  │ - Wills & Assets │                                    │
│  └────────┬─────────┘                                    │
│           │ (HTTP/JSON)                                  │
│  ─────────┼─────────────────────────────────────────    │
│           │                                              │
│  API LAYER                                              │
│  ┌────────▼──────────────────┐                          │
│  │  Express Backend          │ (Port 5000)             │
│  │  - Authentication  (JWT)  │                          │
│  │  - Authorization   (RBAC) │                          │
│  │ - Demo Storage (In-Memory)│                          │
│  └────────┬──────────┬───────┘                          │
│           │          │                                   │
│  ─────────┼──────────┼────────────────────────────────  │
│           │          │                                   │
│  BLOCKCHAIN LAYER    DATA LAYER                        │
│  ┌────────▼─┐        ┌──────────────┐                   │
│  │ Smart    │        │ In-Memory    │                   │
│  │Contracts │        │ Database     │                   │
│  │ Solidity │        │              │                   │
│  │ (Sepolia)│        │ (Demo Mode)  │                   │
│  └──────────┘        └──────────────┘                   │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 🔐 Demo User Roles

1. **Asset Owner** - Can create wills and manage assets
2. **Beneficiary** - Can view assigned assets
3. **Legal Advisor** - Can review and approve wills  
4. **Admin** - Can manage system settings

---

## 📝 Example API Requests

### Create Will (POST)
```bash
curl -X POST http://localhost:5000/api/wills \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Digital Will",
    "description": "Distribute my assets",
    "beneficiaries": [
      {"email": "beneficiary@example.com", "allocation": 50}
    ]
  }'
```

### Get User Assets (GET)
```bash
curl http://localhost:5000/api/assets/user \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### View Audit Logs (GET)
```bash
curl http://localhost:5000/api/audit/logs \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🛠️ Working Components

✅ Backend API Server (Demo Mode)
✅ React Frontend Framework
✅ Authentication System (Demo)
✅ Blockchain Smart Contracts (Ready)
✅ Security Middleware
✅ In-Memory Database (For Testing)
✅ CORS & CSRF Protection
✅ Rate Limiting
✅ Comprehensive Documentation

---

## 📚 Documentation

- [README.md](../README.md) - Project overview
- [QUICKSTART.md](../QUICKSTART.md) - 5-minute setup
- [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md) - Production guide
- [docs/SECURITY.md](../docs/SECURITY.md) - Security details

---

## 🎯 Next Steps

1. ✅ Start backend: `cd backend && node demo-server.js`
2. ✅ Start frontend: `cd frontend && npm start`
3. ✅ Test API endpoints (see above)
4. ✅ Create test user account
5. ✅ Deploy to production (see DEPLOYMENT.md)
6. ✅ Connect to MongoDB Atlas for data persistence

---

## 📞 Support

For issues or questions, refer to:
- [docs/README.md](../docs/README.md) - Full documentation
- [PROJECT_SUMMARY.md](../PROJECT_SUMMARY.md) - Complete project info
- [docs/SECURITY.md](../docs/SECURITY.md) - Security architecture

---

**🎪 Demo Mode Note:** All data is stored in-memory and will reset when the server restarts. For production use, connect to MongoDB Atlas.
