# Complete Authentication Deployment Guide

End-to-end deployment guide for Halogate's enterprise authentication system including AWS Cognito, SAML Federation, and monitoring.

**Timeline:** 2-4 weeks total
**Status:** Production-ready
**Last Updated:** 2026-01-24

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Phase 1: AWS Cognito Setup](#phase-1-aws-cognito-setup)
4. [Phase 2: SAML Federation](#phase-2-saml-federation)
5. [Phase 3: Analytics & Monitoring](#phase-3-analytics--monitoring)
6. [Testing Strategy](#testing-strategy)
7. [Production Deployment](#production-deployment)
8. [Post-Deployment](#post-deployment)
9. [Troubleshooting](#troubleshooting)
10. [Rollback Procedures](#rollback-procedures)

---

## Overview

### What You're Deploying

This guide covers deployment of a complete enterprise authentication system:

**Phase 1: AWS Cognito (2-3 weeks)**

- JWT-based authentication
- Email/password login
- Password reset and email verification
- Token refresh
- User migration from Replit Auth

**Phase 2: SAML Federation (1-2 weeks)**

- Enterprise SSO support
- Okta, Azure AD, Google Workspace integration
- JIT user provisioning
- Self-service SSO configuration

**Phase 3: Analytics & Monitoring (1 week)**

- Authentication analytics
- Security monitoring
- Compliance audit reports
- Admin dashboard

### Architecture

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   Frontend   │────▶ │    Halogate  │────▶ │  AWS Cognito │
│  React/Next  │      │    Server    │      │  User Pool   │
└──────────────┘      └──────────────┘      └──────────────┘
                             │
                             ▼
                      ┌──────────────┐
                      │  Identity    │
                      │  Providers   │
                      │ (Okta/Azure) │
                      └──────────────┘
```

---

## Prerequisites

### Technical Requirements

**Infrastructure:**

- [ ] AWS Account with admin access
- [ ] PostgreSQL database (production)
- [ ] Node.js 18+ installed
- [ ] npm or yarn package manager
- [ ] Git access to Halogate repository

**AWS Permissions:**

- [ ] Cognito full access
- [ ] IAM user management
- [ ] CloudWatch logging access

**Database:**

- [ ] PostgreSQL 14+ running
- [ ] Database backup strategy in place
- [ ] Migration tool configured (Drizzle)

### Team Requirements

**Roles Needed:**

- [ ] Technical Lead (deployment authority)
- [ ] DevOps Engineer (infrastructure)
- [ ] Frontend Developer (UI updates)
- [ ] QA Engineer (testing)
- [ ] Security Officer (review/approval)

### Information Gathering

**From Current System:**

- [ ] Total number of active users
- [ ] Current authentication method (Replit Auth)
- [ ] List of admin users
- [ ] User email domains

**For AWS:**

- [ ] AWS region preference (recommend: us-east-2)
- [ ] AWS access credentials
- [ ] Cognito naming convention

**For SSO (if applicable):**

- [ ] Identity provider type (Okta/Azure AD/Google)
- [ ] IdP admin access
- [ ] Corporate email domains
- [ ] MFA requirements

---

## Phase 1: AWS Cognito Setup

### Step 1.1: Install Dependencies

```bash
# Install required packages
npm install

# Verify new dependencies
npm list aws-jwt-verify cookie-parser
```

**Expected output:**

```
├── aws-jwt-verify@4.0.1
├── cookie-parser@1.4.7
```

### Step 1.2: Apply Database Migrations

```bash
# Run database migrations
npm run db:push

# Or manually apply migrations
psql $DATABASE_URL -f db/migrations/006_add_saml_federation.sql
```

**Verify:**

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_name = 'saml_connections';
```

### Step 1.3: Configure AWS Credentials

**Option A: IAM Role (Recommended for EC2/ECS)**

```bash
# No configuration needed - uses instance role
```

**Option B: Access Keys (Development/Testing)**

```bash
# Add to .env
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

### Step 1.4: Create Cognito User Pool

```bash
# Run automated setup script
npx tsx server/scripts/setupCognito.ts
```

**Script will:**

1. Create User Pool named `halogate-production`
2. Configure password policies
3. Set up email verification
4. Enable optional MFA
5. Create app client
6. Output configuration

**Expected output:**

```
✅ User Pool created: us-east-2_ABC123DEF
✅ App Client created: 1a2b3c4d5e6f7g8h9i0j

Add these to your .env file:
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_ABC123DEF
COGNITO_CLIENT_ID=1a2b3c4d5e6f7g8h9i0j
```

### Step 1.5: Update Environment Variables

```bash
# Add to .env (production)
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_ABC123DEF
COGNITO_CLIENT_ID=1a2b3c4d5e6f7g8h9i0j

# Keep these for parallel run (temporary)
ISSUER_URL=https://replit.com/oidc
REPL_ID=your-repl-id-here
```

### Step 1.6: Verify Installation

```bash
# Start server
npm run dev

# Test endpoints
curl http://localhost:5000/api/auth/session
# Expected: 401 Unauthorized (not authenticated yet)

# Check server logs
grep "Cognito" logs/app.log
# Expected: "Cognito service initialized"
```

### Step 1.7: Migrate Users

**Dry Run First (CRITICAL):**

```bash
npx tsx server/scripts/migrateToCognito.ts --dry-run
```

**Review output:**

- Total users to migrate
- Skipped users (deactivated/suspended)
- Any errors or warnings

**Execute Migration:**

```bash
# Default batch size (10 users at a time)
npx tsx server/scripts/migrateToCognito.ts

# Or with custom batch size
npx tsx server/scripts/migrateToCognito.ts --batch-size 50
```

**Monitor progress:**

```
Batch 1/10 (10 users)
..........
Batch 2/10 (10 users)
..........

✅ Migration complete!
Total users:       100
✅ Migrated:       95
⏭️  Skipped:        3
❌ Failed:         2
```

**Handle failures:**

- Check error messages in output
- Fix issues (invalid emails, etc.)
- Re-run migration (skips already migrated users)

### Step 1.8: Notify Users

**Email template:**

```
Subject: Action Required: Reset Your Halogate Password

Hi [Name],

We've upgraded our authentication system to provide better security
and enterprise SSO capabilities.

Your account has been migrated, and you'll need to reset your password
on your next login.

1. Visit https://app.halogate.io/login
2. Click "Forgot Password"
3. Enter your email: [email]
4. Check your email for reset code
5. Set your new password (12+ characters, mixed case, numbers, symbols)

If you have any questions, please contact support@halogate.io.

Best regards,
The Halogate Team
```

### Step 1.9: Update Frontend

**Update authentication calls:**

**Before (Replit Auth):**

```typescript
// Old authentication
const { user } = useReplitAuth();
```

**After (AWS Cognito):**

```typescript
// New authentication
const login = async (email: string, password: string) => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const { tokens, user } = await response.json();
  // Store tokens and user
};
```

**Key changes:**

- Replace Replit Auth hooks with custom auth hooks
- Add password fields to login form
- Implement forgot password flow
- Add email verification flow
- Implement token refresh logic

### Step 1.10: Parallel Run

**Run both auth systems for 1 week:**

```typescript
// server/routes.ts
registerAuthRoutes(app); // Replit Auth (legacy)
app.use("/api/auth", cognitoRoutes); // AWS Cognito (new)
```

**Monitor:**

- Login success rates
- Error rates
- User feedback
- Token refresh failures

**Success Criteria:**

- ✅ Login success rate >99%
- ✅ No increase in support tickets
- ✅ Token refresh working correctly
- ✅ All admin users can log in

---

## Phase 2: SAML Federation

### Step 2.1: Verify Phase 1 Complete

Checklist before starting Phase 2:

- [ ] All users migrated to Cognito
- [ ] Frontend updated and deployed
- [ ] Parallel run completed successfully
- [ ] No outstanding authentication issues
- [ ] Replit Auth deprecated

### Step 2.2: Choose Identity Provider

**Decision Matrix:**

| Provider         | Best For                   | Setup Time | Cost                     |
| ---------------- | -------------------------- | ---------- | ------------------------ |
| Okta             | Existing Okta customers    | 1-2 hours  | Included in Okta license |
| Azure AD         | Microsoft 365 customers    | 1 hour     | Included in M365         |
| Google Workspace | Google Workspace customers | 1 hour     | Free with Workspace      |
| Custom SAML      | Other IdPs                 | 2-3 hours  | Varies                   |

### Step 2.3: Configure SSO (Example: Okta)

**In Okta Admin Console:**

1. Applications → Create App Integration
2. Select SAML 2.0
3. App name: `Halogate`
4. Single sign on URL: `https://app.halogate.io/api/auth/sso/callback`
5. Audience URI: `halogate:<your-org-id>`
6. Attribute Statements:
   - `email` → `user.email`
   - `firstName` → `user.firstName`
   - `lastName` → `user.lastName`
7. Download certificate
8. Note SSO URL and Entity ID

**In Halogate Admin Panel:**

1. Log in as admin
2. Settings → SSO Configuration
3. Click "Configure SSO"
4. Select "Okta"
5. Paste IdP Entity ID, SSO URL, Certificate
6. Click "Save"

**Test SSO:**

```bash
curl https://app.halogate.io/api/auth/sso/status/<org-id>
# Expected: {"configured": true, "enabled": true}
```

### Step 2.4: Pilot Testing

**Select pilot users (5-10):**

- [ ] 1-2 admin users
- [ ] 3-5 regular users
- [ ] 1-2 power users

**Test scenarios:**

- [ ] SSO login works
- [ ] JIT provisioning creates new users
- [ ] Existing users can log in via SSO
- [ ] Attributes mapped correctly
- [ ] Logout works

**Monitor pilot:**

```bash
# Check SSO logs
grep "SSO" logs/app.log | tail -n 50

# Check for errors
grep "SSO.*error" logs/error.log
```

### Step 2.5: Full Rollout

**Communication plan:**

1. Announce SSO availability (email)
2. Provide setup instructions
3. Offer office hours for support
4. Monitor adoption metrics

**Enable for all users:**

1. Admin panel → SSO Configuration
2. Toggle "Enable SSO" to ON
3. Announce "Login with Okta" button now available

---

## Phase 3: Analytics & Monitoring

### Step 3.1: Enable Analytics

Analytics are enabled by default. Verify:

```bash
# Check analytics logs
grep "AuthAnalytics" logs/app.log

# Test analytics endpoint
curl -H "Authorization: Bearer <admin-token>" \
  http://localhost:5000/api/admin/auth/stats
```

### Step 3.2: Configure Dashboards

**Admin Dashboard URLs:**

- `/admin/auth/stats` - Login statistics
- `/admin/auth/events` - Recent events
- `/admin/auth/security-alerts` - Security alerts
- `/admin/auth/sso-adoption` - SSO adoption metrics

### Step 3.3: Set Up Monitoring

**Key Metrics to Track:**

**Authentication Health:**

- Login success rate (target: >99%)
- Average response time (target: <200ms)
- Token refresh success rate (target: >99.9%)
- SSO login success rate (target: >98%)

**Security Metrics:**

- Failed login attempts per hour
- Brute force attempts
- Suspicious activities
- Account lockouts

**Adoption Metrics:**

- SSO adoption rate (target: >80% within 3 months)
- Active users per day
- Average session duration
- Peak login times

### Step 3.4: Configure Alerts

**Recommended alerts:**

```yaml
# High-priority alerts
- name: "Login Success Rate Below 95%"
  condition: "success_rate < 0.95 for 10 minutes"
  action: "Page on-call engineer"

- name: "Brute Force Detected"
  condition: "failed_attempts > 10 from same IP"
  action: "Block IP and alert security team"

- name: "SSO Outage"
  condition: "sso_failures > 5 in 5 minutes"
  action: "Alert DevOps team"

# Medium-priority alerts
- name: "Token Refresh Failures"
  condition: "refresh_failures > 100 per hour"
  action: "Alert engineering team"

- name: "Unusual Login Location"
  condition: "login from new country"
  action: "Email security team"
```

---

## Testing Strategy

### Unit Tests

```bash
# Run authentication unit tests
npm test -- --grep "authentication"

# Run SSO unit tests
npm test -- --grep "sso"

# Run analytics unit tests
npm test -- --grep "analytics"
```

### Integration Tests

```bash
# Run full integration test suite
npm test

# Specific integration tests
npm test server/tests/sso-integration.test.ts
```

### End-to-End Tests

**Test Cases:**

1. **Password Auth Flow**
   - [ ] User can sign up
   - [ ] Email verification works
   - [ ] User can log in
   - [ ] Password reset works
   - [ ] Token refresh works
   - [ ] User can log out

2. **SSO Flow**
   - [ ] User can initiate SSO
   - [ ] Redirect to IdP works
   - [ ] SAML assertion validates
   - [ ] JIT provisioning works
   - [ ] User logs in successfully
   - [ ] Attributes mapped correctly

3. **Admin Functions**
   - [ ] Admin can configure SSO
   - [ ] Admin can view analytics
   - [ ] Admin can generate reports
   - [ ] Admin can acknowledge alerts

### Performance Tests

```bash
# Load test authentication endpoints
artillery run tests/load/auth-load-test.yml

# Expected results:
# - p50 latency: <100ms
# - p95 latency: <200ms
# - p99 latency: <500ms
# - Error rate: <0.1%
```

---

## Production Deployment

### Pre-Deployment Checklist

**Code:**

- [ ] All code reviewed and approved
- [ ] Tests passing (unit + integration + E2E)
- [ ] No console.log or debug statements
- [ ] Error handling comprehensive
- [ ] Logging appropriate (not too verbose/quiet)

**Infrastructure:**

- [ ] Database backed up
- [ ] Environment variables configured
- [ ] Secrets stored securely (AWS Secrets Manager)
- [ ] Load balancer configured
- [ ] SSL certificates valid

**Documentation:**

- [ ] Deployment runbook reviewed
- [ ] Rollback procedure tested
- [ ] Support team trained
- [ ] User communication prepared

**Monitoring:**

- [ ] Alerts configured
- [ ] Dashboards created
- [ ] On-call rotation staffed
- [ ] Incident response plan ready

### Deployment Steps

**Step 1: Database Migration**

```bash
# Backup database
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Apply migrations
npm run db:push

# Verify
psql $DATABASE_URL -c "SELECT COUNT(*) FROM saml_connections;"
```

**Step 2: Deploy Application**

```bash
# Build production bundle
npm run build

# Deploy to production (example: AWS ECS)
aws ecs update-service \
  --cluster halogate-prod \
  --service halogate-api \
  --force-new-deployment

# Or deploy to your platform
# heroku deploy, vercel deploy, etc.
```

**Step 3: Verify Deployment**

```bash
# Health check
curl https://api.halogate.io/health

# Test authentication
curl https://api.halogate.io/api/auth/session
# Expected: 401 (not authenticated)

# Test SSO status
curl https://api.halogate.io/api/auth/sso/status/test-org
# Expected: {"configured": true, "enabled": true}
```

**Step 4: Enable Traffic**

```bash
# Gradually increase traffic to new deployment
# Start with 10%, monitor, increase to 50%, then 100%

# AWS ALB example
aws elbv2 modify-target-group \
  --target-group-arn <new-tg-arn> \
  --matcher HttpCode=200
```

**Step 5: Monitor**

```bash
# Watch logs in real-time
tail -f logs/app.log | grep "Auth"

# Monitor error rates
watch -n 5 'curl -s https://api.halogate.io/metrics | grep auth_errors'

# Check dashboards
open https://app.halogate.io/admin/auth/stats
```

---

## Post-Deployment

### Week 1: Intensive Monitoring

**Daily checks:**

- [ ] Login success rate
- [ ] Error logs
- [ ] User feedback/support tickets
- [ ] Performance metrics
- [ ] Security alerts

**Actions:**

- Respond to issues within 1 hour
- Daily status updates to stakeholders
- Quick fixes deployed within 4 hours

### Week 2-4: Standard Monitoring

**Every 2-3 days:**

- [ ] Review analytics
- [ ] Check for patterns in failures
- [ ] Monitor SSO adoption
- [ ] Review security alerts

**Actions:**

- Weekly status reports
- Plan improvements based on metrics
- Optimize based on usage patterns

### Month 2-3: Optimization

**Monthly reviews:**

- [ ] Authentication performance
- [ ] SSO adoption progress
- [ ] Security posture
- [ ] User satisfaction

**Optimization areas:**

- Token refresh logic
- Session duration
- MFA policies
- Password policies

---

## Troubleshooting

### Common Issues

**Issue: "Cognito not configured"**

```bash
# Check environment variables
env | grep COGNITO

# Expected:
# COGNITO_REGION=us-east-2
# COGNITO_USER_POOL_ID=us-east-2_ABC123DEF
# COGNITO_CLIENT_ID=1a2b3c4d5e6f7g8h9i0j

# Restart application
pm2 restart halogate
```

**Issue: "SAML assertion validation failed"**

```bash
# Check certificate
cat server/saml_configs/<org-id>/certificate.pem

# Verify no copy/paste errors
# Should start with -----BEGIN CERTIFICATE-----
# Should end with -----END CERTIFICATE-----

# Check logs for specific error
grep "SAML.*validation" logs/error.log
```

**Issue: "Token refresh failed"**

```bash
# Check token expiration settings
# Access token: 1 hour
# Refresh token: 30 days

# Verify client can send refresh token
# Check request headers/cookies

# Test manually
curl -X POST https://api.halogate.io/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "<token>"}'
```

---

## Rollback Procedures

### Emergency Rollback (< 5 minutes)

**If critical issues detected:**

```bash
# 1. Rollback to previous deployment
aws ecs update-service \
  --cluster halogate-prod \
  --service halogate-api \
  --task-definition halogate-api:previous

# 2. Re-enable old authentication
# Uncomment in server/routes.ts:
registerAuthRoutes(app); // Replit Auth

# 3. Notify users
# Post status page update
# Send notification email
```

### Database Rollback

**Only if database changes cause issues:**

```bash
# Restore from backup
psql $DATABASE_URL < backup_<timestamp>.sql

# Or apply rollback migration
psql $DATABASE_URL -f db/migrations/006_add_saml_federation_rollback.sql

# Verify
psql $DATABASE_URL -c "SELECT COUNT(*) FROM saml_connections;"
# Expected: ERROR (table doesn't exist)
```

### Partial Rollback

**Disable specific features:**

```bash
# Disable SSO only
UPDATE saml_connections SET enabled = false;

# Or disable in admin panel
curl -X PUT https://api.halogate.io/api/sso/config/toggle \
  -H "Authorization: Bearer <admin-token>" \
  -d '{"enabled": false}'
```

---

## Support Resources

### Documentation

- [COGNITO_IMPLEMENTATION_GUIDE.md](./COGNITO_IMPLEMENTATION_GUIDE.md)
- [SAML_FEDERATION_GUIDE.md](./SAML_FEDERATION_GUIDE.md)
- [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md)

### Monitoring Dashboards

- Application logs: `/var/log/halogate/app.log`
- Error logs: `/var/log/halogate/error.log`
- Analytics dashboard: `https://app.halogate.io/admin/auth/stats`

### Contact

- **Email:** support@halogate.io
- **Slack:** #halogate-auth
- **On-call:** PagerDuty rotation

---

## Success Metrics

**Authentication System:**

- ✅ Login success rate >99%
- ✅ Average response time <200ms
- ✅ Token refresh success rate >99.9%
- ✅ Zero downtime during deployment

**SSO Adoption:**

- ✅ 50% SSO adoption within 1 month
- ✅ 80% SSO adoption within 3 months
- ✅ <5 support tickets per week
- ✅ >4.5/5 user satisfaction score

**Security:**

- ✅ No security incidents
- ✅ All security alerts acknowledged within 24h
- ✅ SOC 2 audit trail complete
- ✅ Zero PII leaks

---

**Deployment Authority:**
Name: ******\_\_\_\_******
Date: ******\_\_\_\_******
Signature: ******\_\_\_\_******

**Approved By:**
Technical Lead: ******\_\_\_\_******
Security Officer: ******\_\_\_\_******
