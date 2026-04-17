# Tenant Isolation Implementation Guide

A practical guide for developers to implement proper tenant isolation in API routes.

## Quick Start

### 1. Verify Tenant Context Exists

```typescript
import { TenantContext } from "./tenantSecurity";

app.get("/api/my-data", isAuthenticated, async (req, res) => {
  const ctx = req.tenantContext as TenantContext | undefined;
  
  // Always check if context exists
  if (!ctx) {
    return res.status(401).json({ error: "Tenant context required" });
  }
  
  // Use context for authorization and scoping
  // ...
});
```

### 2. Scope Database Queries

```typescript
import { scopeQueryToTenant, filterResultsByTenant } from "./tenantSecurity";

app.get("/api/my-org/policies", async (req, res) => {
  const ctx = req.tenantContext as TenantContext;
  
  // Scope query to user's organization
  const query = { status: "active" };
  const scopedQuery = scopeQueryToTenant(ctx, query);
  
  const policies = await db.select().from(policies).where(scopedQuery);
  
  // Additional safety filter
  const filtered = filterResultsByTenant(ctx, policies);
  
  res.json(filtered);
});
```

### 3. Verify Organization Access

```typescript
import { requireOrgOwnership } from "./tenantSecurity";

// Use requireOrgOwnership() middleware for routes with org ID in path
app.get(
  "/api/orgs/:orgId/settings",
  isAuthenticated,
  requireOrgOwnership((req) => req.params.orgId),
  async (req, res) => {
    const ctx = req.tenantContext;
    // Handler now guaranteed context matches request org
  }
);
```

## Common Patterns

### Pattern 1: Organization-Scoped Endpoint

For endpoints like `/api/orgs/:orgId/resource`:

```typescript
app.get(
  "/api/orgs/:orgId/policies",
  isAuthenticated,
  requireOrgOwnership((req) => req.params.orgId),
  async (req, res) => {
    const ctx = req.tenantContext as TenantContext;
    
    const query = { status: "active" };
    const scopedQuery = scopeQueryToTenant(ctx, query);
    
    const policies = await db.query(scopedQuery);
    res.json(filterResultsByTenant(ctx, policies));
  }
);
```

### Pattern 2: User's Own Organization

For endpoints like `/api/my-org/resource`:

```typescript
app.get(
  "/api/my-org/dashboard",
  isAuthenticated,
  requireOrgMembership(),
  async (req, res) => {
    const ctx = req.tenantContext as TenantContext;
    
    // User guaranteed to have organization
    const orgId = ctx.orgProfileId;
    
    const data = await db.query({
      orgProfileId: orgId,
      // ... other filters
    });
    
    res.json(data);
  }
);
```

### Pattern 3: Multi-Org Admin (Platform Admin Only)

For endpoints that platform admins use to manage multiple organizations:

```typescript
app.get(
  "/api/admin/orgs/:targetOrgId/health",
  isAuthenticated,
  requirePlatformRole("halogate_admin"),
  async (req, res) => {
    const ctx = req.tenantContext as TenantContext;
    const targetOrgId = req.params.targetOrgId;
    
    // For platform admins, MUST specify target org in queries
    if (!ctx.isPlatformAdmin) {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    const health = await db.query({
      orgProfileId: targetOrgId,
      // ...
    });
    
    res.json(health);
  }
);
```

### Pattern 4: Bulk Operations with Tenant Safety

```typescript
app.post(
  "/api/policies/bulk-update",
  isAuthenticated,
  async (req, res) => {
    const ctx = req.tenantContext as TenantContext;
    const { updates } = req.body;
    
    // Validate all updates belong to user's tenant
    const validated = updates.filter(update => 
      validateOrgAccess(ctx, update.orgId)
    );
    
    if (validated.length !== updates.length) {
      return res.status(403).json({ 
        error: "Cannot update policies outside your organization" 
      });
    }
    
    const results = await applyUpdates(ctx, validated);
    res.json(results);
  }
);
```

### Pattern 5: Filtering Results (Safety Net)

```typescript
app.get(
  "/api/search",
  isAuthenticated,
  async (req, res) => {
    const ctx = req.tenantContext as TenantContext;
    const { query } = req.query;
    
    // Search across system but filter to tenant
    const allResults = await globalSearch(query);
    const filtered = filterResultsByTenant(ctx, allResults);
    
    res.json(filtered);
  }
);
```

