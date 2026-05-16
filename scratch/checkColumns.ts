import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function checkColumns() {
  const result = await db.execute(sql`
    SELECT column_name FROM information_schema.columns 
    WHERE table_name = 'griot_predictive_alerts' 
    ORDER BY ordinal_position
  `);
  console.log("=== LIVE DB COLUMNS ===");
  console.log(result.rows.map((r: any) => r.column_name).join(", "));
  process.exit(0);
}

checkColumns();
