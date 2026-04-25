import { db } from "../db";
import { demoRequests, resellerPartners, partnerCommissions } from "@shared/schema";
import { nanoid } from "nanoid";
import { logger } from "../logger";

/**
 * Halogate Admin Portal Seed - Part 2: Demo Requests & Partner Management
 *
 * Seeds comprehensive data for:
 * - 40 Demo Requests with realistic company scenarios
 * - 20 Reseller Partners across different tiers and regions
 * - 15 Partner Applications (pending partners with reviewedAt = null)
 * - 100 Commission Records with various statuses
 *
 * Uses onConflictDoNothing() for idempotency
 */

// Industry types for blockchain/crypto companies
const INDUSTRIES = [
  "crypto_exchange",
  "defi_protocol",
  "nft_marketplace",
  "stablecoin_issuer",
  "institutional_custody",
  "web3_gaming",
  "traditional_finance",
] as const;

// Company sizes
const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"] as const;

// Compliance frameworks
const FRAMEWORKS = [
  "MiCA",
  "DORA",
  "GDPR",
  "SOC2",
  "ISO27001",
  "GENIUS Act",
  "CCPA",
  "Travel Rule",
];

// Demo request statuses (using schema enum values)
const DEMO_STATUSES = ["new", "contacted", "scheduled", "completed", "declined"] as const;

// Referral sources
const REFERRAL_SOURCES = [
  "website",
  "referral",
  "conference",
  "partner",
  "linkedin",
  "google",
  "webinar",
];

// Timezones
const TIMEZONES = [
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Asia/Tokyo",
];

// Partner tiers (from schema enum)
const PARTNER_TIERS = ["registered", "silver", "gold", "platinum"] as const;

// Commission types (from schema enum)
const COMMISSION_TYPES = ["bounty", "residual", "bonus", "mdf", "clawback"] as const;

// Commission statuses (from schema enum)
const COMMISSION_STATUSES = ["pending", "approved", "paid", "cancelled"] as const;

// Partner company types
const PARTNER_TYPES = ["consulting", "systems_integrator", "var", "msp", "advisory"];

// Territories/Countries
const TERRITORIES = {
  EMEA: ["United Kingdom", "Germany", "France", "Netherlands", "Switzerland", "UAE"],
  APAC: ["Singapore", "Japan", "Australia", "Hong Kong", "South Korea"],
  Americas: ["United States", "Canada", "Brazil", "Mexico"],
};

// Specializations
const SPECIALIZATIONS = [
  "crypto",
  "defi",
  "traditional_finance",
  "enterprise",
  "blockchain_infrastructure",
];

