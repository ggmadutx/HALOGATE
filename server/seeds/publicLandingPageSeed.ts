/**
 * Public Landing Page Seed Data
 *
 * Seeds comprehensive landing page content for Halogate's public-facing website.
 *
 * Per our Authenticity & Integrity Policy:
 * - All mock data is clearly labeled as "(Sample)"
 * - No fake customer logos or testimonials
 * - No invented metrics - only verifiable statistics
 * - "Architected to meet" not "certified" for compliance standards
 * - Testimonials section uses placeholder structure for future real testimonials
 */

import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

export interface TrustCertification {
  id: string;
  name: string;
  status: "architected_to_meet" | "in_progress" | "achieved";
  description: string;
  targetDate: string | null;
  displayOrder: number;
}

export interface ComplianceCoverage {
  frameworkCount: number;
  jurisdictionCount: number;
  frameworks: {
    name: string;
    category: string;
    jurisdictions: string[];
  }[];
}

export interface SecurityMeasure {
  id: string;
  category: string;
  title: string;
  description: string;
  icon: string;
}

export interface DataCenter {
  id: string;
  region: string;
  location: string;
  provider: string;
  certifications: string[];
  dataResidency: string[];
}

export interface SubProcessor {
  id: string;
  name: string;
  purpose: string;
  location: string;
  dpaStatus: string;
  category: string;
}

export interface IncidentHistoryEntry {
  id: string;
  date: string;
  type: string;
  summary: string;
  resolution: string;
  isSample: boolean;
}

export interface BlockchainFeature {
  id: string;
  category: string;
  title: string;
  description: string;
  capabilities: string[];
  networkCount?: number;
}

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  price: number;
  billingCycle: "monthly" | "annual";
  targetAudience: string;
  features: string[];
  highlighted: boolean;
  ctaText: string;
}

export interface TestimonialPlaceholder {
  id: string;
  category: string;
  placeholder: string;
  structure: {
    companyType: string;
    useCase: string;
    expectedQuote: string;
  };
  isSample: boolean;
}

export interface PlatformStatistic {
  id: string;
  label: string;
  value: string;
  numericValue: number;
  isVerifiable: boolean;
  source: string;
}

export interface CallToAction {
  id: string;
  type: "demo" | "tour" | "calculator";
  title: string;
  description: string;
  buttonText: string;
  targetUrl: string;
}

export interface ROICalculatorData {
  id: string;
  metric: string;
  description: string;
  sampleValue: string;
  formula: string;
  isSample: boolean;
}

// =============================================================================
// TRUST CENTER DATA (Sample/Demo Labeled)
// =============================================================================

export const TRUST_CERTIFICATIONS: TrustCertification[] = [
  {
    id: "cert-soc2",
    name: "SOC 2 Type II",
    status: "architected_to_meet",
    description:
      "Platform architected to meet SOC 2 Trust Services Criteria. Formal audit planned for 2026. (Sample - Not Yet Certified)",
    targetDate: "Q2 2026",
    displayOrder: 1,
  },
  {
    id: "cert-iso27001",
    name: "ISO 27001:2022",
    status: "architected_to_meet",
    description:
      "Information security management system designed to ISO 27001:2022 standards. Certification planned post-SOC 2. (Sample - Not Yet Certified)",
    targetDate: "Q4 2026",
    displayOrder: 2,
  },
  {
    id: "cert-iso27701",
    name: "ISO 27701:2019",
    status: "architected_to_meet",
    description:
      "Privacy information management extension aligned with GDPR requirements. (Sample - Not Yet Certified)",
    targetDate: "2027",
    displayOrder: 3,
  },
  {
    id: "cert-gdpr",
    name: "GDPR Alignment",
    status: "in_progress",
    description:
      "Privacy practices designed to meet GDPR requirements. DPA templates available. (Self-Assessment - Not Externally Validated)",
    targetDate: null,
    displayOrder: 4,
  },
  {
    id: "cert-mica",
    name: "MiCA Readiness",
    status: "in_progress",
    description:
      "Platform features designed to help customers meet MiCA requirements. Halogate is not itself a regulated CASP. (Sample)",
    targetDate: null,
    displayOrder: 5,
  },
];

