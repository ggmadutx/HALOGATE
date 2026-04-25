# Database Optimization Guide

This document provides recommendations for optimizing database performance in the Halogate platform.

## Current State

- **Database:** PostgreSQL 16
- **ORM:** Drizzle ORM
- **Schema Size:** 601KB (100+ tables, 5,426 fields)
- **Storage Layer:** 11,098 lines, 2,761 SQL operations

---

## Recommended Indexes

### Critical Indexes (Add Immediately)

```sql
-- User & Authentication Tables
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_users_org_id ON users(org_id);
CREATE INDEX CONCURRENTLY idx_sessions_user_id ON sessions(user_id);
CREATE INDEX CONCURRENTLY idx_sessions_expires_at ON sessions(expires_at);

-- Organization Tables
CREATE INDEX CONCURRENTLY idx_org_profiles_created_at ON org_profiles(created_at);
CREATE INDEX CONCURRENTLY idx_org_members_org_id_user_id ON org_members(org_id, user_id);

-- DSAR Tables
CREATE INDEX CONCURRENTLY idx_dsars_org_id ON dsars(org_id);
CREATE INDEX CONCURRENTLY idx_dsars_status ON dsars(status);
CREATE INDEX CONCURRENTLY idx_dsars_due_date ON dsars(due_date);
CREATE INDEX CONCURRENTLY idx_dsars_created_at ON dsars(created_at DESC);
CREATE INDEX CONCURRENTLY idx_dsars_org_status ON dsars(org_id, status);

-- Policy Tables
CREATE INDEX CONCURRENTLY idx_policies_org_id ON policies(org_id);
CREATE INDEX CONCURRENTLY idx_policies_status ON policies(status);
CREATE INDEX CONCURRENTLY idx_policies_category ON policies(category);
CREATE INDEX CONCURRENTLY idx_policy_templates_category ON policy_templates(category);

-- Compliance Control Tables
CREATE INDEX CONCURRENTLY idx_controls_org_id ON compliance_controls(org_id);
CREATE INDEX CONCURRENTLY idx_controls_framework ON compliance_controls(framework);
CREATE INDEX CONCURRENTLY idx_controls_status ON compliance_controls(status);
CREATE INDEX CONCURRENTLY idx_controls_org_framework ON compliance_controls(org_id, framework);

-- Incident Tables
CREATE INDEX CONCURRENTLY idx_incidents_org_id ON incidents(org_id);
CREATE INDEX CONCURRENTLY idx_incidents_severity ON incidents(severity);
CREATE INDEX CONCURRENTLY idx_incidents_status ON incidents(status);
CREATE INDEX CONCURRENTLY idx_incidents_created_at ON incidents(created_at DESC);

-- Audit Log Tables
CREATE INDEX CONCURRENTLY idx_audit_log_org_id ON audit_log(org_id);
CREATE INDEX CONCURRENTLY idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX CONCURRENTLY idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX CONCURRENTLY idx_audit_log_action ON audit_log(action);

-- Blockchain Tables
CREATE INDEX CONCURRENTLY idx_travel_rule_org_id ON travel_rule_transfers(org_id);
CREATE INDEX CONCURRENTLY idx_travel_rule_status ON travel_rule_transfers(status);
CREATE INDEX CONCURRENTLY idx_blockchain_connections_org_id ON blockchain_customer_connections(org_id);

-- Notification Tables
CREATE INDEX CONCURRENTLY idx_notifications_org_id ON notifications(org_id);
CREATE INDEX CONCURRENTLY idx_notifications_user_id ON notifications(user_id);
CREATE INDEX CONCURRENTLY idx_notifications_read ON notifications(read);
CREATE INDEX CONCURRENTLY idx_notifications_created_at ON notifications(created_at DESC);
```

### JSON Field Indexes (JSONB columns)

```sql
-- If using JSONB fields for metadata or settings
CREATE INDEX CONCURRENTLY idx_users_preferences_gin ON users USING GIN(preferences);
CREATE INDEX CONCURRENTLY idx_policies_metadata_gin ON policies USING GIN(metadata);

-- Specific JSON path indexes (faster than GIN for specific queries)
CREATE INDEX CONCURRENTLY idx_users_pref_theme ON users((preferences->>'theme'));
CREATE INDEX CONCURRENTLY idx_policies_jurisdiction ON policies((metadata->>'jurisdiction'));
```