// Helper to pick random items
const pickRandom = <T>(arr: readonly T[] | T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pickRandomMultiple = <T>(arr: readonly T[] | T[], count: number): T[] => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Generate date within range
const randomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Generate demo request data
const DEMO_REQUESTS_DATA = [
  { company: "QuantumTrade Exchange", industry: "crypto_exchange", size: "201-500", status: "new" },
  { company: "SynthFi Protocol", industry: "defi_protocol", size: "51-200", status: "contacted" },
  { company: "ArtVault NFT", industry: "nft_marketplace", size: "11-50", status: "scheduled" },
  { company: "EuroStable AG", industry: "stablecoin_issuer", size: "201-500", status: "completed" },
  {
    company: "VaultSecure Custody",
    industry: "institutional_custody",
    size: "501-1000",
    status: "new",
  },
  { company: "MetaGames Studio", industry: "web3_gaming", size: "51-200", status: "contacted" },
  {
    company: "First Digital Bank",
    industry: "traditional_finance",
    size: "1000+",
    status: "scheduled",
  },
  { company: "LiquidSwap DEX", industry: "defi_protocol", size: "11-50", status: "new" },
  {
    company: "CryptoKnight Exchange",
    industry: "crypto_exchange",
    size: "201-500",
    status: "completed",
  },
  { company: "Pixel Realm NFT", industry: "nft_marketplace", size: "1-10", status: "declined" },
  {
    company: "Sterling Trust",
    industry: "institutional_custody",
    size: "1000+",
    status: "scheduled",
  },
  { company: "YieldMax Protocol", industry: "defi_protocol", size: "51-200", status: "contacted" },
  { company: "GlobalPay Crypto", industry: "crypto_exchange", size: "501-1000", status: "new" },
  { company: "USDe Labs", industry: "stablecoin_issuer", size: "201-500", status: "contacted" },
  { company: "BlockQuest Games", industry: "web3_gaming", size: "51-200", status: "new" },
  {
    company: "Nordic Investment Bank",
    industry: "traditional_finance",
    size: "1000+",
    status: "scheduled",
  },
  {
    company: "SwissVault Custody",
    industry: "institutional_custody",
    size: "501-1000",
    status: "completed",
  },
  { company: "OpenSea Clone", industry: "nft_marketplace", size: "11-50", status: "new" },
  { company: "Compound Clone", industry: "defi_protocol", size: "51-200", status: "contacted" },
  {
    company: "BitMart Exchange",
    industry: "crypto_exchange",
    size: "201-500",
    status: "scheduled",
  },
  { company: "AsiaStable", industry: "stablecoin_issuer", size: "201-500", status: "new" },
  { company: "GameFi Ventures", industry: "web3_gaming", size: "11-50", status: "declined" },
  {
    company: "Deutsche Crypto Bank",
    industry: "traditional_finance",
    size: "1000+",
    status: "contacted",
  },
  { company: "Aegis Custody", industry: "institutional_custody", size: "501-1000", status: "new" },
  {
    company: "RareArt Marketplace",
    industry: "nft_marketplace",
    size: "51-200",
    status: "scheduled",
  },
  { company: "Aave Fork Protocol", industry: "defi_protocol", size: "11-50", status: "new" },
  { company: "CoinBase Rival", industry: "crypto_exchange", size: "501-1000", status: "completed" },
  {
    company: "USDC Alternative",
    industry: "stablecoin_issuer",
    size: "201-500",
    status: "contacted",
  },
  { company: "PlayToEarn Inc", industry: "web3_gaming", size: "51-200", status: "new" },
  {
    company: "Singapore Digital Bank",
    industry: "traditional_finance",
    size: "501-1000",
    status: "scheduled",
  },
  {
    company: "Fireblocks Rival",
    industry: "institutional_custody",
    size: "201-500",
    status: "new",
  },
  { company: "CryptoArt Gallery", industry: "nft_marketplace", size: "1-10", status: "contacted" },
  { company: "UniSwap Clone", industry: "defi_protocol", size: "51-200", status: "scheduled" },
  { company: "OKX Competitor", industry: "crypto_exchange", size: "1000+", status: "new" },
  {
    company: "EUR Stable Token",
    industry: "stablecoin_issuer",
    size: "51-200",
    status: "completed",
  },
  { company: "Virtual Worlds Ltd", industry: "web3_gaming", size: "201-500", status: "new" },
  {
    company: "Barclays Digital",
    industry: "traditional_finance",
    size: "1000+",
    status: "contacted",
  },
  { company: "Cold Wallet Corp", industry: "institutional_custody", size: "51-200", status: "new" },
  {
    company: "Digital Collectibles",
    industry: "nft_marketplace",
    size: "11-50",
    status: "scheduled",
  },
  { company: "Lending Protocol X", industry: "defi_protocol", size: "51-200", status: "new" },
];

// Partner company data for reseller partners
const PARTNER_COMPANIES = [
  {
    name: "Blockchain Advisors Ltd",
    tier: "platinum",
    country: "United Kingdom",
    type: "consulting",
    specialization: "crypto",
  },
  {
    name: "CryptoCompliance GmbH",
    tier: "gold",
    country: "Germany",
    type: "advisory",
    specialization: "defi",
  },
  {
    name: "DeFi Solutions Inc",
    tier: "silver",
    country: "United States",
    type: "systems_integrator",
    specialization: "defi",
  },
  {
    name: "Asia Blockchain Partners",
    tier: "gold",
    country: "Singapore",
    type: "consulting",
    specialization: "crypto",
  },
  {
    name: "Web3 Security Labs",
    tier: "platinum",
    country: "Switzerland",
    type: "advisory",
    specialization: "blockchain_infrastructure",
  },
  {
    name: "Compliance First Pty",
    tier: "silver",
    country: "Australia",
    type: "consulting",
    specialization: "traditional_finance",
  },
  {
    name: "Tokyo Blockchain Group",
    tier: "gold",
    country: "Japan",
    type: "systems_integrator",
    specialization: "enterprise",
  },
  {
    name: "Nordic Crypto Advisory",
    tier: "registered",
    country: "Netherlands",
    type: "advisory",
    specialization: "crypto",
  },
  {
    name: "LatAm DeFi Partners",
    tier: "silver",
    country: "Brazil",
    type: "consulting",
    specialization: "defi",
  },
  {
    name: "MEA Blockchain Hub",
    tier: "registered",
    country: "UAE",
    type: "var",
    specialization: "enterprise",
  },
  {
    name: "Canadian Crypto Counsel",
    tier: "gold",
    country: "Canada",
    type: "advisory",
    specialization: "crypto",
  },
  {
    name: "French Compliance SA",
    tier: "silver",
    country: "France",
    type: "consulting",
    specialization: "traditional_finance",
  },
  {
    name: "HK Digital Advisors",
    tier: "platinum",
    country: "Hong Kong",
    type: "systems_integrator",
    specialization: "crypto",
  },
  {
    name: "Korea Blockchain Labs",
    tier: "gold",
    country: "South Korea",
    type: "consulting",
    specialization: "defi",
  },
  {
    name: "Mexico Crypto Group",
    tier: "registered",
    country: "Mexico",
    type: "var",
    specialization: "crypto",
  },
  {
    name: "SF Blockchain Partners",
    tier: "platinum",
    country: "United States",
    type: "advisory",
    specialization: "enterprise",
  },
  {
    name: "Berlin DeFi Consulting",
    tier: "silver",
    country: "Germany",
    type: "consulting",
    specialization: "defi",
  },
  {
    name: "Swiss Custody Advisors",
    tier: "gold",
    country: "Switzerland",
    type: "advisory",
    specialization: "traditional_finance",
  },
  {
    name: "Sydney Crypto Solutions",
    tier: "silver",
    country: "Australia",
    type: "systems_integrator",
    specialization: "crypto",
  },
  {
    name: "London FinTech Partners",
    tier: "platinum",
    country: "United Kingdom",
    type: "consulting",
    specialization: "traditional_finance",
  },
];

// Pending partner applications (will use resellerPartners with reviewedAt = null)
const PENDING_PARTNER_APPLICATIONS = [
  {
    name: "NewAge Crypto Consulting",
    country: "United States",
    type: "consulting",
    specialization: "crypto",
  },
  { name: "Emerging Markets DeFi", country: "Brazil", type: "advisory", specialization: "defi" },
  {
    name: "Baltic Blockchain Group",
    country: "Netherlands",
    type: "systems_integrator",
    specialization: "enterprise",
  },
  { name: "MENA Crypto Hub", country: "UAE", type: "consulting", specialization: "crypto" },
  { name: "Vietnam Tech Partners", country: "Singapore", type: "var", specialization: "defi" },
  {
    name: "African Blockchain Lab",
    country: "South Africa",
    type: "advisory",
    specialization: "crypto",
  },
  {
    name: "Poland Crypto Services",
    country: "Germany",
    type: "consulting",
    specialization: "traditional_finance",
  },
  {
    name: "India DeFi Solutions",
    country: "Singapore",
    type: "systems_integrator",
    specialization: "defi",
  },
  {
    name: "New Zealand Crypto Co",
    country: "Australia",
    type: "advisory",
    specialization: "crypto",
  },
  {
    name: "Philippines Web3 Group",
    country: "Singapore",
    type: "consulting",
    specialization: "enterprise",
  },
  { name: "Central Europe Partners", country: "Germany", type: "var", specialization: "crypto" },
  { name: "Nordic DeFi Labs", country: "Netherlands", type: "advisory", specialization: "defi" },
  {
    name: "Texas Blockchain Co",
    country: "United States",
    type: "consulting",
    specialization: "crypto",
  },
  {
    name: "Ontario Crypto Group",
    country: "Canada",
    type: "systems_integrator",
    specialization: "traditional_finance",
  },
  {
    name: "Scotland FinTech Ltd",
    country: "United Kingdom",
    type: "advisory",
    specialization: "enterprise",
  },
];

// First names for contacts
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
];

