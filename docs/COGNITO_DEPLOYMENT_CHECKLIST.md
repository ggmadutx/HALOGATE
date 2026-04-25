# AWS Cognito Deployment Checklist

Quick reference checklist for deploying AWS Cognito authentication to Halogate.

**Estimated Time:** 2-3 weeks (including migration and testing)

**Status:** ✅ Phase 1 Code Complete - Ready for Deployment

---

## Prerequisites

- [ ] AWS account with appropriate permissions
- [ ] AWS CLI configured or AWS credentials (Access Key ID + Secret Access Key)
- [ ] Production database access
- [ ] Node.js 18+ and npm installed

---

## Phase 1: Initial Setup (Day 1)

### Step 1: Install Dependencies

```bash
npm install
```

**New dependencies added:**

- `aws-jwt-verify` (JWT token verification)
- `cookie-parser` (cookie parsing middleware)
- `@types/cookie-parser` (TypeScript types)

**Already installed:**

- `@aws-sdk/client-cognito-identity-provider` (AWS Cognito SDK)

### Step 2: Create Cognito User Pool

Run the automated setup script:

```bash
npx tsx server/scripts/setupCognito.ts
```

**What this does:**

- Creates Cognito User Pool with security policies
- Configures password requirements (12+ chars, complexity)
- Sets up email verification
- Configures MFA (optional for users)
- Creates app client
- Outputs environment variables

**Expected output:**

```
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_XXXXXXXXX
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 3: Update Environment Variables

Add the output from Step 2 to your `.env` file:

```bash
# AWS Cognito Authentication
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_XXXXXXXXX
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
```

Verify all required AWS variables are set:

```bash
# Should already be configured
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

### Step 4: Verify Setup

```bash
# Test that environment variables are loaded
node -e "console.log('User Pool:', process.env.COGNITO_USER_POOL_ID)"

# Start development server
npm run dev
```

**Verify routes are registered:**

- Visit: `http://localhost:5000/api/auth/session` (should return 401 if not authenticated)

---

## Phase 2: User Migration (Week 1)

### Step 5: Dry Run Migration

**CRITICAL:** Always run dry run first to preview changes without making them.

```bash
npx tsx server/scripts/migrateToCognito.ts --dry-run
```

**Review output:**

- Total users to migrate
- Users that will be skipped (deactivated/suspended)
- Any potential errors

### Step 6: Execute Migration

```bash
# Migrate users (default: 10 at a time)
npx tsx server/scripts/migrateToCognito.ts

# Or with custom batch size
npx tsx server/scripts/migrateToCognito.ts --batch-size 50
```

**What happens:**

- Creates users in Cognito with temporary passwords
- Marks emails as verified (no verification flow needed)
- Sets custom attributes (orgProfileId, role)
- Generates migration report

**Expected output:**

```
Total users:       100
✅ Migrated:       95
⏭️  Skipped:        3  (deactivated/suspended)
❌ Failed:         2
```

**Troubleshooting:**

- If users fail, check error messages in output
- Common issues: invalid email format, duplicate users
- Re-run migration script (skips already migrated users)

### Step 7: Notify Users

Users will need to reset their password on first login since they were migrated with temporary passwords.

**Option A: Send Migration Emails (Recommended)**

```bash
# Manually send emails to users with their temporary passwords
# TODO: Integrate with AWS SES for automated emails
```

**Option B: Force Password Reset**

- Users visit login page
- Enter email + temporary password (provided via email)
- Forced to set new password immediately

---

## Phase 3: Frontend Integration (Week 1-2)

### Step 8: Update Frontend Authentication

**New API Endpoints Available:**