### Full-Text Search Indexes

```sql
-- For searching policy content
CREATE INDEX CONCURRENTLY idx_policies_content_fts ON policies
  USING GIN(to_tsvector('english', content));

-- For searching DSAR descriptions
CREATE INDEX CONCURRENTLY idx_dsars_description_fts ON dsars
  USING GIN(to_tsvector('english', description));

-- For searching incident notes
CREATE INDEX CONCURRENTLY idx_incidents_notes_fts ON incidents
  USING GIN(to_tsvector('english', notes));
```

---

## Table Partitioning

### Time-Series Data (Recommended)

Partition tables with heavy write volumes and time-based queries:

```sql
-- Partition audit logs by month
CREATE TABLE audit_log_partitioned (
  id SERIAL,
  org_id INTEGER NOT NULL,
  user_id INTEGER,
  action VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL,
  -- ... other columns
) PARTITION BY RANGE (created_at);

-- Create partitions for each month
CREATE TABLE audit_log_2025_01 PARTITION OF audit_log_partitioned
  FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE audit_log_2025_02 PARTITION OF audit_log_partitioned
  FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');

-- Auto-create future partitions with pg_partman extension
CREATE EXTENSION pg_partman;

SELECT create_parent('public.audit_log_partitioned',
  'created_at',
  'native',
  'monthly',
  p_premake := 3
);
```

### Recommended Tables for Partitioning

1. **audit_log** - High write volume, time-based queries
2. **notifications** - High volume, rarely accessed after 30 days
3. **activity_log** - Continuous growth, time-based analysis
4. **integration_events** - High frequency, time-based retention
5. **blockchain_events** - Continuous blockchain activity tracking

---

## Query Optimization

### Use EXPLAIN ANALYZE

Before and after adding indexes:

```sql
EXPLAIN ANALYZE
SELECT * FROM dsars
WHERE org_id = 123 AND status = 'pending'
ORDER BY created_at DESC
LIMIT 20;
```

### Identify Slow Queries

Enable slow query logging in PostgreSQL:

```sql
-- In postgresql.conf
log_min_duration_statement = 100  # Log queries taking >100ms

-- Or set per session
SET log_min_duration_statement = 100;
```

### Common Query Patterns to Optimize

#### 1. Pagination (Use Cursor-Based Instead of Offset)

**Bad (offset-based):**

```sql
SELECT * FROM dsars
WHERE org_id = 123
ORDER BY created_at DESC
LIMIT 20 OFFSET 1000;  -- Slow for large offsets
```

**Good (cursor-based):**

```sql
SELECT * FROM dsars
WHERE org_id = 123
  AND created_at < '2025-01-01 12:00:00'  -- Last seen timestamp
ORDER BY created_at DESC
LIMIT 20;
```

#### 2. Counting with Filters

**Bad:**

```sql
SELECT COUNT(*) FROM dsars WHERE org_id = 123;  -- Full table scan
```

**Good:**

```sql
-- For approximate counts
SELECT reltuples::bigint AS estimate
FROM pg_class
WHERE relname = 'dsars';

-- For exact counts with conditions (use index)
SELECT COUNT(*) FROM dsars
WHERE org_id = 123 AND status = 'pending';  -- Uses idx_dsars_org_status
```

#### 3. N+1 Query Problem

**Bad:**

```typescript
// Fetches organizations, then makes N queries for policies
const orgs = await db.select().from(organizations);
for (const org of orgs) {
  const policies = await db.select().from(policies).where(eq(policies.orgId, org.id));
}
```

**Good:**

```typescript
// Single query with JOIN
const orgsWithPolicies = await db
  .select()
  .from(organizations)
  .leftJoin(policies, eq(policies.orgId, organizations.id));
```

---

## Connection Pooling

### Recommended Settings

```typescript
// server/db.ts
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // Max connections (adjust based on workload)
  min: 5, // Min connections to keep alive
  idleTimeoutMillis: 30000, // Close idle connections after 30s
  connectionTimeoutMillis: 2000, // Timeout for acquiring connection
  maxUses: 7500, // Close connection after 7500 uses
});
```

### Use PgBouncer for Production

PgBouncer provides connection pooling at the database level:

```ini
# pgbouncer.ini
[databases]
halogate = host=localhost port=5432 dbname=halogate

[pgbouncer]
listen_port = 6432
listen_addr = *
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 20
reserve_pool_size = 5
reserve_pool_timeout = 3
server_lifetime = 3600
server_idle_timeout = 600
```

