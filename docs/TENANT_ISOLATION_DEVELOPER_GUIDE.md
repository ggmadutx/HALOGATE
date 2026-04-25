# Tenant Isolation - Developer Quick Reference Guide

**Date**: January 17, 2026
**Purpose**: Quick reference for implementing tenant isolation in new features
**Security Priority**: CRITICAL

---

## 🎯 Core Principle

**NEVER trust user-provided orgProfileId. ALWAYS get it from authenticated session.**

---

## ✅ Checklist for New Features

When adding any new feature that stores customer data:

- [ ] Add `orgProfileId` column to database table
- [ ] Add `orgProfileId` index for query performance
- [ ] Filter all SELECT queries by `orgProfileId`
- [ ] Get `orgProfileId` from authenticated user session (NOT query parameters)
- [ ] Validate resource ownership on direct ID access
- [ ] Support platform admin access (orgProfileId = undefined)
- [ ] Add tenant isolation tests
- [ ] Document security assumptions

---

## 📋 Step-by-Step Implementation

### Step 1: Database Schema

```typescript
// shared/schema.ts

export const myNewTable = pgTable(
  "my_new_table",
  {
    id: varchar("id").primaryKey(),

    // ✅ REQUIRED: Add orgProfileId column
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id, { onDelete: "cascade" })
      .notNull(),

    // ... other fields

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    // ✅ REQUIRED: Add index for performance
    orgProfileIdIdx: index("my_new_table_org_profile_id_idx").on(table.orgProfileId),
  }),
);
```

### Step 2: Storage Methods

```typescript
// server/storage.ts

class Storage {
  // ✅ GET ALL - Filter by orgProfileId
  async getMyResources(orgProfileId?: string): Promise<MyResource[]> {
    if (orgProfileId) {
      return db.select().from(myNewTable).where(eq(myNewTable.orgProfileId, orgProfileId));
    }

    // ✅ Platform admin: no filter
    console.warn("[Security] getMyResources() called without orgProfileId");
    return db.select().from(myNewTable);
  }

  // ✅ GET ONE - Return without filtering (validation in endpoint)
  async getMyResource(id: string): Promise<MyResource | undefined> {
    const [resource] = await db.select().from(myNewTable).where(eq(myNewTable.id, id)).limit(1);

    return resource;
  }

  // ✅ CREATE - Require orgProfileId
  async createMyResource(data: InsertMyResource): Promise<MyResource> {
    if (!data.orgProfileId) {
      throw new Error("orgProfileId is required");
    }

    const [resource] = await db.insert(myNewTable).values(data).returning();

    return resource;
  }
}
```

### Step 3: API Endpoints