```typescript
// Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

// Signup
POST /api/auth/signup
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe"
}

// Confirm Signup (email verification)
POST /api/auth/confirm-signup
{
  "email": "user@example.com",
  "code": "123456"
}

// Refresh Token
POST /api/auth/refresh
{
  "refreshToken": "eyJraWQiOiI..."
}

// Forgot Password
POST /api/auth/forgot-password
{
  "email": "user@example.com"
}

// Confirm Forgot Password
POST /api/auth/confirm-forgot-password
{
  "email": "user@example.com",
  "code": "123456",
  "newPassword": "NewSecurePassword123!"
}

// Logout
POST /api/auth/logout
Authorization: Bearer <token>

// Get Current User
GET /api/auth/user
Authorization: Bearer <token>

// Check Session
GET /api/auth/session
Authorization: Bearer <token>
```

**Authentication Flow:**

1. **Login:**
   - Call `POST /api/auth/login`
   - Store `accessToken` and `refreshToken` in memory/localStorage
   - Set Authorization header: `Bearer <accessToken>`

2. **Token Refresh (when access token expires):**
   - Call `POST /api/auth/refresh` with refreshToken
   - Update stored accessToken

3. **Logout:**
   - Call `POST /api/auth/logout`
   - Clear stored tokens

**Frontend Changes Required:**

- Update login form to call new `/api/auth/login` endpoint
- Update signup form to call new `/api/auth/signup` endpoint
- Add email verification flow (`/api/auth/confirm-signup`)
- Add forgot password flow (`/api/auth/forgot-password` + `/api/auth/confirm-forgot-password`)
- Implement token refresh logic (refresh before expiration)
- Update auth context/state management

---

## Phase 4: Parallel Run (Week 2)

### Step 9: Parallel Authentication

**Goal:** Run both Replit Auth and Cognito simultaneously to ensure no disruption.

**Configuration:**

- Keep both `ISSUER_URL`/`REPL_ID` (Replit Auth) AND Cognito variables
- Existing users continue using Replit Auth
- New users use Cognito
- Monitor login success rates

**Duration:** 1 week minimum

**Monitoring:**

```bash
# Check logs for authentication errors
grep "CognitoAuth" logs/app.log

# Monitor failed login attempts
grep "Login failed" logs/app.log
```

**Success Criteria:**

- ✅ No increase in failed login attempts
- ✅ New users can sign up via Cognito
- ✅ Migrated users can log in with new passwords
- ✅ Token refresh works correctly
- ✅ Logout works correctly

---

## Phase 5: Cutover (Week 3)

### Step 10: Switch to Cognito-Only

**After parallel run is successful:**

1. **Update server/routes.ts** - Comment out or remove Replit Auth:

   ```typescript
   // registerAuthRoutes(app); // DEPRECATED - Remove after cutover
   app.use("/api/auth", cognitoRoutes);
   ```

2. **Update .env** - Remove Replit Auth variables:

   ```bash
   # Remove these:
   # ISSUER_URL=https://replit.com/oidc
   # REPL_ID=your-repl-id-here
   ```

3. **Deploy to production**

4. **Monitor for 48 hours:**
   - Check error logs
   - Monitor login success rate
   - Check user feedback

5. **After 30 days:** Remove Replit Auth code completely

---

## Testing Checklist

### Unit Tests

- [ ] Test Cognito service methods
- [ ] Test JWT verification
- [ ] Test token refresh
- [ ] Test password validation

### Integration Tests

- [ ] Test login flow (email + password)
- [ ] Test signup flow (with email verification)
- [ ] Test password reset flow
- [ ] Test token refresh flow
- [ ] Test logout flow
- [ ] Test protected route access
- [ ] Test expired token handling

### End-to-End Tests

- [ ] User can sign up with email/password
- [ ] User receives verification email
- [ ] User can verify email
- [ ] User can log in with verified email
- [ ] User can access protected resources
- [ ] User can reset password via email
- [ ] User can log out
- [ ] Logged-out user cannot access protected resources
- [ ] Access token refreshes automatically before expiration

### Security Tests

