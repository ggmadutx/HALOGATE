import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function checkEnums() {
  logger.info("Checking custom enum types in the database...");
  
  const res = await db.execute(sql`
    SELECT typname FROM pg_type WHERE typcategory = 'E';
  `);
  
  console.log(JSON.stringify(res.rows, null, 2));
  process.exit(0);
}

checkEnums().catch(err => {
  logger.error("Failed to check enums:", err);
  process.exit(1);
});
