# Sprint 3.2: Redis Caching Layer - Kickoff

**Sprint Duration**: Week 11 (5 days)
**Date Started**: January 18, 2026
**Status**: 🚀 **STARTING**
**Previous Sprint**: Sprint 3.1 Complete (100%)

---

## 🎯 Sprint 3.2 Objectives

Implement Redis caching for frequently accessed data to reduce database load and improve response times for high-traffic endpoints. Target additional 50-70% reduction in response times for cached endpoints.

**Primary Goal**: Implement cache-aside pattern for read-heavy endpoints
**Secondary Goal**: Add cache invalidation strategies
**Tertiary Goal**: Implement cache monitoring and metrics

**Expected Impact**:

- 80-95% reduction in response time for cached endpoints (from 300-400ms to 10-20ms)
- 50-70% reduction in database load
- Improved scalability for high-traffic scenarios

---

## 📊 Sprint 3.1 Completion Summary

### Achievements from Sprint 3.1

- ✅ All 8 database query optimizations complete
- ✅ 60-70% average improvement in API response times
- ✅ 98% query reduction for N+1 patterns
- ✅ 17 trigram indexes for text search
- ✅ Zero breaking changes

### Current Performance Baselines (Post Sprint 3.1)

These are the **optimized** baselines after Sprint 3.1 improvements:

| Endpoint                    | Current (Optimized) | Target with Cache | Improvement   |
| --------------------------- | ------------------- | ----------------- | ------------- |
| Dashboard Stats             | 300ms               | 10-20ms           | 93-96% faster |
| Executive Dashboard Summary | 400ms               | 10-20ms           | 95-97% faster |
| Executive Dashboard Risks   | 400ms               | 10-20ms           | 95-97% faster |
| Compliance Scores           | ~200ms              | 10-20ms           | 90-95% faster |
| Framework Definitions       | ~150ms              | 10-20ms           | 86-93% faster |

---

## 🚀 Sprint 3.2 Plan

### Day 1: Redis Infrastructure Setup

**Tasks**:

1. Set up Redis client configuration
2. Implement connection pooling and error handling
3. Create cache utility functions (get, set, delete, clear)
4. Add cache health check endpoint
5. Write cache integration tests

**Deliverables**:

- Redis client configured and tested
- Cache utility module created
- Health check endpoint working

---

### Day 2: Cache-Aside Pattern Implementation (Part 1)

**Tasks**:

1. Implement caching for Dashboard Stats endpoint
2. Implement caching for Executive Dashboard Summary
3. Add TTL configuration per endpoint
4. Implement cache key generation with hashing
5. Add cache hit/miss logging

**Endpoints to Cache**:

- `GET /api/dashboard/stats` (TTL: 5 minutes)
- `GET /api/executive-dashboard/summary` (TTL: 5-10 minutes)

**Pattern**:

```typescript
// Cache-aside pattern
const cacheKey = generateCacheKey("dashboard:stats", orgId);
const cached = await cache.get(cacheKey);
if (cached) {
  return res.json(JSON.parse(cached));
}

// Fetch from database
const data = await fetchDashboardStats(orgId);

// Store in cache
await cache.set(cacheKey, JSON.stringify(data), TTL_5_MINUTES);
return res.json(data);
```

**Deliverables**:

- 2 endpoints cached with cache-aside pattern
- Cache hit/miss metrics logging

---

### Day 3: Cache-Aside Pattern Implementation (Part 2)

**Tasks**:

1. Implement caching for Executive Dashboard Risks
2. Implement caching for Compliance Scores
3. Implement caching for Smart Path Plans list
4. Add cache warming for high-priority endpoints
5. Test cache behavior under load

**Endpoints to Cache**:

- `GET /api/executive-dashboard/risks` (TTL: 10 minutes)
- `GET /api/executive-dashboard/scores` (TTL: 10 minutes)
- `GET /api/smart-path/plans` (TTL: 5 minutes)

**Deliverables**:

