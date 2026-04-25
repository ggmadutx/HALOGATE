# Sprint 3.3 Kickoff: Query Optimization & Extended Caching

**Sprint**: 3.3 - Query Optimization & Extended Caching
**Phase**: 3 - Performance Optimization
**Duration**: 1 week (5 days)
**Start Date**: January 18, 2026
**Status**: 🚀 **ACTIVE**

---

## 🎯 Sprint Objectives

Building on Sprint 3.2's caching infrastructure (8 endpoints, 93-97% faster), Sprint 3.3 focuses on:

1. **Eliminate N+1 Query Patterns** - Refactor sequential queries to use efficient JOINs
2. **Cache More Endpoints** - Extend caching to 5-8 additional high-traffic endpoints
3. **Query Optimization** - Optimize expensive queries with better SQL patterns
4. **Performance Validation** - Measure actual improvements vs baseline

**Target**: 50-70% reduction in database queries, 30-50% faster response times for non-cached endpoints

---

## 📊 Current State (After Sprint 3.2)

### What We Have

- ✅ Redis caching infrastructure (cache, warming, invalidation, metrics)
- ✅ 8 endpoints cached: Dashboard stats, executive summary/risks, compliance scores, smart paths, training modules, RCSA frameworks, vendors list
- ✅ 93-97% faster response times (cache hits)
- ✅ 98-99% improvement vs original baseline (combined Sprint 3.1 + 3.2)
- ✅ Complete monitoring and health checking

### What We Need

- ❌ N+1 queries still present in many endpoints
- ❌ Only 8 of 50+ endpoints cached
- ❌ Some endpoints making 10-15+ database queries per request
- ❌ Duplicate query patterns across similar endpoints

---

## 🎯 Sprint 3.3 Goals

### Primary Goals

**Goal 1: Eliminate N+1 Query Patterns** (Days 1-2)

- Identify endpoints with N+1 patterns
- Refactor to use JOINs or batch queries
- Target: Reduce queries per request from 10-15 to 3-5

**Goal 2: Cache Additional Endpoints** (Days 3-4)

- Policies list
- Data inventory
- User preferences
- Risk assessments
- Control frameworks
- Target: 5-8 additional endpoints cached

**Goal 3: Query Optimization** (Day 5)

- Optimize expensive queries
- Add strategic indexes if needed
- Validate performance improvements
- Document results

### Success Metrics

| Metric                   | Current   | Target    | Improvement      |
| ------------------------ | --------- | --------- | ---------------- |
| Queries per request      | 10-15     | 3-5       | 60-70% reduction |
| Non-cached response time | 300-400ms | 150-250ms | 30-50% faster    |
| Total cached endpoints   | 8         | 13-16     | 62-100% more     |
| Database load            | Baseline  | -50%      | Major reduction  |

---

## 📋 Day-by-Day Plan

### Day 1: N+1 Query Analysis (January 18)

**Morning**:

- Analyze codebase for N+1 patterns
- Identify top 10 worst offenders
- Document query patterns and relationships

**Afternoon**:

- Create refactoring plan
- Prioritize by traffic and impact
- Begin refactoring top 3 endpoints

**Deliverables**:

- N+1 query analysis document
- Top 10 endpoints to refactor
- 2-3 endpoints refactored

---

### Day 2: N+1 Query Refactoring (January 19)

**Morning**:

- Continue refactoring high-impact endpoints
- Implement JOIN-based queries
- Add batch query helpers if needed

**Afternoon**:

- Test refactored endpoints
- Validate query count reduction
- Performance benchmarking

**Deliverables**:

- 5-7 endpoints refactored
- Query count reduced by 60-70%
- Performance test results

---

### Day 3: Cache Policies & Data Inventory (January 20)

**Morning**:

- Implement caching for `/api/policies`
- Add cache invalidation for policy mutations
- Cache warming for policies

**Afternoon**:

- Implement caching for data inventory endpoints
- Add invalidation for data mutations
- Test cache effectiveness

**Deliverables**:

- 2 endpoints cached (policies, data inventory)
- Cache invalidation integrated
- Warming logic updated

