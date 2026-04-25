import { logger } from "../server/logger";
import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function executeAffirmationCeremony() {
  logger.info("----------------------------------------------------------------");
  logger.info("🚀 HALOGATE: INITIATING FINAL SOVEREIGNTY AFFIRMATION CEREMONY");
  logger.info("----------------------------------------------------------------");
  logger.info("Epoch: 2026-ROOT");
  logger.info("Clearance: SOVEREIGN_ROOT (Level 9)");
  logger.info("----------------------------------------------------------------\n");

  try {
    // 0. Bypass RLS for Administrative Ceremony
    // We execute this BEFORE importing any services to ensure their init queries succeed
    await db.execute(sql`SET app.bypass_rls = 'true'`);
    logger.info("🔓 Administrative RLS Bypass Enabled.");

    // 1. DYNAMICALLY import services after RLS bypass is set
    const { sovereignAffirmationService } =
      await import("../server/services/SovereignAffirmationService");

    // 2. Execute the Root Affirmation
    logger.info("➡️  Affirming Root Governance Structure...");
    const result = await sovereignAffirmationService.executeRootAffirmation();

    if (result.success) {
      logger.info("✅ ROOT AFFIRMED.");
      logger.info(`📡 Platform Integrity Score: ${result.score.toFixed(2)}%`);
      logger.info(`🔐 Definitive Root Hash: ${result.hash}`);
      logger.info(`⏰ Affinity Timestamp: ${result.timestamp}\n`);
    }

    // 3. Deploy the Master Seal (Final Immutable Lock)
    logger.info("➡️  Deploying MASTER SEAL...");
    const sealResult = await sovereignAffirmationService.deployMasterSeal();

    if (sealResult) {
      logger.info("🔒 MASTER SEAL DEPLOYED. Platform is now SEALED.");
    }

    // 4. Generate Final Manifest
    logger.info("\n➡️  Generating Final Sovereign Manifest...");
    const manifest = await sovereignAffirmationService.generateFinalSovereignManifest();

    logger.info("----------------------------------------------------------------");
    logger.info("🏆 SOVEREIGNTY AFFIRMATION COMPLETE");
    logger.info("----------------------------------------------------------------");
    logger.info(`Manifest Signature: ${manifest.signature}`);
    logger.info(`Status: ${manifest.status}`);
    logger.info("----------------------------------------------------------------");

    process.exit(0);
  } catch (error) {
    logger.error(
      `\n❌ CEREMONY FAILURE: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}

executeAffirmationCeremony();
