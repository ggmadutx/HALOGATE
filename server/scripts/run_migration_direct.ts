import { db } from "../db";
import { sql } from "drizzle-orm";
import * as fs from "fs";

async function main() {
  try {
    const migrationSql = fs.readFileSync("/Users/ggmadu/Downloads/HALOGATE/server/migrations/0013_drop_v2_features.sql", "utf-8");
    // Only get the UP part
    const upSql = migrationSql.split("-- DOWN")[0].replace(/^-- UP\s*/i, "").trim();
    
    await db.transaction(async (tx) => {
      await tx.execute(sql.raw(upSql));
    });
    console.log("Migration applied successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}
main();
