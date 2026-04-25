---
name: multi-tenant-isolation
description: "MISSION-CRITICAL: Multi-tenant data isolation, cross-tenant prevention, and tenant security enforcement for all Halogate features. Use on EVERY new implementation, build, feature, route, storage function, query, cache operation, background job, or API endpoint. This is the foundational security rule — every piece of data must be scoped to orgProfileId and every access path must enforce tenant boundaries. Failure is a data breach."
---

# Multi-Tenant Isolation Skill

**This is Halogate's #1 mandatory rule. Every developer action must consider tenant isolation.**

## The Rule

> Multi-tenant isolation and data cross-contamination prevention MUST be integrated in EVERY new implementation, build, or add-on. Security and privacy are of utmost importance.
>
> **Core Rule: No Demo Fallbacks.** Services MUST NOT use "demo-public-session" or any default fallback for missing organizational context. If `orgProfileId` is unresolved or null, services MUST throw a hard authorization error (e.g., 403) to prevent silent cross-tenant data leakage. This is enforced at the service boundary (Rule 6).

**If a feature can leak data between tenants, it is a security incident — not a bug.**

## Architecture Overview

Halogate uses a **shared database, shared application** multi-tenancy model with **logical isolation** enforced at every layer:

```
Request → Auth → Tenant Context → Route Handler → Storage Layer → Database
   │         │          │               │              │            │
   │         │          │               │              │            └─ WHERE orgProfileId = ?
   │         │          │               │              └─ withTenantScope() enforced
   │         │          │               └─ req.user.orgProfileId available
   │         │          └─ globalTenantIsolationMiddleware
   │         └─ Replit Auth / Cognito / SAML
   └─ TLS encrypted
```

## Core Files — Know These

| File                                         | Purpose                                                     | Layer      |
| -------------------------------------------- | ----------------------------------------------------------- | ---------- |
| `server/middleware/tenantIsolation.ts`       | Sets tenant context on every authenticated request          | Middleware |
| `server/middleware/crossTenantPrevention.ts` | Validates resource ownership before access                  | Middleware |
| `server/middleware/tenantQueryGuard.ts`      | `withTenantScope()` and `requireTenantContext()` helpers    | Query      |
| `server/globalTenantIsolationMiddleware.ts`  | Global enforcement — blocks requests missing tenant context | Middleware |
| `server/tenantOperations.ts`                 | Noisy neighbor detection, throttling, metrics               | Operations |
| `server/eventBusSecurity.ts`                 | HMAC-signed inter-service events with tenant context        | Events     |
| `server/aws/awsTenantContext.ts`             | AWS service calls scoped to tenant                          | Cloud      |
| `server/aws/awsPortalSegregation.ts`         | Portal-level isolation (Admin/Partner/Main)                 | Portal     |

## The Tenant Identifier: `orgProfileId`

Every tenant-owned record MUST have an `orgProfileId` column that links to the `orgProfiles` table.

```typescript
// Schema pattern — EVERY tenant-scoped table
export const myTable = pgTable("my_table", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(), // ← MANDATORY
  // ... other columns
});
```

**Where `orgProfileId` comes from at runtime:**

```typescript
// In route handlers:
const orgProfileId = req.user?.orgProfileId; // From authenticated session

// In storage functions:
function getItems(orgProfileId: string) {
  return db.select().from(table).where(eq(table.orgProfileId, orgProfileId));
}
```

## Layer-by-Layer Enforcement

### Layer 1: Middleware (Automatic)

The global middleware chain runs on every request:

```
1. tenantIsolationMiddleware
   - Extracts orgProfileId from authenticated user
   - Creates TenantContext object
   - Sets awsTenantContext for cloud service calls
   - Blocks unauthenticated requests (except PUBLIC_ENDPOINTS)

2. globalTenantIsolationMiddleware
   - Enforces that all authenticated, non-public requests have tenant context
   - Logs security events for requests missing context
   - Blocks requests without valid orgProfileId

3. crossTenantPrevention (per-route)
   - validateResourceOwnership() — checks resource belongs to requesting tenant
   - Logs CRITICAL audit event on any cross-tenant attempt
   - Returns 403 Forbidden with no data leakage
```