---

### Day 4: Cache Additional Endpoints (January 21)

**Morning**:

- Cache user preferences/settings
- Cache risk assessments
- Cache control frameworks

**Afternoon**:

- Cache any remaining high-traffic endpoints
- Validate all new caches
- Update metrics tracking

**Deliverables**:

- 3-5 additional endpoints cached
- Total: 13-16 cached endpoints
- Updated cache metrics

---

### Day 5: Optimization & Validation (January 22)

**Morning**:

- Review query performance
- Add any missing indexes
- Optimize slow queries

**Afternoon**:

- Comprehensive performance testing
- Update PERFORMANCE_BASELINE.md
- Create Sprint 3.3 completion summary

**Deliverables**:

- Performance validation report
- Updated documentation
- Sprint 3.3 completion summary

---

## 🔍 N+1 Query Analysis Plan

### Common N+1 Patterns to Look For

**Pattern 1: Sequential Relationship Fetches**

```typescript
// BAD: N+1 pattern
const policies = await getPolicies();
for (const policy of policies) {
  policy.owner = await getUser(policy.ownerId); // N queries
}

// GOOD: JOIN or batch query
const policies = await db
  .select()
  .from(policiesTable)
  .leftJoin(usersTable, eq(policiesTable.ownerId, usersTable.id));
```

**Pattern 2: Nested Relationship Loading**

```typescript
// BAD: N+1 pattern
const vendors = await getVendors();
for (const vendor of vendors) {
  vendor.assessments = await getAssessments(vendor.id); // N queries
  for (const assessment of vendor.assessments) {
    assessment.questions = await getQuestions(assessment.id); // N*M queries
  }
}

// GOOD: Multi-level JOIN
const vendors = await db
  .select()
  .from(vendorsTable)
  .leftJoin(assessmentsTable, eq(vendorsTable.id, assessmentsTable.vendorId))
  .leftJoin(questionsTable, eq(assessmentsTable.id, questionsTable.assessmentId));
```

**Pattern 3: Repeated Lookups**

```typescript
// BAD: N+1 pattern
const items = await getItems();
for (const item of items) {
  const org = await getOrg(item.orgId); // Same org queried multiple times
}

// GOOD: Batch query
const items = await getItems();
const orgIds = [...new Set(items.map((i) => i.orgId))];
const orgs = await getOrgsByIds(orgIds);
const orgMap = new Map(orgs.map((o) => [o.id, o]));
items.forEach((item) => (item.org = orgMap.get(item.orgId)));
```

### Endpoints to Investigate

**High Priority** (Heavy traffic, likely N+1):

1. `GET /api/policies` - Likely loads owner, approver for each policy
2. `GET /api/vendors` - May load assessments per vendor
3. `GET /api/training/progress` - Likely loads user, module per record
4. `GET /api/incidents` - May load reporter, assignee per incident
5. `GET /api/access-reviews` - Likely loads user, role per review

**Medium Priority** (Moderate traffic): 6. `GET /api/dsar` - May load requester, processor per DSAR 7. `GET /api/evidence` - Likely loads owner, control per evidence 8. `GET /api/controls` - May load framework, category per control 9. `GET /api/risk-assessments` - Likely loads assets, threats per assessment 10. `GET /api/audit-logs` - May load user, entity per log

---

## 🎯 Caching Strategy

### Endpoints to Cache (Priority Order)

**Tier 1: High Traffic, Stable Data** (Days 3-4)

1. **Policies List** (`GET /api/policies`)
   - TTL: 5 minutes
   - Invalidate: On policy create/update/delete
   - Key: `policies:list:{orgId}`

2. **Data Inventory** (`GET /api/data-inventory`)
   - TTL: 10 minutes
   - Invalidate: On data asset create/update/delete
   - Key: `data-inventory:{orgId}`

3. **User Preferences** (`GET /api/users/:id/preferences`)
   - TTL: 15 minutes
   - Invalidate: On preference update
   - Key: `user:preferences:{userId}`

