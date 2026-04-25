# AWS Cognito Implementation Guide

**Phase 1: AWS Cognito Integration**

Last Updated: 2026-01-24

---

## Quick Start

**Timeline**: 2-3 weeks
**Effort**: 1-2 developers
**Risk**: Low (code already written, parallel run supported)

### Prerequisites Checklist

- [ ] AWS account with admin access
- [ ] AWS CLI configured (`aws configure`)
- [ ] Environment variables: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`
- [ ] Node.js 18+ installed
- [ ] Database access (for user migration)

---

## Implementation Overview

```
Week 1: Setup & Testing
  Day 1-2: Create Cognito User Pool
  Day 3-4: Wire up authentication code
  Day 5: Test authentication flow

Week 2: Migration
  Day 1-2: Dry run user migration
  Day 3-4: Actual migration + monitoring
  Day 5: Parallel run (both auth systems)

Week 3: Cutover
  Day 1-2: Switch to Cognito-only
  Day 3-4: Deprecate Replit Auth
  Day 5: Monitoring + bug fixes
```

---

## Step-by-Step Implementation

### Step 1: Create Cognito User Pool (30 minutes)

**Automated Setup** (Recommended):

```bash
# Run the setup script
npx tsx server/scripts/setupCognito.ts
```

This will:

- ✅ Create Cognito User Pool with security policies
- ✅ Configure password requirements (12+ chars, complexity)
- ✅ Set up email verification
- ✅ Enable optional MFA
- ✅ Create web app client
- ✅ Configure custom attributes (orgProfileId, role)
- ✅ Output `.env` configuration

**Output** (save this):

```env
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_XXXXXXXXX
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Manual Setup** (if automated fails):

See Appendix A for AWS Console instructions.

---

### Step 2: Update Environment Variables (5 minutes)

Add to your `.env` file:

```env
# AWS Cognito Configuration
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_XXXXXXXXX
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx

# Keep existing AWS credentials
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

**Verify Configuration**:

```bash
# Check that Cognito can be reached
node -e "console.log(process.env.COGNITO_USER_POOL_ID)"
```

---

### Step 3: Install Dependencies (5 minutes)

Add required npm packages:

```bash
npm install aws-jwt-verify @aws-sdk/client-cognito-identity-provider
```

**Dependencies Added**:

- `aws-jwt-verify` - JWT token verification for Cognito
- `@aws-sdk/client-cognito-identity-provider` - Cognito API client

---

### Step 4: Wire Up Authentication Code (1 hour)

**Files Created** (already done):

- ✅ `server/auth/cognitoAuthService.ts` - Cognito service wrapper
- ✅ `server/auth/cognitoMiddleware.ts` - JWT verification middleware
- ✅ `server/auth/cognitoRoutes.ts` - Authentication API routes

**Update `server/routes.ts`**:

```typescript
// Add at top of file
import cognitoRoutes from "./auth/cognitoRoutes";
import { isAuthenticated as isCognitoAuthenticated } from "./auth/cognitoMiddleware";

// Add auth routes (before other routes)
app.use("/api/auth", cognitoRoutes);

// OPTIONAL: Parallel run with both auth systems
// Keep old isAuthenticated from Replit for now
// We'll switch completely in Step 7

// For new routes, use Cognito auth:
// app.get('/api/new-feature', isCognitoAuthenticated, handler);
```

**Test Authentication**:

```bash
# Start server
npm run dev

# Test health check
curl http://localhost:5000/api/auth/session
# Should return 401 Unauthorized (no token)
```

---

### Step 5: Dry Run User Migration (2 hours)

**Run Dry Run** (shows what will happen without making changes):

```bash
npx tsx server/scripts/migrateToCognito.ts --dry-run
```

**Expected Output**:

```
🚀 Starting User Migration to AWS Cognito

⚠️  DRY RUN MODE - No actual changes will be made

✅ Cognito service initialized

📊 Fetching users from database...
   Found 150 users to migrate

🔄 Processing in batches of 10...
   Batch 1/15 (10 users)
..........
   Batch 2/15 (10 users)
..........

✅ Migration complete!

═══════════════════════════════════════════
MIGRATION SUMMARY
═══════════════════════════════════════════
Total users:       150
✅ Migrated:       145
⏭️  Skipped:        3 (deactivated)
❌ Failed:         2
═══════════════════════════════════════════
```

**Review**:

- ✅ Check that user counts look correct
- ✅ Investigate any failures
- ✅ Verify skipped users (deactivated/suspended is expected)

---

### Step 6: Actual User Migration (4 hours)

**⚠️ IMPORTANT: Backup Database First**

```bash
# Backup users table
pg_dump -t users $DATABASE_URL > users_backup_$(date +%Y%m%d).sql
```

**Run Actual Migration**:

```bash
# Migrate users to Cognito
npx tsx server/scripts/migrateToCognito.ts
```

**Monitor Progress**:

```
🚀 Starting User Migration to AWS Cognito