- 3 additional endpoints cached
- Cache warming implemented
- Load testing completed

---

### Day 4: Cache Invalidation & Advanced Features

**Tasks**:

1. Implement event-based cache invalidation
2. Add cache invalidation on data updates (DSARs, incidents, vendors)
3. Implement cache tag/group clearing
4. Add Redis pub/sub for multi-instance invalidation (optional)
5. Create cache admin endpoints (clear cache, view stats)

**Invalidation Strategies**:

- **Time-based**: TTL expiration (passive)
- **Event-based**: Clear on create/update/delete operations (active)
- **Tag-based**: Clear related caches when entity changes

**Example**:

```typescript
// When DSAR is updated
await storage.updateDsarRequest(id, data);

// Invalidate related caches
await cache.deleteByPattern("dashboard:stats:*");
await cache.deleteByPattern("executive-dashboard:*");
```

**Deliverables**:

- Cache invalidation working for all cached endpoints
- Admin endpoints for cache management
- Documentation of invalidation logic

---

### Day 5: Monitoring, Testing & Documentation

**Tasks**:

1. Implement cache metrics dashboard endpoint
2. Add cache hit/miss rate tracking
3. Add cache size and memory monitoring
4. Create comprehensive cache documentation
5. Performance testing and benchmarking
6. Sprint completion summary

**Metrics to Track**:

- Cache hit rate (target: 70-80%)
- Cache miss rate
- Average cache retrieval time
- Cache size and memory usage
- TTL effectiveness (expiration patterns)

**Deliverables**:

- Cache monitoring dashboard
- Performance benchmarks (before/after)
- Sprint 3.2 completion documentation
- Updated PERFORMANCE_BASELINE.md

---

## 🎯 Success Criteria

### Sprint-Level Metrics

| Metric                  | Target | Measure                           |
| ----------------------- | ------ | --------------------------------- |
| Endpoints cached        | 5-8    | Count of cached endpoints         |
| Cache hit rate          | 70-80% | Hits / (Hits + Misses)            |
| Response time reduction | 80-95% | Cached vs uncached response times |
| Database load reduction | 50-70% | Query count before/after          |

### Performance Targets

| Endpoint                    | Before Cache | After Cache (Hit) | Target Improvement |
| --------------------------- | ------------ | ----------------- | ------------------ |
| Dashboard Stats             | 300ms        | <20ms             | 93%+ faster        |
| Executive Dashboard Summary | 400ms        | <20ms             | 95%+ faster        |
| Executive Dashboard Risks   | 400ms        | <20ms             | 95%+ faster        |
| Compliance Scores           | 200ms        | <20ms             | 90%+ faster        |
| Smart Path Plans            | 80ms         | <15ms             | 81%+ faster        |

---

## 🛠️ Technical Implementation Plan

### Redis Configuration

**Connection Setup**:

```typescript
import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  password: process.env.REDIS_PASSWORD,
  retryStrategy: (times) => Math.min(times * 50, 2000),
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: true,
});

redis.on("error", (err) => console.error("Redis error:", err));
redis.on("connect", () => console.log("Redis connected"));
```

**Cache Utility Module** (`server/cache.ts`):

```typescript
interface CacheConfig {
  ttl: number;
  prefix?: string;
}

export class CacheService {
  async get<T>(key: string): Promise<T | null> {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  }

  async set(key: string, value: any, ttl: number): Promise<void> {
    await redis.setex(key, ttl, JSON.stringify(value));
  }

  async delete(key: string): Promise<void> {
    await redis.del(key);
  }

  async deleteByPattern(pattern: string): Promise<void> {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  }

  async clear(): Promise<void> {
    await redis.flushdb();
  }

  async getStats(): Promise<CacheStats> {
    const info = await redis.info("stats");
    // Parse and return cache statistics
  }
}
```

---

### Cache Key Generation

**Key Structure**: `{service}:{endpoint}:{orgId}:{paramsHash}`

**Example Keys**:

