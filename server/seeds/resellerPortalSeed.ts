import { db } from "../db";
import {
  resellerPartners,
  partnerDeals,
  partnerCommissions,
  partnerPerformanceSnapshots,
  partnerSpecializations,
  mdfRequests,
  partnerMdfBudgets,
  qbrSessions,
  partnerQbrTemplates,
  partnerQbrReports,
  partnerTierHistory,
} from "@shared/schema";
import { sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";

/**
 * Reseller Portal Comprehensive Seed
 *
 * Seeds comprehensive data for the reseller/partner portal including:
 * - Partner program configuration (tier-based benefits)
 * - 50 deal registrations with crypto/blockchain companies
 * - Partner dashboard metrics and performance data
 * - MDF (Marketing Development Funds) programs
 * - Partner resources and enablement materials
 * - QBR (Quarterly Business Review) data
 *
 * Uses blockchain/crypto-specific company names throughout.
 *
 * Partner Tier Mapping:
 * - Authorized = silver (10% commission)
 * - Premier = gold (15% commission)
 * - Elite = platinum (20% commission)
 */

const PARTNER_TIERS = {
  AUTHORIZED: "silver" as const, // 10% commission
  PREMIER: "gold" as const, // 15% commission
  ELITE: "platinum" as const, // 20% commission
};

const TIER_COMMISSION_RATES = {
  silver: 10,
  gold: 15,
  platinum: 20,
  registered: 5,
};

const TIER_MDF_ALLOCATIONS = {
  silver: 0,
  gold: 10000, // $10,000 annual MDF
  platinum: 25000, // $25,000 annual MDF
  registered: 0,
};

const pickRandom = <T>(arr: readonly T[] | T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pickRandomMultiple = <T>(arr: readonly T[] | T[], count: number): T[] => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};
const randomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const CRYPTO_EXCHANGES = [
  "QuantumBit Exchange",
  "NovaCoin Markets",
  "CryptoNexus Pro",
  "BitSphere Exchange",
  "AtomicTrade Global",
  "FusionX Exchange",
  "HyperLedger Markets",
  "VelocityBit Exchange",
  "NeonTrade Pro",
  "QuantumLeap Exchange",
  "CipherCoin Markets",
  "ZenithTrade Exchange",
  "PulseBit Global",
  "OrbitCoin Exchange",
  "NexGen Digital Markets",
];

const DEFI_PROTOCOLS = [
  "SynthSwap Protocol",
  "YieldForge Finance",
  "LiquidStake DAO",
  "VaultMax Protocol",
  "DeFiPrime Labs",
  "ChainBridge Finance",
  "SwapMaster Protocol",
  "LendFlow Finance",
  "StakeHouse Protocol",
  "FlashLoan Prime",
  "CrossChain Finance",
  "YieldMatrix Protocol",
  "AutoCompound DAO",
  "LeverageMax Protocol",
  "UniFlow Finance",
];

const STABLECOIN_ISSUERS = [
  "EuroStable AG",
  "AsiaUSD Foundation",
  "PacificDollar Corp",
  "StableReserve Inc",
  "MeridianStable Labs",
  "TrustCoin Foundation",
  "AnchorUSD Inc",
  "StablePeg Protocol",
  "ReserveFund Corp",
  "GlobalStable Foundation",
  "SwissFranc Token",
  "BritStable Ltd",
  "NordicCoin Foundation",
  "GulfDollar Corp",
  "PrimeCoin Reserve",
];

const WALLET_PROVIDERS = [
  "VaultGuard Wallets",
  "SecureKey Digital",
  "CryptoSafe Pro",
  "TrustVault Solutions",
  "ChainGuard Custody",
  "FortressKey Inc",
  "ColdStore Security",
  "KeyMaster Wallets",
  "SafeHaven Digital",
  "IronClad Custody",
  "PrimeVault Solutions",
  "ShieldKey Wallets",
  "SentryGuard Digital",
  "LockBox Custody",
  "TitanKey Solutions",
];

const NFT_MARKETPLACES = [
  "DigitalArt Exchange",
  "RareCanvas Markets",
  "CryptoCollect Pro",
  "TokenGallery Hub",
  "NFT Prime Markets",
  "ArtBlock Exchange",
  "PixelVault Gallery",
  "MetaArt Markets",
];

const DAO_PLATFORMS = [
  "GovernanceDAO Labs",
  "VoteChain Protocol",
  "DecentralGov Inc",
  "DAOForge Platform",
  "ProposalHub DAO",
  "ConsensusLabs",
  "ChainVote Protocol",
  "CommunityDAO",
];

const CUSTODY_PROVIDERS = [
  "InstitutionalVault",
  "PrimeAsset Custody",
  "DigitalTrust Corp",
  "ChainCustody Pro",
  "FiduciaryVault Inc",
  "AssetGuard Custody",
  "TrustBridge Solutions",
  "VaultSecure Corp",
];

const FIRST_NAMES = [
  "James",
  "Sarah",
  "Michael",
  "Emma",
  "David",
  "Lisa",
  "Robert",
  "Jennifer",
  "William",
  "Amanda",
  "Thomas",
  "Jessica",
  "Daniel",
  "Nicole",
  "Christopher",
  "Ashley",
  "Matthew",
  "Stephanie",
  "Andrew",
  "Michelle",
  "Alexander",
  "Victoria",
  "Benjamin",
  "Catherine",
];

const LAST_NAMES = [
  "Chen",
  "Rodriguez",
  "Mueller",
  "Nakamoto",
  "Thompson",
  "Garcia",
  "Kim",
  "Singh",
  "Williams",
  "Johnson",
  "Petrov",
  "Andersson",
  "O'Brien",
  "Yamamoto",
  "Costa",
  "Dubois",
  "Johansson",
  "Novak",
  "Schmidt",
  "Tanaka",
  "Murphy",
  "Santos",
  "Berg",
  "Fischer",
];

const PARTNER_COMPANIES = [
  {
    name: "BlockchainAdvisors Ltd",
    tier: "platinum",
    country: "United Kingdom",
    specializations: ["mica", "dora", "blockchain"],
  },
  {
    name: "CryptoCompliance GmbH",
    tier: "gold",
    country: "Germany",
    specializations: ["mica", "gdpr", "iso27001"],
  },
  {
    name: "DeFi Consulting Partners",
    tier: "platinum",
    country: "Switzerland",
    specializations: ["blockchain", "soc2", "enterprise"],
  },
  {
    name: "Web3 Security Group",
    tier: "gold",
    country: "Singapore",
    specializations: ["blockchain", "soc2", "pci_dss"],
  },
  {
    name: "Digital Asset Advisory",
    tier: "silver",
    country: "United States",
    specializations: ["soc2", "blockchain"],
  },
  {
    name: "Asia Blockchain Counsel",
    tier: "gold",
    country: "Hong Kong",
    specializations: ["blockchain", "enterprise"],
  },
  {
    name: "Nordic Crypto Partners",
    tier: "silver",
    country: "Sweden",
    specializations: ["gdpr", "blockchain"],
  },
  {
    name: "MENA Digital Advisory",
    tier: "platinum",
    country: "UAE",
    specializations: ["blockchain", "enterprise", "soc2"],
  },
  {
    name: "Pacific Chain Consulting",
    tier: "gold",
    country: "Australia",
    specializations: ["blockchain", "iso27001"],
  },
  {
    name: "EU Compliance Experts",
    tier: "silver",
    country: "Netherlands",
    specializations: ["mica", "dora", "gdpr"],
  },
  {
    name: "Canadian Crypto Counsel",
    tier: "gold",
    country: "Canada",
    specializations: ["soc2", "blockchain", "hipaa"],
  },
  {
    name: "Japan Blockchain Partners",
    tier: "platinum",
    country: "Japan",
    specializations: ["blockchain", "enterprise", "iso27001"],
  },
  {
    name: "Latin America DeFi Group",
    tier: "silver",
    country: "Brazil",
    specializations: ["blockchain", "gdpr"],
  },
  {
    name: "Korean Digital Advisory",
    tier: "gold",
    country: "South Korea",
    specializations: ["blockchain", "soc2"],
  },
  {
    name: "French Crypto Conseil",
    tier: "silver",
    country: "France",
    specializations: ["mica", "gdpr", "dora"],
  },
];

const DEAL_STAGES = ["pending", "approved", "won", "lost"] as const;

const PRODUCTS_INTERESTED = [
  "MiCA Compliance Suite",
  "DORA Resilience Package",
  "SOC 2 Readiness",
  "ISO 27001 Implementation",
  "GDPR Privacy Portal",
  "Travel Rule Compliance",
  "Smart Contract Audit",
  "Stablecoin Reserves Audit",
  "GENIUS Act Preparation",
  "VASP Licensing Support",
  "AML/KYC Integration",
  "Chain Analytics",
];

const MDF_REQUEST_TYPES = [
  "event_sponsorship",
  "digital_campaign",
  "content_marketing",
  "sales_enablement",
  "partner_certification",
] as const;

const MDF_EVENTS = [
  { name: "Consensus 2026 Booth", type: "event_sponsorship", budget: 15000 },
  { name: "ETH Denver Partner Showcase", type: "event_sponsorship", budget: 12000 },
  { name: "Token2049 Singapore Presence", type: "event_sponsorship", budget: 18000 },
  { name: "Web3 Security Webinar Series", type: "digital_campaign", budget: 5000 },
  { name: "DeFi Compliance Masterclass", type: "digital_campaign", budget: 4500 },
  { name: "MiCA Readiness Guide", type: "content_marketing", budget: 3500 },
  { name: "SOC 2 for Crypto Whitepaper", type: "content_marketing", budget: 4000 },
  { name: "Partner Sales Training", type: "sales_enablement", budget: 6000 },
  { name: "Demo Environment Setup", type: "sales_enablement", budget: 3000 },
  { name: "Blockchain Specialist Certification", type: "partner_certification", budget: 8000 },
  { name: "Enterprise Partner Bootcamp", type: "partner_certification", budget: 10000 },
  { name: "LinkedIn Thought Leadership", type: "digital_campaign", budget: 7500 },
  { name: "Industry Report Sponsorship", type: "content_marketing", budget: 5500 },
  { name: "Regional Roadshow", type: "event_sponsorship", budget: 20000 },
  { name: "Crypto Compliance Podcast", type: "content_marketing", budget: 3000 },
];

const SPECIALIZATION_TYPES = [
  "hipaa",
  "soc2",
  "blockchain",
  "gdpr",
  "iso27001",
  "enterprise",
  "mica",
  "dora",
  "pci_dss",
  "fedramp",
] as const;

const QBR_AGENDA_ITEMS = [
  "YTD Revenue Review",
  "Pipeline Analysis",
  "Client Health Scorecard",
  "Marketing Performance",
  "Certification Progress",
  "Q+1 Goals",
  "Co-selling Opportunities",
  "Support Escalation Review",
  "MDF Budget Review",
  "Training Completion Status",
  "New Product Updates",
  "Competitive Intelligence",
];

const generateEmail = (firstName: string, lastName: string, company: string): string => {
  const domain =
    company
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 15) + ".com";
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;
};

