import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function checkSchema() {
  const table = "ai_agents";
  logger.info(`Checking columns for table: ${table}`);
  
  const res = await db.execute(sql`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = ${table};
  `);
  
  console.log(JSON.stringify(res.rows, null, 2));
  process.exit(0);
}

checkSchema().catch(err => {
  logger.error("Failed to check schema:", err);
  process.exit(1);
});
