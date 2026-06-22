import { db } from "../db";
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
  AUTHORIZED: "silver" as const,   // 10% commission
  PREMIER: "gold" as const,        // 15% commission
  ELITE: "platinum" as const       // 20% commission
};

const TIER_COMMISSION_RATES = {
  silver: 10,
  gold: 15,
  platinum: 20,
  registered: 5
};

const TIER_MDF_ALLOCATIONS = {
  silver: 0,
  gold: 10000, // $10,000 annual MDF
  platinum: 25000, // $25,000 annual MDF
  registered: 0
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
  "QuantumBit Exchange", "NovaCoin Markets", "CryptoNexus Pro", "BitSphere Exchange",
  "AtomicTrade Global", "FusionX Exchange", "HyperLedger Markets", "VelocityBit Exchange",
  "NeonTrade Pro", "QuantumLeap Exchange", "CipherCoin Markets", "ZenithTrade Exchange",
  "PulseBit Global", "OrbitCoin Exchange", "NexGen Digital Markets"
];

const DEFI_PROTOCOLS = [
  "SynthSwap Protocol", "YieldForge Finance", "LiquidStake DAO", "VaultMax Protocol",
  "DeFiPrime Labs", "ChainBridge Finance", "SwapMaster Protocol", "LendFlow Finance",
  "StakeHouse Protocol", "FlashLoan Prime", "CrossChain Finance", "YieldMatrix Protocol",
  "AutoCompound DAO", "LeverageMax Protocol", "UniFlow Finance"
];

const STABLECOIN_ISSUERS = [
  "EuroStable AG", "AsiaUSD Foundation", "PacificDollar Corp", "StableReserve Inc",
  "MeridianStable Labs", "TrustCoin Foundation", "AnchorUSD Inc", "StablePeg Protocol",
  "ReserveFund Corp", "GlobalStable Foundation", "SwissFranc Token", "BritStable Ltd",
  "NordicCoin Foundation", "GulfDollar Corp", "PrimeCoin Reserve"
];

const WALLET_PROVIDERS = [
  "VaultGuard Wallets", "SecureKey Digital", "CryptoSafe Pro", "TrustVault Solutions",
  "ChainGuard Custody", "FortressKey Inc", "ColdStore Security", "KeyMaster Wallets",
  "SafeHaven Digital", "IronClad Custody", "PrimeVault Solutions", "ShieldKey Wallets",
  "SentryGuard Digital", "LockBox Custody", "TitanKey Solutions"
];

const NFT_MARKETPLACES = [
  "DigitalArt Exchange", "RareCanvas Markets", "CryptoCollect Pro", "TokenGallery Hub",
  "NFT Prime Markets", "ArtBlock Exchange", "PixelVault Gallery", "MetaArt Markets"
];

const DAO_PLATFORMS = [
  "GovernanceDAO Labs", "VoteChain Protocol", "DecentralGov Inc", "DAOForge Platform",
  "ProposalHub DAO", "ConsensusLabs", "ChainVote Protocol", "CommunityDAO"
];

const CUSTODY_PROVIDERS = [
  "InstitutionalVault", "PrimeAsset Custody", "DigitalTrust Corp", "ChainCustody Pro",
  "FiduciaryVault Inc", "AssetGuard Custody", "TrustBridge Solutions", "VaultSecure Corp"
];

const FIRST_NAMES = ["James", "Sarah", "Michael", "Emma", "David", "Lisa", "Robert", "Jennifer", 
  "William", "Amanda", "Thomas", "Jessica", "Daniel", "Nicole", "Christopher", "Ashley",
  "Matthew", "Stephanie", "Andrew", "Michelle", "Alexander", "Victoria", "Benjamin", "Catherine"];

const LAST_NAMES = ["Chen", "Rodriguez", "Mueller", "Nakamoto", "Thompson", "Garcia", "Kim", "Singh",
  "Williams", "Johnson", "Petrov", "Andersson", "O'Brien", "Yamamoto", "Costa", "Dubois",
  "Johansson", "Novak", "Schmidt", "Tanaka", "Murphy", "Santos", "Berg", "Fischer"];

