import { db } from "../db";
import {
  partnerDeals,
  partnerCommissions,
  partnerTierHistory,
  partnerPerformanceSnapshots,
  resellerPartners,
} from "@shared/schema";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

export async function seedPartnerPortalData(): Promise<void> {
  logger.info("[Seed] Seeding partner portal data...");

  await seedPartnerDeals();
  await seedPartnerCommissions();
  await seedPartnerTierHistory();
  await seedPartnerPerformanceSnapshots();

  logger.info("[Seed] Partner portal data seeding complete.");
}

async function seedPartnerDeals(): Promise<void> {
  const existingDeals = await db.select({ count: sql<number>`count(*)` }).from(partnerDeals);
  if (existingDeals[0]?.count >= 5) {
    logger.info(`[Seed] Partner deals already populated (${existingDeals[0].count}). Skipping.`);
    return;
  }

  const partners = await db
    .select({
      id: resellerPartners.id,
      partnerCode: resellerPartners.partnerCode,
    })
    .from(resellerPartners)
    .limit(5);

  if (partners.length === 0) {
    logger.info("[Seed] No partners found. Skipping partner deals seeding.");
    return;
  }

  const dealTemplates = [
    {
      companyName: "NexGen Crypto Exchange",
      contactName: "Alex Rivera",
      contactEmail: "alex.rivera@nexgencrypto.io",
      estimatedValue: 7500000, // $75,000
      productsInterested: ["MiCA Compliance", "Travel Rule", "SOC 2"],
      notes:
        "Large EU expansion planned for Q2 2026. Looking for comprehensive compliance solution.",
      status: "approved" as const,
    },
    {
      companyName: "TokenVault Holdings",
      contactName: "Jennifer Wu",
      contactEmail: "j.wu@tokenvault.com",
      estimatedValue: 4500000, // $45,000
      productsInterested: ["ISO 27001", "SOC 2", "DORA"],
      notes: "Current OneTrust customer, looking to switch. Budget approved.",
      status: "pending" as const,
    },
    {
      companyName: "DeFi Lending Protocol",
      contactName: "Marcus Johnson",
      contactEmail: "marcus@defilending.io",
      estimatedValue: 3500000, // $35,000
      productsInterested: ["Smart Contract Audits", "GDPR", "MiCA"],
      notes: "Series A funded startup. Fast-moving decision process.",
      status: "won" as const,
    },
    {
      companyName: "Stablecoin Labs",
      contactName: "Sarah Chen",
      contactEmail: "schen@stablecoinlabs.finance",
      estimatedValue: 12000000, // $120,000
      productsInterested: ["Stablecoin Reserves", "MiCA Authorization", "ESMA Reporting"],
      notes: "Enterprise deal. Requires BYOK encryption and custom SLA.",
      status: "pending" as const,
    },
    {
      companyName: "NFT Marketplace Co",
      contactName: "David Park",
      contactEmail: "david@nftmarketplace.art",
      estimatedValue: 2500000, // $25,000
      productsInterested: ["GDPR", "DSAR Automation", "Consent Management"],
      notes: "Strong interest in privacy portal features. Demo scheduled.",
      status: "pending" as const,
    },
  ];

  let seeded = 0;
  const now = new Date();

  for (let i = 0; i < dealTemplates.length && i < partners.length; i++) {
    const template = dealTemplates[i];
    const partner = partners[i % partners.length];
    const protectionExpiry = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const expectedClose = new Date(now.getTime() + (30 + i * 15) * 24 * 60 * 60 * 1000);

    try {
      await db.insert(partnerDeals).values({
        partnerId: partner.id,
        partnerCode: partner.partnerCode,
        companyName: template.companyName,
        contactName: template.contactName,
        contactEmail: template.contactEmail,
        estimatedValue: template.estimatedValue,
        expectedCloseDate: expectedClose,
        productsInterested: template.productsInterested,
        notes: template.notes,
        status: template.status,
        protectionExpiry,
      });
      seeded++;
      logger.info(`[Seed] Created partner deal: ${template.companyName}`);
    } catch (error: any) {
      logger.error(`[Seed] Failed to create deal: ${error.message}`);
    }
  }

  logger.info(`[Seed] Partner deals seeded: ${seeded}`);
}

