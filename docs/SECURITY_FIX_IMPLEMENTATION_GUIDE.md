# Security Fix Implementation Guide

## Quick Start (Critical Fixes Only - 2-3 Hours)

### Step 1: Apply Authentication Bypass Fixes (30 minutes)

**File:** `/home/runner/workspace/server/routes.ts`

Find the `requireRole` function (around line 450) and replace it with:

```typescript
function requireRole(...allowedRoles: string[]): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    // CRITICAL SECURITY FIX: Verify authentication first before role checks
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized - authentication required" });
    }

    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized - invalid session" });
    }

    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }

    // CRITICAL SECURITY FIX: Block deactivated or suspended users
    if (dbUser.status === "deactivated" || dbUser.status === "suspended") {
      return res.status(403).json({
        error: "Account access denied",
        message:
          "Your account has been deactivated. Please contact your organization administrator.",
      });
    }

    const userRole = dbUser.role || "viewer";
    const isSuperuser = userRole === "halogate_admin";
    if (!isSuperuser && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient permissions" });
    }
    (req as any).dbUser = dbUser;
    next();
  };
}
```

Find the `requirePlatformRole` function (around line 472) and add the same fixes.

### Step 2: Create Tier Validation Middleware (30 minutes)

**Create new file:** `/home/runner/workspace/server/middleware/tierValidation.ts`

Copy the content from the file that was just created or use this:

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

### Step 3: Apply Tier Validation Globally (15 minutes)

**File:** `/home/runner/workspace/server/index.ts`

Find this section (around line 142):

```typescript
(async () => {
  await registerRoutes(httpServer, app);

  // Apply global tenant isolation middleware after auth is set up
  app.use(globalTenantIsolationMiddleware);
```

**Replace with:**

```typescript
(async () => {
  // CRITICAL SECURITY FIX: Apply tenant isolation BEFORE routes
  app.use(globalTenantIsolationMiddleware);

  await registerRoutes(httpServer, app);

  // CRITICAL SECURITY FIX: Apply tier validation to all API routes
  const { requireTierForRole } = await import("./middleware/tierValidation");
  app.use("/api/*", requireTierForRole());
```

### Step 4: Fix Session Cookie Configuration (15 minutes)

**File:** `/home/runner/workspace/server/replit_integrations/auth/replitAuth.ts`

Find the cookie configuration (around line 36):

```typescript
cookie: {
  httpOnly: true,
  secure: true,
  maxAge: sessionTtl,
}
```

**Replace with:**

```typescript
cookie: {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // Only HTTPS in production
  sameSite: 'lax', // CSRF protection
  maxAge: sessionTtl,
  domain: process.env.COOKIE_DOMAIN, // Explicit domain control
}
```

### Step 5: Secure Internal Metrics Endpoints (30 minutes)

**File:** `/home/runner/workspace/server/routes.ts`

Find these endpoints (around lines 1578-1608) and add authentication:

```typescript
// BEFORE (VULNERABLE):
app.get("/api/capacity/circuit-breakers", async (req: Request, res: Response) => {

// AFTER (SECURE):
app.get("/api/capacity/circuit-breakers", isAuthenticated, requirePlatformRole("halogate_admin"), async (req: Request, res: Response) => {
```

Apply to all 4 capacity endpoints:

- `/api/capacity/circuit-breakers`
- `/api/capacity/tenant-isolation`
- `/api/capacity/sla-compliance`
- `/api/capacity/load-tests`

---

## Testing the Fixes (30 minutes)

### Test 1: Authentication Bypass Protection

```bash
# Try to access protected endpoint without authentication
curl http://localhost:5000/api/policies

# Expected: 401 Unauthorized - authentication required
```

### Test 2: Deactivated User Blocking

```bash
# 1. Login as admin
# 2. Deactivate a user in database:
psql $DATABASE_URL -c "UPDATE users SET status='deactivated' WHERE email='test@example.com'"

# 3. Try to access with that user's session
# Expected: 403 Account access denied
```

### Test 3: Tier Validation

```bash
# 1. Create user with 'dpo' role on 'essentials' tier
# 2. Try to access any API endpoint
# Expected: 403 Feature not available - DPO requires starter tier or higher
```

### Test 4: Session Cookie Security

```bash
# Check cookie flags in browser dev tools:
# - httpOnly: true
# - secure: true (in production only)
# - sameSite: lax
```

### Test 5: Platform Endpoints Protection

```bash
# Try to access capacity metrics without platform admin role
curl http://localhost:5000/api/capacity/circuit-breakers

# Expected: 401 or 403 (depends if authenticated)
```

---

## Verification Checklist

- [ ] `requireRole` middleware checks `req.isAuthenticated()` first
- [ ] `requireRole` middleware checks user status (deactivated/suspended)
- [ ] `requirePlatformRole` middleware has same fixes as `requireRole`
- [ ] Tier validation middleware created and working
- [ ] Tier validation applied globally to `/api/*` routes
- [ ] Tenant isolation middleware applied BEFORE routes
- [ ] Session cookies have correct flags (httpOnly, secure in prod, sameSite)
- [ ] Capacity metrics endpoints require platform admin auth
- [ ] All tests pass

---

## Deployment Checklist

### Pre-Deployment

- [ ] All critical fixes applied
- [ ] All tests pass
- [ ] Code review completed
- [ ] Security team sign-off

### Deployment Steps

1. [ ] Deploy to staging environment
2. [ ] Run full security test suite
3. [ ] Verify deactivated users cannot access system
4. [ ] Verify tier validation blocks incorrect role-tier combinations
5. [ ] Test authentication bypass scenarios
6. [ ] Deploy to production during maintenance window
7. [ ] Monitor error logs for 24 hours
8. [ ] Verify no authentication failures for legitimate users

### Post-Deployment

- [ ] Monitor authentication success rate
- [ ] Check for tier validation errors
- [ ] Review security logs for any bypass attempts
- [ ] Update SOC 2 documentation
- [ ] Update security runbooks

---

## Rollback Plan

If issues occur after deployment:

1. **Immediate:** Monitor error rates and user reports
2. **Within 15 minutes:** If authentication fails >5%, rollback
3. **Rollback steps:**
   ```bash
   git revert <commit-hash>
   npm run build
   pm2 restart all
   ```
4. **Communication:** Notify users of temporary access issues
5. **Investigation:** Review logs to identify root cause
6. **Re-deployment:** Fix issues and re-test before next deploy

---

## Timeline

### Day 1 (Today)

- [x] Security audit completed
- [ ] Critical fixes implemented (requireRole, requirePlatformRole)
- [ ] Tier validation middleware created
- [ ] Initial testing

### Day 2

- [ ] Session cookie fixes
- [ ] Capacity endpoint protection
- [ ] Full test suite run
- [ ] Code review

### Day 3

- [ ] Deploy to staging
- [ ] Penetration testing
- [ ] Documentation updates
- [ ] Deploy to production

---

## Support Contacts

- **Security Issues:** security@halogate.com
- **Engineering Lead:** engineering@halogate.com
- **On-Call Engineer:** Use PagerDuty escalation

---

## Additional Resources

- Full audit report: `SECURITY_AUDIT_REPORT.md`
- Patch file: `SECURITY_FIXES.patch`
- Tier validation middleware: `server/middleware/tierValidation.ts`
