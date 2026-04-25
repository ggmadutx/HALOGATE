import { db } from "../db";
import {
  resellerPartners,
  orgProfiles,
  walletProfiles,
  orgFrameworks,
  dedicatedNodes,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

async function main() {
  logger.info("🚀 Starting Infrastructure Metrics Seeding...");

  try {
    // 1. Find or create a test partner
    let partner = await db.query.resellerPartners.findFirst();

    if (!partner) {
      logger.info("No partner found, creating a test partner...");
      const [newPartner] = await db
        .insert(resellerPartners)
        .values({
          companyName: "Halogate Test Partner",
          partnerCode: "HALO-TEST-001",
          contactName: "Test Admin",
          contactEmail: "admin@halotest.com",
          isCertifiedPartner: true,
        })
        .returning();
      partner = newPartner;
    }

    logger.info(`Using partner: ${partner.companyName} (${partner.id})`);

    // 2. Create/Update Client A (Critical Resource Usage > 90%)
    const clientAName = "Critical Systems Corp";
    let clientA = await db.query.orgProfiles.findFirst({
      where: eq(orgProfiles.name, clientAName),
    });

    if (!clientA) {
      [clientA] = await db
        .insert(orgProfiles)
        .values({
          name: clientAName,
          industry: "Financial Services",
          size: "medium",
          resellerPartnerId: partner.id,
          provisionedViaReseller: true,
          walletLimit: 10,
          frameworkLimit: 5,
          nodeLimit: 2,
          orgSlug: "critical-systems",
        })
        .returning();
    } else {
      await db
        .update(orgProfiles)
        .set({
          walletLimit: 10,
          frameworkLimit: 5,
          nodeLimit: 2,
          resellerPartnerId: partner.id,
        })
        .where(eq(orgProfiles.id, clientA.id));
    }

    // Seed resources for Client A - Wallets (90% = 9/10)
    const existingWalletsA = await db.query.walletProfiles.findMany({
      where: eq(walletProfiles.orgProfileId, clientA.id),
    });

    if (existingWalletsA.length < 9) {
      const walletsToCreate = 9 - existingWalletsA.length;
      for (let i = 0; i < walletsToCreate; i++) {
        await db.insert(walletProfiles).values({
          orgProfileId: clientA.id,
          walletAddress: `0x${Math.random().toString(16).slice(2, 42)}`,
          blockchain: "ethereum",
          riskLevel: "low",
        });
      }
    }

    // Seed resources for Client A - Nodes (100% = 2/2)
    const existingNodesA = await db.query.dedicatedNodes.findMany({
      where: eq(dedicatedNodes.orgProfileId, clientA.id),
    });

    if (existingNodesA.length < 2) {
      const nodesToCreate = 2 - existingNodesA.length;
      for (let i = 0; i < nodesToCreate; i++) {
        await db.insert(dedicatedNodes).values({
          orgProfileId: clientA.id,
          nodeName: `Primary Node ${i + 1}`,
          nodeType: "validator",
          network: "mainnet",
          status: "active",
        });
      }
    }

    // 3. Create/Update Client B (Warning Resource Usage > 70%)
    const clientBName = "Growth Protocol Ltd";
    let clientB = await db.query.orgProfiles.findFirst({
      where: eq(orgProfiles.name, clientBName),
    });

    if (!clientB) {
      [clientB] = await db
        .insert(orgProfiles)
        .values({
          name: clientBName,
          industry: "Web3 Infrastructure",
          size: "small",
          resellerPartnerId: partner.id,
          provisionedViaReseller: true,
          walletLimit: 10,
          frameworkLimit: 5,
          nodeLimit: 2,
          orgSlug: "growth-protocol",
        })
        .returning();
    } else {
      await db
        .update(orgProfiles)
        .set({
          walletLimit: 10,
          frameworkLimit: 5,
          nodeLimit: 2,
          resellerPartnerId: partner.id,
        })
        .where(eq(orgProfiles.id, clientB.id));
    }

    // Seed resources for Client B - Wallets (70% = 7/10)
    const existingWalletsB = await db.query.walletProfiles.findMany({
      where: eq(walletProfiles.orgProfileId, clientB.id),
    });

    if (existingWalletsB.length < 7) {
      const walletsToCreate = 7 - existingWalletsB.length;
      for (let i = 0; i < walletsToCreate; i++) {
        await db.insert(walletProfiles).values({
          orgProfileId: clientB.id,
          walletAddress: `0x${Math.random().toString(16).slice(2, 42)}`,
          blockchain: "polygon",
          riskLevel: "low",
        });
      }
    }

    // Seed resources for Client B - Frameworks (80% = 4/5)
    const existingFrameworksB = await db.query.orgFrameworks.findMany({
      where: eq(orgFrameworks.orgProfileId, clientB.id),
    });

    if (existingFrameworksB.length < 4) {
      const frameworks = ["GDPR", "MiCA", "SOC2", "ISO27001"];
      const frameworksToCreate = 4 - existingFrameworksB.length;
      const startIdx = existingFrameworksB.length;
      for (let i = 0; i < frameworksToCreate; i++) {
        await db.insert(orgFrameworks).values({
          orgProfileId: clientB.id,
          framework: frameworks[startIdx + i],
          isActive: true,
        });
      }
    }

    logger.info("✅ Infrastructure metrics seeding complete!");
    process.exit(0);
  } catch (error) {
    logger.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

main();