const generatePartnerCode = (companyName: string): string => {
  const prefix = companyName
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${suffix}`;
};

export async function seedResellerPortal(): Promise<void> {
  logger.info("[Seed] 🏪 Seeding Reseller Portal data...");

  const partners = await seedResellerPartners();
  if (partners.length === 0) {
    logger.info("[Seed] No partners created, skipping dependent seeds.");
    return;
  }

  await seedPartnerDealRegistrations(partners);
  await seedPartnerCommissionsData(partners);
  await seedMdfPrograms(partners);
  await seedPartnerSpecializationsData(partners);
  await seedQbrData(partners);
  await seedPartnerPerformanceData(partners);
  await seedPartnerResources(partners);

  logger.info("[Seed] 🏪 Reseller Portal seeding complete.");
}

async function seedResellerPartners(): Promise<
  Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>
> {
  const existingPartners = await db.select({ count: sql<number>`count(*)` }).from(resellerPartners);
  if (existingPartners[0]?.count >= 10) {
    logger.info(
      `[Seed] Reseller partners already populated (${existingPartners[0].count}). Fetching existing.`,
    );
    return db
      .select({
        id: resellerPartners.id,
        partnerCode: resellerPartners.partnerCode,
        companyName: resellerPartners.companyName,
        tier: resellerPartners.tier,
      })
      .from(resellerPartners)
      .limit(15);
  }

  const partnersData: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }> = [];

  for (const partner of PARTNER_COMPANIES) {
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    const id = nanoid();
    const partnerCode = generatePartnerCode(partner.name);
    const tier = partner.tier as "silver" | "gold" | "platinum";
    const createdAt = randomDate(new Date("2024-06-01"), new Date("2025-12-01"));
    const commissionRate = TIER_COMMISSION_RATES[tier];

    try {
      await db
        .insert(resellerPartners)
        .values({
          id,
          companyName: partner.name,
          partnerCode,
          tier,
          contactName: `${firstName} ${lastName}`,
          contactEmail: generateEmail(firstName, lastName, partner.name),
          contactPhone: `+1 ${Math.floor(200 + Math.random() * 800)}-${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`,
          contactTitle: pickRandom([
            "Managing Partner",
            "CEO",
            "VP Partnerships",
            "Director of Consulting",
          ]),
          website: `https://www.${partner.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
          companyType: pickRandom(["consulting", "advisory", "systems_integrator"]),
          country: partner.country,
          employeeCount: pickRandom(["11-50", "51-100", "101-250"]),
          partnerType: "reseller",
          primaryVerticals: partner.specializations,
          whyPartner: `${partner.name} specializes in blockchain and digital asset compliance consulting across ${partner.country} region.`,
          experience: `${Math.floor(3 + Math.random() * 8)} years in blockchain/crypto compliance`,
          certifiedMembers: Math.floor(2 + Math.random() * 10),
          activeSeats: Math.floor(5 + Math.random() * 50),
          totalRevenue: Math.floor((50000 + Math.random() * 500000) * 100),
          discountPercentage: 25 + (tier === "platinum" ? 15 : tier === "gold" ? 10 : 5),
          mdfPercentage: tier === "platinum" ? 10 : tier === "gold" ? 5 : 0,
          isActive: true,
          notes: `${tier.charAt(0).toUpperCase() + tier.slice(1)} tier partner with ${commissionRate}% commission rate. Active in ${partner.country} market.`,
          reviewedAt: randomDate(createdAt, new Date()),
          reviewedBy: "partnerships@halogate.io",
          createdAt,
          updatedAt: new Date(),
        })
        .onConflictDoNothing();

      partnersData.push({ id, partnerCode, companyName: partner.name, tier });
      logger.info(`[Seed] Created partner: ${partner.name} (${tier})`);
    } catch (error: any) {
      logger.error(`[Seed] Failed to create partner ${partner.name}: ${error.message}`);
    }
  }

  logger.info(`[Seed] Reseller partners seeded: ${partnersData.length}`);
  return partnersData;
}