async function seedPartnerCommissions(): Promise<void> {
  const existingCommissions = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerCommissions);
  if (existingCommissions[0]?.count > 0) {
    logger.info(
      `[Seed] Partner commissions already exist (${existingCommissions[0].count}). Skipping.`,
    );
    return;
  }

  const partners = await db
    .select({
      id: resellerPartners.id,
      partnerCode: resellerPartners.partnerCode,
      companyName: resellerPartners.companyName,
    })
    .from(resellerPartners)
    .limit(5);

  if (partners.length === 0) {
    logger.info("[Seed] No partners found. Skipping partner commissions seeding.");
    return;
  }

  const commissionTemplates = [
    {
      clientName: "CryptoExchange Pro",
      commissionType: "bounty" as const,
      dealValue: 5000000, // $50,000
      commissionRate: 8,
      status: "paid" as const,
      description: "Initial bounty for CryptoExchange Pro enterprise deal",
    },
    {
      clientName: "BlockChain Securities",
      commissionType: "residual" as const,
      dealValue: 3600000, // $36,000 annual
      commissionRate: 5,
      status: "approved" as const,
      description: "Q4 2025 residual commission for ongoing subscription",
    },
    {
      clientName: "DeFi Protocol Alpha",
      commissionType: "bounty" as const,
      dealValue: 2400000, // $24,000
      commissionRate: 10,
      status: "pending" as const,
      description: "Bounty pending for new professional tier customer",
    },
    {
      clientName: "StableToken Inc",
      commissionType: "bonus" as const,
      dealValue: 8000000, // $80,000
      commissionRate: 2,
      status: "approved" as const,
      description: "Quarterly performance bonus - exceeded Q4 targets",
    },
    {
      clientName: "NFT Gallery Ltd",
      commissionType: "residual" as const,
      dealValue: 1800000, // $18,000 annual
      commissionRate: 5,
      status: "paid" as const,
      description: "Q3 2025 residual payment processed",
    },
    {
      clientName: "DAO Governance Corp",
      commissionType: "bounty" as const,
      dealValue: 4200000, // $42,000
      commissionRate: 8,
      status: "pending" as const,
      description: "New enterprise customer - bounty pending deal close",
    },
    {
      clientName: "Wallet Provider Inc",
      commissionType: "residual" as const,
      dealValue: 2800000, // $28,000
      commissionRate: 5,
      status: "approved" as const,
      description: "Q1 2026 residual commission approved for payout",
    },
    {
      clientName: "Crypto Custody Solutions",
      commissionType: "bonus" as const,
      dealValue: 6000000, // $60,000
      commissionRate: 3,
      status: "paid" as const,
      description: "Annual partner performance bonus - Gold tier achievement",
    },
  ];

  let seeded = 0;
  const now = new Date();

  for (let i = 0; i < commissionTemplates.length; i++) {
    const template = commissionTemplates[i];
    const partner = partners[i % partners.length];
    const commissionAmount = Math.round((template.dealValue * template.commissionRate) / 100);
    const periodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const periodEnd = now;

    try {
      await db.insert(partnerCommissions).values({
        partnerId: partner.id,
        partnerCode: partner.partnerCode,
        clientName: template.clientName,
        commissionType: template.commissionType,
        status: template.status,
        dealValue: template.dealValue,
        commissionRate: template.commissionRate,
        commissionAmount,
        periodStart: template.commissionType === "residual" ? periodStart : null,
        periodEnd: template.commissionType === "residual" ? periodEnd : null,
        description: template.description,
        paidAt: template.status === "paid" ? now : null,
        approvedAt: template.status !== "pending" ? now : null,
      });
      seeded++;
      logger.info(`[Seed] Created commission: ${template.clientName} - ${template.commissionType}`);
    } catch (error: any) {
      logger.error(`[Seed] Failed to create commission: ${error.message}`);
    }
  }

  logger.info(`[Seed] Partner commissions seeded: ${seeded}`);
}

