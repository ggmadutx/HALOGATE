# Database Migrations

This directory contains SQL migration files for database schema changes.

## Running Migrations

### Manual Execution

```bash
# Connect to your database
psql $DATABASE_URL

# Run a migration
\i migrations/001_add_critical_indexes.sql

# To rollback
\i migrations/001_add_critical_indexes_rollback.sql
```

### Automated with Drizzle

```bash
# Generate migration from schema changes
npx drizzle-kit generate:pg

# Push changes to database
npm run db:push
```

## Migration Files

| File                                  | Description              | Impact                 | Time      |
| ------------------------------------- | ------------------------ | ---------------------- | --------- |
| 001_add_critical_indexes.sql          | Adds performance indexes | 10-100x faster queries | ~5-10 min |
| 001_add_critical_indexes_rollback.sql | Removes indexes          | Degrades performance   | ~2-5 min  |

## Best Practices

1. **Test migrations on staging first**
2. **Use CONCURRENTLY for index creation** (no table locking)
3. **Include rollback scripts** for every migration
4. **Add comments** explaining the purpose
5. **Run ANALYZE** after schema changes
6. **Monitor performance** after applying

## Creating New Migrations

1. Create migration file: `migrations/XXX_description.sql`
2. Create rollback file: `migrations/XXX_description_rollback.sql`
3. Test on local database
4. Test on staging database
5. Schedule production deployment during low-traffic window
6. Monitor performance after deployment

## Migration Template

```sql
-- Migration: Description
-- Date: YYYY-MM-DD
-- Impact: Expected performance impact
-- Estimated Time: X minutes
-- Rollback: XXX_rollback.sql

-- Your migration SQL here

-- Verification queries
-- ANALYZE statements
```

## Current Schema Version

Track applied migrations in a migrations table:

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
  id SERIAL PRIMARY KEY,
  version VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  applied_at TIMESTAMP DEFAULT NOW()
);

-- Record migration
INSERT INTO schema_migrations (version, description)
VALUES ('001', 'Add critical performance indexes');
```

## Troubleshooting

### Index Creation Taking Too Long

```sql
-- Check index creation progress
SELECT
  now()::time,
  a.query,
  p.phase,
  p.blocks_done,
  p.blocks_total,
  p.tuples_done,
  p.tuples_total
FROM pg_stat_progress_create_index p
JOIN pg_stat_activity a ON p.pid = a.pid;
```

### Migration Failed

1. Check error message in terminal
2. Verify table/column names exist
3. Check for conflicting indexes
4. Ensure sufficient disk space
5. Run rollback script if needed

## Documentation

See [DATABASE_OPTIMIZATION.md](../docs/DATABASE_OPTIMIZATION.md) for complete database optimization guide.
