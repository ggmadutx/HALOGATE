# Security Fix Implementation Checklist

**Target Completion:** Before customer onboarding (14 days)
**Estimated Time:** 2-3 hours for critical fixes
**Priority:** CRITICAL

---

## Pre-Implementation

- [ ] Engineering lead reviews EXECUTIVE_SUMMARY_AUTH_AUDIT.md
- [ ] CTO/Security approves fixes
- [ ] Engineering team allocated 2-3 hours for implementation
- [ ] Backup current codebase
- [ ] Create feature branch: `security/auth-fixes-jan-2026`

---

## Critical Fixes (Priority 1 - Day 1)

### Fix #1: requireRole Middleware Authentication Check

**Time:** 30 minutes
**File:** `server/routes.ts` (line ~450)

- [ ] Read current `requireRole` function implementation
- [ ] Add `req.isAuthenticated()` check at function start
- [ ] Add user status validation (deactivated/suspended check)
- [ ] Update error messages for clarity
- [ ] Save file

**Test:**

```bash
# Test 1: Unauthenticated access blocked
curl http://localhost:5000/api/policies
# Expected: 401 Unauthorized - authentication required

# Test 2: Deactivated user blocked
# 1. Deactivate test user in database
# 2. Try to access with their session
# Expected: 403 Account access denied
```

- [ ] Test #1 passed
- [ ] Test #2 passed

---

### Fix #2: requirePlatformRole Middleware Authentication Check

**Time:** 15 minutes
**File:** `server/routes.ts` (line ~472)

- [ ] Read current `requirePlatformRole` function implementation
- [ ] Add `req.isAuthenticated()` check at function start
- [ ] Add user status validation (deactivated/suspended check)
- [ ] Update error messages for clarity
- [ ] Save file

**Test:**

```bash
# Test platform endpoint requires auth
curl http://localhost:5000/api/platform/tenants
# Expected: 401 Unauthorized
```

- [ ] Test passed

---

### Fix #3: Create Tier Validation Middleware

**Time:** 15 minutes
**File:** NEW - `server/middleware/tierValidation.ts`

- [ ] Create new file `server/middleware/tierValidation.ts`
- [ ] Copy content from provided tierValidation.ts file
- [ ] Verify imports are correct
- [ ] Save file

**Content:**

```typescript
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { getOrCreateSubscription } from "../entitlements";
import {
  isRoleAvailableForTier,
  getMinimumTierForRole,
  type SubscriptionTier,
  type UserRole,
} from "@shared/schema";

export function requireTierForRole(): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const dbUser = (req as any).dbUser;
    if (!dbUser?.role || !dbUser?.orgProfileId) {
      return next();
    }
    if (dbUser.role === "halogate_admin" || dbUser.role === "halogate_support") {
      return next();
    }
    try {
      const subscription = await getOrCreateSubscription(dbUser.orgProfileId);
      const tier = subscription.tier as SubscriptionTier;
      const userRole = dbUser.role as UserRole;
      if (!isRoleAvailableForTier(userRole, tier)) {
        return res.status(403).json({
          error: "Feature not available",
          message: `Your role (${userRole}) requires ${getMinimumTierForRole(userRole)} tier or higher. Current tier: ${tier}`,
          upgradeRequired: true,
          currentTier: tier,
          minimumTier: getMinimumTierForRole(userRole),
          upgradeUrl: "/billing/upgrade",
        });
      }
      next();
    } catch (error) {
      console.error("[TierValidation] Error validating tier for role:", error);
      next();
    }
  };
}
```

- [ ] File created
- [ ] No TypeScript errors

---

### Fix #4: Apply Tier Validation Globally

**Time:** 15 minutes
**File:** `server/index.ts` (line ~142)

- [ ] Find the `registerRoutes` call in `server/index.ts`
- [ ] Move `app.use(globalTenantIsolationMiddleware)` BEFORE `registerRoutes`
- [ ] Add tier validation import and middleware AFTER `registerRoutes`

**Before:**

```typescript
await registerRoutes(httpServer, app);
app.use(globalTenantIsolationMiddleware);
```

**After:**

```typescript
app.use(globalTenantIsolationMiddleware);
await registerRoutes(httpServer, app);

const { requireTierForRole } = await import("./middleware/tierValidation");
app.use("/api/*", requireTierForRole());
```

**Test:**

```bash
# Test tier validation blocks incorrect role-tier combo
# 1. Create user with DPO role on Essentials tier
# 2. Try to access any API endpoint
# Expected: 403 Feature not available - DPO requires starter tier
```

- [ ] Code updated
- [ ] Test passed

---

## Additional Fixes (Priority 2 - Day 2)

### Fix #5: Session Cookie Security

**Time:** 15 minutes
**File:** `server/replit_integrations/auth/replitAuth.ts` (line ~36)

- [ ] Find cookie configuration in `getSession()` function
- [ ] Update secure flag to be production-only
- [ ] Add sameSite attribute
- [ ] Add domain configuration

**Before:**

```typescript
cookie: {
  httpOnly: true,
  secure: true,
  maxAge: sessionTtl,
}
```

**After:**

```typescript
cookie: {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: sessionTtl,
  domain: process.env.COOKIE_DOMAIN,
}
```

**Test:**

```bash
# In development: cookies work without HTTPS
# In production: cookies require HTTPS
# Check browser dev tools for sameSite: lax
```

- [ ] Code updated
- [ ] Development works without HTTPS
- [ ] Production requires HTTPS (verify in staging)

---

### Fix #6: Secure Capacity Endpoints

**Time:** 30 minutes
**File:** `server/routes.ts` (lines ~1578-1608)