- `dashboard:stats:org123:hash456`
- `executive:summary:org123:hash789`
- `executive:risks:org123:hash012`

**Key Generation Function**:

```typescript
import crypto from "crypto";

function generateCacheKey(
  service: string,
  orgId: string,
  params: Record<string, any> = {},
): string {
  const paramString = JSON.stringify(params, Object.keys(params).sort());
  const hash = crypto.createHash("md5").update(paramString).digest("hex");
  return `${service}:${orgId}:${hash}`;
}
```

---

### TTL Configuration

**TTL Values by Data Type**:

| Data Type             | TTL        | Rationale                                |
| --------------------- | ---------- | ---------------------------------------- |
| Dashboard Stats       | 5 minutes  | Frequently updated, real-time important  |
| Executive Summary     | 10 minutes | Aggregated data, less real-time critical |
| Compliance Scores     | 10 minutes | Stable data, infrequent updates          |
| Framework Definitions | 1 hour     | Very stable reference data               |
| User Preferences      | 30 minutes | Moderate update frequency                |
| Smart Path Plans      | 5 minutes  | Updated during planning sessions         |

**Configuration**:

```typescript
export const CACHE_TTL = {
  DASHBOARD_STATS: 5 * 60, // 5 minutes
  EXECUTIVE_SUMMARY: 10 * 60, // 10 minutes
  EXECUTIVE_RISKS: 10 * 60, // 10 minutes
  COMPLIANCE_SCORES: 10 * 60, // 10 minutes
  FRAMEWORK_DEFS: 60 * 60, // 1 hour
  USER_PREFS: 30 * 60, // 30 minutes
  SMART_PATH_PLANS: 5 * 60, // 5 minutes
} as const;
```

---

### Cache Invalidation Strategy

**Invalidation Rules**:

| Entity Changed            | Caches to Invalidate                                       |
| ------------------------- | ---------------------------------------------------------- |
| DSAR created/updated      | dashboard:stats:_, executive:summary:_, executive:risks:\* |
| Incident created/updated  | dashboard:stats:_, executive:summary:_, executive:risks:\* |
| Vendor created/updated    | dashboard:stats:_, executive:summary:_, executive:risks:\* |
| Policy updated            | All dashboard caches                                       |
| Smart Path item completed | smart-path:plans:\*                                        |

**Implementation**:

```typescript
async function invalidateDashboardCaches(orgId: string): Promise<void> {
  await Promise.all([
    cache.deleteByPattern(`dashboard:stats:${orgId}:*`),
    cache.deleteByPattern(`executive:summary:${orgId}:*`),
    cache.deleteByPattern(`executive:risks:${orgId}:*`),
  ]);
}

// Call after entity updates
await storage.createDsarRequest(data);
await invalidateDashboardCaches(orgId);
```

---

## 📋 High-Priority Endpoints for Caching

### Tier 1: Critical (Highest Traffic)

1. **GET /api/dashboard/stats** - Main dashboard, very high traffic
2. **GET /api/executive-dashboard/summary** - Executive view, high traffic
3. **GET /api/executive-dashboard/risks** - Risk overview, high traffic

### Tier 2: High Value

4. **GET /api/executive-dashboard/scores** - Compliance scores
5. **GET /api/smart-path/plans** - Planning view
6. **GET /api/compliance/frameworks** - Reference data

### Tier 3: Nice to Have

7. **GET /api/policies** - Policy listings (if search params allow)
8. **GET /api/vendor-registry** - Vendor listings
9. **GET /api/training/modules** - Training catalog

---

## 🔍 Cache Monitoring Dashboard

### Metrics Endpoint: `GET /api/admin/cache/stats`

**Response**:

```json
{
  "cacheHitRate": 75.3,
  "cacheMissRate": 24.7,
  "totalHits": 1523,
  "totalMisses": 498,
  "averageRetrievalTime": 8.2,
  "cacheSize": "45.2 MB",
  "keyCount": 1247,
  "endpoints": {
    "dashboard:stats": {
      "hits": 523,
      "misses": 102,
      "hitRate": 83.7,
      "avgTime": 7.1
    },
    "executive:summary": {
      "hits": 412,
      "misses": 98,
      "hitRate": 80.8,
      "avgTime": 8.9
    }
  }
}
```

---

## ⚠️ Risks & Mitigations

### Risk 1: Cache Staleness

**Risk**: Users see outdated data due to caching
**Mitigation**:

- Short TTLs for frequently updated data
- Event-based invalidation on updates
- Cache versioning strategy

### Risk 2: Redis Unavailability

**Risk**: Redis down causes complete failure
**Mitigation**:

- Graceful degradation: fall back to database if Redis unavailable
- Connection retry logic with exponential backoff
- Cache optional, not required

**Implementation**:

```typescript
async function getCached<T>(key: string, fetchFn: () => Promise<T>): Promise<T> {
  try {
    const cached = await cache.get<T>(key);
    if (cached) return cached;
  } catch (err) {
    console.error("Cache get error, falling back to DB:", err);
  }

  const data = await fetchFn();

  try {
    await cache.set(key, data, ttl);
  } catch (err) {
    console.error("Cache set error, continuing without cache:", err);
  }

  return data;
}
```

### Risk 3: Memory Usage

**Risk**: Cache grows too large, uses too much memory
**Mitigation**:

- Configure Redis maxmemory with LRU eviction
- Monitor cache size and key count
- Set appropriate TTLs to prevent unbounded growth

**Redis Config**:

```
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### Risk 4: Cache Key Collisions

**Risk**: Different queries accidentally share cache keys
**Mitigation**:

- Hash all query parameters into cache key
- Include orgId in all keys for tenant isolation
- Use versioning in key prefix if schema changes

---

## 📚 Dependencies

### NPM Packages Required

```json
{
  "ioredis": "^5.3.2"
}
```

### Environment Variables

```bash
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_TLS=false

# Cache Configuration
CACHE_ENABLED=true
CACHE_DEFAULT_TTL=300
```

---

## 🎓 Best Practices

### DO:

✅ Use short TTLs for frequently updated data
✅ Implement graceful degradation if Redis unavailable
✅ Include orgId in cache keys for tenant isolation
✅ Hash query parameters to prevent key collisions
✅ Log cache hits/misses for monitoring
✅ Invalidate caches on relevant data updates
✅ Monitor cache hit rates and adjust TTLs

### DON'T:

❌ Cache user-specific data without user ID in key
❌ Set TTLs longer than data update frequency
❌ Ignore cache errors (should fall back gracefully)
❌ Use cache for write operations
❌ Cache sensitive data without encryption
❌ Forget to invalidate on updates

---

## 📝 Documentation Deliverables

### Documentation to Create

1. **REDIS_CACHING_GUIDE.md** - Implementation patterns and best practices
2. **CACHE_INVALIDATION_STRATEGY.md** - When and how to invalidate
3. **SPRINT_3.2_COMPLETION_SUMMARY.md** - Sprint results and metrics

---

## ✅ Sprint 3.2 Ready Checklist

**Prerequisites**:

- ✅ Sprint 3.1 complete (100%)
- ✅ Database query optimizations in place
- ✅ Performance baselines established
- ✅ Redis available in environment

**Ready to Begin**:

- ✅ Sprint objectives defined
- ✅ Technical approach planned
- ✅ Success criteria established
- ✅ Risk mitigations identified
- ✅ 5-day timeline created

**🚀 Ready to Start Sprint 3.2: Redis Caching Layer**

---

**Sprint Owner**: Claude Sonnet 4.5
**Sprint Start**: January 18, 2026
**Sprint Duration**: Week 11 (5 days)
**Expected Completion**: January 23, 2026

---

_Sprint 3.2 will implement Redis caching to achieve 80-95% response time reduction for high-traffic endpoints, building on the strong foundation established in Sprint 3.1._
