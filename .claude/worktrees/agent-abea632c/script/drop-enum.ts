
import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function main() {
  try {
    console.log("Dropping enum vendor_status CASCADE...");
    await db.execute(sql`DROP TYPE IF EXISTS vendor_status CASCADE;`);
    console.log("Enum dropped successfully.");
  } catch (err) {
    console.error("Failed to drop enum:", err);
  } finally {
    process.exit(0);
  }
}

main();