- [ ] Password complexity requirements enforced
- [ ] Invalid tokens rejected (401 Unauthorized)
- [ ] Expired tokens rejected (401 Unauthorized)
- [ ] Email verification required for signup
- [ ] Password reset requires valid code
- [ ] User existence not revealed (forgot password)
- [ ] Tokens stored securely (httpOnly cookies)
- [ ] CORS configured correctly

---

## Rollback Plan

If issues occur during cutover:

### Immediate Rollback

1. **Re-enable Replit Auth:**

   ```typescript
   // server/routes.ts
   registerAuthRoutes(app); // Re-enable
   // app.use('/api/auth', cognitoRoutes); // Disable
   ```

2. **Restore environment variables:**

   ```bash
   ISSUER_URL=https://replit.com/oidc
   REPL_ID=your-repl-id-here
   ```

3. **Redeploy:**

   ```bash
   npm run build
   npm start
   ```

4. **Verify:**
   - Existing users can log in via Replit Auth
   - Check error rates return to normal

### Post-Rollback

- Analyze logs to determine root cause
- Fix issues in Cognito implementation
- Re-test thoroughly
- Schedule new cutover date

---

## Production Monitoring

### Key Metrics to Track

1. **Authentication Success Rate:**
   - Target: >99% success rate
   - Monitor: Login attempts vs successful logins

2. **Token Refresh Rate:**
   - Target: <1% failure rate
   - Monitor: Refresh attempts vs successful refreshes

3. **Error Rates:**
   - Target: <0.1% error rate
   - Monitor: 4xx and 5xx errors on `/api/auth/*` endpoints

4. **Response Times:**
   - Target: <200ms for login, <50ms for token verification
   - Monitor: P50, P95, P99 latency

### Alerts to Configure

- [ ] Failed login attempts spike (>10% of attempts)
- [ ] Token refresh failures (>1% failure rate)
- [ ] Cognito API errors (5xx responses)
- [ ] JWT verification failures
- [ ] High latency on auth endpoints (>500ms)

---

## Cost Tracking

### AWS Cognito Pricing

- **Free Tier:** 50,000 Monthly Active Users (MAUs) - Forever
- **Paid Tier:** $0.0055/MAU for 50,001-100,000 MAUs

### Expected Costs

| Users            | Cost/Month  | Notes                        |
| ---------------- | ----------- | ---------------------------- |
| 0 - 50,000       | $0          | Free tier                    |
| 50,001 - 100,000 | $0 - $275   | Only pay for users above 50K |
| 100,001+         | Contact AWS | Volume discounts available   |

**Current Halogate Users:** ~1,000 (estimate)
**Expected Cost:** $0/month (well within free tier)

### Additional AWS Costs

- **AWS SES (Email):** $0.10 per 1,000 emails (verification, password reset)
- **AWS CloudWatch (Logs):** ~$0.50/GB ingested
- **AWS S3 (Storage):** Already in use, no additional cost

**Total Expected Additional Cost:** <$10/month

---

## Security Hardening

### Post-Deployment Security Checklist

- [ ] Enable AWS Cognito advanced security features
- [ ] Configure account takeover protection
- [ ] Enable anomaly detection
- [ ] Set up CloudWatch alarms for suspicious activity
- [ ] Configure IP allowlist/blocklist (if needed)
- [ ] Enable MFA enforcement for admin users
- [ ] Set up AWS WAF rules for auth endpoints
- [ ] Configure rate limiting (already implemented)
- [ ] Enable HTTPS only (no HTTP)
- [ ] Configure secure cookie flags (httpOnly, secure, sameSite)
- [ ] Set up security headers (already implemented)
- [ ] Enable Sentry for error tracking
- [ ] Configure audit logging for all auth events

---

## Success Criteria

✅ **Phase 1 Complete When:**

- Cognito User Pool created
- Environment variables configured
- Dependencies installed
- Routes registered and accessible

✅ **Phase 2 Complete When:**

- All users migrated successfully (<5% failures)
- Migration report generated
- Users notified of password reset requirement

✅ **Phase 3 Complete When:**

