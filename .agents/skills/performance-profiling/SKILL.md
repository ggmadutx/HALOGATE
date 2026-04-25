# Performance Profiling Skill

## When to Use

Activate when the user reports slowness, asks to optimize performance, or when building features that handle large data sets. Also use proactively when adding complex queries, large page components, or heavy data processing.

## Project Context

- **Frontend**: React + Vite, 419 page files, heavy component tree
- **Backend**: Express.js + PostgreSQL (Drizzle ORM)
- **Caching**: Redis-based cache layer with TTL-based invalidation
- **Seeding**: 33 seed batches on startup (already optimized with skip-if-exists)
- **Auth**: Session-based via Replit Auth

## Frontend Performance

### Bundle Analysis

```bash
# Analyze Vite bundle size
npx vite-bundle-visualizer
```

### Code Splitting & Lazy Loading

```tsx
// Lazy load heavy pages — critical for 419 pages
const TokenLaunchCompliance = lazy(() => import("@/pages/blockchain/TokenLaunchCompliance"));
const HealthcareGovernance = lazy(() => import("@/pages/healthcare/HealthcareGovernance"));

// Wrap lazy components in Suspense
<Suspense fallback={<PageSkeleton />}>
  <Route path="/token-launch" component={TokenLaunchCompliance} />
</Suspense>;
```

### React Performance Patterns

```tsx
// Memoize expensive computations
const filteredItems = useMemo(() =>
  items.filter(item => matchesSearch(item, searchQuery)),
  [items, searchQuery]
);

// Memoize callbacks passed to child components
const handleSort = useCallback((column: string) => {
  setSortBy(column);
  setSortDir(prev => prev === "asc" ? "desc" : "asc");
}, []);

// Use React.memo for list item components
const ControlRow = memo(({ control }: { control: Control }) => (
  // render row
));

// Virtualize long lists (>50 items)
// Use @tanstack/react-virtual for virtual scrolling
```

### TanStack Query Optimization

```tsx
// Set appropriate stale times to reduce refetches
useQuery({
  queryKey: ["/api/controls"],
  staleTime: 5 * 60 * 1000, // 5 min before considered stale
  gcTime: 30 * 60 * 1000, // 30 min garbage collection
});

// Prefetch data for likely navigation targets
queryClient.prefetchQuery({
  queryKey: ["/api/compliance-passport"],
  staleTime: 5 * 60 * 1000,
});

// Use placeholder data for instant perceived loading
useQuery({
  queryKey: ["/api/dashboard/stats"],
  placeholderData: previousData, // Show previous data while refetching
});
```

### Image Optimization

- Use WebP format where possible
- Set explicit `width` and `height` to prevent layout shift
- Lazy load images below the fold: `loading="lazy"`
- Use appropriate sizes — don't serve 2000px images in 200px containers

### CSS Performance

- Avoid deeply nested Tailwind `group-hover:` chains (generates large CSS)
- Use `will-change` sparingly and only on elements that actually animate
- Minimize layout thrashing — batch DOM reads and writes

## Backend Performance

### Database Query Optimization

```typescript
// Add indexes for frequently filtered columns
// In schema:
export const privacyControls = pgTable(
  "privacy_controls",
  {
    // ...columns
  },
  (table) => ({
    orgIdIdx: index("privacy_controls_org_id_idx").on(table.orgId),
    frameworkIdx: index("privacy_controls_framework_idx").on(table.framework),
    statusIdx: index("privacy_controls_status_idx").on(table.status),
  }),
);

// Use SELECT only needed columns (not SELECT *)
const controls = await db
  .select({ id: privacyControls.id, name: privacyControls.name, status: privacyControls.status })
  .from(privacyControls)
  .where(eq(privacyControls.orgId, orgId));

// Paginate results
const PAGE_SIZE = 50;
const results = await db
  .select()
  .from(auditFindings)
  .where(eq(auditFindings.orgId, orgId))
  .limit(PAGE_SIZE)
  .offset(page * PAGE_SIZE);

// Use COUNT for totals instead of fetching all rows
const [{ count }] = await db
  .select({ count: sql<number>`count(*)` })
  .from(auditFindings)
  .where(eq(auditFindings.orgId, orgId));
```

### Caching Strategy

```typescript
// Cache hierarchy (already implemented):
// 1. Redis cache (TTL-based, per org)
// 2. Database query
// 3. Computed/aggregated results

// Cache keys should be: domain:operation:orgId
// Example: "compliance:scores:abc123"

// Invalidation: bust cache on mutations
await cacheService.delete(`compliance:scores:${orgId}`);

// Bulk invalidation by pattern
await cacheService.deletePattern(`compliance:*:${orgId}`);
```

### API Response Optimization

```typescript
// Compress responses
import compression from "compression";
app.use(compression());

// Send only needed fields — use select/project patterns
// Bad: Return entire row with 30 columns when client needs 5
// Good: Return projected object with only needed fields

// Pagination response shape
{
  data: items,
  pagination: {
    page: 1,
    pageSize: 50,
    total: 1247,
    totalPages: 25
  }
}
```

### Slow Query Detection

```typescript
// Log queries taking >500ms
const start = Date.now();
const result = await db.select()...;
const duration = Date.now() - start;
if (duration > 500) {
  logger.warn(`Slow query: ${duration}ms`, { query: "...", orgId });
}
```

## Performance Budgets

| Metric                  | Target | Critical |
| ----------------------- | ------ | -------- |
| First Contentful Paint  | <1.5s  | >3s      |
| Time to Interactive     | <3s    | >5s      |
| API response (cached)   | <50ms  | >200ms   |
| API response (uncached) | <200ms | >1s      |
| Database query          | <100ms | >500ms   |
| Bundle size (initial)   | <500KB | >1MB     |
| Page component size     | <50KB  | >100KB   |

## Profiling Process

1. Identify the slow page/endpoint from user report or logs
2. Check backend: is the query slow? (look at cache hit rate and query time logs)
3. Check frontend: is the component heavy? (React DevTools Profiler)
4. Check network: are there too many requests? (waterfall analysis)
5. Apply the appropriate fix from patterns above
6. Verify improvement with before/after measurements
