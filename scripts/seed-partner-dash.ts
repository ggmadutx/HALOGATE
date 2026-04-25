import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../shared/schema";
import { logger } from "../server/logger";
import { addDays, subMonths, startOfMonth } from "date-fns";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

const client = postgres(DATABASE_URL);
const db = drizzle(client, { schema });

async function seedPartnerDash() {
  logger.info("🚀 Starting 'The Cockpit' (Partner Portal) data seeding...");

  try {
    // 1. Create a Reseller User
    const [partnerUser] = await db
      .insert(schema.users)
      .values({
        username: "partner_alpha",
        email: "alpha@halogate.partners",
        password: "hashed_password_placeholder", // Not used for direct login in this context
        role: "reseller",
        orgProfileId: "org_partner_alpha_root",
        status: "active",
      })
      .onConflictDoNothing()
      .returning();

    const userId =
      partnerUser?.id ||
      (
        await db.query.users.findFirst({
          where: (u, { eq }) => eq(u.email, "alpha@halogate.partners"),
        })
      )?.id;

    if (!userId) {
      logger.error("❌ Failed to create or find partner user.");
      return;
    }

    // 2. Create the Reseller Partner Profile
    const partnerCode = "HG-ALPHA-2026";
    const [partner] = await db
      .insert(schema.resellerPartners)
      .values({
        userId,
        companyName: "Halogate Alpha Partners",
        partnerCode,
        isCertifiedPartner: true,
        commissionRate: 0.25, // 25% for Emerald Tier
        contactName: "Alpha One",
        contactEmail: "alpha@halogate.partners",
        website: "https://alpha.partners",
        companyType: "Managed Security Provider",
        country: "Switzerland",
        isActive: true,
        totalRevenue: 45000000, // $450,000.00
        activeSeats: 1250,
      })
      .onConflictDoNothing()
      .returning();

    const partnerId =
      partner?.id ||
      (
        await db.query.resellerPartners.findFirst({
          where: (p, { eq }) => eq(p.partnerCode, partnerCode),
        })
      )?.id;

    if (!partnerId) {
      logger.error("❌ Failed to create or find partner profile.");
      return;
    }

    logger.info(`✅ Partner Profile: ${partnerCode} (ID: ${partnerId})`);

    // 3. Seed Partner Deals
    const dealData = [
      { company: "CryptoBank AG", value: 12500000, status: "closed" as const, daysAgo: 15 },
      { company: "Nakamoto Logistics", value: 7500000, status: "qualified" as const, daysAgo: 5 },
      { company: "DAO Governance Sol", value: 35000000, status: "pending" as const, daysAgo: 2 },
      { company: "Sovereign Nodes LLC", value: 15000000, status: "closed" as const, daysAgo: 45 },
      { company: "Emerald Protocol", value: 2500000, status: "qualified" as const, daysAgo: 10 },
    ];

    for (const d of dealData) {
      await db.insert(schema.partnerDeals).values({
        partnerId,
        partnerCode,
        companyName: d.company,
        contactName: "John Doe",
        contactEmail: `contact@${d.company.toLowerCase().replace(/ /g, "")}.com`,
        estimatedValue: d.value,
        status: d.status,
        expectedCloseDate: addDays(new Date(), 30),
        protectionExpiry: addDays(new Date(), 180),
        registeredAt: addDays(new Date(), -d.daysAgo),
      });
    }
    logger.info("✅ Seeded 5 tactical partner deals.");

    // 4. Seed Commissions
    const commissionData = [
      { client: "CryptoBank AG", amount: 312500, type: "one-time" as const },
      { client: "Sovereign Nodes LLC", amount: 375000, type: "residual" as const },
      { client: "Global Custody Inc", amount: 150000, type: "bonus" as const },
    ];

    for (const c of commissionData) {
      await db.insert(schema.partnerCommissions).values({
        partnerId,
        partnerCode,
        clientName: c.client,
        commissionType: c.type,
        dealValue: c.amount * 4,
        commissionRate: 25,
        commissionAmount: c.amount,
        status: "paid",
        paidAt: addDays(new Date(), -5),
      });
    }
    logger.info("✅ Seeded commissions history.");

    // 5. Seed Performance Snapshots (6 Months)
    for (let i = 0; i < 6; i++) {
      const date = subMonths(startOfMonth(new Date()), i);
      await db.insert(schema.partnerPerformanceSnapshots).values({
        partnerId,
        partnerCode,
        snapshotMonth: date.getMonth() + 1,
        snapshotYear: date.getFullYear(),
        newArr: 500000 + Math.random() * 200000,
        totalArr: 40000000 - i * 5000000,
        activeClients: 15 - i,
        commissionsEarned: 125000 + Math.random() * 50000,
        tier: "platinum",
      });
    }
    logger.info("✅ Generated 6-month performance audit trail.");

    // 6. Seed Client Health Snapshots
    const clients = [
      { name: "CryptoBank AG", score: 92 },
      { name: "Nakamoto Logistics", score: 78 },
      { name: "Sovereign Nodes LLC", score: 85 },
    ];

    for (const c of clients) {
      // Need to find or create managed clients first to link health
      const [managedClient] = await db
        .insert(schema.resellerManagedClients)
        .values({
          resellerId: partnerId,
          companyName: c.name,
          clientOrgId: `org_${c.name.toLowerCase().replace(/ /g, "_")}`,
          subscriptionTier: "business_global",
          status: "active",
        })
        .onConflictDoNothing()
        .returning();

      if (managedClient) {
        await db.insert(schema.resellerClientHealthSnapshots).values({
          clientId: managedClient.id,
          resellerId: partnerId,
          overallScore: c.score,
          controlImplementation: c.score - 5,
          policyCompliance: c.score + 3,
          trainingCompletion: 100,
          metrics: {
            lastAudit: addDays(new Date(), -10).toISOString(),
          },
        });
      }
    }
    logger.info("✅ Established managed client health telemetry.");

    logger.info("✨ 'The Cockpit' operationalization data seeded successfully.");
  } catch (error) {
    logger.error(`❌ Seed failed: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    process.exit(0);
  }
}

seedPartnerDash();