✅ Cognito service initialized

📊 Fetching users from database...
   Found 150 users to migrate

🔄 Processing in batches of 10...
   Batch 1/15 (10 users)
..........
   Batch 2/15 (10 users)
.........s  (s = skipped)
   Batch 3/15 (10 users)
..........

✅ Migration complete!

═══════════════════════════════════════════
MIGRATION SUMMARY
═══════════════════════════════════════════
Total users:       150
✅ Migrated:       145
⏭️  Skipped:        3
❌ Failed:         2
═══════════════════════════════════════════

📧 NEXT STEPS:

1. Send migration emails to users with temporary passwords
2. Update frontend to use new Cognito authentication
3. Monitor login success rate
4. After 30 days, deprecate old auth system
```

**Verify Migration**:

```bash
# Check Cognito user count (AWS CLI)
aws cognito-idp list-users \
  --user-pool-id $COGNITO_USER_POOL_ID \
  --query 'length(Users)'
```

**Send Migration Emails**:

For now, temporary passwords are logged. In production, integrate with AWS SES:

```typescript
// Example SES integration (add to migration script)
import { awsSESService } from "../awsSESService";

await awsSESService.sendEmail({
  to: user.email,
  subject: "Action Required: Reset Your Halogate Password",
  body: `
    We've upgraded our authentication system.

    Your temporary password: ${temporaryPassword}

    Please log in and set a new password: https://halogate.io/login
  `,
});
```

---

### Step 7: Update Frontend (4-6 hours)

**API Endpoint Changes**:

| Old Endpoint         | New Endpoint                     | Status                         |
| -------------------- | -------------------------------- | ------------------------------ |
| `GET /api/login`     | `POST /api/auth/login`           | Body: `{ email, password }`    |
| `GET /api/logout`    | `POST /api/auth/logout`          | Requires auth header           |
| `GET /api/auth/user` | `GET /api/auth/user`             | Same, but returns Cognito user |
| N/A                  | `POST /api/auth/refresh`         | New: Refresh tokens            |
| N/A                  | `POST /api/auth/forgot-password` | New: Password reset            |

**Update Auth Hook** (`client/src/hooks/use-auth.ts`):

```typescript
// Before: Replit Auth
const { data: user } = useQuery({
  queryKey: ["user"],
  queryFn: async () => {
    const res = await fetch("/api/auth/user");
    return res.json();
  },
});

// After: Cognito Auth
const { data: user } = useQuery({
  queryKey: ["user"],
  queryFn: async () => {
    const token = localStorage.getItem("accessToken");
    const res = await fetch("/api/auth/user", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.json();
  },
});
```

**Update Login Component**:

```typescript
// client/src/pages/Login.tsx

async function handleLogin(email: string, password: string) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (response.ok) {
    const { tokens, user } = await response.json();

    // Store tokens
    localStorage.setItem("accessToken", tokens.accessToken);
    localStorage.setItem("refreshToken", tokens.refreshToken);

    // Redirect to dashboard
    window.location.href = "/dashboard";
  } else {
    // Show error
    const error = await response.json();
    alert(error.message);
  }
}
```

**Add Token Refresh**:

```typescript
// client/src/lib/api.ts

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken");

  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (response.ok) {
    const { accessToken } = await response.json();
    localStorage.setItem("accessToken", accessToken);
    return accessToken;
  }

  // Refresh failed, redirect to login
  localStorage.clear();
  window.location.href = "/login";
}

// Add interceptor for 401 responses
fetch = ((originalFetch) => {
  return async (...args) => {
    let response = await originalFetch(...args);

    if (response.status === 401) {
      // Try to refresh token
      const newToken = await refreshAccessToken();

      // Retry original request with new token
      args[1] = args[1] || {};
      args[1].headers = args[1].headers || {};
      args[1].headers["Authorization"] = `Bearer ${newToken}`;

      response = await originalFetch(...args);
    }

    return response;
  };
})(fetch);
```

---

### Step 8: Parallel Run (1 week)

**Support Both Auth Systems Simultaneously**:

```typescript
// server/routes.ts