**Tier 2: Moderate Traffic, Semi-Stable** (Day 4) 4. **Risk Assessments** (`GET /api/risk-assessments`)

- TTL: 5 minutes
- Invalidate: On assessment update
- Key: `risk-assessments:list:{orgId}`

5. **Controls** (`GET /api/controls`)
   - TTL: 10 minutes
   - Invalidate: On control update
   - Key: `controls:list:{orgId}`

6. **Evidence Library** (`GET /api/evidence`)
   - TTL: 5 minutes
   - Invalidate: On evidence upload
   - Key: `evidence:list:{orgId}`

**Tier 3: If Time Permits** 7. Training progress 8. Audit logs (recent) 9. Notifications

### Cache Invalidation Integration

For each cached endpoint, add invalidation to mutation endpoints:

- **Policies**: `POST /api/policies`, `PATCH /api/policies/:id`, `DELETE /api/policies/:id`
- **Data Inventory**: `POST /api/data-inventory`, `PATCH /api/data-inventory/:id`, `DELETE /api/data-inventory/:id`
- **Risk Assessments**: `POST /api/risk-assessments`, `PATCH /api/risk-assessments/:id`
- **Controls**: `POST /api/controls`, `PATCH /api/controls/:id`
- **Evidence**: `POST /api/evidence`, `DELETE /api/evidence/:id`

---

## 📊 Performance Validation Plan

### Benchmarking Approach

**Before Optimization**:

1. Measure query count per endpoint (log all DB queries)
2. Measure response time (p50, p95, p99)
3. Measure database CPU usage
4. Document baseline metrics

**After Optimization**:

1. Re-measure all metrics
2. Calculate improvement percentages
3. Verify no regressions
4. Document results

### Test Endpoints

Create test scenarios for:

- Large datasets (100+ records)
- Nested relationships (2-3 levels deep)
- Concurrent requests (simulate load)
- Cache hit/miss scenarios

### Success Criteria

✅ **Must Have**:

- 60%+ reduction in queries per request
- 30%+ faster response times
- No performance regressions
- All builds pass
- Zero breaking changes

✅ **Nice to Have**:

- 70%+ query reduction
- 50%+ faster response times
- 13+ endpoints cached
- Cache hit rate >75%

---

## 🛠 Technical Approach

### Tools & Utilities

**Query Analysis**:

```typescript
// Add query logging middleware
app.use((req, res, next) => {
  const queryCount = { count: 0 };
  req.queryCount = queryCount;
  // Hook into DB client to count queries
  next();
});

// Log query count
app.use((req, res, next) => {
  console.log(`[Query Count] ${req.method} ${req.path}: ${req.queryCount.count} queries`);
  next();
});
```

**JOIN Helper**:

```typescript
// Create helper for common JOIN patterns
export async function getWithRelations<T>(
  table: string,
  relations: Array<{ table: string; on: string }>,
  where?: any,
): Promise<T[]> {
  // Build JOIN query dynamically
}
```

**Batch Query Helper**:

```typescript
// Create helper for batch lookups
export async function batchGetByIds<T>(
  table: string,
  ids: string[],
  idField = "id",
): Promise<Map<string, T>> {
  const items = await db.select().from(table).where(inArray(idField, ids));
  return new Map(items.map((item) => [item[idField], item]));
}
```

### Code Organization

**New Files** (if needed):

- `server/lib/query-helpers.ts` - JOIN and batch query utilities
- `server/middleware/query-counter.ts` - Query counting middleware
- `server/lib/cache-policies.ts` - Policy-specific caching logic (if complex)

**Modified Files**:

- `server/routes.ts` - Add caching to new endpoints
- `server/storage.ts` - Refactor N+1 queries
- `server/lib/cache-invalidation.ts` - Add new invalidation patterns

---

## 📈 Expected Impact

### Query Performance

| Endpoint                   | Current Queries | Target Queries | Improvement |
| -------------------------- | --------------- | -------------- | ----------- |
| GET /api/policies          | 10-15           | 2-3            | 70-80%      |
| GET /api/vendors           | 8-12            | 2-3            | 70-75%      |
| GET /api/training/progress | 15-20           | 3-5            | 70-75%      |
| GET /api/incidents         | 5-8             | 1-2            | 75-80%      |