const PARTNER_COMPANIES = [
  { name: "BlockchainAdvisors Ltd", tier: "platinum", country: "United Kingdom", specializations: ["mica", "dora", "blockchain"] },
  { name: "CryptoCompliance GmbH", tier: "gold", country: "Germany", specializations: ["mica", "gdpr", "iso27001"] },
  { name: "DeFi Consulting Partners", tier: "platinum", country: "Switzerland", specializations: ["blockchain", "soc2", "enterprise"] },
  { name: "Web3 Security Group", tier: "gold", country: "Singapore", specializations: ["blockchain", "soc2", "pci_dss"] },
  { name: "Digital Asset Advisory", tier: "silver", country: "United States", specializations: ["soc2", "blockchain"] },
  { name: "Asia Blockchain Counsel", tier: "gold", country: "Hong Kong", specializations: ["blockchain", "enterprise"] },
  { name: "Nordic Crypto Partners", tier: "silver", country: "Sweden", specializations: ["gdpr", "blockchain"] },
  { name: "MENA Digital Advisory", tier: "platinum", country: "UAE", specializations: ["blockchain", "enterprise", "soc2"] },
  { name: "Pacific Chain Consulting", tier: "gold", country: "Australia", specializations: ["blockchain", "iso27001"] },
  { name: "EU Compliance Experts", tier: "silver", country: "Netherlands", specializations: ["mica", "dora", "gdpr"] },
  { name: "Canadian Crypto Counsel", tier: "gold", country: "Canada", specializations: ["soc2", "blockchain", "hipaa"] },
  { name: "Japan Blockchain Partners", tier: "platinum", country: "Japan", specializations: ["blockchain", "enterprise", "iso27001"] },
  { name: "Latin America DeFi Group", tier: "silver", country: "Brazil", specializations: ["blockchain", "gdpr"] },
  { name: "Korean Digital Advisory", tier: "gold", country: "South Korea", specializations: ["blockchain", "soc2"] },
  { name: "French Crypto Conseil", tier: "silver", country: "France", specializations: ["mica", "gdpr", "dora"] },
];

const DEAL_STAGES = ["pending", "approved", "won", "lost"] as const;

const PRODUCTS_INTERESTED = [
  "MiCA Compliance Suite", "DORA Resilience Package", "SOC 2 Readiness", 
  "ISO 27001 Implementation", "GDPR Privacy Portal", "Travel Rule Compliance",
  "Smart Contract Audit", "Stablecoin Reserves Audit", "GENIUS Act Preparation",
  "VASP Licensing Support", "AML/KYC Integration", "Chain Analytics"
];

const MDF_REQUEST_TYPES = [
  "event_sponsorship", "digital_campaign", "content_marketing", 
  "sales_enablement", "partner_certification"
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
  "hipaa", "soc2", "blockchain", "gdpr", "iso27001", 
  "enterprise", "mica", "dora", "pci_dss", "fedramp"
] as const;

const QBR_AGENDA_ITEMS = [
  "YTD Revenue Review", "Pipeline Analysis", "Client Health Scorecard",
  "Marketing Performance", "Certification Progress", "Q+1 Goals",
  "Co-selling Opportunities", "Support Escalation Review", "MDF Budget Review",
  "Training Completion Status", "New Product Updates", "Competitive Intelligence"
];

const generateEmail = (firstName: string, lastName: string, company: string): string => {
  const domain = company.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 15) + ".com";
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;
};