## Implementation Checklist

### For Each Route Handler

- [ ] Route marked with `isAuthenticated` middleware?
- [ ] Tenant context verified at start of handler?
- [ ] Database queries scoped with `scopeQueryToTenant()`?
- [ ] Results filtered with `filterResultsByTenant()`?
- [ ] Organization access verified if org ID in request?
- [ ] Error messages don't leak org/user info?
- [ ] Logging includes tenant context?
- [ ] Tests verify tenant isolation?

### For Route Registration

- [ ] Public routes have `/api/public` prefix or are in PUBLIC_ENDPOINTS list?
- [ ] Admin routes have `/api/admin/` or `/api/platform/` prefix?
- [ ] All data routes have `isAuthenticated` middleware?
- [ ] Routes accessing org data have org ownership verification?
- [ ] Platform routes have `requirePlatformRole()` check?

### For Testing

- [ ] Test that user can only see their own data?
- [ ] Test that org ID mismatches are denied?
- [ ] Test that platform admin can access target org?
- [ ] Test that tenant context is logged?
- [ ] Test error cases without context?

## Error Handling

### Missing Tenant Context

```typescript
app.get("/api/data", async (req, res) => {
  const ctx = req.tenantContext as TenantContext | undefined;
  
  if (!ctx) {
    // Log for security audit
    logger.error("[Security] Missing tenant context on authenticated route", {
      path: req.path,
      userId: (req.user as any)?.claims?.sub,
    });
    
    return res.status(401).json({ 
      error: "Authentication required" 
    });
  }
  
  // Continue with request
});
```

### Organization Mismatch

```typescript
app.post("/api/orgs/:orgId/data", async (req, res) => {
  const ctx = req.tenantContext as TenantContext;
  const requestedOrgId = req.params.orgId;
  
  if (!validateOrgAccess(ctx, requestedOrgId)) {
    // Log attempt for audit
    auditTenantAccess(
      ctx,
      "UNAUTHORIZED_ORG_ACCESS",
      "organization",
      requestedOrgId,
      false,
      "User attempted to access different organization"
    );
    
    return res.status(403).json({ 
      error: "Access denied to this organization" 
    });
  }
  
  // Continue with request
});
```

### Empty Results After Filtering

```typescript
app.get("/api/search", async (req, res) => {
  const ctx = req.tenantContext as TenantContext;
  
  // Search might return results from other tenants
  const allResults = await search(req.query.q);
  const filtered = filterResultsByTenant(ctx, allResults);
  
  // This is normal - user's tenant just has no matches
  res.json({
    results: filtered,
    filtered: allResults.length !== filtered.length
  });
});
```

## Performance Considerations

### Query Optimization

```typescript
// GOOD: Scope query at database level
const scopedQuery = scopeQueryToTenant(ctx, {
  status: "active",
  // ...
});
const results = await db.query(scopedQuery);

// AVOID: Fetching all data then filtering
const allResults = await db.query({ status: "active" });
const filtered = filterResultsByTenant(ctx, allResults);
```

### Batch Operations

```typescript
// GOOD: Validate all items belong to tenant first
app.post("/api/bulk-operation", async (req, res) => {
  const ctx = req.tenantContext as TenantContext;
  const items = req.body.items;
  
  // Validate all items before processing
  const valid = items.every(item => 
    validateOrgAccess(ctx, item.orgId)
  );
  
  if (!valid) {
    return res.status(403).json({ error: "Invalid items" });
  }
  
  // Process in batch
  const results = await bulkProcess(ctx, items);
  res.json(results);
});
```

## Testing Tenant Isolation

### Unit Test Example

```typescript
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "./app";

describe("Tenant Isolation", () => {
  it("should deny access to other org's data", async () => {
    const user1Token = await login("user1@org1.com");
    const user2Token = await login("user2@org2.com");
    
    // User 1 creates policy
    const policy = await request(app)
      .post("/api/policies")
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ name: "Test Policy" });
    
    // User 2 should not see User 1's policy
    const response = await request(app)
      .get(`/api/policies/${policy.id}`)
      .set("Authorization", `Bearer ${user2Token}`);
    
    expect(response.status).toBe(403);
    expect(response.body.error).toContain("Access denied");
  });
  
  it("should allow platform admin to access any org with explicit scope", async () => {
    const adminToken = await login("admin@halogate.com");
    
    const response = await request(app)
      .get("/api/admin/orgs/org-123/data")
      .set("Authorization", `Bearer ${adminToken}`);
    
    expect(response.status).toBe(200);
  });
});
```

