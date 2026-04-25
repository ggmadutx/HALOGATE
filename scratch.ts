import { db } from "./server/db";
import { getDsarRequests, getDsarRequest } from "./server/storage/dsarStorage";

async function run() {
  console.log("Fetching all DSARs...");
  const dsars = await getDsarRequests();
  console.log("All DSARs count:", dsars.length);
}

run()
  .catch(console.error)
  .finally(() => process.exit(0));