---

## Data Archival Strategy

### Archive Old Data

```sql
-- Move old audit logs to archive table
CREATE TABLE audit_log_archive (LIKE audit_log INCLUDING ALL);

-- Archive logs older than 2 years
WITH moved_rows AS (
  DELETE FROM audit_log
  WHERE created_at < NOW() - INTERVAL '2 years'
  RETURNING *
)
INSERT INTO audit_log_archive SELECT * FROM moved_rows;

-- Optionally export to cold storage
COPY audit_log_archive TO '/backup/audit_log_archive_2023.csv' CSV HEADER;
```

### Recommended Retention Policies

| Table                   | Retention  | Action                      |
| ----------------------- | ---------- | --------------------------- |
| audit_log               | 2 years    | Archive to cold storage     |
| activity_log            | 1 year     | Archive to cold storage     |
| notifications           | 90 days    | Delete after read           |
| dsars (completed)       | 7 years    | Archive (legal requirement) |
| policies (old versions) | 3 years    | Keep latest 3 versions      |
| incidents (resolved)    | 5 years    | Archive                     |
| training_progress       | Indefinite | Keep (regulatory)           |

---

## Vacuum and Maintenance

### Auto-Vacuum Configuration

```sql
-- Check autovacuum settings
SHOW autovacuum;
SHOW autovacuum_vacuum_scale_factor;

-- Tune for high-write tables
ALTER TABLE audit_log SET (
  autovacuum_vacuum_scale_factor = 0.01,  -- Vacuum when 1% of table is dead
  autovacuum_analyze_scale_factor = 0.005  -- Analyze when 0.5% changes
);
```

### Manual Vacuum (Off-Peak Hours)

```sql
-- Full vacuum (reclaims disk space)
VACUUM FULL audit_log;

-- Analyze statistics
ANALYZE dsars;

-- Reindex (if index bloat detected)
REINDEX TABLE policies;
```

---

## Monitoring Queries

### Check Index Usage

```sql
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC
LIMIT 20;
```

### Check Table Sizes

```sql
SELECT
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
  pg_total_relation_size(schemaname||'.'||tablename) AS bytes
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 20;
```

### Check Cache Hit Ratio

```sql
SELECT
  sum(heap_blks_read) as heap_read,
  sum(heap_blks_hit)  as heap_hit,
  sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) as ratio
FROM pg_statio_user_tables;

-- Target: >99% cache hit ratio
```

### Check Active Queries

```sql
SELECT
  pid,
  now() - query_start as duration,
  state,
  query
FROM pg_stat_activity
WHERE state != 'idle'
  AND query NOT LIKE '%pg_stat_activity%'
ORDER BY duration DESC;
```

---

## Read Replicas

For reporting and analytics, use read replicas:

```typescript
// Create separate connection pool for read replicas
const readPool = new Pool({
  connectionString: process.env.DATABASE_READ_URL,
  max: 10,
});

// Use for heavy queries
async function getComplianceReport(orgId: number) {
  const result = await readPool.query("SELECT * FROM compliance_reports WHERE org_id = $1", [
    orgId,
  ]);
  return result.rows;
}
```

---

## Quick Wins

1. **Add Critical Indexes** - Run index creation scripts above
2. **Enable Slow Query Log** - Identify problematic queries
3. **Implement Cursor Pagination** - Replace offset-based pagination
4. **Archive Old Audit Logs** - Free up space and improve performance
5. **Monitor Cache Hit Ratio** - Ensure >99% hit ratio

---

## Estimated Performance Improvements

- **Indexes:** 10-100x faster queries on filtered/sorted data
- **Partitioning:** 5-10x faster for time-range queries
- **Connection Pooling:** 2-5x more concurrent requests
- **Read Replicas:** Offload 50-70% of database load
- **Archival:** 30-50% reduction in database size

---

## Next Steps

1. Run the critical index creation scripts
2. Set up slow query logging
3. Monitor query performance for 1 week
4. Implement partitioning for audit_log
5. Configure PgBouncer for production
6. Set up automated archival jobs

**See also:**

- PostgreSQL Performance Tuning: https://wiki.postgresql.org/wiki/Performance_Optimization
- Drizzle ORM Best Practices: https://orm.drizzle.team/docs/performance