- Frontend authentication updated
- Login, signup, logout flows working
- Password reset flow working
- Token refresh implemented

✅ **Phase 4 Complete When:**

- Both auth systems running in parallel for 1 week
- No increase in error rates
- All user flows tested and working

✅ **Phase 5 Complete When:**

- Cutover to Cognito-only successful
- Replit Auth disabled
- Monitored for 48 hours with no issues
- Legacy auth code removed after 30 days

---

## Common Issues & Solutions

### Issue: "Cognito is not configured"

**Cause:** Environment variables not set or incorrect

**Solution:**

```bash
# Verify environment variables
node -e "console.log(process.env.COGNITO_USER_POOL_ID)"
node -e "console.log(process.env.COGNITO_CLIENT_ID)"
node -e "console.log(process.env.COGNITO_REGION)"
```

### Issue: "Invalid token"

**Cause:** Token expired or malformed

**Solution:**

- Implement token refresh logic
- Refresh tokens have 30-day lifetime
- Access tokens have 1-hour lifetime

### Issue: "User already exists"

**Cause:** User was already migrated

**Solution:**

- Migration script skips already-migrated users
- Safe to re-run migration script

### Issue: "Email not verified"

**Cause:** User hasn't verified email

**Solution:**

- Send verification code via email
- Call `POST /api/auth/confirm-signup` with code

### Issue: "Password doesn't meet requirements"

**Cause:** Password too weak

**Solution:**

- Minimum 12 characters
- Must contain: uppercase, lowercase, number, symbol
- Frontend should validate before submitting

---

## Resources

### Documentation

- [COGNITO_IMPLEMENTATION_GUIDE.md](./COGNITO_IMPLEMENTATION_GUIDE.md) - Detailed implementation guide
- [AUTH_STRATEGY_RECOMMENDATION.md](./AUTH_STRATEGY_RECOMMENDATION.md) - Authentication strategy
- [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) - Environment variables reference

### Code Files

- [server/auth/cognitoAuthService.ts](./server/auth/cognitoAuthService.ts) - Cognito service
- [server/auth/cognitoMiddleware.ts](./server/auth/cognitoMiddleware.ts) - JWT middleware
- [server/auth/cognitoRoutes.ts](./server/auth/cognitoRoutes.ts) - API endpoints
- [server/scripts/setupCognito.ts](./server/scripts/setupCognito.ts) - Setup script
- [server/scripts/migrateToCognito.ts](./server/scripts/migrateToCognito.ts) - Migration script

### AWS Resources

- [AWS Cognito Documentation](https://docs.aws.amazon.com/cognito/)
- [AWS Cognito Pricing](https://aws.amazon.com/cognito/pricing/)
- [aws-jwt-verify Documentation](https://github.com/awslabs/aws-jwt-verify)

---

## Next Steps (Phase 2 - Enterprise SSO)

After Cognito migration is complete, implement enterprise SSO:

1. **SAML Federation Setup**
   - Configure Okta identity provider
   - Configure Azure AD identity provider
   - Configure Google Workspace identity provider

2. **SSO Routes**
   - Implement SAML assertion endpoints
   - Add "Login with Okta" UI
   - Implement JIT user provisioning

3. **Self-Service SSO Configuration**
   - Allow customers to configure their own IdP
   - Metadata URL import
   - Certificate management

**Timeline:** 3-4 weeks after Phase 1 completion

---

## Sign-Off

### Pre-Deployment Approval

- [ ] Technical Lead Review
- [ ] Security Review
- [ ] QA Testing Complete
- [ ] Documentation Complete
- [ ] Rollback Plan Tested

### Post-Deployment Verification

- [ ] All authentication flows tested in production
- [ ] Error rates within acceptable range
- [ ] Performance metrics acceptable
- [ ] No critical security issues
- [ ] User feedback reviewed

**Deployment Date:** ********\_********

**Deployed By:** ********\_********

**Verified By:** ********\_********