```typescript
// server/routes.ts

// ✅ GET ALL - Use authenticated user's orgProfileId
app.get("/api/my-resources", isAuthenticated, async (req, res) => {
  try {
    // ✅ Get orgProfileId from authenticated user
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);
    const orgProfileId = dbUser?.orgProfileId;

    // ✅ Validate organization exists
    if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
      return res.status(403).json({ error: "No organization" });
    }

    // ✅ Get resources with proper filtering
    const resources = await storage.getMyResources(
      req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
    );

    res.json(resources);
  } catch (error) {
    console.error("Error fetching resources:", error);
    res.status(500).json({ error: "Failed to fetch resources" });
  }
});

// ✅ GET ONE - Validate ownership
app.get("/api/my-resources/:id", isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Get authenticated user's org
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);
    const userOrgId = dbUser?.orgProfileId;

    // ✅ Get resource
    const resource = await storage.getMyResource(id);

    if (!resource) {
      return res.status(404).json({ error: "Resource not found" });
    }

    // ✅ CRITICAL: Validate ownership
    if (
      String(resource.orgProfileId) !== String(userOrgId) &&
      !req.tenantContext?.isPlatformAdmin
    ) {
      console.warn(
        `[Security] Cross-tenant access attempt: ` +
          `user org ${userOrgId} tried to access resource ${id} ` +
          `from org ${resource.orgProfileId}`,
      );
      return res.status(403).json({ error: "Access denied" });
    }

    res.json(resource);
  } catch (error) {
    console.error("Error fetching resource:", error);
    res.status(500).json({ error: "Failed to fetch resource" });
  }
});

// ✅ CREATE - Use authenticated user's orgProfileId
app.post("/api/my-resources", isAuthenticated, async (req, res) => {
  try {
    // ✅ Get orgProfileId from authenticated user
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);
    const orgProfileId = dbUser?.orgProfileId;

    if (!orgProfileId) {
      return res.status(403).json({ error: "No organization" });
    }

    // ✅ Add orgProfileId to request body
    const resource = await storage.createMyResource({
      ...req.body,
      orgProfileId, // ✅ From session, not user input
    });

    res.status(201).json(resource);
  } catch (error) {
    console.error("Error creating resource:", error);
    res.status(500).json({ error: "Failed to create resource" });
  }
});

// ✅ UPDATE - Validate ownership first
app.patch("/api/my-resources/:id", isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Get authenticated user's org
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);
    const userOrgId = dbUser?.orgProfileId;

    // ✅ Get existing resource
    const existing = await storage.getMyResource(id);

    if (!existing) {
      return res.status(404).json({ error: "Resource not found" });
    }

    // ✅ Validate ownership before update
    if (
      String(existing.orgProfileId) !== String(userOrgId) &&
      !req.tenantContext?.isPlatformAdmin
    ) {
      console.warn(`[Security] Cross-tenant update attempt`);
      return res.status(403).json({ error: "Access denied" });
    }

    // ✅ Update (don't allow orgProfileId change)
    const updated = await storage.updateMyResource(id, {
      ...req.body,
      orgProfileId: existing.orgProfileId, // ✅ Keep original
    });

    res.json(updated);
  } catch (error) {
    console.error("Error updating resource:", error);
    res.status(500).json({ error: "Failed to update resource" });
  }
});
```

---

## ❌ Common Mistakes to Avoid

### Mistake 1: Trusting Query Parameters

```typescript
// ❌ WRONG - Security vulnerability!
app.get("/api/my-resources", isAuthenticated, async (req, res) => {
  const orgProfileId = req.query.orgProfileId as string; // ❌ User-controlled!
  const resources = await storage.getMyResources(orgProfileId);
  res.json(resources);
});

// ✅ CORRECT - Get from authenticated session
app.get("/api/my-resources", isAuthenticated, async (req, res) => {
  const user = req.user as any;
  const dbUser = await storage.getUser(user?.claims?.sub);
  const orgProfileId = dbUser?.orgProfileId; // ✅ From session
  const resources = await storage.getMyResources(orgProfileId);
  res.json(resources);
});
```

### Mistake 2: Missing Ownership Validation

```typescript
// ❌ WRONG - No ownership check!
app.get("/api/my-resources/:id", isAuthenticated, async (req, res) => {
  const resource = await storage.getMyResource(req.params.id);
  res.json(resource); // ❌ Returns resource from any org!
});

// ✅ CORRECT - Validate ownership
app.get("/api/my-resources/:id", isAuthenticated, async (req, res) => {
  const resource = await storage.getMyResource(req.params.id);
  const user = req.user as any;
  const dbUser = await storage.getUser(user?.claims?.sub);

  if (resource.orgProfileId !== dbUser.orgProfileId) {
    return res.status(403).json({ error: "Access denied" }); // ✅ Blocked
  }

  res.json(resource);
});
```

### Mistake 3: Missing orgProfileId Column

```typescript
// ❌ WRONG - No tenant isolation!
export const myNewTable = pgTable("my_new_table", {
  id: varchar("id").primaryKey(),
  name: varchar("name"), // ❌ Missing orgProfileId!
});

// ✅ CORRECT - Has orgProfileId
export const myNewTable = pgTable("my_new_table", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id").notNull(), // ✅ Added
  name: varchar("name"),
});
```

### Mistake 4: Missing Index

