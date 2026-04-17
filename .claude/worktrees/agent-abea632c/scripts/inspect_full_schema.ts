import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function inspectFullSchema() {
  logger.info("Inspecting full database schema...");
  
  const tablesRes = await db.execute(sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public';
  `);
  const tables = tablesRes.rows.map(r => r.table_name);
  
  const schema: Record<string, string[]> = {};
  
  for (const table of tables) {
    const columnsRes = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = ${table};
    `);
    schema[table] = columnsRes.rows.map(r => r.column_name);
  }
  
  console.log(JSON.stringify(schema, null, 2));
  process.exit(0);
}

inspectFullSchema().catch(err => {
  logger.error("Failed to inspect schema:", err);
  process.exit(1);
});
