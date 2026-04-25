import { db } from "../db";
import {
  orgProfiles,
  customerHealthScores,
  onboardingProgress,
  onboardingChecklists,
  supportTickets,
  users,
} from "@shared/schema";
import { sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";

/**
 * Halogate Admin Portal Seed - Part 1: Customer & Tenant Management
 *
 * Seeds comprehensive data for:
 * - 30 Organizations/Tenants across different industries and tiers
 * - 30 Customer Health Metrics records
 * - 30 Client Onboarding Progress records
 * - 50 Support Tickets with realistic scenarios
 *
 * Uses onConflictDoNothing() for idempotency
 */

// Industry types for blockchain/crypto organizations
const INDUSTRIES = [
  "crypto_exchange",
  "defi_protocol",
  "nft_marketplace",
  "stablecoin_issuer",
  "institutional_custody",
  "web3_gaming",
  "blockchain_infrastructure",
  "dao_governance",
  "payment_processor",
  "tokenization_platform",
];

// Subscription tiers from schema (using actual enum values)
const SUBSCRIPTION_TIERS = [
  "essentials",
  "diy",
  "starter",
  "professional",
  "enterprise",
  "enterprise_plus",
  "custom",
] as const;

// Organization lifecycle stages from schema
const LIFECYCLE_STAGES = [
  "onboarding",
  "assessment",
  "implementation",
  "monitoring",
  "completion",
] as const;

// Company size categories
const COMPANY_SIZES = ["startup", "small", "medium", "large", "enterprise"] as const;

// Primary blockchain chains
const CHAINS = [
  "ethereum",
  "polygon",
  "solana",
  "arbitrum",
  "base",
  "avalanche",
  "bnb_chain",
  "optimism",
];

// Jurisdictions
const JURISDICTIONS = ["US", "EU", "UK", "APAC", "LATAM", "MEA", "Global"];

// Regulations
const REGULATIONS = [
  "GDPR",
  "CCPA",
  "MiCA",
  "GENIUS_Act",
  "SOC2",
  "ISO27001",
  "Travel_Rule",
  "DORA",
];

/**
 * Generate 30 realistic organization profiles for blockchain/crypto companies
 */
const ORGANIZATION_DATA = [
  {
    name: "CryptoVault Exchange",
    industry: "crypto_exchange",
    tier: "enterprise",
    stage: "monitoring",
    size: "enterprise",
    completed: true,
  },
  {
    name: "DeFi Nexus Protocol",
    industry: "defi_protocol",
    tier: "professional",
    stage: "implementation",
    size: "medium",
    completed: false,
  },
  {
    name: "ArtBlocks NFT",
    industry: "nft_marketplace",
    tier: "starter",
    stage: "assessment",
    size: "small",
    completed: false,
  },
  {
    name: "StableCoin Labs",
    industry: "stablecoin_issuer",
    tier: "enterprise_plus",
    stage: "monitoring",
    size: "large",
    completed: true,
  },
  {
    name: "Fortress Custody",
    industry: "institutional_custody",
    tier: "custom",
    stage: "completion",
    size: "enterprise",
    completed: true,
  },
  {
    name: "GameFi Studios",
    industry: "web3_gaming",
    tier: "professional",
    stage: "implementation",
    size: "medium",
    completed: false,
  },
  {
    name: "ChainLink Bridge",
    industry: "blockchain_infrastructure",
    tier: "enterprise",
    stage: "monitoring",
    size: "large",
    completed: true,
  },
  {
    name: "MetaDAO Governance",
    industry: "dao_governance",
    tier: "starter",
    stage: "onboarding",
    size: "startup",
    completed: false,
  },
  {
    name: "PayCrypto Solutions",
    industry: "payment_processor",
    tier: "professional",
    stage: "assessment",
    size: "medium",
    completed: false,
  },
  {
    name: "TokenForge Platform",
    industry: "tokenization_platform",
    tier: "enterprise",
    stage: "implementation",
    size: "large",
    completed: false,
  },
  {
    name: "BitSecure Exchange",
    industry: "crypto_exchange",
    tier: "professional",
    stage: "monitoring",
    size: "medium",
    completed: true,
  },
  {
    name: "Yield Protocol",
    industry: "defi_protocol",
    tier: "starter",
    stage: "onboarding",
    size: "startup",
    completed: false,
  },
  {
    name: "Rare Digital Art",
    industry: "nft_marketplace",
    tier: "diy",
    stage: "assessment",
    size: "small",
    completed: false,
  },
  {
    name: "USD Digital Reserve",
    industry: "stablecoin_issuer",
    tier: "enterprise_plus",
    stage: "completion",
    size: "enterprise",
    completed: true,
  },
  {
    name: "Prime Custody Bank",
    industry: "institutional_custody",
    tier: "custom",
    stage: "monitoring",
    size: "enterprise",
    completed: true,
  },
  {
    name: "PlayToEarn Labs",
    industry: "web3_gaming",
    tier: "starter",
    stage: "implementation",
    size: "small",
    completed: false,
  },
  {
    name: "Node Operators Inc",
    industry: "blockchain_infrastructure",
    tier: "professional",
    stage: "monitoring",
    size: "medium",
    completed: true,
  },
  {
    name: "DecentralGov DAO",
    industry: "dao_governance",
    tier: "essentials",
    stage: "onboarding",
    size: "startup",
    completed: false,
  },
  {
    name: "CryptoPay Global",
    industry: "payment_processor",
    tier: "enterprise",
    stage: "completion",
    size: "large",
    completed: true,
  },
  {
    name: "Asset Chain Labs",
    industry: "tokenization_platform",
    tier: "professional",
    stage: "assessment",
    size: "medium",
    completed: false,
  },
  {
    name: "GlobalCoin Exchange",
    industry: "crypto_exchange",
    tier: "enterprise_plus",
    stage: "monitoring",
    size: "enterprise",
    completed: true,
  },
  {
    name: "LiquidSwap DEX",
    industry: "defi_protocol",
    tier: "professional",
    stage: "implementation",
    size: "medium",
    completed: false,
  },
  {
    name: "CryptoCollectibles",
    industry: "nft_marketplace",
    tier: "starter",
    stage: "onboarding",
    size: "small",
    completed: false,
  },
  {
    name: "Euro Stablecoin AG",
    industry: "stablecoin_issuer",
    tier: "enterprise",
    stage: "implementation",
    size: "large",
    completed: false,
  },
  {
    name: "Glacier Custody",
    industry: "institutional_custody",
    tier: "enterprise_plus",
    stage: "monitoring",
    size: "large",
    completed: true,
  },
  {
    name: "CryptoQuest Games",
    industry: "web3_gaming",
    tier: "professional",
    stage: "assessment",
    size: "medium",
    completed: false,
  },
  {
    name: "Validator Network",
    industry: "blockchain_infrastructure",
    tier: "enterprise",
    stage: "monitoring",
    size: "large",
    completed: true,
  },
  {
    name: "Community DAO Hub",
    industry: "dao_governance",
    tier: "diy",
    stage: "assessment",
    size: "startup",
    completed: false,
  },
  {
    name: "FastPay Crypto",
    industry: "payment_processor",
    tier: "starter",
    stage: "implementation",
    size: "small",
    completed: false,
  },
  {
    name: "RealWorld Assets",
    industry: "tokenization_platform",
    tier: "enterprise",
    stage: "monitoring",
    size: "large",
    completed: true,
  },
];

/**
 * Support ticket subjects and descriptions by category
 */
const TICKET_TEMPLATES = {
  technical_issue: [
    {
      subject: "API rate limiting causing dashboard timeouts",
      description:
        "Our compliance dashboard is experiencing frequent timeouts during peak usage hours. Error logs show 429 responses from the API.",
    },
    {
      subject: "DSAR automation workflow not triggering",
      description:
        "The automated DSAR response workflow stopped triggering 3 days ago. Manual processing is working but automation rules aren't firing.",
    },
    {
      subject: "Blockchain integration sync delays",
      description:
        "Transaction monitoring shows 4-hour delays in syncing with Ethereum mainnet. We need real-time compliance monitoring.",
    },
    {
      subject: "Unable to export SOC 2 evidence package",
      description:
        "Getting 500 error when attempting to export the SOC 2 evidence package. Need this for auditor review next week.",
    },
    {
      subject: "Smart contract audit report not loading",
      description:
        "The smart contract audit report page is showing blank content. Other reports work fine.",
    },
  ],
  compliance_question: [
    {
      subject: "MiCA Article 16 reserve attestation requirements",
      description:
        "Need clarification on the monthly reserve attestation requirements under MiCA Article 16 for our stablecoin. What documentation is required?",
    },
    {
      subject: "GENIUS Act compliance timeline questions",
      description:
        "With GENIUS Act effective July 2025, what's the recommended timeline for implementing required controls? Currently at 60% readiness.",
    },
    {
      subject: "Cross-border data transfer GDPR compliance",
      description:
        "We're expanding to EU markets. Need guidance on SCCs and data transfer mechanisms for wallet address data.",
    },
    {
      subject: "Travel Rule threshold interpretation",
      description:
        "Seeking clarity on Travel Rule thresholds for batch transactions. Does the $3,000 limit apply per transaction or aggregate?",
    },
    {
      subject: "SOC 2 Type II audit preparation",
      description:
        "Preparing for our first SOC 2 Type II audit. What evidence collection should we prioritize in the next 90 days?",
    },
  ],
  billing_inquiry: [
    {
      subject: "Enterprise tier upgrade pricing",
      description:
        "We're considering upgrading from Professional to Enterprise. Can you provide pricing details and what additional features are included?",
    },
    {
      subject: "Volume discount for multi-entity deployment",
      description:
        "We have 5 legal entities that need separate Halogate instances. Are volume discounts available?",
    },
    {
      subject: "Invoice clarification for Q4 2025",
      description:
        "Our Q4 invoice shows charges for 'Additional DSAR Processing' that we don't recognize. Please clarify.",
    },
    {
      subject: "Payment method update required",
      description:
        "Need to update our payment method from credit card to ACH/wire transfer for annual billing.",
    },
    {
      subject: "Refund request for unused seats",
      description:
        "We reduced team size and have 5 unused seats on our plan. Requesting prorated refund or credit.",
    },
  ],
  feature_request: [
    {
      subject: "Custom compliance dashboard widgets",
      description:
        "Would love the ability to create custom dashboard widgets that show our specific KPIs and compliance metrics.",
    },
    {
      subject: "Integration with Chainalysis for AML",
      description:
        "Requesting native integration with Chainalysis for real-time AML screening within the compliance workflow.",
    },
    {
      subject: "Automated regulator notification system",
      description:
        "Need automated system for notifying regulators within required timeframes based on incident severity.",
    },
    {
      subject: "Multi-language policy document support",
      description:
        "Our EU operations require policies in German, French, and Spanish. Requesting multi-language document support.",
    },
    {
      subject: "DAO governance proposal compliance tracking",
      description:
        "Need feature to track governance proposals for compliance implications before on-chain voting.",
    },
  ],
  account_access: [
    {
      subject: "SSO integration with Okta not working",
      description:
        "Our Okta SSO integration stopped working after Okta's recent update. Users getting authentication errors.",
    },
    {
      subject: "New DPO needs elevated permissions",
      description:
        "We've hired a new Data Protection Officer who needs elevated permissions for DPIA approvals and incident management.",
    },
    {
      subject: "Auditor read-only access setup",
      description:
        "Need to provision read-only access for our external auditors from Big4 firm. What's the process?",
    },
    {
      subject: "MFA recovery for locked admin account",
      description:
        "Our primary admin account is locked after MFA device was lost. Need emergency access recovery.",
    },
    {
      subject: "Role permissions audit request",
      description:
        "Requesting detailed audit of all user role permissions for our annual access review.",
    },
  ],
  integration_help: [
    {
      subject: "Webhook configuration for Slack notifications",
      description:
        "Trying to configure webhooks to send compliance alerts to our Slack #compliance channel. Getting SSL errors.",
    },
    {
      subject: "ServiceNow GRC integration setup",
      description:
        "Need assistance setting up bi-directional sync with our ServiceNow GRC module for control mapping.",
    },
    {
      subject: "API authentication token expiration",
      description:
        "Our API tokens are expiring every 24 hours instead of the expected 90-day rotation. Is this configurable?",
    },
    {
      subject: "Blockchain explorer integration for evidence",
      description:
        "Want to integrate Etherscan/Polygonscan for automatic evidence collection of on-chain transactions.",
    },
    {
      subject: "Data warehouse export to Snowflake",
      description:
        "Need to export compliance data to our Snowflake data warehouse for cross-functional reporting.",
    },
  ],
  security_concern: [
    {
      subject: "Suspicious login attempt notifications",
      description:
        "Received notification of login attempts from unfamiliar IP addresses. Need investigation and additional security measures.",
    },
    {
      subject: "Penetration test findings remediation",
      description:
        "Our pentest identified 2 medium-severity findings in the API. Requesting timeline for remediation.",
    },
    {
      subject: "Encryption key rotation schedule",
      description:
        "What is the key rotation schedule for data at rest? Need this for our security questionnaire.",
    },
    {
      subject: "Data residency compliance verification",
      description:
        "Need to verify that all our data is stored in EU data centers as per our DPA requirements.",
    },
    {
      subject: "Third-party vendor security assessment",
      description:
        "Our security team needs the latest SOC 2 report and security questionnaire responses for vendor assessment.",
    },
  ],
  training_support: [
    {
      subject: "Custom training module creation",
      description:
        "Want to create custom training modules specific to our DeFi protocol compliance requirements.",
    },
    {
      subject: "Training completion certificates not generating",
      description:
        "Team members who completed training are not receiving completion certificates. Need for compliance records.",
    },
    {
      subject: "Bulk training assignment for new hires",
      description:
        "Onboarding 15 new compliance team members. Need to bulk assign our mandatory training modules.",
    },
    {
      subject: "Training quiz retake limits",
      description:
        "Our compliance officer needs unlimited quiz retakes for certification. Currently limited to 3 attempts.",
    },
    {
      subject: "Annual recertification reminder setup",
      description:
        "Need to configure annual recertification reminders for all mandatory compliance training.",
    },
  ],
  data_request: [
    {
      subject: "Complete data export for migration assessment",
      description:
        "Evaluating our data architecture. Need complete export of all compliance data for migration assessment.",
    },
    {
      subject: "Audit trail export for regulator inquiry",
      description:
        "Regulator requested complete audit trail for the past 12 months. Need export in machine-readable format.",
    },
    {
      subject: "DSAR statistics report for board presentation",
      description:
        "Board meeting next week. Need DSAR processing statistics and SLA compliance report for past year.",
    },
    {
      subject: "Incident response data for insurance claim",
      description:
        "Processing cyber insurance claim. Need detailed incident response data and timeline documentation.",
    },
    {
      subject: "Compliance score historical data",
      description:
        "Need historical compliance score data for the past 24 months for trend analysis presentation.",
    },
  ],
  general_inquiry: [
    {
      subject: "Partnership inquiry for compliance consulting",
      description:
        "We're a compliance consulting firm interested in partnership opportunities with Halogate.",
    },
    {
      subject: "Roadmap for upcoming regulatory features",
      description:
        "Can you share the product roadmap for upcoming regulatory features, particularly for APAC regulations?",
    },
    {
      subject: "Case study participation request",
      description:
        "Interested in participating in a customer case study to showcase our compliance transformation.",
    },
    {
      subject: "Conference sponsorship and speaking opportunity",
      description:
        "Inquiring about Halogate's presence at Consensus 2026. Interested in speaking opportunities.",
    },
    {
      subject: "Customer advisory board invitation",
      description:
        "Would like to join the customer advisory board to provide feedback on product direction.",
    },
  ],
};

const TICKET_CATEGORIES = [
  "technical_issue",
  "compliance_question",
  "billing_inquiry",
  "feature_request",
  "account_access",
  "integration_help",
  "security_concern",
  "training_support",
  "data_request",
  "general_inquiry",
] as const;

const TICKET_PRIORITIES = ["low", "medium", "high", "urgent", "critical"] as const;
const TICKET_STATUSES = [
  "open",
  "in_progress",
  "waiting_customer",
  "waiting_vendor",
  "escalated",
  "resolved",
  "closed",
  "reopened",
] as const;

/**
 * Helper to generate random date within range
 */
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

/**
 * Helper to pick random items from array
 */
function pickRandom<T>(arr: T[], count: number = 1): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

/**
 * Generate ticket number
 */
function generateTicketNumber(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(10000 + Math.random() * 90000);
  return `HG-${year}-${num}`;
}

/**
 * Seed Organizations/Tenants
 */
export async function seedOrganizations(): Promise<string[]> {
  logger.info("🏢 Seeding 30 Organizations/Tenants...");

  const orgIds: string[] = [];
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  const twoYearsAgo = new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000);

  for (const org of ORGANIZATION_DATA) {
    const id = nanoid();
    const createdAt = randomDate(twoYearsAgo, sixMonthsAgo);
    const jurisdictions = pickRandom(JURISDICTIONS, Math.floor(Math.random() * 3) + 1);
    const regulations = pickRandom(REGULATIONS, Math.floor(Math.random() * 4) + 2);
    const primaryChains = pickRandom(CHAINS, Math.floor(Math.random() * 3) + 1);

    const orgData = {
      id,
      name: org.name,
      orgSlug: org.name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, ""),
      industry: org.industry,
      size: org.size as (typeof COMPANY_SIZES)[number],
      description: `${org.name} is a leading ${org.industry.replace(/_/g, " ")} company focused on blockchain compliance and regulatory excellence.`,
      headquarters: pickRandom([
        "New York, USA",
        "London, UK",
        "Singapore",
        "Zurich, Switzerland",
        "Dubai, UAE",
        "Hong Kong",
        "Tokyo, Japan",
        "San Francisco, USA",
      ])[0],
      companyType: org.industry,
      hasBlockchainOperations: true,
      blockchainTypes: ["public"] as string[],
      primaryChains,
      transactionVolume: pickRandom(["low", "moderate", "high", "very_high"])[0],
      walletTypes: pickRandom(["custodial", "non-custodial", "multi-sig"], 2),
      smartContractsDeployed: Math.random() > 0.3,
      nftActivities: org.industry === "nft_marketplace" || Math.random() > 0.7,
      jurisdictions,
      regulations,
      certifications: org.completed ? pickRandom(["SOC2", "ISO27001", "GDPR_Certified"], 2) : [],
      dataCategories: ["wallet_addresses", "transaction_data", "kyc_documents", "email_addresses"],
      processingPurposes: [
        "compliance_monitoring",
        "aml_screening",
        "customer_verification",
        "regulatory_reporting",
      ],
      dataSubjectTypes: ["customers", "employees", "vendors"],
      piiVolume: pickRandom(["minimal", "moderate", "high", "critical"])[0],
      crossBorderTransfers: jurisdictions.length > 1,
      thirdPartyDataSharing: true,
      riskTolerance: pickRandom(["conservative", "moderate", "aggressive"])[0],
      currentMaturityLevel: org.completed
        ? pickRandom(["defined", "managed", "optimized"])[0]
        : pickRandom(["initial", "developing", "defined"])[0],
      targetMaturityLevel: "optimized",
      currentStage: org.stage as (typeof LIFECYCLE_STAGES)[number],
      onboardingCompleted: org.completed,
      onboardingCompletedAt: org.completed ? randomDate(createdAt, now) : null,
      subscriptionTier: org.tier as (typeof SUBSCRIPTION_TIERS)[number],
      subscriptionStartedAt: createdAt,
      trialEndsAt:
        org.tier === "essentials" || org.tier === "diy"
          ? new Date(createdAt.getTime() + 14 * 24 * 60 * 60 * 1000)
          : null,
      overallProgress: org.completed
        ? Math.floor(Math.random() * 20) + 80
        : Math.floor(Math.random() * 60) + 20,
      assessmentProgress:
        org.stage === "assessment" || org.completed
          ? Math.floor(Math.random() * 40) + 60
          : Math.floor(Math.random() * 50),
      implementationProgress:
        org.stage === "implementation" || org.completed
          ? Math.floor(Math.random() * 40) + 60
          : Math.floor(Math.random() * 40),
      monitoringProgress:
        org.stage === "monitoring" || org.completed
          ? Math.floor(Math.random() * 30) + 70
          : Math.floor(Math.random() * 30),
      dataRegion: jurisdictions.includes("EU")
        ? "eu-west"
        : jurisdictions.includes("US")
          ? "us-east"
          : "ap-southeast",
      timezone: jurisdictions.includes("EU")
        ? "Europe/London"
        : jurisdictions.includes("US")
          ? "America/New_York"
          : "Asia/Singapore",
      createdAt,
      updatedAt: now,
    };

    try {
      await db.insert(orgProfiles).values(orgData).onConflictDoNothing();
      orgIds.push(id);
      logger.info(`  ✓ Created org: ${org.name} (${org.tier})`);
    } catch (error: any) {
      if (error.message?.includes("unique") || error.message?.includes("duplicate")) {
        logger.info(`  ⊘ Org exists: ${org.name}`);
      } else {
        logger.error(`  ✗ Failed: ${org.name} - ${error.message}`);
      }
    }
  }

  logger.info(`  ✅ Seeded ${orgIds.length} organizations`);
  return orgIds;
}

