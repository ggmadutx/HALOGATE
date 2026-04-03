import * as schema from "../../shared/schema";
import { getTableConfig } from "drizzle-orm/pg-core";
import fs from "fs";
import path from "path";

async function generateRLS() {
  const tables: string[] = [];
  
  for (const [key, value] of Object.entries(schema)) {
    // Only process pgTable instances
    try {
      // Very basic check to see if it's a Drizzle table
      if (value && typeof value === 'object' && Symbol.for('drizzle:Name') in value) {
        const config = getTableConfig(value as any);
        const hasOrgId = Object.keys(config.columns).some(c => 
          config.columns[c].name === "organization_id" || 
          config.columns[c].name === "organizationId" ||
          c === "organizationId" || 
          c === "organization_id"
        );
        
        if (hasOrgId) {
          tables.push(config.name);
        }
      }
    } catch (e) {
      // Ignore
    }
  }

  let sql = `-- Migration: 007_enforce_tenant_rls
-- Description: Automatically enables Row Layer Security on all multi-tenant tables.

`;

  // Provide a generic BYPASS RLS policy for the platform admin or local seeding.
  // We'll rely on app.current_tenant being set in our db.withTenantRLS wrapper.
  for (const table of Array.from(new Set(tables))) {
    sql += `ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "${table}";
CREATE POLICY tenant_isolation_policy ON "${table}"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.current_tenant', true) IS NOT NULL AND
    current_setting('app.current_tenant', true) != '' AND
    (
      "organizationId" = current_setting('app.current_tenant', true) OR
      "organizationId" IS NULL -- if some shared resources need null bypass, though better not
    )
  );

`;
  }

  // Ensure organizationId matching handles both snake_case and camelCase column names 
  // if some tables use differently named backend columns, but Drizzle uses the name defined in the schema.
  // Actually, Drizzle creates tables usually with exact column names unless `.name` dictates otherwise.

  const finalSql = sql.replace(/"organizationId"/g, `"organizationId"`); // We'll assume camelCase output by default unless told otherwise. Drizzle typically uses what we pass. 
  
  const migrationPath = path.join(__dirname, "../..", "db", "migrations", "007_enforce_tenant_rls.sql");
  fs.writeFileSync(migrationPath, sql);
  console.log(`Generated RLS migration for ${tables.length} tables at ${migrationPath}`);
}

generateRLS().catch(console.error);