const generatePartnerCode = (companyName: string): string => {
  const prefix = companyName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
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

async function seedResellerPartners(): Promise<Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>> {
  if (existingPartners[0]?.count >= 10) {
    logger.info(`[Seed] Reseller partners already populated (${existingPartners[0].count}). Fetching existing.`);
    return db.select({
      id: resellerPartners.id,
      partnerCode: resellerPartners.partnerCode,
      companyName: resellerPartners.companyName,
      tier: resellerPartners.tier
    }).from(resellerPartners).limit(15);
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
      partnersData.push({ id, partnerCode, companyName: partner.name, tier });
      logger.info(`[Seed] Created partner: ${partner.name} (${tier})`);
    } catch (error: any) {
      logger.error(`[Seed] Failed to create partner ${partner.name}: ${error.message}`);
    }
  }

  logger.info(`[Seed] Reseller partners seeded: ${partnersData.length}`);
  return partnersData;
}

async function seedPartnerDealRegistrations(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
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
    ...CRYPTO_EXCHANGES.map(c => ({ name: c, type: "exchange" })),
    ...DEFI_PROTOCOLS.map(c => ({ name: c, type: "defi" })),
    ...STABLECOIN_ISSUERS.map(c => ({ name: c, type: "stablecoin" })),
    ...WALLET_PROVIDERS.map(c => ({ name: c, type: "wallet" })),
    ...NFT_MARKETPLACES.map(c => ({ name: c, type: "nft" })),
    ...DAO_PLATFORMS.map(c => ({ name: c, type: "dao" })),
    ...CUSTODY_PROVIDERS.map(c => ({ name: c, type: "custody" })),
  ];

  let seeded = 0;
  const now = new Date();

  for (let i = 0; i < dealsToCreate; i++) {
    const partner = partners[i % partners.length];
    const company = allCompanies[(currentCount + i) % allCompanies.length];
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    
    const dealValueRange = { min: 15000, max: 500000 };
    const estimatedValue = Math.floor((dealValueRange.min + Math.random() * (dealValueRange.max - dealValueRange.min)) * 100);
    
    const stage = pickRandom(DEAL_STAGES);
    const expectedClose = new Date(now.getTime() + (30 + Math.random() * 120) * 24 * 60 * 60 * 1000);
    const protectionExpiry = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const createdAt = randomDate(new Date("2025-06-01"), now);

    const notes = [
      `${company.type.toUpperCase()} client seeking comprehensive compliance solution.`,
      stage === "won" ? "Deal closed successfully." : "",
      stage === "lost" ? "Lost to competitor. Review pricing strategy." : "",
      `ARR target: $${Math.floor(estimatedValue / 100).toLocaleString()}`
    ].filter(Boolean).join(" ");

    try {
      seeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create deal: ${error.message}`);
    }
  }

  logger.info(`[Seed] Partner deal registrations seeded: ${seeded}`);
}

async function seedPartnerCommissionsData(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
  if (existingCommissions[0]?.count >= 30) {
    logger.info(`[Seed] Partner commissions already populated (${existingCommissions[0].count}). Skipping.`);
    return;
  }

  const allClients = [...CRYPTO_EXCHANGES, ...DEFI_PROTOCOLS, ...STABLECOIN_ISSUERS, ...WALLET_PROVIDERS];
  let seeded = 0;
  const now = new Date();

  for (const partner of partners) {
    const commissionRate = TIER_COMMISSION_RATES[partner.tier];
    const numCommissions = Math.floor(2 + Math.random() * 4);

    for (let i = 0; i < numCommissions; i++) {
      const clientName = pickRandom(allClients);
      const commissionType = pickRandom(["bounty", "residual", "bonus"] as const);
      const dealValue = Math.floor((20000 + Math.random() * 200000) * 100);
      const commissionAmount = Math.floor(dealValue * commissionRate / 100);
      const status = pickRandom(["pending", "approved", "paid"] as const);
      const createdAt = randomDate(new Date("2025-01-01"), now);
      const periodStart = commissionType === "residual" ? createdAt : null;
      const periodEnd = commissionType === "residual" 
        ? new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000) 
        : null;

      try {
        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create commission: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner commissions seeded: ${seeded}`);
}