// Dual authentication middleware
async function dualAuth(req, res, next) {
  // Try Cognito first
  try {
    await isCognitoAuthenticated(req, res, () => {});
    if (req.user) return next();
  } catch (cognitoError) {
    // Fallback to Replit Auth
    try {
      await isReplitAuthenticated(req, res, next);
    } catch (replitError) {
      return res.status(401).json({ error: "Authentication failed" });
    }
  }
}

// Use dual auth on all routes
app.use("/api/*", dualAuth);
```

**Monitor Metrics**:

```bash
# Track which auth system is being used
# Add logging to dualAuth middleware

Auth System Usage:
  Cognito: 85% (123 users)
  Replit:  15% (22 users)
```

**Goal**: Get 100% of users on Cognito before cutover.

---

### Step 9: Cutover to Cognito-Only (1 day)

**Remove Replit Auth**:

```typescript
// server/routes.ts

// Remove dual auth
// app.use('/api/*', dualAuth);

// Use Cognito only
import { isAuthenticated } from "./auth/cognitoMiddleware";
app.use("/api/*", isAuthenticated);
```

**Update All Routes**:

```bash
# Find all uses of old isAuthenticated
grep -r "isAuthenticated" server/routes/

# Replace with Cognito version
# Old: import { isAuthenticated } from './replit_integrations/auth/replitAuth';
# New: import { isAuthenticated } from './auth/cognitoMiddleware';
```

**Deploy to Production**:

```bash
# Build
npm run build

# Deploy (your deployment process)
# ...

# Smoke test
curl https://api.halogate.io/api/auth/session \
  -H "Authorization: Bearer $TEST_TOKEN"
```

---

### Step 10: Monitor & Deprecate Old Auth (1 week)

**Monitor Login Success Rate**:

```sql
-- Track login failures
SELECT
  DATE(created_at) as date,
  COUNT(*) as login_attempts,
  SUM(CASE WHEN success = true THEN 1 ELSE 0 END) as successful_logins
FROM audit_logs
WHERE action = 'login'
  AND created_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

**Expected Success Rate**: 95%+ (some users may forget passwords)

**After 30 Days**:

```bash
# Remove Replit Auth code
rm -rf server/replit_integrations/auth

# Remove from routes.ts
# Delete: registerAuthRoutes(app);

# Commit
git add .
git commit -m "Remove Replit Auth - Cognito migration complete"
git push origin main
```

---

## Testing Checklist

### Unit Tests

- [ ] `cognitoAuthService.login()` - Valid credentials
- [ ] `cognitoAuthService.login()` - Invalid credentials
- [ ] `cognitoAuthService.signup()` - New user
- [ ] `cognitoAuthService.signup()` - Duplicate email
- [ ] `cognitoAuthService.refreshToken()` - Valid token
- [ ] `cognitoAuthService.refreshToken()` - Expired token
- [ ] `cognitoMiddleware.isAuthenticated` - Valid JWT
- [ ] `cognitoMiddleware.isAuthenticated` - Invalid JWT
- [ ] `cognitoMiddleware.isAuthenticated` - Expired JWT

### Integration Tests

- [ ] Full login flow (email → password → token)
- [ ] Token refresh flow
- [ ] Password reset flow
- [ ] Signup + email verification flow
- [ ] Logout flow (token invalidation)
- [ ] Protected route access (with valid token)
- [ ] Protected route rejection (without token)

### E2E Tests

- [ ] User can log in via UI
- [ ] User can sign up via UI
- [ ] User can reset password via UI
- [ ] User sees auth error for expired token
- [ ] User gets automatically refreshed token
- [ ] User can log out via UI

---

## Troubleshooting

### Error: "Cognito not configured"

**Symptoms**: `isAuthenticated` returns 500 error

**Fix**:

```bash
# Verify environment variables
echo $COGNITO_USER_POOL_ID
echo $COGNITO_CLIENT_ID

# If empty, add to .env
COGNITO_USER_POOL_ID=us-east-2_XXXXX
COGNITO_CLIENT_ID=xxxxxxxxxxxxx
```

---

### Error: "Invalid access token"

**Symptoms**: `isAuthenticated` returns 401 error

**Possible Causes**:

1. Token expired (access tokens expire after 1 hour)
2. Token format incorrect (must be `Bearer <token>`)
3. Wrong user pool ID in verification

**Fix**:

```typescript
// Check token expiration
const jwt = require("jsonwebtoken");
const decoded = jwt.decode(accessToken);
console.log("Token expires at:", new Date(decoded.exp * 1000));

// Refresh token if expired
if (Date.now() >= decoded.exp * 1000) {
  await refreshToken(refreshToken);
}
```

---

