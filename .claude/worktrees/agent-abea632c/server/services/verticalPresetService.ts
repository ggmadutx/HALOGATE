import { db } from "../db";
import { eq } from "drizzle-orm";
import { orgProfiles, resellerClientSubmissions } from "@shared/schema";
import { logger } from "../logger";

export type ClientVertical =
  | "crypto_exchange"
  | "defi_protocol"
  | "stablecoin_issuer"
  | "nft_marketplace"
  | "dao"
  | "custodian"
  | "tradfi_institution"
  | "fintech"
  | "other";

export type DashboardPreset =
  | "privacy_officer"
  | "compliance_manager"
  | "audit_prep"
  | "security_ops"
  | "executive"
  | "data_steward"
  | "general";

export type WorkflowMode =
  | "audit_prep"
  | "incident_response"
  | "dsar_processing"
  | "policy_review"
  | "vendor_assessment"
  | "none";

export interface VerticalPresetConfig {
  vertical: ClientVertical;
  label: string;
  description: string;
  defaultPreset: DashboardPreset;
  recommendedModes: WorkflowMode[];
  priorityFeatures: string[];
  focusAreas: string[];
}

export const VERTICAL_PRESET_MAPPINGS: Record<ClientVertical, VerticalPresetConfig> = {
  crypto_exchange: {
    vertical: "crypto_exchange",
    label: "Crypto Exchange",
    description: "Centralized or decentralized cryptocurrency exchanges",
    defaultPreset: "security_ops",
    recommendedModes: ["incident_response", "audit_prep"],
    priorityFeatures: [
      "/incident-hub",
      "/access-reviews",
      "/audit-center",
      "/enterprise-controls",
      "/kms-management",
    ],
    focusAreas: ["security", "incident_response", "regulatory_compliance", "audit_readiness"],
  },
  defi_protocol: {
    vertical: "defi_protocol",
    label: "DeFi Protocol",
    description: "Decentralized finance protocols and smart contracts",
    defaultPreset: "compliance_manager",
    recommendedModes: ["vendor_assessment", "audit_prep"],
    priorityFeatures: [
      "/smart-contract-audit",
      "/vendor-management",
      "/third-party-risk",
      "/audit-center",
      "/blockchain-audit-readiness",
      "/oracle-security",
    ],
    focusAreas: ["smart_contract_security", "third_party_risk", "audit_preparation"],
  },
  stablecoin_issuer: {
    vertical: "stablecoin_issuer",
    label: "Stablecoin Issuer",
    description: "Stablecoin issuers and reserve managers",
    defaultPreset: "compliance_manager",
    recommendedModes: ["audit_prep", "policy_review"],
    priorityFeatures: [
      "/stablecoin-reserves",
      "/proof-of-reserves",
      "/policy-workspace",
      "/audit-center",
      "/mica-dora",
      "/regulatory-intelligence",
    ],
    focusAreas: ["reserve_transparency", "regulatory_compliance", "policy_management"],
  },
  nft_marketplace: {
    vertical: "nft_marketplace",
    label: "NFT Marketplace",
    description: "NFT trading platforms and marketplaces",
    defaultPreset: "general",
    recommendedModes: ["dsar_processing", "incident_response"],
    priorityFeatures: [
      "/dsar",
      "/consent-hub",
      "/incident-hub",
      "/nft-compliance",
      "/data-inventory",
      "/privacy-portal-admin",
    ],
    focusAreas: ["consumer_privacy", "dsar_management", "incident_response"],
  },
  dao: {
    vertical: "dao",
    label: "DAO",
    description: "Decentralized Autonomous Organizations",
    defaultPreset: "executive",
    recommendedModes: ["policy_review"],
    priorityFeatures: [
      "/dao-governance",
      "/policy-workspace",
      "/governance-attacks",
      "/executive-dashboard",
    ],
    focusAreas: ["governance", "policy_management", "transparency"],
  },
  custodian: {
    vertical: "custodian",
    label: "Digital Asset Custodian",
    description: "Crypto custody and wallet service providers",
    defaultPreset: "security_ops",
    recommendedModes: ["audit_prep", "incident_response"],
    priorityFeatures: [
      "/kms-management",
      "/byok-management",
      "/audit-center",
      "/incident-hub",
      "/access-reviews",
      "/bcdr-testing",
    ],
    focusAreas: ["key_security", "audit_readiness", "incident_response", "access_control"],
  },
  tradfi_institution: {
    vertical: "tradfi_institution",
    label: "Traditional Finance",
    description: "Banks, asset managers, and traditional financial institutions",
    defaultPreset: "compliance_manager",
    recommendedModes: ["audit_prep", "policy_review", "vendor_assessment"],
    priorityFeatures: [
      "/enterprise-controls",
      "/audit-center",
      "/policy-workspace",
      "/vendor-management",
      "/sox-compliance",
      "/regulatory-intelligence",
    ],
    focusAreas: ["regulatory_compliance", "audit_preparation", "policy_governance"],
  },
  fintech: {
    vertical: "fintech",
    label: "Fintech",
    description: "Financial technology companies and payment processors",
    defaultPreset: "privacy_officer",
    recommendedModes: ["dsar_processing", "vendor_assessment"],
    priorityFeatures: [
      "/dsar",
      "/consent-hub",
      "/data-inventory",
      "/vendor-management",
      "/gdpr-compliance",
      "/privacy-portal-admin",
    ],
    focusAreas: ["consumer_privacy", "data_protection", "vendor_management"],
  },
  other: {
    vertical: "other",
    label: "Other",
    description: "Other blockchain or crypto-related organization",
    defaultPreset: "general",
    recommendedModes: ["none"],
    priorityFeatures: [
      "/unified-progress",
      "/compliance-calendar",
      "/enterprise-controls",
      "/training-center",
    ],
    focusAreas: ["general_compliance"],
  },
};

