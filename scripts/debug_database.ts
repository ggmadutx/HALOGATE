import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function debugDatabase() {
  logger.info("--- [Database Debug] ---");

  try {
    // 1. Check table column type
    const columnInfo = await db.execute(sql`
      SELECT column_name, data_type, udt_name 
      FROM information_schema.columns 
      WHERE table_name = 'platform_events' AND column_name = 'topic'
    `);
    console.log("\n[Column Info: platform_events.topic]");
    console.table(columnInfo.rows);

    // 2. Check enum values for that specific udt_name
    const udtName = columnInfo.rows[0]?.udt_name;
    if (udtName) {
      const enumValues = await db.execute(sql`
        SELECT enumlabel 
        FROM pg_enum 
        JOIN pg_type ON pg_enum.enumtypid = pg_type.oid 
        WHERE pg_type.typname = ${udtName}
      `);
      console.log(`\n[Enum Values: ${udtName}]`);
      console.table(enumValues.rows);
    }

    // 3. Try a raw insert to see if it works with SQL but fails via Drizzle
    try {
      logger.info("\n[Test] Attempting direct SQL insert...");
      await db.execute(sql`
        INSERT INTO platform_events (topic, payload, status) 
        VALUES ('security.penetration_audit_result', '{"test": true}', 'completed')
      `);
      logger.info("[Test] Direct SQL insert SUCCESSFUL.");
      
      // Cleanup
      await db.execute(sql`DELETE FROM platform_events WHERE payload->>'test' = 'true'`);
    } catch (err: any) {
      logger.error("[Test] Direct SQL insert FAILED:", err.message);
    }

    process.exit(0);
  } catch (err) {
    logger.error("[Debug] Critical failure:", err);
    process.exit(1);
  }
}

debugDatabase();