### Error: "User migration failed"

**Symptoms**: Migration script shows many failures

**Common Issues**:

1. **Missing email**: Skip users without email
2. **Duplicate email**: Cognito enforces unique emails
3. **Invalid org ID**: Check orgProfileId format

**Fix**:

```bash
# Check for duplicate emails
SELECT email, COUNT(*)
FROM users
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1;

# Fix duplicates before migrating
```

---

## Rollback Plan

If something goes wrong:

### Rollback Step 1: Switch Back to Replit Auth

```typescript
// server/routes.ts

// Comment out Cognito auth
// import { isAuthenticated } from './auth/cognitoMiddleware';

// Uncomment Replit auth
import { isAuthenticated } from "./replit_integrations/auth/replitAuth";

// Deploy immediately
```

### Rollback Step 2: Restore Database (if needed)

```bash
# Restore users table from backup
psql $DATABASE_URL < users_backup_20260124.sql
```

### Rollback Step 3: Notify Users

```
Subject: Temporary Authentication Issue Resolved

We experienced a brief authentication issue and have rolled back
to our previous system. No action needed on your end.

Your account and data are safe.
```

---

## Security Considerations

### Token Storage

**✅ DO**:

- Store tokens in httpOnly cookies (server-side)
- Store tokens in localStorage (client-side, acceptable for SPAs)
- Use HTTPS in production

**❌ DON'T**:

- Store tokens in sessionStorage (vulnerable to XSS)
- Pass tokens in query parameters (logged in server logs)
- Store tokens in non-httpOnly cookies (vulnerable to XSS)

### Password Policy

**Enforced by Cognito**:

- Minimum 12 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character

**Additional Recommendations**:

- Encourage use of password managers
- Prompt for password change after 90 days
- Block common passwords (Cognito does this automatically)

---

## Cost Tracking

**Expected Costs**:

| Users | AWS Cognito Cost | Covered by Credits?                  |
| ----- | ---------------- | ------------------------------------ |
| 0-50K | $0/month         | ✅ Free Tier (forever)               |
| 100K  | $275/month       | ✅ AWS Startup credits               |
| 1M    | $5,055/month     | ✅ AWS Startup credits (if $1M tier) |

**When You'll Pay**:

- After exhausting AWS credits ($1K-$1M depending on program)
- After exceeding 50K monthly active users

**Monitoring**:

```bash
# Check monthly active users (MAU)
aws cognito-idp describe-user-pool \
  --user-pool-id $COGNITO_USER_POOL_ID \
  --query 'UserPool.EstimatedNumberOfUsers'
```

---

## Next Steps: Phase 2 (Enterprise SSO)

After Cognito is stable, implement SAML federation:

1. **Add Okta SAML Provider** (Week 1)
2. **Add Azure AD SAML Provider** (Week 1)
3. **Add Google Workspace SAML Provider** (Week 1)
4. **Build "Login with Okta" UI** (Week 2)
5. **Just-in-Time User Provisioning** (Week 2)
6. **Self-Service SSO Configuration** (Week 3)

See `AUTH_STRATEGY_RECOMMENDATION.md` for Phase 2 details.

---

## Appendix A: Manual Cognito Setup

If automated script fails, use AWS Console:

1. Go to https://console.aws.amazon.com/cognito
2. Click "Create user pool"
3. **Step 1 - Authentication providers**:
   - Sign-in options: Email
   - Click Next
4. **Step 2 - Security requirements**:
   - Password policy: Custom
     - Minimum length: 12
     - Require: Uppercase, lowercase, numbers, symbols
   - MFA: Optional
   - Click Next
5. **Step 3 - Sign-up experience**:
   - Self-registration: Disabled (we'll create users via admin)
   - Attributes: Email (required), Given name, Family name
   - Custom attributes:
     - Add "orgProfileId" (String, mutable)
     - Add "role" (String, mutable)
   - Click Next
6. **Step 4 - Message delivery**:
   - Email provider: Send email with Cognito
   - Click Next
7. **Step 5 - Integrate your app**:
   - User pool name: `halogate-production`
   - App client: `halogate-web`
   - Client secret: Don't generate (public client)
   - Auth flows: ALLOW_USER_PASSWORD_AUTH, ALLOW_REFRESH_TOKEN_AUTH
   - Click Next
8. **Step 6 - Review and create**:
   - Review settings
   - Click "Create user pool"

Save the User Pool ID and Client ID for `.env` file.

---

**Last Updated**: 2026-01-24
**Maintained By**: Halogate Engineering Team
**Questions?**: Contact engineering@halogate.io