async function seedPartnerDealRegistrations(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  const existingDeals = await db.select({ count: sql<number>`count(*)` }).from(partnerDeals);
  const currentCount = existingDeals[0]?.count || 0;

  if (currentCount >= 50) {
    logger.info(`[Seed] Partner deals already populated (${currentCount}). Skipping.`);
    return;
  }

  if (partners.length === 0) {
    logger.info("[Seed] No partners available for deal seeding. Skipping.");
    return;
  }

  const dealsToCreate = 50 - currentCount;
  logger.info(`[Seed] Creating ${dealsToCreate} additional deals (current: ${currentCount})`);

  const allCompanies = [
    ...CRYPTO_EXCHANGES.map((c) => ({ name: c, type: "exchange" })),
    ...DEFI_PROTOCOLS.map((c) => ({ name: c, type: "defi" })),
    ...STABLECOIN_ISSUERS.map((c) => ({ name: c, type: "stablecoin" })),
    ...WALLET_PROVIDERS.map((c) => ({ name: c, type: "wallet" })),
    ...NFT_MARKETPLACES.map((c) => ({ name: c, type: "nft" })),
    ...DAO_PLATFORMS.map((c) => ({ name: c, type: "dao" })),
    ...CUSTODY_PROVIDERS.map((c) => ({ name: c, type: "custody" })),
  ];

  let seeded = 0;
  const now = new Date();

  for (let i = 0; i < dealsToCreate; i++) {
    const partner = partners[i % partners.length];
    const company = allCompanies[(currentCount + i) % allCompanies.length];
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);

    const dealValueRange = { min: 15000, max: 500000 };
    const estimatedValue = Math.floor(
      (dealValueRange.min + Math.random() * (dealValueRange.max - dealValueRange.min)) * 100,
    );

    const stage = pickRandom(DEAL_STAGES);
    const expectedClose = new Date(
      now.getTime() + (30 + Math.random() * 120) * 24 * 60 * 60 * 1000,
    );
    const protectionExpiry = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const createdAt = randomDate(new Date("2025-06-01"), now);

    const notes = [
      `${company.type.toUpperCase()} client seeking comprehensive compliance solution.`,
      stage === "won" ? "Deal closed successfully." : "",
      stage === "lost" ? "Lost to competitor. Review pricing strategy." : "",
      `ARR target: $${Math.floor(estimatedValue / 100).toLocaleString()}`,
    ]
      .filter(Boolean)
      .join(" ");

    try {
      await db
        .insert(partnerDeals)
        .values({
          id: nanoid(),
          partnerId: partner.id,
          partnerCode: partner.partnerCode,
          companyName: company.name,
          contactName: `${firstName} ${lastName}`,
          contactEmail: generateEmail(firstName, lastName, company.name),
          estimatedValue,
          expectedCloseDate: expectedClose,
          productsInterested: pickRandomMultiple(
            PRODUCTS_INTERESTED,
            Math.floor(2 + Math.random() * 4),
          ),
          notes,
          status: stage,
          protectionExpiry,
          createdAt,
          updatedAt: new Date(),
        })
        .onConflictDoNothing();

      seeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create deal: ${error.message}`);
    }
  }

  logger.info(`[Seed] Partner deal registrations seeded: ${seeded}`);
}

async function seedPartnerCommissionsData(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  const existingCommissions = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerCommissions);
  if (existingCommissions[0]?.count >= 30) {
    logger.info(
      `[Seed] Partner commissions already populated (${existingCommissions[0].count}). Skipping.`,
    );
    return;
  }

  const allClients = [
    ...CRYPTO_EXCHANGES,
    ...DEFI_PROTOCOLS,
    ...STABLECOIN_ISSUERS,
    ...WALLET_PROVIDERS,
  ];
  let seeded = 0;
  const now = new Date();

  for (const partner of partners) {
    const commissionRate = TIER_COMMISSION_RATES[partner.tier];
    const numCommissions = Math.floor(2 + Math.random() * 4);

    for (let i = 0; i < numCommissions; i++) {
      const clientName = pickRandom(allClients);
      const commissionType = pickRandom(["bounty", "residual", "bonus"] as const);
      const dealValue = Math.floor((20000 + Math.random() * 200000) * 100);
      const commissionAmount = Math.floor((dealValue * commissionRate) / 100);
      const status = pickRandom(["pending", "approved", "paid"] as const);
      const createdAt = randomDate(new Date("2025-01-01"), now);
      const periodStart = commissionType === "residual" ? createdAt : null;
      const periodEnd =
        commissionType === "residual"
          ? new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000)
          : null;

      try {
        await db
          .insert(partnerCommissions)
          .values({
            id: nanoid(),
            partnerId: partner.id,
            partnerCode: partner.partnerCode,
            clientName,
            commissionType,
            status,
            dealValue,
            commissionRate,
            commissionAmount,
            periodStart,
            periodEnd,
            description: `${commissionType.charAt(0).toUpperCase() + commissionType.slice(1)} commission for ${clientName} - ${partner.tier} tier (${commissionRate}%)`,
            approvedBy: status !== "pending" ? "finance@halogate.io" : null,
            approvedAt: status !== "pending" ? randomDate(createdAt, now) : null,
            paidAt: status === "paid" ? randomDate(createdAt, now) : null,
            createdAt,
            updatedAt: new Date(),
          })
          .onConflictDoNothing();

        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create commission: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner commissions seeded: ${seeded}`);
}