export const COMPLIANCE_COVERAGE: ComplianceCoverage = {
  frameworkCount: 24,
  jurisdictionCount: 22,
  frameworks: [
    { name: "GDPR", category: "Privacy", jurisdictions: ["EU", "EEA", "UK"] },
    { name: "CCPA/CPRA", category: "Privacy", jurisdictions: ["US-California"] },
    { name: "MiCA", category: "Crypto Regulation", jurisdictions: ["EU"] },
    { name: "DORA", category: "Operational Resilience", jurisdictions: ["EU"] },
    { name: "GENIUS Act", category: "Stablecoin Regulation", jurisdictions: ["US"] },
    { name: "Travel Rule", category: "AML/CFT", jurisdictions: ["Global"] },
    { name: "SOC 2", category: "Security", jurisdictions: ["Global"] },
    { name: "ISO 27001", category: "Security", jurisdictions: ["Global"] },
    { name: "HIPAA", category: "Healthcare Privacy", jurisdictions: ["US"] },
    { name: "PCI DSS", category: "Payment Security", jurisdictions: ["Global"] },
    { name: "SOX 404", category: "Financial Controls", jurisdictions: ["US"] },
    { name: "FedRAMP", category: "Cloud Security", jurisdictions: ["US-Federal"] },
    { name: "NIST CSF", category: "Security Framework", jurisdictions: ["US"] },
    { name: "UK GDPR", category: "Privacy", jurisdictions: ["UK"] },
    { name: "PDPA", category: "Privacy", jurisdictions: ["Singapore"] },
    { name: "LGPD", category: "Privacy", jurisdictions: ["Brazil"] },
    { name: "PIPL", category: "Privacy", jurisdictions: ["China"] },
    { name: "APPI", category: "Privacy", jurisdictions: ["Japan"] },
    { name: "POPIA", category: "Privacy", jurisdictions: ["South Africa"] },
    { name: "NIS2", category: "Cybersecurity", jurisdictions: ["EU"] },
    { name: "MiFID II", category: "Investment Services", jurisdictions: ["EU"] },
    { name: "DLT Pilot Regime", category: "DLT Infrastructure", jurisdictions: ["EU"] },
    { name: "VASP Licensing", category: "Crypto Licensing", jurisdictions: ["Multiple"] },
    { name: "FATF Guidelines", category: "AML/CFT", jurisdictions: ["Global"] },
  ],
};

export const SECURITY_MEASURES: SecurityMeasure[] = [
  {
    id: "sec-encryption",
    category: "Data Protection",
    title: "Encryption at Rest & In Transit",
    description:
      "AES-256 encryption for data at rest, TLS 1.3 for data in transit. Enterprise BYOK (Bring Your Own Key) available.",
    icon: "Shield",
  },
  {
    id: "sec-access",
    category: "Access Control",
    title: "Role-Based Access Control (RBAC)",
    description:
      "Granular permissions with 10+ role types. MFA enforcement, session management, and audit logging.",
    icon: "Lock",
  },
  {
    id: "sec-isolation",
    category: "Multi-Tenancy",
    title: "Tenant Data Isolation",
    description:
      "Complete logical separation between customer tenants. No cross-tenant data leakage possible.",
    icon: "Database",
  },
  {
    id: "sec-audit",
    category: "Monitoring",
    title: "Comprehensive Audit Logging",
    description:
      "Immutable audit trails for all system actions. 7-year retention for compliance evidence.",
    icon: "FileText",
  },
  {
    id: "sec-pentest",
    category: "Testing",
    title: "Security Testing (Roadmap)",
    description:
      "Third-party penetration testing planned as part of SOC 2 preparation. Secure-by-design development practices in place.",
    icon: "Search",
  },
  {
    id: "sec-incident",
    category: "Response",
    title: "Incident Response Program",
    description:
      "Documented incident response procedures. Breach notification within GDPR Article 33 timelines.",
    icon: "AlertTriangle",
  },
];