function mapIndustryToVertical(industry: string): ClientVertical {
  const industryLower = industry.toLowerCase().trim();

  const mappings: Record<string, ClientVertical> = {
    "crypto exchange": "crypto_exchange",
    "cryptocurrency exchange": "crypto_exchange",
    "exchange": "crypto_exchange",
    "cex": "crypto_exchange",
    "dex": "crypto_exchange",

    "defi": "defi_protocol",
    "defi protocol": "defi_protocol",
    "decentralized finance": "defi_protocol",
    "protocol": "defi_protocol",
    "lending protocol": "defi_protocol",
    "yield farming": "defi_protocol",

    "stablecoin": "stablecoin_issuer",
    "stablecoin issuer": "stablecoin_issuer",
    "stablecoin provider": "stablecoin_issuer",
    "stable coin": "stablecoin_issuer",

    "nft": "nft_marketplace",
    "nft marketplace": "nft_marketplace",
    "nft platform": "nft_marketplace",
    "digital collectibles": "nft_marketplace",

    "dao": "dao",
    "decentralized autonomous organization": "dao",
    "governance": "dao",

    "custody": "custodian",
    "custodian": "custodian",
    "wallet provider": "custodian",
    "wallet service": "custodian",
    "digital asset custody": "custodian",

    "bank": "tradfi_institution",
    "banking": "tradfi_institution",
    "asset management": "tradfi_institution",
    "investment firm": "tradfi_institution",
    "traditional finance": "tradfi_institution",

    "fintech": "fintech",
    "payment processor": "fintech",
    "payments": "fintech",
    "neobank": "fintech",
  };

  for (const [key, vertical] of Object.entries(mappings)) {
    if (industryLower.includes(key)) {
      return vertical;
    }
  }

  return "other";
}

export interface AppliedVerticalPresets {
  orgId: string;
  vertical: ClientVertical;
  defaultPreset: DashboardPreset;
  recommendedModes: WorkflowMode[];
  priorityFeatures: string[];
  appliedAt: string;
  appliedBy?: string;
}

export interface VerticalRecommendation {
  vertical: ClientVertical;
  config: VerticalPresetConfig;
  presetsApplied: boolean;
  appliedAt?: string;
}