- [ ] Find capacity endpoints (circuit-breakers, tenant-isolation, sla-compliance, load-tests)
- [ ] Add `isAuthenticated` middleware to each
- [ ] Add `requirePlatformRole("halogate_admin")` to each

**Example:**

```typescript
// Before
app.get("/api/capacity/circuit-breakers", async (req, res) => {

// After
app.get("/api/capacity/circuit-breakers", isAuthenticated, requirePlatformRole("halogate_admin"), async (req, res) => {
```

- [ ] `/api/capacity/circuit-breakers` secured
- [ ] `/api/capacity/tenant-isolation` secured
- [ ] `/api/capacity/sla-compliance` secured
- [ ] `/api/capacity/load-tests` secured

**Test:**

```bash
# Test non-admin cannot access
curl http://localhost:5000/api/capacity/circuit-breakers
# Expected: 401 or 403
```

- [ ] All tests passed

---

## Testing Phase

### Unit Tests

- [ ] Authentication middleware tests pass
- [ ] Role validation tests pass
- [ ] Tier validation tests pass
- [ ] Session management tests pass

### Integration Tests

- [ ] Login flow works
- [ ] Logout flow works
- [ ] Deactivated users blocked
- [ ] Suspended users blocked
- [ ] Tier validation works
- [ ] Role-based access works
- [ ] CSRF protection works

### Manual Testing

- [ ] Create test users for each role
- [ ] Test each role against their allowed endpoints
- [ ] Test tier restrictions
- [ ] Test deactivation workflow
- [ ] Test session timeout
- [ ] Test CSRF protection

---

## Code Review

- [ ] Engineering lead reviews changes
- [ ] Security checklist verified
- [ ] No hardcoded credentials
- [ ] Error messages don't leak sensitive info
- [ ] All tests passing
- [ ] TypeScript compilation successful
- [ ] No console errors in browser

---

## Deployment to Staging

- [ ] Create pull request with fixes
- [ ] PR approved by 2+ engineers
- [ ] Deploy to staging environment
- [ ] Run full test suite on staging
- [ ] Manual QA on staging
- [ ] Performance testing (ensure no slowdown)
- [ ] No errors in logs

---

## Production Deployment

### Pre-Deploy

- [ ] All staging tests passed
- [ ] Rollback plan documented
- [ ] Team notified of deployment
- [ ] Maintenance window scheduled (if needed)
- [ ] Database backup completed

### Deploy

- [ ] Deploy code to production
- [ ] Verify deployment successful
- [ ] Run smoke tests
- [ ] Monitor error rates
- [ ] Monitor authentication success rate
- [ ] Check for any 403/401 spikes

### Post-Deploy (First 24 hours)

- [ ] Monitor error logs continuously
- [ ] Check authentication success rate
- [ ] Verify no legitimate users blocked
- [ ] Review security logs
- [ ] Check tier validation blocking correctly
- [ ] No performance degradation

---

## Documentation Updates

- [ ] Update API documentation with new error codes
- [ ] Document tier-to-role requirements
- [ ] Update security runbook
- [ ] Update SOC 2 documentation
- [ ] Update customer security questionnaire
- [ ] Update internal security wiki

---

## Compliance Updates

- [ ] Update SOC 2 audit materials
- [ ] Update ISO 27001 documentation
- [ ] Update security policy documents
- [ ] Notify compliance team of changes
- [ ] Schedule security review meeting

---

## Post-Implementation Review

- [ ] All critical fixes implemented
- [ ] All tests passing
- [ ] Production deployment successful
- [ ] No customer complaints
- [ ] Performance metrics normal
- [ ] Security monitoring active

### Metrics to Monitor

- [ ] Authentication success rate: >99%
- [ ] Authorization error rate: <1%
- [ ] Session timeout rate: expected baseline
- [ ] API response times: no degradation
- [ ] Error rate: no increase

---

## Sign-Off

### Engineering

- [ ] Engineering Lead: ********\_******** Date: **\_\_\_**
- [ ] Developer: ********\_******** Date: **\_\_\_**
- [ ] QA Engineer: ********\_******** Date: **\_\_\_**

### Security

- [ ] Security Lead: ********\_******** Date: **\_\_\_**
- [ ] CTO: ********\_******** Date: **\_\_\_**

### Compliance

- [ ] Compliance Officer: ********\_******** Date: **\_\_\_**

---

## Rollback Procedure (If Needed)

1. **Identify Issue** (within 15 minutes)
   - [ ] Monitor detects authentication failures >5%
   - [ ] Legitimate users being blocked
   - [ ] Performance degradation

2. **Execute Rollback** (within 5 minutes)

   ```bash
   git revert <commit-hash>
   npm run build
   pm2 restart all
   ```

3. **Verify Rollback**
   - [ ] Authentication working normally
   - [ ] No users blocked incorrectly
   - [ ] Performance normal

4. **Communicate**
   - [ ] Notify team of rollback
   - [ ] Update status page (if applicable)
   - [ ] Schedule post-mortem

5. **Fix & Re-deploy**
   - [ ] Identify root cause
   - [ ] Fix issue
   - [ ] Test thoroughly
   - [ ] Re-deploy with caution

---

## Success Criteria

✅ **All critical fixes implemented**
✅ **All tests passing**
✅ **No authentication bypass possible**
✅ **Tier validation enforced**
✅ **Deactivated users blocked**
✅ **Production deployment successful**
✅ **Zero customer complaints**
✅ **SOC 2 compliant**

---

**Checklist Created:** January 17, 2026
**Target Completion:** Before customer onboarding
**Status:** READY FOR IMPLEMENTATION