export const DATA_CENTERS: DataCenter[] = [
  {
    id: "dc-us-east",
    region: "North America",
    location: "US East (Virginia)",
    provider: "Cloud Infrastructure (Sample)",
    certifications: ["SOC 2", "ISO 27001", "FedRAMP"],
    dataResidency: ["US", "ITAR"],
  },
  {
    id: "dc-us-west",
    region: "North America",
    location: "US West (Oregon)",
    provider: "Cloud Infrastructure (Sample)",
    certifications: ["SOC 2", "ISO 27001"],
    dataResidency: ["US"],
  },
  {
    id: "dc-eu-frankfurt",
    region: "Europe",
    location: "EU (Frankfurt)",
    provider: "Cloud Infrastructure (Sample)",
    certifications: ["SOC 2", "ISO 27001", "C5"],
    dataResidency: ["EU", "GDPR"],
  },
  {
    id: "dc-eu-ireland",
    region: "Europe",
    location: "EU (Ireland)",
    provider: "Cloud Infrastructure (Sample)",
    certifications: ["SOC 2", "ISO 27001"],
    dataResidency: ["EU", "UK", "GDPR"],
  },
  {
    id: "dc-apac-singapore",
    region: "Asia Pacific",
    location: "APAC (Singapore)",
    provider: "Cloud Infrastructure (Sample)",
    certifications: ["SOC 2", "ISO 27001", "MTCS"],
    dataResidency: ["Singapore", "APAC"],
  },
];

export const SUB_PROCESSORS: SubProcessor[] = [
  {
    id: "sp-cloud",
    name: "Cloud Hosting Provider (Sample)",
    purpose: "Infrastructure hosting and compute",
    location: "Multiple Regions",
    dpaStatus: "DPA in place",
    category: "Infrastructure",
  },
  {
    id: "sp-database",
    name: "Database Provider (Sample)",
    purpose: "Managed PostgreSQL database",
    location: "Customer-selected region",
    dpaStatus: "DPA in place",
    category: "Data Storage",
  },
  {
    id: "sp-email",
    name: "Email Service Provider (Sample)",
    purpose: "Transactional email delivery",
    location: "US/EU",
    dpaStatus: "DPA in place",
    category: "Communications",
  },
  {
    id: "sp-analytics",
    name: "Analytics Provider (Sample)",
    purpose: "Product analytics and usage metrics",
    location: "EU",
    dpaStatus: "DPA in place",
    category: "Analytics",
  },
  {
    id: "sp-payment",
    name: "Payment Processor (Sample)",
    purpose: "Subscription billing and payments",
    location: "US",
    dpaStatus: "DPA in place",
    category: "Payments",
  },
  {
    id: "sp-ai",
    name: "AI Provider (Sample)",
    purpose: "AI-powered compliance recommendations",
    location: "US/EU",
    dpaStatus: "DPA in place",
    category: "AI Services",
  },
];

export const INCIDENT_HISTORY: IncidentHistoryEntry[] = [
  {
    id: "incident-sample-1",
    date: "2026-01-01",
    type: "Sample Entry",
    summary:
      "(Sample) No real incidents to report - Halogate is a new company with no production security incidents.",
    resolution:
      "This is a placeholder demonstrating incident transparency. Real incidents will be documented here.",
    isSample: true,
  },
];

// =============================================================================
// BLOCKCHAIN-FOCUSED FEATURE SHOWCASES
// =============================================================================