### Layer 2: Route Handlers (Developer Responsibility)

**Every route handler MUST pass `orgProfileId` to storage functions.**

```typescript
// ✅ CORRECT — orgProfileId scoped
router.get("/api/data-inventory", async (req, res) => {
  const orgProfileId = req.user?.orgProfileId;
  if (!orgProfileId) return res.status(401).json({ error: "No tenant context" });
  const items = await storage.getDataInventory(orgProfileId);
  res.json(items);
});

// ❌ WRONG — no tenant scoping, returns ALL tenants' data
router.get("/api/data-inventory", async (req, res) => {
  const items = await storage.getDataInventory(); // IDOR vulnerability
  res.json(items);
});
```

### Layer 3: Storage Functions (Developer Responsibility)

**Every storage function that reads or writes tenant data MUST include `orgProfileId` in its WHERE clause.**

#### List/Query Operations

```typescript
// ✅ CORRECT
async getDataInventory(orgProfileId: string) {
  return db.select()
    .from(dataInventory)
    .where(eq(dataInventory.orgProfileId, orgProfileId))
    .limit(500);  // Also cap unbounded queries
}

// ❌ WRONG — no tenant filter
async getDataInventory() {
  return db.select().from(dataInventory);  // Returns ALL tenants' data
}
```

#### Get-by-ID Operations (IDOR Prevention)

```typescript
// ✅ CORRECT — double-check: ID belongs to tenant
async getDataInventoryItem(id: number, orgProfileId?: string) {
  if (orgProfileId) {
    const [item] = await db.select()
      .from(dataInventory)
      .where(and(
        eq(dataInventory.id, id),
        eq(dataInventory.orgProfileId, orgProfileId)
      ));
    return item;
  }
  // Admin-only fallback (log warning)
  logger.debug(`getDataInventoryItem called without orgProfileId for id=${id} — admin only`);
  const [item] = await db.select()
    .from(dataInventory)
    .where(eq(dataInventory.id, id));
  return item;
}

// ❌ WRONG — attacker can access any tenant's record by guessing ID
async getDataInventoryItem(id: number) {
  const [item] = await db.select()
    .from(dataInventory)
    .where(eq(dataInventory.id, id));
  return item;
}
```

#### Insert Operations

```typescript
// ✅ CORRECT — orgProfileId set from authenticated user, never from request body
async createItem(orgProfileId: string, data: InsertItem) {
  return db.insert(table).values({
    ...data,
    orgProfileId,  // Always from server-side auth, NEVER from client
  });
}

// ❌ WRONG — orgProfileId from request body (attacker controls it)
async createItem(data: InsertItem) {
  return db.insert(table).values(data);  // Client could set any orgProfileId
}
```

#### Update/Delete Operations

```typescript
// ✅ CORRECT — verify ownership before mutation
async updateItem(id: number, orgProfileId: string, data: Partial<Item>) {
  return db.update(table)
    .set(data)
    .where(and(
      eq(table.id, id),
      eq(table.orgProfileId, orgProfileId)
    ));
}

// ❌ WRONG — no ownership check
async updateItem(id: number, data: Partial<Item>) {
  return db.update(table).set(data).where(eq(table.id, id));
}
```

### Layer 4: Cache Operations

**Cache keys MUST include tenant identifier.**

```typescript
// ✅ CORRECT — tenant-scoped cache key
const cacheKey = `dashboard:stats:${orgProfileId}`;
const cacheKey = `compliance:scores:${orgProfileId}`;
const cacheKey = `vendors:list:${orgProfileId}`;

// ❌ WRONG — shared cache key leaks between tenants
const cacheKey = `dashboard:stats`; // All tenants get same cached data
```

### Layer 5: Background Jobs & Cron

**Background jobs MUST iterate per-tenant, never process globally.**

