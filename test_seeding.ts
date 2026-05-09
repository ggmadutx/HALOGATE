import { seedRegulatoryCrossReferences } from "./server/storage/complianceStorage";
import { db } from "./server/db";
import { regulatoryCrossReferences } from "./shared/schema/enterprise-modules";
import { count } from "drizzle-orm";

async function run() {
  console.log("Starting seed test...");
  
  // First check count
  const beforeCount = await db.select({ count: count() }).from(regulatoryCrossReferences);
  console.log(`Before seed count: ${beforeCount[0].count}`);

  console.log("Running seedRegulatoryCrossReferences...");
  await seedRegulatoryCrossReferences();
  
  const afterCount = await db.select({ count: count() }).from(regulatoryCrossReferences);
  console.log(`After seed count: ${afterCount[0].count}`);
  
  process.exit(0);
}

run().catch(err => {
  console.error("Error running test:", err);
  process.exit(1);
});
