---
name: schema-sync-discipline
description: Playbook for database schema changes. Enforces Rule 2 (Schema-Before-Service) and prevents broken state by design.
---

# Schema Sync Discipline

Follow this playbook for every task involving database schema modifications. This prevents "Schema Gaps" where service logic references non-existent columns.

## 1. Pre-Migration Check (Rule 2)

Before writing any migration code or adding new columns:

- **Action**: Check if the column/table already exists.
- **Query**: `SELECT column_name FROM information_schema.columns WHERE table_name = 'your_table';`

## 2. Atomic Migration (The Push)

- **Tool**: Always use `npm run db:push` (Drizzle Kit) or equivalent migration tool.
- **Verification**: Verify the command completes successfully. **DO NOT** manually execute SQL and bypass the schema definition files.

## 3. Schema Index Update

- **Action**: Add the new/modified schema file to [shared/schema-index.ts](file:///Users/ggmadu/Downloads/HALOGATE/shared/schema-index.ts).
- **Reason**: Maintains the central source of truth for all 50+ fragmented segments.

## 4. Post-Migration Verification

- **Rule 1 Audit**: Verify the server still boots after the migration.
- **Confirm**: Confirm the new columns are visible in the DB using a fresh `information_schema` check.

## 5. Service Implementation

Only after steps 1-4 are completed can you begin writing services or routes that reference the new schema. This ensures you never ship a broken state by design.