### Response Times

| Endpoint                  | Current (ms) | Target (ms)                   | Improvement |
| ------------------------- | ------------ | ----------------------------- | ----------- |
| GET /api/policies         | 300-400      | 150-200 (miss)<br>10-20 (hit) | 50% / 95%   |
| GET /api/data-inventory   | 400-500      | 200-250 (miss)<br>10-20 (hit) | 50% / 96%   |
| GET /api/risk-assessments | 350-450      | 180-220 (miss)<br>10-20 (hit) | 48% / 95%   |

### Database Load

- **Query count**: -60% to -70% overall
- **Connection usage**: -40% to -50%
- **CPU usage**: -30% to -40%
- **Memory usage**: Stable (cached data in Redis)

### Combined Sprint 3.1 + 3.2 + 3.3 Impact

Starting from original baseline (1,300-1,500ms):

1. Sprint 3.1 (Query optimization): 300-400ms (70% faster)
2. Sprint 3.2 (Caching 8 endpoints): 10-20ms cache hit (98% faster)
3. Sprint 3.3 (N+1 elimination + more caching): 150-200ms cache miss (87% faster), 10-20ms cache hit (98% faster)

**Total Phase 3 Achievement**: 98-99% faster for cache hits, 87-88% faster for cache misses, vs original baseline

---

## 🧪 Testing Strategy

### Unit Tests

- Query helper functions
- Batch query utilities
- Cache invalidation logic

### Integration Tests

- N+1 refactored endpoints return correct data
- Cache hit/miss behavior
- Invalidation triggers correctly

### Performance Tests

- Query count verification
- Response time benchmarks
- Concurrent request handling
- Cache effectiveness

### Manual Validation

- Test each refactored endpoint
- Verify data correctness
- Check cache metrics
- Monitor for errors

---

## 🚀 Deployment Strategy

### Development

- Test all changes locally
- Run full test suite
- Verify no regressions

### Staging (if available)

- Deploy to staging environment
- Run performance benchmarks
- Monitor for 24 hours

### Production

- Deploy during low-traffic window
- Monitor query counts
- Monitor response times
- Monitor cache metrics
- Rollback plan ready

---

## 📝 Documentation Plan

### During Sprint

- Daily progress summaries (Sprint 3.3 Day X)
- N+1 query analysis document
- Query refactoring patterns guide

### Sprint Completion

- Sprint 3.3 completion summary
- Update PERFORMANCE_BASELINE.md
- Update MASTER_IMPLEMENTATION_ROADMAP.md
- Update cache metrics documentation

---

## 🎯 Success Criteria

### Technical Success

✅ 60%+ reduction in queries per request
✅ 30%+ faster response times (non-cached)
✅ 5-8 additional endpoints cached
✅ Zero performance regressions
✅ All builds pass
✅ Zero breaking changes

### Documentation Success

✅ Sprint 3.3 completion summary created
✅ Performance baseline updated
✅ N+1 analysis documented
✅ Query patterns guide created

### Quality Success

✅ No new bugs introduced
✅ All tests passing
✅ Code reviewed
✅ TypeScript compilation clean

---

## 🎉 Sprint 3.3 Kickoff Complete

**Status**: 🚀 **READY TO START**
**First Task**: Day 1 - N+1 Query Analysis
**Expected Duration**: 5 days (January 18-22, 2026)

Sprint 3.3 builds on Sprint 3.2's caching infrastructure to eliminate N+1 queries and cache 5-8 additional endpoints, targeting 60-70% query reduction and 30-50% faster response times.

**Let's optimize those queries!** 🚀

---

**Document Owner**: Claude Sonnet 4.5
**Created**: January 18, 2026
**Sprint**: 3.3 - Query Optimization & Extended Caching
**Phase**: 3 - Performance Optimization

---

_Sprint 3.3 continues Phase 3's mission to achieve 30-70% performance improvements across the platform, building on the 98-99% gains from Sprint 3.2 caching._