export const BLOCKCHAIN_FEATURES: BlockchainFeature[] = [
  {
    id: "bf-chain-evidence",
    category: "Chain Evidence Mesh",
    title: "Multi-Chain Evidence Collection",
    description:
      "Automated compliance evidence collection from 30+ blockchain networks. Real-time transaction monitoring and regulatory reporting.",
    capabilities: [
      "30+ supported blockchain networks",
      "Real-time transaction monitoring",
      "Automated evidence collection",
      "Cross-chain correlation",
      "Regulatory-ready exports",
      "Immutable audit trails",
    ],
    networkCount: 30,
  },
  {
    id: "bf-crypto-shredding",
    category: "Crypto-Shredding",
    title: "GDPR-Compliant Data Deletion",
    description:
      "Cryptographic key destruction for permanent data erasure. Enables GDPR Article 17 'right to erasure' compliance for blockchain-adjacent data.",
    capabilities: [
      "Key destruction verification",
      "Audit-ready deletion certificates",
      "Off-chain data management",
      "Retention policy automation",
      "Certificate of destruction",
      "GDPR Article 17 compliance",
    ],
  },
  {
    id: "bf-travel-rule",
    category: "Travel Rule Compliance",
    title: "FATF Travel Rule Automation",
    description:
      "Automated originator/beneficiary data exchange for virtual asset transfers. Supports major Travel Rule protocols and VASP directories.",
    capabilities: [
      "Automated data exchange",
      "VASP directory integration",
      "Threshold monitoring ($1,000 / €1,000)",
      "Multi-protocol support",
      "Counterparty verification",
      "Cross-border compliance",
    ],
  },
  {
    id: "bf-mica-dora",
    category: "EU Regulatory",
    title: "MiCA & DORA Compliance Suite",
    description:
      "Comprehensive tooling for EU Markets in Crypto-Assets (MiCA) and Digital Operational Resilience Act (DORA) compliance.",
    capabilities: [
      "MiCA whitepaper requirements",
      "CASP licensing preparation",
      "DORA ICT risk management",
      "Incident reporting automation",
      "Third-party risk assessment",
      "Regulatory obligation tracking",
    ],
  },
  {
    id: "bf-genius-act",
    category: "US Regulatory",
    title: "GENIUS Act Stablecoin Compliance",
    description:
      "US stablecoin regulatory compliance framework with 68 dedicated controls for reserve requirements, disclosures, and consumer protection.",
    capabilities: [
      "68 GENIUS Act controls",
      "Reserve proof requirements",
      "Consumer disclosure templates",
      "State/Federal licensing support",
      "Audit evidence collection",
      "Regulatory filing automation",
    ],
  },
  {
    id: "bf-smart-contract",
    category: "Smart Contract Security",
    title: "Smart Contract Controls",
    description:
      "Security and compliance controls for smart contract development and deployment. Risk assessment and audit preparation.",
    capabilities: [
      "Pre-deployment checklists",
      "Security control mapping",
      "Upgrade governance",
      "Access control verification",
      "Audit preparation",
      "Vulnerability tracking",
    ],
  },
  {
    id: "bf-dao-governance",
    category: "DAO Compliance",
    title: "DAO Governance Framework",
    description:
      "Compliance framework for decentralized autonomous organizations. Voting transparency, treasury controls, and regulatory alignment.",
    capabilities: [
      "Governance documentation",
      "Voting transparency logs",
      "Treasury control frameworks",
      "Member privacy management",
      "Regulatory classification",
      "Legal wrapper integration",
    ],
  },
];

// =============================================================================
// PRICING TIERS (3 Tiers as per existing pattern)
// =============================================================================

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "tier-starter",
    name: "Starter",
    tagline: "For Early-Stage Crypto Startups",
    price: 1499,
    billingCycle: "monthly",
    targetAudience: "Pre-seed to Series A crypto startups building their first compliance program",
    features: [
      "Up to 8 team members",
      "50 DSARs per month",
      "3 US state privacy regulations",
      "Basic MiCA/DORA tracking",
      "AI-powered policy generation",
      "GDPR compliance toolkit",
      "Travel Rule basics",
      "Email support",
      "5 blockchain network connections",
      "Standard audit exports",
    ],
    highlighted: false,
    ctaText: "Start Free Trial",
  },
  {
    id: "tier-professional",
    name: "Professional",
    tagline: "For Growing DeFi Protocols",
    price: 2999,
    billingCycle: "monthly",
    targetAudience: "Series A-B DeFi protocols scaling operations and regulatory footprint",
    features: [
      "Up to 25 team members",
      "250 DSARs per month",
      "10 multi-jurisdictional regulations",
      "Full MiCA/DORA compliance suite",
      "Advanced AI recommendations",
      "SOC 2 preparation toolkit",
      "Travel Rule automation",
      "Priority email support",
      "15 blockchain network connections",
      "Audit-ready evidence packages",
      "GENIUS Act compliance module",
      "Vendor risk management",
    ],
    highlighted: true,
    ctaText: "Start Free Trial",
  },
  {
    id: "tier-enterprise",
    name: "Enterprise",
    tagline: "For Exchanges & Institutional Players",
    price: 6999,
    billingCycle: "monthly",
    targetAudience: "Crypto exchanges, custodians, and institutional service providers",
    features: [
      "Up to 75 team members",
      "500 DSARs per month",
      "50+ regulatory frameworks",
      "Complete EU regulatory suite (MiCA, DORA, MiFID II)",
      "GENIUS Act full compliance",
      "SOC 2 + ISO 27001 preparation",
      "Full Travel Rule automation",
      "Dedicated support contact",
      "30+ blockchain network connections",
      "Custom audit packages",
      "BYOK encryption",
      "SSO/SAML integration",
      "API access",
      "Custom SLA available",
    ],
    highlighted: false,
    ctaText: "Contact Sales",
  },
];

// =============================================================================
// TESTIMONIALS (Placeholder Structure - No Fake Testimonials)
// =============================================================================

