#!/usr/bin/env tsx

/**
 * CLI tool for running database migrations
 *
 * Usage:
 *   npm run migrate          # Run all pending migrations
 *   npm run migrate:dry-run  # Preview migrations without executing
 *   npm run migrate:rollback <migration_id>  # Rollback a specific migration
 *   npm run migrate:status   # View migration history
 */

import { migrationRunner } from "../migrations/migration-runner";
import { logger } from "../logger";

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || "up";

  try {
    // Initialize migration tracking
    await migrationRunner.initialize();

    switch (command) {
      case "up":
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("       Database Migration - Running Migrations");
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("");

        const results = await migrationRunner.migrateUp(false);

        logger.info("");
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("                    Migration Summary");
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info(`Total migrations: ${results.length}`);
        logger.info(`Successful: ${results.filter((r) => r.success).length}`);
        logger.info(`Failed: ${results.filter((r) => !r.success).length}`);
        logger.info("");

        if (results.some((r) => !r.success)) {
          logger.error("❌ Some migrations failed");
          process.exit(1);
        } else {
          logger.info("✅ All migrations completed successfully");
        }
        break;

      case "dry-run":
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("        Database Migration - Dry Run");
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("");

        const dryRunResults = await migrationRunner.migrateUp(true);

        logger.info("");
        logger.info("✅ Dry run completed");
        logger.info(`Would apply ${dryRunResults.length} migrations`);
        break;

      case "rollback":
        const migrationId = args[1];
        if (!migrationId) {
          logger.error("❌ Error: Migration ID required");
          logger.info("Usage: npm run migrate:rollback <migration_id>");
          process.exit(1);
        }

        logger.info(`🔄 Rolling back migration: ${migrationId}`);
        const rollbackResult = await migrationRunner.rollbackMigration(migrationId);

        if (rollbackResult.success) {
          logger.info(`✅ ${rollbackResult.message}`);
        } else {
          logger.error(`❌ ${rollbackResult.message}: ${rollbackResult.error}`);
          process.exit(1);
        }
        break;

      case "status":
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("          Migration History");
        logger.info("═══════════════════════════════════════════════════════════");
        logger.info("");

        const history = await migrationRunner.getMigrationHistory();

        if (history.length === 0) {
          logger.info("No migrations have been applied yet");
        } else {
          console.table(
            history.map((h) => ({
              ID: h.migration_id,
              Filename: h.filename,
              "Applied At": new Date(h.applied_at).toLocaleString(),
              "Duration (ms)": h.execution_time_ms,
            })),
          );
        }
        break;

      default:
        logger.info("Unknown command:", command);
        logger.info("");
        logger.info("Available commands:");
        logger.info("  up          Run all pending migrations (default)");
        logger.info("  dry-run     Preview migrations without executing");
        logger.info("  rollback    Rollback a specific migration");
        logger.info("  status      View migration history");
        process.exit(1);
    }

    process.exit(0);
  } catch (error: any) {
    logger.error("❌ Migration error:", error.message);
    if (error.stack) {
      logger.error(error.stack);
    }
    process.exit(1);
  }
}

main();
