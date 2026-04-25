import { db, withTenantRLS } from "../db";
import { tenantKmsKeys } from "../../shared/schema-kms";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";

async function runForbiddenQueryTest() {
  logger.info("==========================================");
  logger.info("🛡️  HALOGATE FORBIDDEN QUERY ISOLATION TEST ");
  logger.info("==========================================");

  const tenantA_ID = "org_alpha_" + nanoid(4);
  const tenantB_ID = "org_beta_" + nanoid(4);
  const secretKeyId = "cmk_top_secret_beta_" + nanoid(4);

  try {
    // 1. Seed Tenant B Data (via System Bypass context)
    logger.info(`\n[System Bypass] Seeding Target Data securely for Tenant B (${tenantB_ID})...`);
    await withTenantRLS("system_bypass", async (tx) => {
      await tx.insert(tenantKmsKeys).values({
        id: nanoid(),
        keyId: secretKeyId,
        organizationId: tenantB_ID,
        tenantName: "Target Beta Corp",
        alias: "alias/target-beta",
        keyType: "AES-256",
        keyUsage: "ENCRYPT",
        status: "enabled",
        createdAt: new Date().toISOString(),
        createdBy: "System",
      });
    });
    logger.info("✔️  Tenant B target data seeded successfully.");

    // 2. Attempt Cross-Tenant Attack from Tenant A
    logger.info(
      `\n[Attacker Context] Attempting to query Tenant B's CMK while authenticated as Tenant A (${tenantA_ID})...`,
    );

    // We run the connection via withTenantRLS as Tenant A
    const attackResults = await withTenantRLS(tenantA_ID, async (tx) => {
      // Trying to explicitly query for Tenant B's keys
      return await tx
        .select()
        .from(tenantKmsKeys)
        .where(eq(tenantKmsKeys.organizationId, tenantB_ID));
    });

    if (attackResults.length === 0) {
      logger.info(`\n✅  TEST PASSED: Database Layer successfully blocked the cross-tenant query.`);
      logger.info(
        `    PostgreSQL Row-Level Security restricted results to 0 rows despite the explicit Drizzle .where() targeting Tenant B.`,
      );
    } else {
      logger.error(
        `\n❌  TEST FAILED: Data leakage occurred! Extracted ${attackResults.length} records belonging to a different tenant!`,
      );
      process.exit(1);
    }
  } catch (err: any) {
    logger.error(`\n❌  TEST ERROR: Failed to execute RLS queries -> ${err.message}`);
    process.exit(1);
  }

  process.exit(0);
}

runForbiddenQueryTest().catch((e) => logger.error(`Unhandled error: ${e.message}`));