async function seedMdfPrograms(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  const existingMdf = await db.select({ count: sql<number>`count(*)` }).from(mdfRequests);
  if (existingMdf[0]?.count >= 15) {
    logger.info(`[Seed] MDF requests already populated (${existingMdf[0].count}). Skipping.`);
    return;
  }

  let mdfSeeded = 0;
  let budgetSeeded = 0;
  const now = new Date();

  for (const partner of partners) {
    if (partner.tier === "registered" || partner.tier === "silver") continue;

    const mdfAllocation = TIER_MDF_ALLOCATIONS[partner.tier] * 100;

    try {
      await db
        .insert(partnerMdfBudgets)
        .values({
          id: nanoid(),
          partnerId: partner.id,
          partnerCode: partner.partnerCode,
          fiscalYear: 2026,
          totalBudget: mdfAllocation,
          usedBudget: Math.floor(mdfAllocation * 0.4),
          remainingBudget: Math.floor(mdfAllocation * 0.6),
          allocatedBy: "partnerships@halogate.io",
          notes: `FY2026 MDF allocation for ${partner.tier} tier partner`,
          createdAt: new Date("2026-01-01"),
          updatedAt: new Date(),
        })
        .onConflictDoNothing();
      budgetSeeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create MDF budget: ${error.message}`);
    }

    const numRequests = Math.floor(1 + Math.random() * 3);
    for (let i = 0; i < numRequests; i++) {
      const event = pickRandom(MDF_EVENTS);
      const status = pickRandom(["pending", "approved", "completed"] as const);
      const requestedAmount = event.budget * 100;
      const activityStart = randomDate(now, new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000));
      const activityEnd = new Date(
        activityStart.getTime() + (1 + Math.random() * 3) * 24 * 60 * 60 * 1000,
      );
      const createdAt = randomDate(new Date("2025-10-01"), now);

      try {
        await db
          .insert(mdfRequests)
          .values({
            id: nanoid(),
            partnerId: partner.id,
            partnerCode: partner.partnerCode,
            requestType: event.type as (typeof MDF_REQUEST_TYPES)[number],
            eventName: event.name,
            description: `${event.name} - MDF request by ${partner.companyName} for ${event.type.replace(/_/g, " ")}`,
            requestedAmount,
            approvedAmount: status !== "pending" ? Math.floor(requestedAmount * 0.9) : null,
            activityStartDate: activityStart,
            activityEndDate: activityEnd,
            status,
            submittedAt: createdAt,
            reviewedAt: status !== "pending" ? randomDate(createdAt, now) : null,
            reviewedBy: status !== "pending" ? "marketing@halogate.io" : null,
            completedAt: status === "completed" ? randomDate(createdAt, now) : null,
            receiptsSubmitted: status === "completed",
            actualSpend: status === "completed" ? Math.floor(requestedAmount * 0.85) : null,
            createdAt,
            updatedAt: new Date(),
          })
          .onConflictDoNothing();

        mdfSeeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create MDF request: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] MDF budgets seeded: ${budgetSeeded}`);
  logger.info(`[Seed] MDF requests seeded: ${mdfSeeded}`);
}

async function seedPartnerSpecializationsData(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  const existingSpecs = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerSpecializations);
  if (existingSpecs[0]?.count >= 20) {
    logger.info(
      `[Seed] Partner specializations already populated (${existingSpecs[0].count}). Skipping.`,
    );
    return;
  }

  let seeded = 0;
  const now = new Date();

  for (const partner of partners) {
    const numSpecs = partner.tier === "platinum" ? 3 : partner.tier === "gold" ? 2 : 1;
    const specs = pickRandomMultiple(SPECIALIZATION_TYPES, numSpecs);

    for (const spec of specs) {
      const status = pickRandom(["earned", "pending"] as const);
      const earnedAt = status === "earned" ? randomDate(new Date("2024-01-01"), now) : null;
      const expiresAt = earnedAt ? new Date(earnedAt.getTime() + 365 * 24 * 60 * 60 * 1000) : null;

      try {
        await db
          .insert(partnerSpecializations)
          .values({
            id: nanoid(),
            partnerId: partner.id,
            partnerCode: partner.partnerCode,
            specializationType: spec,
            status,
            earnedAt,
            expiresAt,
            certificationProof:
              status === "earned"
                ? `https://certs.halogate.io/${partner.partnerCode}/${spec}`
                : null,
            dealsCompleted: status === "earned" ? Math.floor(3 + Math.random() * 12) : 0,
            clientsServed: status === "earned" ? Math.floor(2 + Math.random() * 8) : 0,
            reviewedBy: status === "earned" ? "certifications@halogate.io" : null,
            reviewedAt: status === "earned" ? earnedAt : null,
            notes: `${spec.toUpperCase()} specialization for ${partner.companyName}`,
            createdAt: randomDate(new Date("2024-06-01"), now),
            updatedAt: new Date(),
          })
          .onConflictDoNothing();

        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create specialization: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner specializations seeded: ${seeded}`);
}

async function seedQbrData(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  const existingQbrs = await db.select({ count: sql<number>`count(*)` }).from(qbrSessions);
  if (existingQbrs[0]?.count >= 20) {
    logger.info(`[Seed] QBR sessions already populated (${existingQbrs[0].count}). Skipping.`);
    return;
  }

  let sessionsSeeded = 0;
  let templatesSeeded = 0;
  const now = new Date();
  const quarters = [
    { q: 3, y: 2025 },
    { q: 4, y: 2025 },
    { q: 1, y: 2026 },
  ];

  for (const partner of partners) {
    if (partner.tier === "registered") continue;

    try {
      await db
        .insert(partnerQbrTemplates)
        .values({
          id: nanoid(),
          partnerId: partner.id,
          partnerCode: partner.partnerCode,
          templateName: `${partner.companyName} QBR Template`,
          description: `Standard quarterly business review template for ${partner.tier} tier partner`,
          sections: [
            { name: "Executive Summary", fields: ["quarter_highlights", "challenges", "wins"] },
            { name: "Revenue Performance", fields: ["ytd_revenue", "pipeline_value", "forecast"] },
            { name: "Client Health", fields: ["active_clients", "churn_risk", "nps_score"] },
            { name: "Certifications", fields: ["current_certs", "in_progress", "planned"] },
            { name: "Action Items", fields: ["owner", "due_date", "status"] },
          ],
          isDefault: true,
          createdAt: randomDate(new Date("2024-06-01"), now),
          updatedAt: new Date(),
        })
        .onConflictDoNothing();
      templatesSeeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create QBR template: ${error.message}`);
    }

    for (const quarter of quarters) {
      const scheduledDate = new Date(quarter.y, (quarter.q - 1) * 3 + 2, 15);
      const status =
        scheduledDate < now
          ? pickRandom(["completed", "completed", "rescheduled"] as const)
          : "scheduled";

      try {
        await db
          .insert(qbrSessions)
          .values({
            id: nanoid(),
            partnerId: partner.id,
            partnerCode: partner.partnerCode,
            scheduledDate,
            duration: 60,
            timezone: "America/New_York",
            assignedManager: pickRandom(["partner.success@halogate.io", "csm@halogate.io"]),
            partnerAttendees: [partner.companyName + " CEO", partner.companyName + " VP Sales"],
            halogateAttendees: ["Partner Success Manager", "Account Executive"],
            meetingLink: `https://meet.halogate.io/qbr/${partner.partnerCode}/Q${quarter.q}-${quarter.y}`,
            agenda: pickRandomMultiple(QBR_AGENDA_ITEMS, 6),
            status,
            confirmedAt:
              status !== "scheduled"
                ? randomDate(
                    new Date(scheduledDate.getTime() - 7 * 24 * 60 * 60 * 1000),
                    scheduledDate,
                  )
                : null,
            completedAt: status === "completed" ? scheduledDate : null,
            notes:
              status === "completed"
                ? `Q${quarter.q} ${quarter.y} QBR completed successfully. Partner showing strong growth.`
                : null,
            actionItems:
              status === "completed"
                ? [
                    "Follow up on pipeline deals",
                    "Schedule certification training",
                    "Review MDF utilization",
                  ]
                : null,
            nextQbrDate: status === "completed" ? new Date(quarter.y, quarter.q * 3 + 2, 15) : null,
            quarter: quarter.q,
            year: quarter.y,
            createdAt: new Date(scheduledDate.getTime() - 30 * 24 * 60 * 60 * 1000),
            updatedAt: new Date(),
          })
          .onConflictDoNothing();

        sessionsSeeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create QBR session: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] QBR templates seeded: ${templatesSeeded}`);
  logger.info(`[Seed] QBR sessions seeded: ${sessionsSeeded}`);
}

async function seedPartnerPerformanceData(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  const existingSnapshots = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerPerformanceSnapshots);
  if (existingSnapshots[0]?.count >= 30) {
    logger.info(
      `[Seed] Partner performance snapshots already populated (${existingSnapshots[0].count}). Skipping.`,
    );
    return;
  }

  let seeded = 0;
  const now = new Date();

  for (const partner of partners) {
    const tierMultiplier = partner.tier === "platinum" ? 3 : partner.tier === "gold" ? 2 : 1;
    const baseArr = 50000 + Math.random() * 150000 * tierMultiplier;

    for (let monthOffset = 0; monthOffset < 6; monthOffset++) {
      const snapshotDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
      const snapshotMonth = snapshotDate.getMonth() + 1;
      const snapshotYear = snapshotDate.getFullYear();

      const monthlyVariance = 1 + (Math.random() - 0.5) * 0.2;
      const arr = Math.floor(baseArr * monthlyVariance * 100);

      try {
        await db
          .insert(partnerPerformanceSnapshots)
          .values({
            id: nanoid(),
            partnerId: partner.id,
            partnerCode: partner.partnerCode,
            snapshotMonth,
            snapshotYear,
            newArr: Math.floor(arr * 0.15),
            totalArr: arr,
            churnedArr: Math.floor(arr * 0.03),
            newClients: Math.floor(1 + Math.random() * 3 * tierMultiplier),
            activeClients: Math.floor(5 + Math.random() * 10 * tierMultiplier),
            churnedClients: Math.floor(Math.random() * 2),
            avgDealSize: Math.floor(arr / (5 + Math.random() * 5)),
            pipelineValue: Math.floor(arr * (1.5 + Math.random() * 0.5)),
            winRate: Math.floor(25 + Math.random() * 25 + tierMultiplier * 5),
            avgSalesCycle: Math.floor(30 + Math.random() * 30),
            npsScore: Math.floor(40 + Math.random() * 30 + tierMultiplier * 5),
            certificationScore: Math.floor(60 + Math.random() * 30 + tierMultiplier * 5),
            dealRegistrations: Math.floor(2 + Math.random() * 5 * tierMultiplier),
            supportTicketsOpened: Math.floor(1 + Math.random() * 5),
            supportTicketsResolved: Math.floor(1 + Math.random() * 4),
            createdAt: snapshotDate,
          })
          .onConflictDoNothing();

        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create performance snapshot: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner performance snapshots seeded: ${seeded}`);
}

async function seedPartnerResources(
  partners: Array<{
    id: string;
    partnerCode: string;
    companyName: string;
    tier: "registered" | "silver" | "gold" | "platinum";
  }>,
): Promise<void> {
  logger.info(`[Seed] Partner resources (metadata) - resources are served via API/static content`);
  logger.info(`[Seed] Available resources for partners:`);

  const resources = [
    {
      category: "Sales Enablement",
      items: [
        "Partner Sales Playbook v2.1",
        "Crypto Compliance Pitch Deck",
        "ROI Calculator Spreadsheet",
        "Objection Handling Guide",
      ],
    },
    {
      category: "Product One-Pagers",
      items: [
        "MiCA Compliance Suite",
        "SOC 2 Readiness Package",
        "DORA Resilience Solution",
        "Travel Rule Compliance Module",
      ],
    },
    {
      category: "Competitive Positioning",
      items: [
        "Halogate vs OneTrust Comparison",
        "Blockchain Compliance Market Analysis",
        "Enterprise Pricing Comparison",
        "Feature Matrix by Tier",
      ],
    },
    {
      category: "Demo Environments",
      items: [
        "Sandbox Demo Portal Access",
        "Sample Client Implementation",
        "Integration Test Environment",
        "POC Setup Guide",
      ],
    },
    {
      category: "Integration Guides",
      items: [
        "API Documentation",
        "Webhook Integration Guide",
        "SSO/SAML Configuration",
        "Data Migration Toolkit",
      ],
    },
    {
      category: "Training Materials",
      items: [
        "Partner Certification Curriculum",
        "Product Deep Dive Videos",
        "Compliance Framework Training",
        "Sales Methodology Workshop",
      ],
    },
  ];

  for (const category of resources) {
    logger.info(`  📁 ${category.category}: ${category.items.length} items`);
  }
}
