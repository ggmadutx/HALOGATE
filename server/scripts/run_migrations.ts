import { migrationRunner } from "../migrations/migration-runner";

async function main() {
  try {
    const results = await migrationRunner.migrateUp(false);
    console.log(JSON.stringify(results, null, 2));
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}
main();