```typescript
// ✅ CORRECT — process each tenant separately
async function dailyComplianceJob() {
  const orgs = await db.select().from(orgProfiles);
  for (const org of orgs) {
    await processComplianceForOrg(org.id); // Scoped to single org
  }
}

// ❌ WRONG — single global query mixing all tenants
async function dailyComplianceJob() {
  const allItems = await db.select().from(complianceItems); // Mixed data
  // Processing mixed data = cross-contamination risk
}
```

### Layer 6: File Storage & Object Storage

```typescript
// ✅ CORRECT — tenant-prefixed storage paths
const storagePath = `${orgProfileId}/evidence/${filename}`;
const storagePath = `private/${orgProfileId}/documents/${docId}`;

// ❌ WRONG — flat namespace, tenant collision risk
const storagePath = `evidence/${filename}`; // Two tenants with same filename = overwrite
```

### Layer 7: API Response Filtering

**Never return orgProfileId or internal tenant identifiers to the client unless necessary.**

```typescript
// ✅ CORRECT — strip internal fields from response
const { orgProfileId, internalNotes, ...safeData } = item;
res.json(safeData);

// Or use a select projection:
const items = await db
  .select({
    id: table.id,
    name: table.name,
    status: table.status,
    // orgProfileId deliberately excluded
  })
  .from(table)
  .where(eq(table.orgProfileId, orgProfileId));
```

### Layer 8: Audit Logging

**Every data access must be logged with tenant context.**

```typescript
auditLogger.log("data_access", {
  orgProfileId,
  userId: req.user.id,
  action: "read",
  resource: "data_inventory",
  resourceId: id,
  timestamp: new Date().toISOString(),
});
```

## Cross-Tenant Prevention Patterns

### Resource Type Mappings

From `crossTenantPrevention.ts`, these resource types are enforced:

| Resource Type | Tenant ID Field | System Access Allowed |
| ------------- | --------------- | --------------------- |
| organization  | id              | Yes                   |
| user          | orgProfileId    | Yes                   |
| document      | organizationId  | No                    |
| policy        | organizationId  | No                    |
| assessment    | organizationId  | No                    |
| evidence      | organizationId  | No                    |
| incident      | organizationId  | No                    |
| dsar          | organizationId  | No                    |
| vendor        | organizationId  | No                    |
| control       | organizationId  | No                    |
| risk          | organizationId  | No                    |
| audit         | organizationId  | No                    |
| training      | organizationId  | No                    |
| consent       | organizationId  | No                    |
| dataInventory | organizationId  | No                    |
| workflow      | organizationId  | No                    |
| report        | organizationId  | No                    |
| export        | organizationId  | No                    |

### Detection & Response

When a cross-tenant access attempt is detected:

1. **Block**: Return 403 Forbidden with generic error (no data leakage)
2. **Log**: CRITICAL severity audit entry with full request details
3. **Alert**: Notification to security team
4. **Investigate**: Pattern of cross-tenant attempts may indicate attack

## Noisy Neighbor Protection

From `tenantOperations.ts`:

| Metric        | Threshold    | Action                         |
| ------------- | ------------ | ------------------------------ |
| CPU usage     | >3x median   | Auto-throttle (non-enterprise) |
| Error rate    | >5%          | Warning alert                  |
| P95 latency   | >2x normal   | Investigation trigger          |
| Data transfer | >5x average  | Rate limit                     |
| Request rate  | >10x average | Rate limit                     |

Enterprise tier tenants are exempt from auto-throttling but still monitored.

## Tenant Helper Utilities

### `withTenantScope()` — Query Guard

```typescript
import { withTenantScope } from "../middleware/tenantQueryGuard";

// Adds orgProfileId filter to any Drizzle query condition
const condition = withTenantScope(
  eq(table.status, "active"), // Base condition
  orgProfileId, // Tenant filter
  table, // Table reference
);
// Result: status = 'active' AND orgProfileId = '{orgProfileId}'
```

### `requireTenantContext()` — Context Extractor

```typescript
import { requireTenantContext } from "../middleware/tenantQueryGuard";

// Throws TENANT_CONTEXT_REQUIRED if missing
const orgProfileId = requireTenantContext(req);
```

### `validateResourceOwnership()` — Ownership Check

