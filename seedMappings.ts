import { crossMappingStorage } from "/Users/ggmadu/Downloads/HALOGATE/server/storage/crossMappingStorage";

async function runSeed() {
  try {
    console.log("Running Cross-Framework Mappings seed...");
    await crossMappingStorage.seedMappings();
    console.log("Seed successful.");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

runSeed();