async function seedPartnerTierHistory(): Promise<void> {
  const existingHistory = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerTierHistory);
  if (existingHistory[0]?.count > 0) {
    logger.info(
      `[Seed] Partner tier history already exists (${existingHistory[0].count}). Skipping.`,
    );
    return;
  }

  const partners = await db
    .select({
      id: resellerPartners.id,
      partnerCode: resellerPartners.partnerCode,
      currentTier: resellerPartners.tier,
    })
    .from(resellerPartners)
    .limit(5);

  if (partners.length === 0) {
    logger.info("[Seed] No partners found. Skipping tier history seeding.");
    return;
  }

  const tierProgression = [
    { from: "registered", to: "silver", reason: "Completed onboarding and first client referral" },
    { from: "silver", to: "gold", reason: "Achieved $250K+ ARR threshold and certifications" },
    { from: "gold", to: "platinum", reason: "Exceeded $500K ARR and enterprise client wins" },
  ];

  let seeded = 0;
  const now = new Date();

  for (let i = 0; i < partners.length; i++) {
    const partner = partners[i];
    const progressionIndex = i % tierProgression.length;
    const progression = tierProgression[progressionIndex];
    const effectiveDate = new Date(now.getTime() - (90 + i * 30) * 24 * 60 * 60 * 1000);

    try {
      await db.insert(partnerTierHistory).values({
        partnerId: partner.id,
        partnerCode: partner.partnerCode,
        previousTier: progression.from,
        newTier: progression.to,
        reason: progression.reason,
        effectiveDate,
        changedBy: "system",
      });
      seeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create tier history: ${error.message}`);
    }
  }

  logger.info(`[Seed] Partner tier history seeded: ${seeded}`);
}

async function seedPartnerPerformanceSnapshots(): Promise<void> {
  const existingSnapshots = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerPerformanceSnapshots);
  if (existingSnapshots[0]?.count > 0) {
    logger.info(
      `[Seed] Partner performance snapshots already exist (${existingSnapshots[0].count}). Skipping.`,
    );
    return;
  }

  const partners = await db
    .select({
      id: resellerPartners.id,
      partnerCode: resellerPartners.partnerCode,
    })
    .from(resellerPartners)
    .limit(5);

  if (partners.length === 0) {
    logger.info("[Seed] No partners found. Skipping performance snapshots seeding.");
    return;
  }

  let seeded = 0;
  const now = new Date();

  for (let i = 0; i < partners.length; i++) {
    const partner = partners[i];

    for (let monthOffset = 0; monthOffset < 3; monthOffset++) {
      const snapshotMonth = now.getMonth() - monthOffset;
      const snapshotYear = snapshotMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const actualMonth = snapshotMonth < 0 ? snapshotMonth + 12 : snapshotMonth;

      const baseArr = 5000000 + i * 2500000; // $50K - $100K+ base ARR
      const variance = Math.floor((Math.random() - 0.5) * 1000000);

      try {
        await db.insert(partnerPerformanceSnapshots).values({
          partnerId: partner.id,
          partnerCode: partner.partnerCode,
          snapshotMonth: actualMonth + 1, // 1-12
          snapshotYear,
          newArr: Math.round(baseArr * 0.1 + variance),
          totalArr: baseArr + variance,
          churnedArr: Math.floor(baseArr * 0.02),
          newClients: Math.floor(1 + Math.random() * 3),
          activeClients: 5 + i * 2,
          churnedClients: Math.floor(Math.random() * 2),
          avgDealSize: Math.round(baseArr / 5),
          pipelineValue: Math.round(baseArr * 1.5),
          winRate: Math.round(25 + Math.random() * 20),
          avgSalesCycle: Math.floor(30 + Math.random() * 30),
          npsScore: Math.round(40 + Math.random() * 30),
          certificationScore: Math.round(70 + Math.random() * 20),
          dealRegistrations: Math.floor(2 + Math.random() * 4),
          supportTicketsOpened: Math.floor(1 + Math.random() * 5),
          supportTicketsResolved: Math.floor(1 + Math.random() * 4),
        });
        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create performance snapshot: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner performance snapshots seeded: ${seeded}`);
}