```typescript
// ❌ WRONG - Poor query performance!
export const myNewTable = pgTable("my_new_table", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id").notNull(),
  // ❌ No index!
});

// ✅ CORRECT - Has index for performance
export const myNewTable = pgTable(
  "my_new_table",
  {
    id: varchar("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("my_new_table_org_idx").on(table.orgProfileId), // ✅ Index
  }),
);
```

### Mistake 5: Allowing orgProfileId Change

```typescript
// ❌ WRONG - User could move resource to another org!
app.patch("/api/my-resources/:id", isAuthenticated, async (req, res) => {
  await storage.updateMyResource(req.params.id, req.body); // ❌ Accepts any field!
});

// ✅ CORRECT - Keep original orgProfileId
app.patch("/api/my-resources/:id", isAuthenticated, async (req, res) => {
  const existing = await storage.getMyResource(req.params.id);
  await storage.updateMyResource(req.params.id, {
    ...req.body,
    orgProfileId: existing.orgProfileId, // ✅ Keep original
  });
});
```

---

## 🧪 Testing Your Implementation

### Test 1: Cross-Tenant Access Prevention

```typescript
it("should prevent Org A from accessing Org B resources", async () => {
  const resourcesA = await storage.getMyResources(orgA.id);
  const resourcesB = await storage.getMyResources(orgB.id);

  const idsA = resourcesA.map((r) => r.id);
  const idsB = resourcesB.map((r) => r.id);

  // ✅ Zero overlap
  const overlap = idsA.filter((id) => idsB.includes(id));
  expect(overlap.length).toBe(0);
});
```

### Test 2: Query Parameter Bypass Prevention

```typescript
it("should NOT trust orgProfileId from query parameter", async () => {
  // Simulate malicious request
  const response = await request(app)
    .get("/api/my-resources?orgProfileId=other-org-id")
    .set("Authorization", `Bearer ${orgAUserToken}`);

  // ✅ Should return only user's org data, not query param org
  const resources = response.body;
  expect(resources.every((r) => r.orgProfileId === orgA.id)).toBe(true);
});
```

### Test 3: Direct ID Access Validation

```typescript
it("should block direct access to other org resources", async () => {
  const response = await request(app)
    .get(`/api/my-resources/${orgBResourceId}`)
    .set("Authorization", `Bearer ${orgAUserToken}`);

  // ✅ Should return 403 Forbidden
  expect(response.status).toBe(403);
  expect(response.body.error).toBe("Access denied");
});
```

### Test 4: Platform Admin Access

```typescript
it("should allow platform admin to see all resources", async () => {
  const allResources = await storage.getMyResources(); // No orgProfileId

  // ✅ Should include resources from multiple orgs
  expect(allResources.some((r) => r.orgProfileId === orgA.id)).toBe(true);
  expect(allResources.some((r) => r.orgProfileId === orgB.id)).toBe(true);
});
```

---

## 📊 Database Migration Template

```sql
-- Migration: Add tenant isolation to my_new_table
-- Date: 2026-01-17

BEGIN;

-- Add orgProfileId column
ALTER TABLE my_new_table
ADD COLUMN IF NOT EXISTS org_profile_id VARCHAR;

-- Add foreign key constraint
ALTER TABLE my_new_table
ADD CONSTRAINT my_new_table_org_profile_id_fk
FOREIGN KEY (org_profile_id)
REFERENCES org_profiles(id)
ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS my_new_table_org_profile_id_idx
ON my_new_table(org_profile_id);

-- Update existing records (if any)
-- IMPORTANT: Replace 'default-org-id' with actual organization ID
UPDATE my_new_table
SET org_profile_id = 'default-org-id'
WHERE org_profile_id IS NULL;

-- Make column NOT NULL after data migration
ALTER TABLE my_new_table
ALTER COLUMN org_profile_id SET NOT NULL;

-- Verify no NULL values remain
SELECT COUNT(*) FROM my_new_table WHERE org_profile_id IS NULL;
-- Should return 0

COMMIT;
```

---

## 🔍 Code Review Checklist

When reviewing PRs for new features:

- [ ] **Schema**: Table has `orgProfileId` column with NOT NULL constraint
- [ ] **Index**: Index exists on `orgProfileId` for query performance
- [ ] **Foreign Key**: FK constraint to `org_profiles(id)` with CASCADE DELETE
- [ ] **Storage GET**: Method accepts optional `orgProfileId` parameter
- [ ] **Storage GET**: Filters query by `orgProfileId` when provided
- [ ] **Storage GET**: Logs warning when called without `orgProfileId`
- [ ] **Endpoint GET ALL**: Gets `orgProfileId` from authenticated user session
- [ ] **Endpoint GET ALL**: NOT from query parameters
- [ ] **Endpoint GET ALL**: Returns 403 if user has no organization
- [ ] **Endpoint GET ONE**: Validates resource ownership before returning
- [ ] **Endpoint GET ONE**: Returns 403 for cross-tenant access
- [ ] **Endpoint GET ONE**: Logs security warning for cross-tenant attempts
- [ ] **Endpoint CREATE**: Gets `orgProfileId` from authenticated user
- [ ] **Endpoint CREATE**: Adds `orgProfileId` to data before insert
- [ ] **Endpoint UPDATE**: Validates ownership before allowing update
- [ ] **Endpoint UPDATE**: Does NOT allow changing `orgProfileId`
- [ ] **Platform Admin**: Supports `undefined` orgProfileId for admin access
- [ ] **Tests**: Tenant isolation tests added
- [ ] **Tests**: Cross-tenant access prevention tested
- [ ] **Tests**: Query parameter bypass tested
- [ ] **Migration**: Database migration script created
- [ ] **Documentation**: Security assumptions documented

---

## 🚨 Security Audit Questions

Before deployment, answer these questions:

1. **Can a user from Org A access Org B's data?** ❌ NO
2. **Is orgProfileId taken from query parameters?** ❌ NO
3. **Is orgProfileId taken from authenticated session?** ✅ YES
4. **Are all SELECT queries filtered by orgProfileId?** ✅ YES
5. **Is resource ownership validated on direct ID access?** ✅ YES
6. **Can a user change a resource's orgProfileId?** ❌ NO
7. **Do platform admins have full access?** ✅ YES
8. **Are cross-tenant access attempts logged?** ✅ YES
9. **Do indexes exist for query performance?** ✅ YES
10. **Are tenant isolation tests passing?** ✅ YES

If any answer is incorrect, **DO NOT DEPLOY** until fixed.

---

## 📞 Need Help?

### Resources

- **Tenant Isolation Tests**: `server/tests/integration/tenant-isolation.test.ts`
- **Example Implementation**: `server/routes.ts` (search for MiCA-DORA endpoints)
- **Security Patterns**: `TENANT_ISOLATION_COMPLETE.md`
- **Audit Report**: `BLOCKCHAIN_AUDIT_FIXES_COMPLETE.md`

### Common Questions

**Q: What if my feature doesn't need tenant isolation?**
A: All customer data MUST be tenant-isolated. Only shared reference data (like compliance frameworks) can skip this.

**Q: Can I use orgProfileId from request body?**
A: Only for CREATE operations, and only after validating the user belongs to that org. For GET/UPDATE, always use authenticated session.

**Q: What about public endpoints?**
A: Public endpoints should either not access tenant data, or require authentication.

**Q: How do I test locally?**
A: Run `npm test server/tests/integration/tenant-isolation.test.ts`

---

## ✅ Success Criteria

Your implementation is complete when:

- ✅ Database schema has `orgProfileId` column and index
- ✅ All queries filter by `orgProfileId`
- ✅ Endpoints get `orgProfileId` from authenticated session
- ✅ Resource ownership validated on direct access
- ✅ Platform admin access supported
- ✅ Tenant isolation tests pass
- ✅ Code review approved
- ✅ Security audit questions answered correctly

---

**Guide Version**: 1.0
**Last Updated**: January 17, 2026
**Created By**: Claude Sonnet 4.5
**Status**: ✅ Production Ready