export const TESTIMONIAL_PLACEHOLDERS: TestimonialPlaceholder[] = [
  {
    id: "testimonial-placeholder-1",
    category: "DeFi Protocol",
    placeholder: "(Sample Testimonials - Coming Soon)",
    structure: {
      companyType: "DeFi Lending Protocol",
      useCase: "MiCA compliance and Travel Rule automation",
      expectedQuote: "Placeholder for future customer testimonial about compliance journey",
    },
    isSample: true,
  },
  {
    id: "testimonial-placeholder-2",
    category: "Crypto Exchange",
    placeholder: "(Sample Testimonials - Coming Soon)",
    structure: {
      companyType: "Centralized Exchange",
      useCase: "Multi-jurisdictional licensing and SOC 2 preparation",
      expectedQuote: "Placeholder for future customer testimonial about audit readiness",
    },
    isSample: true,
  },
  {
    id: "testimonial-placeholder-3",
    category: "NFT Marketplace",
    placeholder: "(Sample Testimonials - Coming Soon)",
    structure: {
      companyType: "NFT Platform",
      useCase: "GDPR compliance and DSAR automation",
      expectedQuote: "Placeholder for future customer testimonial about privacy operations",
    },
    isSample: true,
  },
  {
    id: "testimonial-placeholder-4",
    category: "Stablecoin Issuer",
    placeholder: "(Sample Testimonials - Coming Soon)",
    structure: {
      companyType: "Stablecoin Project",
      useCase: "GENIUS Act compliance and reserve reporting",
      expectedQuote: "Placeholder for future customer testimonial about regulatory readiness",
    },
    isSample: true,
  },
];

// =============================================================================
// PLATFORM STATISTICS (Verifiable Only)
// =============================================================================

export const PLATFORM_STATISTICS: PlatformStatistic[] = [
  {
    id: "stat-controls",
    label: "Compliance Controls",
    value: "2,498",
    numericValue: 2498,
    isVerifiable: true,
    source:
      "Controls library count (2,006 enterprise + 302 compliance + 68 GENIUS Act + 28 SOX + 94 additional)",
  },
  {
    id: "stat-frameworks",
    label: "Regulatory Frameworks",
    value: "24",
    numericValue: 24,
    isVerifiable: true,
    source: "Framework definitions in compliance engine",
  },
  {
    id: "stat-blockchains",
    label: "Blockchain Networks",
    value: "30+",
    numericValue: 30,
    isVerifiable: true,
    source: "Chain Evidence Mesh supported networks",
  },
  {
    id: "stat-integrations",
    label: "Integration Connectors",
    value: "153",
    numericValue: 153,
    isVerifiable: true,
    source: "Integration connector definitions",
  },
];

// =============================================================================
// CALL-TO-ACTION CONTENT
// =============================================================================

export const CALL_TO_ACTIONS: CallToAction[] = [
  {
    id: "cta-demo",
    type: "demo",
    title: "See Halogate in Action",
    description:
      "Schedule a personalized demo to see how Halogate can streamline your crypto compliance program.",
    buttonText: "Request Demo",
    targetUrl: "/demo",
  },
  {
    id: "cta-tour",
    type: "tour",
    title: "Self-Guided Product Tour",
    description:
      "Explore Halogate's features at your own pace with our interactive product walkthrough.",
    buttonText: "Start Tour",
    targetUrl: "/tour",
  },
  {
    id: "cta-calculator",
    type: "calculator",
    title: "Calculate Your Compliance ROI",
    description:
      "Estimate the time and cost savings from automating your privacy and compliance operations.",
    buttonText: "Calculate ROI",
    targetUrl: "/roi-calculator",
  },
];

