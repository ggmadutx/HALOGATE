# TENANT ISOLATION - QUICK FIX REFERENCE

**⏰ CRITICAL: Deploy before first customer onboarding (2 weeks)**

## 🔴 CRITICAL PRIORITY FIXES (Deploy in 1-2 days)

### Fix #1: Policy GET Endpoint Cross-Tenant Access

**File:** `server/routes.ts`
**Line:** 9575-9587
**Issue:** No tenant validation on policy access by ID
**Exploit:** User from Org A can read policies from Org B by guessing policy IDs

**Find and replace:**

```bash
# Find the vulnerable function
grep -n 'app.get("/api/policies/:id"' server/routes.ts

# Lines to replace: 9575-9587
```

**Patch:** See `TENANT_ISOLATION_CODE_FIXES.ts` lines 27-80

---

### Fix #2: Achievements Endpoint Data Leakage

**File:** `server/routes.ts`
**Line:** 38215-38222
**Issue:** Loads DSARs, policies, controls from ALL organizations
**Exploit:** Achievement calculations expose count/metadata of all tenant data

**Find vulnerable queries:**

```bash
grep -n "const dsars = await storage.getDsarRequests()" server/routes.ts
grep -n "const policies = await storage.getPolicies()" server/routes.ts
grep -n "const controlsData = await db.select().from(controls)" server/routes.ts
```

**Patch:** See `TENANT_ISOLATION_CODE_FIXES.ts` lines 95-225

---

### Fix #3: getAllUsers() Exposes All Tenants

**File:** `server/storage.ts`
**Line:** 2058-2060
**Issue:** Returns users from ALL organizations without filtering
**Exploit:** Any query calling getAllUsers() leaks cross-tenant user data

**Find:**

```bash
grep -n "async getAllUsers():" server/storage.ts
```

**Patch:** See `TENANT_ISOLATION_CODE_FIXES.ts` lines 240-270

**Call sites to update:**

```bash
# Find all places that call getAllUsers()
grep -rn "getAllUsers()" server/
```

---

### Fix #4: getAllTrainingProgress() Cross-Tenant Leak

**File:** `server/storage.ts`
**Line:** 2276-2278
**Issue:** Returns training progress from ALL organizations
**Exploit:** Exposes training completion data across tenants

**Find:**

```bash
grep -n "async getAllTrainingProgress():" server/storage.ts
```

**Patch:** See `TENANT_ISOLATION_CODE_FIXES.ts` lines 285-335

---

## 🟠 HIGH PRIORITY FIXES (Deploy in 2-3 days)

### Fix #5: Training Report SQL Injection Risk

**File:** `server/routes.ts`
**Line:** ~40507
**Issue:** Raw SQL with user IDs array (potential SQL injection)

**Find:**

```bash
grep -n "sql\`\${trainingProgress.userId} = ANY" server/routes.ts
```

**Patch:** See `TENANT_ISOLATION_CODE_FIXES.ts` lines 350-385

---

### Fix #6: Policy Deployments Missing Error Handling

**File:** `server/routes.ts`
**Line:** 9515-9520
**Issue:** Silent failure when orgProfile is null

**Find:**

```bash
grep -n "getOrgProfileByUser" server/routes.ts | grep -A5 "library-templates"
```

**Patch:** Add explicit error handling and security logging

---

## 🟡 DOCUMENTATION FIXES (Complete in 1 week)

### Fix #7: Document Intentionally Shared Tables

Add security comments to these endpoints:

```bash
# Consortium threat intel (line ~40553)
grep -n "GET /api/consortium/threats" server/routes.ts

# Certified auditors (line ~40580)
grep -n "GET /api/auditor-cert/auditors" server/routes.ts

# Auditor training modules (line ~40590)
grep -n "GET /api/auditor-cert/training" server/routes.ts
```

**Action:** Add clear comments explaining these are intentionally shared platform-wide.

---

## 📋 TESTING COMMANDS