// Last names for contacts
const LAST_NAMES = [
  "Smith",
  "Johnson",
  "Williams",
  "Brown",
  "Jones",
  "Garcia",
  "Miller",
  "Davis",
  "Rodriguez",
  "Martinez",
  "Hernandez",
  "Lopez",
  "Gonzalez",
  "Wilson",
  "Anderson",
  "Thomas",
  "Taylor",
  "Moore",
  "Jackson",
  "Martin",
];

// Job titles
const JOB_TITLES = [
  "CEO",
  "CTO",
  "COO",
  "VP of Compliance",
  "Chief Compliance Officer",
  "Head of Risk",
  "Director of Operations",
  "Compliance Manager",
  "Legal Counsel",
  "VP of Engineering",
];

// Generate email from name and company
const generateEmail = (firstName: string, lastName: string, company: string): string => {
  const domain =
    company
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 15) + ".com";
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;
};

// Generate phone number
const generatePhone = (country: string): string => {
  const prefixes: Record<string, string> = {
    "United States": "+1",
    Canada: "+1",
    "United Kingdom": "+44",
    Germany: "+49",
    France: "+33",
    Netherlands: "+31",
    Switzerland: "+41",
    Singapore: "+65",
    Japan: "+81",
    Australia: "+61",
    "Hong Kong": "+852",
    "South Korea": "+82",
    Brazil: "+55",
    Mexico: "+52",
    UAE: "+971",
  };
  const prefix = prefixes[country] || "+1";
  const number = Math.floor(1000000000 + Math.random() * 9000000000);
  return `${prefix} ${number.toString().slice(0, 3)}-${number.toString().slice(3, 6)}-${number.toString().slice(6)}`;
};

