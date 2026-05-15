import { seedJurisdictionMesh } from "/Users/ggmadu/Downloads/HALOGATE/server/storage/jurisdictionStorage";

async function runSeed() {
  try {
    console.log("Running Jurisdiction Mesh seed...");
    await seedJurisdictionMesh();
    console.log("Seed successful.");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

runSeed();