/**
 * Seed Customer Health Scores
 */
export async function seedCustomerHealthScores(orgIds: string[]): Promise<void> {
  logger.info("📊 Seeding Customer Health Scores...");

  if (orgIds.length === 0) {
    const existingOrgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(30);
    orgIds = existingOrgs.map((o) => o.id);
  }

  let seeded = 0;
  const now = new Date();

  for (const orgId of orgIds) {
    const overallScore = Math.floor(Math.random() * 40) + 60;
    const complianceScore = Math.floor(Math.random() * 30) + 70;
    const dataInventoryScore = Math.floor(Math.random() * 40) + 50;
    const policyScore = Math.floor(Math.random() * 35) + 65;
    const trainingScore = Math.floor(Math.random() * 50) + 40;
    const dsarScore = Math.floor(Math.random() * 45) + 55;

    const riskLevel =
      overallScore >= 80
        ? "low"
        : overallScore >= 60
          ? "medium"
          : overallScore >= 40
            ? "high"
            : "critical";
    const churnRiskScore = Math.max(0, 100 - overallScore - Math.floor(Math.random() * 20));

    const scoreHistory = [
      {
        date: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        score: Math.max(40, overallScore - 15),
      },
      {
        date: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        score: Math.max(45, overallScore - 10),
      },
      {
        date: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        score: Math.max(50, overallScore - 5),
      },
      { date: now.toISOString(), score: overallScore },
    ];

    const featureUsage = {
      dsar_automation: Math.floor(Math.random() * 100),
      policy_management: Math.floor(Math.random() * 100),
      training_modules: Math.floor(Math.random() * 100),
      incident_response: Math.floor(Math.random() * 100),
      blockchain_monitoring: Math.floor(Math.random() * 100),
      evidence_collection: Math.floor(Math.random() * 100),
      vendor_risk: Math.floor(Math.random() * 100),
    };

    const loginFrequency = overallScore >= 80 ? "daily" : overallScore >= 60 ? "weekly" : "monthly";
    const lastLoginDaysAgo =
      loginFrequency === "daily"
        ? Math.floor(Math.random() * 2)
        : loginFrequency === "weekly"
          ? Math.floor(Math.random() * 7)
          : Math.floor(Math.random() * 30);

    const alerts = [];
    if (overallScore < 60) {
      alerts.push({
        type: "declining_health",
        message: "Health score below threshold",
        severity: "high",
      });
    }
    if (trainingScore < 50) {
      alerts.push({
        type: "training_gap",
        message: "Training completion below 50%",
        severity: "medium",
      });
    }
    if (churnRiskScore > 40) {
      alerts.push({
        type: "churn_risk",
        message: "Elevated churn risk detected",
        severity: "high",
      });
    }

    const healthData = {
      orgProfileId: orgId,
      overallScore,
      complianceScore,
      dataInventoryScore,
      policyScore,
      trainingScore,
      dsarScore,
      lastCalculatedAt: now,
      scoreHistory: JSON.stringify({
        history: scoreHistory,
        engagementScore: Math.floor(Math.random() * 40) + 60,
        adoptionRate: Math.floor(Math.random() * 30) + 70,
        lastLoginAt: new Date(now.getTime() - lastLoginDaysAgo * 24 * 60 * 60 * 1000).toISOString(),
        loginFrequency,
        supportTicketsOpen: Math.floor(Math.random() * 5),
        avgResponseTimeHours: Math.floor(Math.random() * 48) + 2,
        featureUsage,
        riskLevel,
        churnRiskScore,
      }),
      alerts: alerts.length > 0 ? JSON.stringify(alerts) : null,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await db.insert(customerHealthScores).values(healthData).onConflictDoNothing();
      seeded++;
    } catch (error: any) {
      if (!error.message?.includes("unique") && !error.message?.includes("duplicate")) {
        logger.error(`  ✗ Health score failed for org ${orgId}: ${error.message}`);
      }
    }
  }

  logger.info(`  ✅ Seeded ${seeded} customer health scores`);
}

