# Deployment Guide - CyberWill System

## Overview

This guide provides step-by-step instructions for deploying CyberWill to production environments with full security and scalability.

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Database backups created
- [ ] SSL certificates obtained
- [ ] Domain names configured
- [ ] Monitoring tools set up
- [ ] Team trained on operations
- [ ] Security audit completed

## Deployment Architecture

```
┌─────────────────────┐
│   Custom Domain     │
│   (cyberwill.com)   │
└──────────┬──────────┘
           │
     ┌─────▼─────┐
     │ CloudFlare │ (DDoS Protection)
     └─────┬─────┘
           │
      ┌────┴────┐
      │          │
┌─────▼─────┐ ┌─▼────────┐
│  Frontend │ │ Backend  │
│ (Vercel)  │ │ (Render) │
└───────────┘ └──┬───────┘
              ┌──▼──────┐
              │ MongoDB │
              │  Atlas  │
              └─────────┘
```

## 1. Backend Deployment (Render)

### Step 1: Prepare Repository

```bash
# Ensure all code is committed
git status
git add .
git commit -m "Prepare for production deployment"

# Create production branch
git checkout -b production
git push origin production
```

### Step 2: Set Up Render

1. Go to https://render.com
2. Sign up/log in
3. Click "New Web Service"
4. Connect GitHub repository
5. Configure service:
   - **Name**: cyberwill-backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Region**: Select closest to your users

### Step 3: Configure Environment

In Render dashboard, add environment variables:

```
PORT=5000
NODE_ENV=production
MONGODB_ATLAS_URI=mongodb+srv://user:pass@cluster.mongodb.net/cyberwill
JWT_SECRET=$(generate strong 32-char key)
ENCRYPTION_KEY=$(generate strong hex key)
REFRESH_TOKEN_SECRET=$(generate strong key)
BLOCKCHAIN_PROVIDER=https://sepolia.infura.io/v3/YOUR_ID
BLOCKCHAIN_NETWORK=sepolia
SMART_CONTRACT_ADDRESS=0x...
FRONTEND_URL=https://cyberwill.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=$(app_password)
INFURA_PROJECT_ID=your_id
```

### Step 4: Configure Database

1. Go to MongoDB Atlas https://www.mongodb.com/cloud/atlas
2. Create cluster in production region
3. Set up IP whitelist (allow all IPs for cloud)
4. Create database user
5. Get connection string
6. Add to Render environment variables

### Step 5: Deploy

```bash
# Git push triggers automatic deployment
git push origin production

# Monitor in Render dashboard
```

## 2. Frontend Deployment (Vercel)

### Step 1: Set Up Vercel

1. Go to https://vercel.com
2. Sign up/log in
3. Click "Add New Project"
4. Import GitHub repository
5. Configure:
   - **Framework Preset**: Create React App
   - **Root Directory**: `./frontend`

### Step 2: Configure Environment

Add environment variables:

```
REACT_APP_API_URL=https://cyberwill-backend.onrender.com
REACT_APP_BLOCKCHAIN_NETWORK=sepolia
REACT_APP_SMART_CONTRACT_ADDRESS=0x...
REACT_APP_INFURA_PROJECT_ID=your_id
```

### Step 3: Configure Domain

1. In Vercel dashboard, go to Settings → Domains
2. Add custom domain `cyberwill.com`
3. Update your domain registrar DNS:
   ```
   CNAME    www    cname.vercel.com
   A        @     76.76.19.21
   ```
4. Enable automatic SSL

### Step 4: Deploy

```bash
# Deploy from production branch
git push origin production

# Automatic deployment to https://cyberwill.com
```

## 3. Smart Contract Deployment (Ethereum)

### Step 1: Prepare for Production

```bash
cd blockchain

# Update hardhat config for mainnet
# Set gas prices appropriately
```

### Step 2: Fund Wallet

1. Send Ethereum to deployment wallet
2. Ensure sufficient funds for gas

### Step 3: Deploy to Sepolia Testnet (First)

```bash
npm run deploy:sepolia

# Update SMART_CONTRACT_ADDRESS in backend .env
# Test all functionality
```

### Step 4: Deploy to Mainnet

```bash
npm run deploy:mainnet

# Save contract address
# Verify on Etherscan
npm run verify
```

### Step 5: Update Backend

Update backend environment variables with mainnet contract address:

```
BLOCKCHAIN_NETWORK=mainnet
SMART_CONTRACT_ADDRESS=0x...deployed_address...
BLOCKCHAIN_PROVIDER=https://mainnet.infura.io/v3/YOUR_ID
```

## 4. DNS & SSL Configuration

