import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function listTables() {
  logger.info("Listing all platform tables...");
  
  const res = await db.execute(sql`
    SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
  `);
  
  console.log(JSON.stringify(res.rows, null, 2));
  process.exit(0);
}

listTables().catch(err => {
  logger.error("Failed to list tables:", err);
  process.exit(1);
});
