import { regulatoryIngestionService } from "../server/services/regulatoryIngestionService";
import { db, pool } from "../server/db";
import { orgProfiles, rawRegulatoryIngestion, griotPredictiveAlerts } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function runTest() {
  try {
    logger.info("--- STARTING RIP SMART TARGETING VERIFICATION ---");

    // Verify DB connectivity first
    const client = await pool.connect();
    logger.info("Database connection established.");
    client.release();

    // 1. Cleanup old test data
    await db.delete(griotPredictiveAlerts);
    await db.delete(rawRegulatoryIngestion);
    logger.info("Test tables cleaned.");

    // 2. Setup Test Tenants
    const testTenants = [
      {
        name: "EU DeFi Protocol",
        industry: "DeFi",
        companyType: "defi_protocol",
        jurisdictions: ["EU"],
        size: "small",
      },
      {
        name: "Global Exchange",
        industry: "Crypto",
        companyType: "exchange",
        jurisdictions: ["Global", "US", "EU"],
        size: "enterprise",
      },
      {
        name: "US NFT Platform",
        industry: "NFT",
        companyType: "nft_marketplace",
        jurisdictions: ["US"],
        size: "medium",
      },
    ];

    const tenantIds: string[] = [];
    for (const t of testTenants) {
      let [existing] = await db.select().from(orgProfiles).where(eq(orgProfiles.name, t.name));
      if (!existing) {
        [existing] = await db.insert(orgProfiles).values(t).returning();
      } else {
        await db.update(orgProfiles).set(t).where(eq(orgProfiles.id, existing.id));
      }
      tenantIds.push(existing.id);
    }

    logger.info(`Seeded ${tenantIds.length} test tenants.`);

    // 3. Test Scenario A: EU Regulation (Strict matched to DeFi)
    logger.info("\n--- SCENARIO A: EU DeFi Regulation ---");
    const euDefiReg = await regulatoryIngestionService.ingestRawData({
      sourceUrl: "https://esma.europa.eu/defi-alert",
      sourceName: "ESMA",
      jurisdiction: "EU",
      isDraft: true,
      rawContent: "Strict new rules for DeFi protocols in the EU.",
      processingStatus: "PENDING",
    });

    await db
      .update(rawRegulatoryIngestion)
      .set({
        griotSummary: {
          summary: "EU DeFi protocols must register with NCA.",
          griot_advice: "Verify smart contract immutability audits.",
          target_segment: "defi_protocol",
          probability: 0.9,
          drift_score: 75,
          control_impacts: [],
        },
      })
      .where(eq(rawRegulatoryIngestion.id, euDefiReg.id));

    // @ts-ignore
    await regulatoryIngestionService.generatePredictiveAlerts(
      (
        await db
          .select()
          .from(rawRegulatoryIngestion)
          .where(eq(rawRegulatoryIngestion.id, euDefiReg.id))
      )[0],
    );

    const euAlerts = await db
      .select()
      .from(griotPredictiveAlerts)
      .where(eq(griotPredictiveAlerts.regulationId, euDefiReg.id));
    logger.info(`Scenario A Results: Found ${euAlerts.length} alerts.`);
    euAlerts.forEach((a) => {
      const t = testTenants[tenantIds.indexOf(a.tenantId || "")];
      logger.info(` - Alert sent to: ${t?.name} (${t?.companyType})`);
    });

    // 4. Test Scenario B: Global Regulation (Everyone receives)
    logger.info("\n--- SCENARIO B: Global AML Update ---");
    const globalReg = await regulatoryIngestionService.ingestRawData({
      sourceUrl: "https://fatf.org/global-aml",
      sourceName: "FATF",
      jurisdiction: "Global",
      isDraft: true,
      rawContent: "Global AML/CFT updates for all VAs.",
      processingStatus: "PENDING",
    });

    await db
      .update(rawRegulatoryIngestion)
      .set({
        griotSummary: {
          summary: "Global AML updates.",
          griot_advice: "Update KYC procedures.",
          target_segment: "Global",
          probability: 1.0,
          drift_score: 40,
          control_impacts: [],
        },
      })
      .where(eq(rawRegulatoryIngestion.id, globalReg.id));

    // @ts-ignore
    await regulatoryIngestionService.generatePredictiveAlerts(
      (
        await db
          .select()
          .from(rawRegulatoryIngestion)
          .where(eq(rawRegulatoryIngestion.id, globalReg.id))
      )[0],
    );

    const globalAlerts = await db
      .select()
      .from(griotPredictiveAlerts)
      .where(eq(griotPredictiveAlerts.regulationId, globalReg.id));
    logger.info(`Scenario B Results: Found ${globalAlerts.length} alerts.`);

    logger.info("\n--- VERIFICATION COMPLETE ---");
    process.exit(0);
  } catch (err) {
    console.error("CRITICAL ERROR during test run:", err);
    process.exit(1);
  }
}

runTest();