async function seedMdfPrograms(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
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
      const activityEnd = new Date(activityStart.getTime() + (1 + Math.random() * 3) * 24 * 60 * 60 * 1000);
      const createdAt = randomDate(new Date("2025-10-01"), now);

      try {
        mdfSeeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create MDF request: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] MDF budgets seeded: ${budgetSeeded}`);
  logger.info(`[Seed] MDF requests seeded: ${mdfSeeded}`);
}

async function seedPartnerSpecializationsData(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
  if (existingSpecs[0]?.count >= 20) {
    logger.info(`[Seed] Partner specializations already populated (${existingSpecs[0].count}). Skipping.`);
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
        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create specialization: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner specializations seeded: ${seeded}`);
}

async function seedQbrData(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
  if (existingQbrs[0]?.count >= 20) {
    logger.info(`[Seed] QBR sessions already populated (${existingQbrs[0].count}). Skipping.`);
    return;
  }

  let sessionsSeeded = 0;
  let templatesSeeded = 0;
  const now = new Date();
  const quarters = [
    { q: 3, y: 2025 }, { q: 4, y: 2025 }, { q: 1, y: 2026 }
  ];

  for (const partner of partners) {
    if (partner.tier === "registered") continue;

    try {
      templatesSeeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create QBR template: ${error.message}`);
    }

    for (const quarter of quarters) {
      const scheduledDate = new Date(quarter.y, (quarter.q - 1) * 3 + 2, 15);
      const status = scheduledDate < now 
        ? pickRandom(["completed", "completed", "rescheduled"] as const) 
        : "scheduled";

      try {
        sessionsSeeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create QBR session: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] QBR templates seeded: ${templatesSeeded}`);
  logger.info(`[Seed] QBR sessions seeded: ${sessionsSeeded}`);
}

async function seedPartnerPerformanceData(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
  if (existingSnapshots[0]?.count >= 30) {
    logger.info(`[Seed] Partner performance snapshots already populated (${existingSnapshots[0].count}). Skipping.`);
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
        seeded++;
      } catch (error: any) {
        logger.error(`[Seed] Failed to create performance snapshot: ${error.message}`);
      }
    }
  }

  logger.info(`[Seed] Partner performance snapshots seeded: ${seeded}`);
}

async function seedPartnerResources(partners: Array<{
  id: string;
  partnerCode: string;
  companyName: string;
  tier: "registered" | "silver" | "gold" | "platinum";
}>): Promise<void> {
  logger.info(`[Seed] Partner resources (metadata) - resources are served via API/static content`);
  logger.info(`[Seed] Available resources for partners:`);
  
  const resources = [
    { category: "Sales Enablement", items: [
      "Partner Sales Playbook v2.1", "Crypto Compliance Pitch Deck",
      "ROI Calculator Spreadsheet", "Objection Handling Guide"
    ]},
    { category: "Product One-Pagers", items: [
      "MiCA Compliance Suite", "SOC 2 Readiness Package", 
      "DORA Resilience Solution", "Travel Rule Compliance Module"
    ]},
    { category: "Competitive Positioning", items: [
      "Halogate vs OneTrust Comparison", "Blockchain Compliance Market Analysis",
      "Enterprise Pricing Comparison", "Feature Matrix by Tier"
    ]},
    { category: "Demo Environments", items: [
      "Sandbox Demo Portal Access", "Sample Client Implementation",
      "Integration Test Environment", "POC Setup Guide"
    ]},
    { category: "Integration Guides", items: [
      "API Documentation", "Webhook Integration Guide",
      "SSO/SAML Configuration", "Data Migration Toolkit"
    ]},
    { category: "Training Materials", items: [
      "Partner Certification Curriculum", "Product Deep Dive Videos",
      "Compliance Framework Training", "Sales Methodology Workshop"
    ]}
  ];

  for (const category of resources) {
    logger.info(`  📁 ${category.category}: ${category.items.length} items`);
  }
}