class VerticalPresetService {
  async getVerticalRecommendations(orgId: string): Promise<VerticalRecommendation> {
    const [org] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgId));

    if (!org) {
      throw new Error(`Organization not found: ${orgId}`);
    }

    const industry = org.industry || "other";
    const vertical = mapIndustryToVertical(industry);
    const config = VERTICAL_PRESET_MAPPINGS[vertical];

    const metadata = (org.metadata as Record<string, unknown>) || {};
    const verticalPresets = metadata.verticalPresets as AppliedVerticalPresets | undefined;

    return {
      vertical,
      config,
      presetsApplied: !!verticalPresets,
      appliedAt: verticalPresets?.appliedAt,
    };
  }

  async applyVerticalPresets(
    orgId: string,
    appliedBy?: string
  ): Promise<AppliedVerticalPresets> {
    const [org] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgId));

    if (!org) {
      throw new Error(`Organization not found: ${orgId}`);
    }

    const industry = org.industry || "other";
    const vertical = mapIndustryToVertical(industry);
    const config = VERTICAL_PRESET_MAPPINGS[vertical];

    const appliedPresets: AppliedVerticalPresets = {
      orgId,
      vertical,
      defaultPreset: config.defaultPreset,
      recommendedModes: config.recommendedModes,
      priorityFeatures: config.priorityFeatures,
      appliedAt: new Date().toISOString(),
      appliedBy,
    };

    const existingMetadata = (org.metadata as Record<string, unknown>) || {};
    const updatedMetadata = {
      ...existingMetadata,
      verticalPresets: appliedPresets,
      dashboardPreset: config.defaultPreset,
      activeWorkflowModes: config.recommendedModes,
    };

    await db
      .update(orgProfiles)
      .set({
        metadata: updatedMetadata,
        updatedAt: new Date(),
      })
      .where(eq(orgProfiles.id, orgId));

    logger.info(
      `Applied vertical presets for org ${orgId}: vertical=${vertical}, preset=${config.defaultPreset}`
    );

    return appliedPresets;
  }

  async applyPresetsFromSubmission(
    submissionId: string,
    orgId: string,
    appliedBy?: string
  ): Promise<AppliedVerticalPresets | null> {
    const [submission] = await db
      .select()
      .from(resellerClientSubmissions)
      .where(eq(resellerClientSubmissions.id, submissionId));

    if (!submission) {
      logger.warn(`Submission not found: ${submissionId}`);
      return null;
    }

    const industry = submission.clientIndustry || "other";
    const vertical = mapIndustryToVertical(industry);
    const config = VERTICAL_PRESET_MAPPINGS[vertical];

    const appliedPresets: AppliedVerticalPresets = {
      orgId,
      vertical,
      defaultPreset: config.defaultPreset,
      recommendedModes: config.recommendedModes,
      priorityFeatures: config.priorityFeatures,
      appliedAt: new Date().toISOString(),
      appliedBy,
    };

    const [org] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgId));

    if (!org) {
      logger.warn(`Organization not found: ${orgId}`);
      return null;
    }

    const existingMetadata = (org.metadata as Record<string, unknown>) || {};
    const updatedMetadata = {
      ...existingMetadata,
      verticalPresets: appliedPresets,
      dashboardPreset: config.defaultPreset,
      activeWorkflowModes: config.recommendedModes,
    };

    await db
      .update(orgProfiles)
      .set({
        metadata: updatedMetadata,
        updatedAt: new Date(),
      })
      .where(eq(orgProfiles.id, orgId));

    logger.info(
      `Applied vertical presets from submission ${submissionId} for org ${orgId}: vertical=${vertical}`
    );

    return appliedPresets;
  }

  getVerticalConfig(vertical: ClientVertical): VerticalPresetConfig {
    return VERTICAL_PRESET_MAPPINGS[vertical];
  }

  getAllVerticals(): VerticalPresetConfig[] {
    return Object.values(VERTICAL_PRESET_MAPPINGS);
  }
}

export const verticalPresetService = new VerticalPresetService();