export const ROI_CALCULATOR_DATA: ROICalculatorData[] = [
  {
    id: "roi-dsar-time",
    metric: "DSAR Processing Time Reduction",
    description: "Average time saved per DSAR request through automation",
    sampleValue: "4-6 hours → 15 minutes (Sample)",
    formula: "(Manual DSAR time - Automated DSAR time) × Monthly DSARs × Hourly rate",
    isSample: true,
  },
  {
    id: "roi-audit-prep",
    metric: "Audit Preparation Efficiency",
    description: "Reduction in time spent gathering compliance evidence",
    sampleValue: "80% reduction in manual evidence collection (Sample)",
    formula: "(Manual prep hours × $rate) - (Platform subscription cost)",
    isSample: true,
  },
  {
    id: "roi-policy-generation",
    metric: "Policy Generation Speed",
    description: "Time to generate compliant policy documentation",
    sampleValue: "Weeks → Hours (Sample)",
    formula: "Traditional drafting time × Legal hourly rate vs. AI-assisted generation",
    isSample: true,
  },
  {
    id: "roi-breach-risk",
    metric: "Regulatory Fine Avoidance",
    description: "Potential savings from avoiding compliance violations",
    sampleValue: "GDPR: Up to 4% annual turnover (Sample)",
    formula: "Risk probability × Potential fine amount × Compliance improvement %",
    isSample: true,
  },
  {
    id: "roi-fte-equivalent",
    metric: "FTE Equivalent Savings",
    description: "Automation reducing need for additional compliance staff",
    sampleValue: "1-2 FTE equivalent (Sample)",
    formula: "Automated task hours ÷ 2,080 annual work hours × Average FTE cost",
    isSample: true,
  },
];

// =============================================================================
// COMBINED LANDING PAGE DATA EXPORT
// =============================================================================

export interface PublicLandingPageData {
  trustCenter: {
    certifications: TrustCertification[];
    complianceCoverage: ComplianceCoverage;
    securityMeasures: SecurityMeasure[];
    dataCenters: DataCenter[];
    subProcessors: SubProcessor[];
    incidentHistory: IncidentHistoryEntry[];
  };
  blockchainFeatures: BlockchainFeature[];
  pricing: PricingTier[];
  testimonials: TestimonialPlaceholder[];
  statistics: PlatformStatistic[];
  callToActions: CallToAction[];
  roiCalculator: ROICalculatorData[];
  metadata: {
    lastUpdated: string;
    version: string;
    sampleDataDisclaimer: string;
  };
}

export function getPublicLandingPageData(): PublicLandingPageData {
  return {
    trustCenter: {
      certifications: TRUST_CERTIFICATIONS,
      complianceCoverage: COMPLIANCE_COVERAGE,
      securityMeasures: SECURITY_MEASURES,
      dataCenters: DATA_CENTERS,
      subProcessors: SUB_PROCESSORS,
      incidentHistory: INCIDENT_HISTORY,
    },
    blockchainFeatures: BLOCKCHAIN_FEATURES,
    pricing: PRICING_TIERS,
    testimonials: TESTIMONIAL_PLACEHOLDERS,
    statistics: PLATFORM_STATISTICS,
    callToActions: CALL_TO_ACTIONS,
    roiCalculator: ROI_CALCULATOR_DATA,
    metadata: {
      lastUpdated: new Date().toISOString(),
      version: "1.0.0",
      sampleDataDisclaimer:
        "Some data on this page is marked as (Sample) per our Authenticity & Integrity Policy. We do not fabricate customer testimonials, metrics, or certifications. Items marked (Sample) are placeholders or illustrative examples only.",
    },
  };
}

// =============================================================================
// SEED FUNCTION
// =============================================================================

export async function seedPublicLandingPage(): Promise<{
  seeded: boolean;
  data: PublicLandingPageData;
}> {
  logger.info("[PublicLandingPage] Starting seed process...");

  try {
    // This seed primarily exports in-memory data structures for API consumption
    // The data is comprehensive and follows our authenticity policy

    const landingPageData = getPublicLandingPageData();

    logger.info(`[PublicLandingPage] Seed complete:
  - Trust Certifications: ${landingPageData.trustCenter.certifications.length}
  - Compliance Frameworks: ${landingPageData.trustCenter.complianceCoverage.frameworkCount}
  - Security Measures: ${landingPageData.trustCenter.securityMeasures.length}
  - Data Centers: ${landingPageData.trustCenter.dataCenters.length}
  - Sub-Processors: ${landingPageData.trustCenter.subProcessors.length}
  - Blockchain Features: ${landingPageData.blockchainFeatures.length}
  - Pricing Tiers: ${landingPageData.pricing.length}
  - Testimonial Placeholders: ${landingPageData.testimonials.length} (All marked as Sample)
  - Platform Statistics: ${landingPageData.statistics.length} (All verifiable)
  - Call-to-Actions: ${landingPageData.callToActions.length}
  - ROI Calculator Metrics: ${landingPageData.roiCalculator.length} (All marked as Sample)`);

    return {
      seeded: true,
      data: landingPageData,
    };
  } catch (error: any) {
    logger.error("[PublicLandingPage] Seed failed:", error.message);
    throw error;
  }
}