// Generate partner code
const generatePartnerCode = (companyName: string): string => {
  const prefix = companyName
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${suffix}`;
};

/**
 * Seed Demo Requests (40 records)
 */
export async function seedDemoRequests() {
  logger.info("📋 Seeding Demo Requests (40 records)...");

  const demoRequestsData = DEMO_REQUESTS_DATA.map((data, index) => {
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    const frameworks = pickRandomMultiple(FRAMEWORKS, Math.floor(Math.random() * 4) + 1);
    const createdAt = randomDate(new Date("2025-10-01"), new Date("2026-01-20"));

    return {
      id: nanoid(),
      companyName: data.company,
      websiteUrl: `https://www.${data.company.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
      industry: data.industry,
      companySize: data.size,
      complianceChallenges: frameworks,
      annualBudget: pickRandom(["$25k-$50k", "$50k-$100k", "$100k-$250k", "$250k-$500k", "$500k+"]),
      timeline: pickRandom(["Immediate", "1-3 months", "3-6 months", "6-12 months", "Exploring"]),
      fullName: `${firstName} ${lastName}`,
      workEmail: generateEmail(firstName, lastName, data.company),
      phone: generatePhone("United States"),
      jobTitle: pickRandom(JOB_TITLES),
      referralSource: pickRandom(REFERRAL_SOURCES),
      preferredTimeSlots: pickRandomMultiple(
        [
          "Morning EST",
          "Afternoon EST",
          "Morning PST",
          "Afternoon PST",
          "Morning GMT",
          "Afternoon GMT",
        ],
        2,
      ),
      timezone: pickRandom(TIMEZONES),
      message: `Interested in Halogate for ${frameworks.join(", ")} compliance. ${pickRandom(["Currently evaluating multiple vendors.", "Looking for a comprehensive solution.", "Need to meet regulatory deadlines.", "Preparing for upcoming audit."])}`,
      status: data.status as "new" | "contacted" | "scheduled" | "completed" | "declined",
      createdAt,
      updatedAt: createdAt,
    };
  });

  await db.insert(demoRequests).values(demoRequestsData).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${demoRequestsData.length} demo requests`);
}

/**
 * Seed Reseller Partners (20 active partners)
 */
export async function seedResellerPartners() {
  logger.info("🤝 Seeding Reseller Partners (20 active partners)...");

  const partnersData = PARTNER_COMPANIES.map((data, index) => {
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    const createdAt = randomDate(new Date("2024-01-01"), new Date("2025-12-01"));

    // Calculate metrics based on tier
    const tierMultipliers: Record<string, number> = {
      platinum: 4,
      gold: 3,
      silver: 2,
      registered: 1,
    };
    const multiplier = tierMultipliers[data.tier] || 1;

    return {
      id: nanoid(),
      companyName: data.name,
      partnerCode: generatePartnerCode(data.name),
      tier: data.tier as "registered" | "silver" | "gold" | "platinum",
      contactName: `${firstName} ${lastName}`,
      contactEmail: generateEmail(firstName, lastName, data.name),
      contactPhone: generatePhone(data.country),
      contactTitle: pickRandom([
        "Partner Director",
        "Managing Partner",
        "CEO",
        "VP Partnerships",
        "Head of Sales",
      ]),
      website: `https://www.${data.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
      companyType: data.type,
      country: data.country,
      employeeCount: pickRandom(["1-10", "11-50", "51-100", "101-250", "250+"]),
      partnerType: "reseller",
      primaryVerticals: [data.specialization, pickRandom(SPECIALIZATIONS)],
      whyPartner: `${data.name} specializes in ${data.specialization} compliance and has extensive experience serving enterprise clients.`,
      experience: `${Math.floor(Math.random() * 10) + 3}+ years in blockchain compliance consulting`,
      certifiedMembers: Math.floor(Math.random() * 5 * multiplier) + 1,
      activeSeats: Math.floor(Math.random() * 50 * multiplier) + 5,
      totalRevenue: Math.floor((Math.random() * 500000 + 100000) * multiplier),
      discountPercentage: 30 + (multiplier - 1) * 5, // 30%, 35%, 40%, 45%
      mdfPercentage: multiplier >= 3 ? (multiplier - 2) * 5 : 0, // 0%, 0%, 5%, 10%
      isActive: true,
      notes: `Strong partner with ${multiplier >= 3 ? "excellent" : "good"} track record. Primary focus on ${data.specialization} clients in ${data.country}.`,
      reviewedAt: randomDate(createdAt, new Date("2026-01-01")),
      reviewedBy: pickRandom(["admin@halogate.io", "partnerships@halogate.io"]),
      createdAt,
      updatedAt: new Date(),
    };
  });

  await db.insert(resellerPartners).values(partnersData).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${partnersData.length} active reseller partners`);

  return partnersData; // Return for use in commission seeding
}

/**
 * Seed Partner Applications (15 pending applications - stored as inactive partners with no review)
 */
export async function seedPartnerApplications() {
  logger.info("📝 Seeding Partner Applications (15 pending applications)...");

  const applicationsData = PENDING_PARTNER_APPLICATIONS.map((data, index) => {
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    const createdAt = randomDate(new Date("2025-12-01"), new Date("2026-01-20"));

    return {
      id: nanoid(),
      companyName: data.name,
      partnerCode: generatePartnerCode(data.name),
      tier: "registered" as const, // All applications start at registered
      contactName: `${firstName} ${lastName}`,
      contactEmail: generateEmail(firstName, lastName, data.name),
      contactPhone: generatePhone(data.country),
      contactTitle: pickRandom(["CEO", "Founder", "Managing Director", "Partner"]),
      website: `https://www.${data.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
      companyType: data.type,
      country: data.country,
      employeeCount: pickRandom(["1-10", "11-50", "51-100"]),
      partnerType: "reseller",
      primaryVerticals: [data.specialization],
      whyPartner: `We want to partner with Halogate to offer ${data.specialization} compliance solutions to our clients. We have a growing network in ${data.country}.`,
      experience: `${Math.floor(Math.random() * 5) + 1} years of experience in compliance consulting`,
      certifiedMembers: 0,
      activeSeats: 0,
      totalRevenue: 0,
      discountPercentage: 30, // Default registered tier discount
      mdfPercentage: 0,
      isActive: false, // Pending applications are not yet active
      notes: `Pending application - awaiting review. Applicant shows interest in ${data.specialization} market.`,
      reviewedAt: null, // No review yet = pending application
      reviewedBy: null,
      createdAt,
      updatedAt: createdAt,
    };
  });

  await db.insert(resellerPartners).values(applicationsData).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${applicationsData.length} pending partner applications`);
}

/**
 * Seed Commission Records (100 records)
 */
export async function seedCommissionRecords(
  partnerData: Array<{ id: string; partnerCode: string; companyName: string; tier: string }>,
) {
  logger.info("💰 Seeding Commission Records (100 records)...");

  // Client names for commission records
  const CLIENT_NAMES = [
    "CryptoVault Exchange",
    "DeFi Nexus Protocol",
    "ArtBlocks NFT",
    "StableCoin Labs",
    "Fortress Custody",
    "GameFi Studios",
    "ChainLink Bridge",
    "MetaDAO Governance",
    "PayCrypto Solutions",
    "TokenForge Platform",
    "BitSecure Exchange",
    "Yield Protocol",
    "Prime Custody Bank",
    "Node Operators Inc",
    "CryptoPay Global",
    "Asset Chain Labs",
    "GlobalCoin Exchange",
    "LiquidSwap DEX",
    "Euro Stablecoin AG",
    "Glacier Custody",
    "Validator Network",
    "FastPay Crypto",
    "RealWorld Assets",
    "QuantumTrade Exchange",
    "SynthFi Protocol",
    "VaultSecure Custody",
    "First Digital Bank",
    "Sterling Trust",
  ];

  const commissionsData: Array<{
    id: string;
    partnerId: string;
    partnerCode: string;
    submissionId: string | null;
    clientOrgId: string | null;
    clientName: string;
    commissionType: "bounty" | "residual" | "bonus" | "mdf" | "clawback";
    status: "pending" | "approved" | "paid" | "cancelled";
    dealValue: number;
    commissionRate: number;
    commissionAmount: number;
    periodStart: Date | null;
    periodEnd: Date | null;
    description: string;
    approvedBy: string | null;
    approvedAt: Date | null;
    paidAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }> = [];

  for (let i = 0; i < 100; i++) {
    const partner = pickRandom(partnerData);
    const clientName = pickRandom(CLIENT_NAMES);
    const commissionType = pickRandom(COMMISSION_TYPES);
    const status = pickRandom(COMMISSION_STATUSES);
    const createdAt = randomDate(new Date("2025-01-01"), new Date("2026-01-20"));

    // Calculate commission based on type
    let dealValue: number;
    let commissionRate: number;
    let description: string;

    switch (commissionType) {
      case "bounty":
        dealValue = Math.floor(Math.random() * 100000 + 20000) * 100; // $20k-$120k in cents
        commissionRate = Math.floor(Math.random() * 6) + 5; // 5-10%
        description = `Initial bounty commission for ${clientName} deal`;
        break;
      case "residual":
        dealValue = Math.floor(Math.random() * 50000 + 10000) * 100; // $10k-$60k in cents
        commissionRate = Math.floor(Math.random() * 3) + 3; // 3-5%
        description = `Recurring residual commission for ${clientName}`;
        break;
      case "bonus":
        dealValue = Math.floor(Math.random() * 200000 + 50000) * 100; // $50k-$250k in cents
        commissionRate = Math.floor(Math.random() * 3) + 2; // 2-4%
        description = `Performance bonus for exceeding quarterly targets`;
        break;
      case "mdf":
        dealValue = Math.floor(Math.random() * 20000 + 5000) * 100; // $5k-$25k in cents
        commissionRate = 100; // MDF is flat amount, rate = 100%
        description = `Marketing Development Fund allocation for Q${Math.floor(Math.random() * 4) + 1}`;
        break;
      case "clawback":
        dealValue = Math.floor(Math.random() * 30000 + 5000) * 100; // $5k-$35k in cents
        commissionRate = Math.floor(Math.random() * 5) + 5; // 5-9% (negative adjustment)
        description = `Commission clawback - ${clientName} churned within 12 months`;
        break;
      default:
        dealValue = Math.floor(Math.random() * 50000 + 10000) * 100;
        commissionRate = 8;
        description = "Standard commission";
    }

    const commissionAmount =
      commissionType === "clawback"
        ? -Math.floor((dealValue * commissionRate) / 100)
        : Math.floor((dealValue * commissionRate) / 100);

    // Set period for residuals
    const periodStart = commissionType === "residual" ? createdAt : null;
    const periodEnd =
      commissionType === "residual"
        ? new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days later
        : null;

    // Set approval and payment dates based on status
    let approvedBy: string | null = null;
    let approvedAt: Date | null = null;
    let paidAt: Date | null = null;

    if (status === "approved" || status === "paid") {
      approvedBy = pickRandom(["finance@halogate.io", "partnerships@halogate.io"]);
      approvedAt = new Date(createdAt.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000); // 0-7 days after creation
    }

    if (status === "paid") {
      paidAt = new Date(approvedAt!.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000); // 0-14 days after approval
    }

    commissionsData.push({
      id: nanoid(),
      partnerId: partner.id,
      partnerCode: partner.partnerCode,
      submissionId: null,
      clientOrgId: null,
      clientName,
      commissionType,
      status,
      dealValue,
      commissionRate,
      commissionAmount,
      periodStart,
      periodEnd,
      description,
      approvedBy,
      approvedAt,
      paidAt,
      createdAt,
      updatedAt: new Date(),
    });
  }

  // Insert in batches
  const batchSize = 25;
  for (let i = 0; i < commissionsData.length; i += batchSize) {
    const batch = commissionsData.slice(i, i + batchSize);
    await db.insert(partnerCommissions).values(batch).onConflictDoNothing();
  }

  // Calculate summary stats
  const totalCommissions = commissionsData.reduce((sum, c) => sum + c.commissionAmount, 0);
  const pendingCount = commissionsData.filter((c) => c.status === "pending").length;
  const approvedCount = commissionsData.filter((c) => c.status === "approved").length;
  const paidCount = commissionsData.filter((c) => c.status === "paid").length;

  logger.info(`  ✅ Seeded ${commissionsData.length} commission records`);
  logger.info(`     - Pending: ${pendingCount}`);
  logger.info(`     - Approved: ${approvedCount}`);
  logger.info(`     - Paid: ${paidCount}`);
  logger.info(`     - Total Value: $${(totalCommissions / 100).toLocaleString()}`);
}

/**
 * Main seed function - runs all sales/partner seeding
 */
export async function seedHalogateAdminSales() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🎯 HALOGATE ADMIN PORTAL - PART 2: SALES & PARTNER MANAGEMENT");
  logger.info("   Demo Requests, Reseller Partners, Applications, Commissions");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    // Seed demo requests
    await seedDemoRequests();

    // Seed active partners and get their data for commission seeding
    const partners = await seedResellerPartners();

    // Seed pending partner applications
    await seedPartnerApplications();

    // Seed commission records using partner data
    const partnerDataForCommissions = partners.map((p) => ({
      id: p.id,
      partnerCode: p.partnerCode,
      companyName: p.companyName,
      tier: p.tier,
    }));
    await seedCommissionRecords(partnerDataForCommissions);

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ HALOGATE ADMIN SALES SEED COMPLETE");
    logger.info("   Summary:");
    logger.info("   - 40 Demo Requests");
    logger.info("   - 20 Active Reseller Partners");
    logger.info("   - 15 Pending Partner Applications");
    logger.info("   - 100 Commission Records");
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ HALOGATE ADMIN SALES SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