### Integration Test Example

```typescript
describe("Cross-Tenant Data Leak Prevention", () => {
  it("should not leak data between organizations", async () => {
    // Create two organizations
    const org1 = await createOrg("Org 1");
    const org2 = await createOrg("Org 2");
    
    // Create users in each org
    const user1 = await createUser(org1);
    const user2 = await createUser(org2);
    
    // Create sensitive data in org 1
    const policy = await createPolicy(org1, {
      name: "Sensitive Policy"
    });
    
    // User 2 should NOT be able to access org 1's policy
    const searchResults = await search("Sensitive Policy", user2Token);
    expect(searchResults).not.toContain(policy.id);
  });
});
```

## Common Mistakes to Avoid

### ❌ Mistake 1: Trusting Client-Provided Org ID

```typescript
// WRONG - Client can modify orgId
app.get("/api/orgs/:orgId/data", async (req, res) => {
  const orgId = req.params.orgId; // Trusting client
  const data = await db.query({ orgId });
  res.json(data);
});

// CORRECT - Use tenant context
app.get("/api/my-org/data", async (req, res) => {
  const ctx = req.tenantContext as TenantContext;
  const data = await db.query({ orgId: ctx.orgProfileId });
  res.json(data);
});
```

### ❌ Mistake 2: Forgetting to Filter Results

```typescript
// WRONG - Might return other org's data
app.get("/api/search", async (req, res) => {
  const results = await globalSearch(req.query.q);
  res.json(results); // Could contain cross-tenant data
});

// CORRECT - Always filter
app.get("/api/search", async (req, res) => {
  const ctx = req.tenantContext as TenantContext;
  const results = await globalSearch(req.query.q);
  const filtered = filterResultsByTenant(ctx, results);
  res.json(filtered);
});
```

### ❌ Mistake 3: Skipping Tenant Context Verification

```typescript
// WRONG - No verification
app.post("/api/data", async (req, res) => {
  // Assuming tenantContextMiddleware worked...
  const orgId = req.tenantContext.orgProfileId; // Could be undefined
  // ...
});

// CORRECT - Always verify
app.post("/api/data", async (req, res) => {
  const ctx = req.tenantContext as TenantContext | undefined;
  if (!ctx) {
    return res.status(401).json({ error: "Auth required" });
  }
  const orgId = ctx.orgProfileId;
  // ...
});
```

### ❌ Mistake 4: Leaking Info in Error Messages

```typescript
// WRONG - Reveals internal structure
res.status(500).json({ 
  error: "User 123 in org abc-def has no policies" 
});

// CORRECT - Generic error
res.status(500).json({ 
  error: "Unable to retrieve policies" 
});
```

## Migration Strategy

### Phase 1: Audit (Current)
- Review routes by category
- Identify missing scoping
- Document findings

### Phase 2: Critical Routes (Week 1-2)
- Implement scoping on high-value routes
- Add tests
- Monitor for issues

### Phase 3: High Priority Routes (Week 2-4)
- Implement on remaining data routes
- Add comprehensive tests
- Full coverage

### Phase 4: Hardening (Week 4+)
- Add advanced checks
- Performance optimization
- Incident response procedures

## Support & Questions

### Issue: "Tenant context undefined"

**Debug Steps:**
1. Check user is authenticated: `console.log(req.user)`
2. Check middleware order: tenantContextMiddleware must be after auth
3. Check database user record exists
4. Check user has orgProfileId assigned

### Issue: "filterResultsByTenant reducing results unexpectedly"

**Check:**
1. Verify orgProfileId field exists on all results
2. Verify orgProfileId matches user's org
3. Check for type mismatches (string vs number)

### Issue: "Tests failing with tenant context errors"

**Solution:**
1. Mock tenantContext in test setup
2. Create test helper to set context
3. Use test fixtures with proper org assignment

---

For detailed architecture documentation, see [TENANT_ISOLATION_ENHANCEMENT.md](./TENANT_ISOLATION_ENHANCEMENT.md)
