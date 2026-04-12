
import { db } from "../server/db";
import { rawRegulatoryIngestion } from "../shared/schema/regulatoryIngestion";
import { sql } from "drizzle-orm";

async function findRegulatoryId() {
  console.log("[Diagnostic] Searching for a valid regulatory ingestion ID...");
  
  const [record] = await db.select({ id: rawRegulatoryIngestion.id })
    .from(rawRegulatoryIngestion)
    .limit(1);

  if (record) {
    console.log(`[Diagnostic] Found ID: ${record.id}`);
  } else {
    console.log("[Diagnostic] No regulatory records found. Please seed some data first.");
  }
  process.exit(0);
}

findRegulatoryId().catch(err => {
  console.error(err);
  process.exit(1);
});
