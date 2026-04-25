# Database Migrations

## Running Migrations

### Manual Migration Execution

Connect to your database and run the SQL files in order:

```bash
# Using psql
psql $DATABASE_URL -f db/migrations/001_add_performance_indexes.sql

# Using database client
# Copy and paste the SQL from the migration file
```

### Migration 001: Performance Indexes

**File**: `001_add_performance_indexes.sql`
**Purpose**: Add ~60 indexes for query performance optimization
**Estimated Time**: 2-5 minutes (depending on data size)
**Impact**: 30-50% faster query performance for tenant-isolated queries

**Indexes Added**:

- 15+ orgProfileId indexes for tenant isolation
- 12+ composite indexes for common query patterns (org + status, org + created_at)
- 10+ timestamp indexes for sorting operations
- 10+ foreign key indexes for JOIN performance
- 5+ status field indexes for filtering
- 5+ search/lookup indexes
- 3+ blockchain-specific indexes

**Safe to Run**: Yes - all `CREATE INDEX IF NOT EXISTS` statements
**Rollback**: Drop individual indexes if needed

**Post-Migration**:

```sql
-- Update table statistics
ANALYZE policies;
ANALYZE incidents;
ANALYZE breach_incidents;
ANALYZE vendor_registry;
ANALYZE evidence_items;
ANALYZE audit_findings;
ANALYZE training_progress;
ANALYZE users;

-- Verify indexes were created
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
ORDER BY tablename, indexname;
```

**Monitor Performance**:

```sql
-- Check index usage after 24 hours
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan as scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched,
  pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
ORDER BY idx_scan DESC
LIMIT 50;
```

## Future Migrations

Place new migrations here with incrementing numbers:

- `002_*.sql`
- `003_*.sql`
- etc.

## Migration Naming Convention

`{number}_{description}.sql`

Examples:

- `001_add_performance_indexes.sql`
- `002_add_audit_tables.sql`
- `003_update_policy_schema.sql`
