
import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Checking tables and row counts...");
  
  const tables = [
    "bcdr_plans",
    "incidents",
    "document_versions",
    "casp_authorization_requirements",
    "esma_register_entries",
    "travel_rule_compliance_records",
    "casp_transitional_deadlines"
  ];

  for (const table of tables) {
    try {
      const res = await db.execute(sql.raw(`SELECT COUNT(*) as c FROM "${table}"`));
      const rows = (res as any).rows || res;
      console.log(`✅ Table "${table}" exists. Row count: ${rows[0].c}`);
    } catch (e: any) {
      console.log(`❌ Table "${table}" error:`, e.message);
    }
  }
}

main().catch(console.error);
