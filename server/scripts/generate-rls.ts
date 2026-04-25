import * as schema from "../../shared/schema";
import { getTableConfig } from "drizzle-orm/pg-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

async function generateRLS() {
  const tables: string[] = [];

  for (const [key, value] of Object.entries(schema)) {
    // Only process pgTable instances
    try {
      // Very basic check to see if it's a Drizzle table
      if (value && typeof value === "object" && Symbol.for("drizzle:Name") in value) {
        const config = getTableConfig(value as any);
        const columns = Object.keys(config.columns);

        // Find if any column name or property name matches organization identifiers
        const orgColumn = columns.find((c) => {
          const colName = config.columns[c].name.toLowerCase();
          const propName = c.toLowerCase();
          return (
            colName === "organization_id" ||
            colName === "organizationid" ||
            colName === "orgprofileid" ||
            colName === "org_profile_id" ||
            propName === "organizationid" ||
            propName === "orgprofileid"
          );
        });

        if (orgColumn) {
          tables.push({
            name: config.name,
            column: config.columns[orgColumn].name,
          });
        }
      }
    } catch (e) {
      // Ignore
    }
  }

  let sql = `-- Migration: 007_enforce_tenant_rls
-- Description: Automatically enables Row Layer Security on all multi-tenant tables.
-- Generated at: ${new Date().toISOString()}

`;

  // Provide a generic BYPASS RLS policy for the platform admin or local seeding.
  // We'll rely on app.current_tenant being set in our db.withTenantRLS wrapper.
  for (const table of tables) {
    sql += `ALTER TABLE "${table.name}" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "${table.name}";
CREATE POLICY tenant_isolation_policy ON "${table.name}"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "${table.column}" = current_setting('app.current_tenant', true)
    ) AND NOT EXISTS (
      -- High-Performance Self-Healing Logic: Deny access if tenant is locked
      SELECT 1 FROM "tenant_lock_registry" 
      WHERE "org_profile_id" = current_setting('app.current_tenant', true) 
      AND "is_locked" = true
    )
  );

`;
  }

  const finalSql = sql;

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const migrationPath = path.join(
    __dirname,
    "../..",
    "db",
    "migrations",
    "007_enforce_tenant_rls.sql",
  );
  fs.writeFileSync(migrationPath, finalSql);
  console.log(`Generated RLS migration for ${tables.length} tables at ${migrationPath}`);
}

generateRLS().catch(console.error);