### Run Tenant Isolation Tests

```bash
# After implementing fixes, run these tests
npm test -- tenant-isolation.test.ts

# Manual penetration testing
curl -H "Authorization: Bearer $ORG_A_TOKEN" \
  http://localhost:5000/api/policies/$ORG_B_POLICY_ID
# Expected: 403 Forbidden

curl -H "Authorization: Bearer $ORG_A_TOKEN" \
  http://localhost:5000/api/user/achievements/check
# Expected: Only Org A data in calculations
```

### Database Query Audit

```bash
# Find all db.select() without .where()
grep -rn "db.select().from" server/ | grep -v ".where"

# Find all storage methods that might lack tenant filtering
grep -rn "storage\.getAll" server/
grep -rn "storage\.get[A-Z]" server/ | grep -v "orgProfileId"
```

---

## 🚀 DEPLOYMENT SEQUENCE

### Phase 1: CRITICAL (Days 1-2)

```bash
# 1. Create feature branch
git checkout -b security/tenant-isolation-fixes

# 2. Apply Fix #1: Policy endpoint
# Edit server/routes.ts line 9575-9587

# 3. Apply Fix #2: Achievements endpoint
# Edit server/routes.ts line 38200-38300

# 4. Apply Fix #3: getAllUsers()
# Edit server/storage.ts line 2058-2060

# 5. Apply Fix #4: getAllTrainingProgress()
# Edit server/storage.ts line 2276-2278

# 6. Run tests
npm test

# 7. Commit and push
git add .
git commit -m "fix(security): critical tenant isolation vulnerabilities

- Add tenant validation to policy GET endpoint (CRITICAL-1)
- Scope achievements queries to tenant (CRITICAL-2)
- Add orgProfileId requirement to getAllUsers (CRITICAL-3)
- Add tenant filtering to getAllTrainingProgress (CRITICAL-4)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

git push origin security/tenant-isolation-fixes

# 8. Create PR for security team review
gh pr create --title "CRITICAL: Tenant Isolation Security Fixes" \
  --body "See CRITICAL_TENANT_ISOLATION_FIXES.md for details"
```

### Phase 2: HIGH (Days 3-4)

```bash
# Apply Fix #5: SQL injection
# Edit server/routes.ts line ~40507

# Apply Fix #6: Error handling
# Edit server/routes.ts line ~9515

git commit -m "fix(security): high priority tenant isolation improvements"
```

### Phase 3: Documentation (Days 5-6)

```bash
# Add security comments to shared endpoints
# Apply Fix #7

git commit -m "docs(security): document intentionally shared data tables"
```

---

## 🔍 VERIFICATION CHECKLIST

After deploying fixes, verify:

- [ ] Policy GET endpoint returns 403 for cross-tenant access
- [ ] Achievements endpoint only queries user's organization data
- [ ] getAllUsers() throws error or filters by orgProfileId
- [ ] Training completion reports use inArray instead of raw SQL
- [ ] All audit logs show tenant context
- [ ] No unfiltered db.select() queries in critical paths
- [ ] Automated tests pass for tenant isolation
- [ ] Manual penetration test blocked cross-tenant access
- [ ] Performance impact acceptable (<5% degradation)
- [ ] Error logs show proper tenant context

---

## 📞 ESCALATION

If you encounter issues during deployment:

1. **Rollback immediately** if error rates spike
2. **Check audit logs** for tenant context violations
3. **Contact security team** if you find additional vulnerabilities
4. **Document any workarounds** needed during deployment

---

## 📚 REFERENCE FILES

- `CRITICAL_TENANT_ISOLATION_FIXES.md` - Full audit report with risk assessment
- `TENANT_ISOLATION_CODE_FIXES.ts` - Complete code patches with examples
- `QUICK_FIX_REFERENCE.md` - This file (quick deployment guide)

---

**Last Updated:** 2026-01-17
**Next Review:** After first customer onboarding