/**
 * Seed Onboarding Progress
 */
export async function seedOnboardingProgress(orgIds: string[]): Promise<void> {
  logger.info("📋 Seeding Onboarding Progress...");

  if (orgIds.length === 0) {
    const existingOrgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(30);
    orgIds = existingOrgs.map((o) => o.id);
  }

  const checklistItems = [
    {
      key: "org_profile_setup",
      title: "Complete Organization Profile",
      category: "getting_started",
    },
    { key: "team_invite", title: "Invite Team Members", category: "getting_started" },
    { key: "data_inventory", title: "Complete Data Inventory", category: "compliance_setup" },
    { key: "policy_review", title: "Review and Customize Policies", category: "compliance_setup" },
    { key: "training_assign", title: "Assign Team Training", category: "team_setup" },
    { key: "integration_setup", title: "Configure Integrations", category: "compliance_setup" },
    {
      key: "blockchain_connect",
      title: "Connect Blockchain Networks",
      category: "compliance_setup",
    },
    {
      key: "first_assessment",
      title: "Complete First Risk Assessment",
      category: "compliance_setup",
    },
  ];

  const checklistIds: string[] = [];
  for (const item of checklistItems) {
    try {
      const existing = await db
        .select({ id: onboardingChecklists.id })
        .from(onboardingChecklists)
        .where(sql`${onboardingChecklists.key} = ${item.key}`)
        .limit(1);
      if (existing.length > 0) {
        checklistIds.push(existing[0].id);
      } else {
        const checklistId = nanoid();
        await db.insert(onboardingChecklists).values({
          id: checklistId,
          key: item.key,
          title: item.title,
          description: `Complete the ${item.title.toLowerCase()} step as part of your onboarding journey.`,
          category: item.category,
          order: checklistItems.indexOf(item),
          isRequired: true,
          actionUrl: `/${item.key.replace(/_/g, "-")}`,
          actionLabel: `Start ${item.title}`,
          helpText: `This step helps ensure your ${item.category.replace(/_/g, " ")} is properly configured.`,
          createdAt: new Date(),
        });
        checklistIds.push(checklistId);
      }
    } catch (error: any) {
      logger.error(`  ✗ Onboarding checklist seed failed for ${item.key}: ${error.message}`);
    }
  }

  let seeded = 0;
  const statuses = ["not_started", "in_progress", "completed", "skipped"] as const;

  for (let i = 0; i < orgIds.length; i++) {
    const orgId = orgIds[i];
    const orgProgress = Math.floor(Math.random() * 100);

    for (let j = 0; j < checklistIds.length; j++) {
      const checklistId = checklistIds[j];
      const itemProgress = ((j + 1) / checklistIds.length) * 100;

      let status: (typeof statuses)[number];
      if (itemProgress <= orgProgress * 0.8) {
        status = "completed";
      } else if (itemProgress <= orgProgress) {
        status = "in_progress";
      } else {
        status = Math.random() > 0.9 ? "skipped" : "not_started";
      }

      const progressData = {
        orgProfileId: orgId,
        checklistId,
        status,
        completedAt:
          status === "completed"
            ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
            : null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      try {
        await db.insert(onboardingProgress).values(progressData).onConflictDoNothing();
        seeded++;
      } catch (error: any) {
        if (!error.message?.includes("unique") && !error.message?.includes("duplicate")) {
          logger.error(`  ✗ Onboarding progress failed: ${error.message}`);
        }
      }
    }
  }

  logger.info(`  ✅ Seeded ${seeded} onboarding progress records`);
}

/**
 * Seed Support Tickets
 */
export async function seedSupportTickets(orgIds: string[]): Promise<void> {
  logger.info("🎫 Seeding 50 Support Tickets...");

  if (orgIds.length === 0) {
    const existingOrgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(30);
    orgIds = existingOrgs.map((o) => o.id);
  }

  let seeded = 0;
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < 50; i++) {
    const category = TICKET_CATEGORIES[i % TICKET_CATEGORIES.length];
    const templates = TICKET_TEMPLATES[category];
    const template = templates[Math.floor(Math.random() * templates.length)];

    const orgId = orgIds[Math.floor(Math.random() * orgIds.length)];
    const priority = TICKET_PRIORITIES[Math.floor(Math.random() * TICKET_PRIORITIES.length)];

    const statusWeights = {
      open: i < 15 ? 0.3 : 0.1,
      in_progress: i < 20 ? 0.25 : 0.1,
      waiting_customer: 0.1,
      waiting_vendor: 0.05,
      escalated: priority === "urgent" || priority === "critical" ? 0.1 : 0.02,
      resolved: 0.25,
      closed: 0.15,
      reopened: 0.03,
    };

    let status: (typeof TICKET_STATUSES)[number] = "open";
    const rand = Math.random();
    let cumulative = 0;
    for (const [s, weight] of Object.entries(statusWeights)) {
      cumulative += weight;
      if (rand <= cumulative) {
        status = s as (typeof TICKET_STATUSES)[number];
        break;
      }
    }

    const createdAt = randomDate(threeMonthsAgo, now);
    const isResolved = status === "resolved" || status === "closed";
    const resolvedAt = isResolved ? randomDate(createdAt, now) : null;
    const closedAt = status === "closed" ? resolvedAt : null;

    const slaHours =
      priority === "critical"
        ? 1
        : priority === "urgent"
          ? 4
          : priority === "high"
            ? 24
            : priority === "medium"
              ? 48
              : 120;
    const slaDeadline = new Date(createdAt.getTime() + slaHours * 60 * 60 * 1000);
    const slaBreached = !isResolved && now > slaDeadline;

    const ticketData = {
      ticketNumber: generateTicketNumber(),
      subject: template.subject,
      description: template.description,
      category,
      priority,
      status,
      currentTier: priority === "critical" || priority === "urgent" ? "tier_2" : "tier_1",
      orgProfileId: orgId,
      slaResponseDeadline: new Date(createdAt.getTime() + (slaHours / 2) * 60 * 60 * 1000),
      slaResolutionDeadline: slaDeadline,
      firstResponseAt: new Date(createdAt.getTime() + Math.random() * slaHours * 30 * 60 * 1000),
      resolvedAt,
      closedAt,
      slaBreached,
      escalatedAt: status === "escalated" ? randomDate(createdAt, now) : null,
      escalationReason: status === "escalated" ? "SLA breach risk - priority escalation" : null,
      tags: [category.replace(/_/g, "-"), priority],
      affectedFeature:
        category === "technical_issue"
          ? pickRandom(["dashboard", "api", "integrations", "reports"])[0]
          : null,
      satisfactionRating: isResolved ? Math.floor(Math.random() * 3) + 3 : null,
      createdAt,
      updatedAt: now,
    };

    try {
      await db.insert(supportTickets).values(ticketData).onConflictDoNothing();
      seeded++;
    } catch (error: any) {
      if (!error.message?.includes("unique") && !error.message?.includes("duplicate")) {
        logger.error(`  ✗ Ticket failed: ${error.message}`);
      }
    }
  }

  logger.info(`  ✅ Seeded ${seeded} support tickets`);
}

/**
 * Main seed function - runs all tenant management seeding
 */
export async function seedHalogateAdminTenants(): Promise<void> {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🏢 HALOGATE ADMIN PORTAL - PART 1: CUSTOMER & TENANT MANAGEMENT");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    const orgIds = await seedOrganizations();
    await seedCustomerHealthScores(orgIds);
    await seedOnboardingProgress(orgIds);
    await seedSupportTickets(orgIds);

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ HALOGATE ADMIN TENANT SEED COMPLETE");
    logger.info("   - 30 Organizations/Tenants");
    logger.info("   - 30 Customer Health Scores");
    logger.info("   - 240 Onboarding Progress Records (8 items × 30 orgs)");
    logger.info("   - 50 Support Tickets");
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ HALOGATE ADMIN TENANT SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