```typescript
import { validateResourceOwnership } from "../middleware/crossTenantPrevention";

const result = validateResourceOwnership(resource, "document", req);
if (!result.allowed) {
  return res.status(403).json({ error: "Access denied" });
}
```

## Checklist for New Features

Before any feature is considered complete, verify ALL of these:

- [ ] **Schema**: Table has `orgProfileId` column (text, notNull)
- [ ] **Routes**: Every endpoint passes `orgProfileId` from `req.user.orgProfileId`
- [ ] **Storage list functions**: WHERE clause includes `eq(table.orgProfileId, orgProfileId)`
- [ ] **Storage get-by-ID functions**: WHERE clause includes BOTH `eq(table.id, id)` AND `eq(table.orgProfileId, orgProfileId)`
- [ ] **Storage insert functions**: `orgProfileId` set server-side from auth, never from request body
- [ ] **Storage update/delete functions**: WHERE clause includes `eq(table.orgProfileId, orgProfileId)`
- [ ] **Cache keys**: Include `orgProfileId` as segment
- [ ] **File storage paths**: Prefixed with `orgProfileId`
- [ ] **Background jobs**: Process per-tenant, not globally
- [ ] **Audit logging**: Every mutation logged with `orgProfileId`
- [ ] **API responses**: Internal identifiers stripped unless needed
- [ ] **Error messages**: No tenant data leaked in error responses
- [ ] **Tests**: Cross-tenant access attempt returns 403

## Common Mistakes & How to Fix

| Mistake                                | Risk                                 | Fix                                 |
| -------------------------------------- | ------------------------------------ | ----------------------------------- |
| Get-by-ID without orgProfileId check   | IDOR — any user reads any record     | Add `and(eq(id), eq(orgProfileId))` |
| Cache key without tenant prefix        | Data leaks between tenants via cache | Add `orgProfileId` to cache key     |
| orgProfileId from request body         | Attacker sets arbitrary tenant       | Always use `req.user.orgProfileId`  |
| Global COUNT/SUM queries               | Aggregate data leaks                 | Add WHERE orgProfileId filter       |
| Unbounded SELECT without tenant filter | Full table scan returns all tenants  | Add orgProfileId filter + LIMIT     |
| Background job global query            | Mixed tenant data in processing      | Iterate per org                     |
| Shared file paths                      | Tenants overwrite each other's files | Prefix paths with orgProfileId      |
| Error messages including tenant data   | Information disclosure               | Generic error messages only         |

## Admin/Platform Routes (Exception Handling)

Platform admin routes (`/api/admin/*`) may legitimately access cross-tenant data. Rules:

1. Admin routes MUST have their own authorization check (platform admin role)
2. Admin access MUST be logged with elevated audit entry
3. Admin queries SHOULD still accept orgProfileId when filtering for a specific tenant
4. Never expose admin-level cross-tenant access to regular API consumers

## Portal Segregation

Three portals with different access levels:

- **Main App** (`/app/*`): Tenant-scoped, sees only own org's data
- **Partner Portal** (`/partner/*`): Sees own org + managed client orgs (controlled via partner relationships)
- **Admin Portal** (`/admin/*`): Platform admin access, cross-tenant with audit logging

## Integration with Other Skills

| Skill                   | Tenant Isolation Requirement                     |
| ----------------------- | ------------------------------------------------ |
| `crypto-key-management` | Tenant DEKs derived per orgProfileId             |
| `blockchain-anchoring`  | Tenant Merkle trees scoped to orgProfileId       |
| `evidence-review`       | Evidence access scoped to orgProfileId           |
| `incident-triage`       | Incident records scoped to orgProfileId          |
| `contract-analysis`     | Contract/DPA analysis scoped to orgProfileId     |
| `policy-drafting`       | Generated policies scoped to orgProfileId        |
| `encryption-compliance` | Field-level encryption with tenant-specific keys |
| `hash-integrity`        | Hash chains maintained per orgProfileId          |

## The Bottom Line

Every line of code that touches data must answer: **"Which tenant's data is this?"**

If the answer is "all of them" or "I don't know" — the code is broken and must not ship.