### Step 1: Point Domain to CDN (CloudFlare)

1. Go to CloudFlare https://dash.cloudflare.com
2. Add site `cyberwill.com`
3. Update nameservers at domain registrar
4. Wait 24-48 hours for propagation

### Step 2: Enable SSL/TLS

In CloudFlare dashboard:
1. Go to SSL/TLS
2. Select "Full (strict)"
3. Enable Automatic HTTPS Rewrites
4. Enable HSTS

### Step 3: Configure Security

In CloudFlare dashboard:
1. Security Level: "High"
2. Challenge Passage: "30 minutes"
3. Enable Bot Management
4. Enable DDoS Protection

## 5. Monitoring & Logging

### Step 1: Enable Application Monitoring

#### Backend Logging (Render)
- Built-in logs available in dashboard
- Configure log drain to external service

#### Frontend Analytics (Vercel)
- Built-in analytics available
- Set up custom events

### Step 2: Set Up Error Tracking

```bash
# Install Sentry
npm install @sentry/node @sentry/tracing
```

Configure in server.js:
```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
```

### Step 3: Database Monitoring

1. Go to MongoDB Atlas
2. Enable alerts for:
   - CPU usage > 80%
   - Memory usage > 90%
   - Connections > 500
   - Replication lag

## 6. Backup & Recovery

### Step 1: Automated Backups

#### MongoDB Atlas
- Automated backups: every 6 hours
- Retention: 7 days
- Test recovery procedures regularly

#### Source Code
```bash
# Automatic with Git
# Maintain backup branch: git push origin backup
```

### Step 2: Disaster Recovery Plan

1. **RTO** (Recovery Time Objective): 1 hour
2. **RPO** (Recovery Point Objective): 1 hour
3. Keep recovery procedures documented
4. Test monthly

## 7. Security Hardening

### Step 1: API Security

- ✅ Rate limiting enabled
- ✅ CORS configured
- ✅ CSRF protection active
- ✅ Input validation on all endpoints
- ✅ SQL injection prevention
- ✅ XSS protection headers

### Step 2: Database Security

- ✅ IP whitelist configured
- ✅ Encryption at rest enabled
- ✅ Encryption in transit (TLS)
- ✅ Regular backups automated
- ✅ Access logs enabled

### Step 3: Key Management

- ✅ Never commit keys to repository
- ✅ Use environment variables
- ✅ Rotate keys quarterly
- ✅ Use secure key vaults (AWS Secrets Manager)

## 8. Performance Optimization

### Backend Optimization

```javascript
// Enable gzip compression
app.use(compression());

// Cache static assets
app.use(express.static('public', { maxAge: '1d' }));

// Use CDN for file distribution
const cloudinary = require('cloudinary').v2;
```

### Database Optimization

```javascript
// Create indexes
userSchema.index({ email: 1 });
willSchema.index({ owner: 1, status: 1 });
assetSchema.index({ owner: 1, status: 1 });
```

### Frontend Optimization

- ✅ Code splitting
- ✅ Lazy loading components
- ✅ Image optimization
- ✅ Minification & bundling
- ✅ CDN for static assets

## 9. Monitoring & Alerts

### Set Up Alerts

#### Uptime Monitoring
```bash
npm install --save-dev node-cron

// Scheduled health checks
cron.schedule('*/5 * * * *', async () => {
  // Check health
});
```

#### Alert Channels
- Email notifications
- SMS alerts
- Slack webhooks
- PagerDuty integration

## 10. Post-Deployment Checklist

- [ ] Test login/signup flow
- [ ] Test will creation and execution
- [ ] Test blockchain integration
- [ ] Verify MFA works
- [ ] Check audit logs
- [ ] Test email notifications
- [ ] Monitor error rates
- [ ] Performance testing
- [ ] Security scanning

## Rollback Procedure

If issues occur:

```bash
# Backend rollback
git checkout previous-commit-hash
git push -f origin production

# Frontend rollback
# In Vercel dashboard, click "Rollback"

# Database rollback
# Restore from MongoDB Atlas backup
```

## Useful Commands

```bash
# View backend logs
vercel logs cyberwill-backend

# View frontend logs
vercel logs cyberwill-frontend

# SSH into Render
render exec /bin/bash

# Database shell
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/cyberwill"

# Clear cache
npm cache clean --force
```

## Support & Contact

- **Email**: devops@cyberwill.com
- **Team**: DevOps Team
- **Escalation**: CTO
- **On-call**: 24/7 escalation path

## References

- [Render Documentation](https://render.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com)
- [Ethereum Documentation](https://ethereum.org/developers)
