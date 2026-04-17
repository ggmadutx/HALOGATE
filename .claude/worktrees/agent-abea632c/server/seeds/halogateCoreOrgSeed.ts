import { db } from "../db";
import { orgProfiles } from "@shared/schema";
import { logger } from "../logger";

const HALOGATE_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca";

export async function seedHalogateCoreOrg(): Promise<void> {
  logger.info("[Seed] Ensuring Halogate Core Organization exists...");

  const orgData = {
    id: HALOGATE_ORG_ID,
    name: "Halogate Internal",
    orgSlug: "halogate-internal",
    industry: "blockchain_infrastructure",
    size: "medium" as const,
    description: "Halogate Internal Governance and Compliance Management",
    headquarters: "San Francisco, USA",
    companyType: "Internal",
    hasBlockchainOperations: true,
    blockchainTypes: ["public"] as string[],
    primaryChains: ["ethereum", "polygon"],
    transactionVolume: "high",
    walletTypes: ["custodial", "multi-sig"],
    smartContractsDeployed: true,
    nftActivities: false,
    jurisdictions: ["Global"],
    regulations: ["GDPR", "MiCA", "DORA", "SOC2", "ISO27001"],
    certifications: ["SOC2", "ISO27001", "GDPR_Certified"],
    dataCategories: ["wallet_addresses", "transaction_data", "kyc_documents"],
    processingPurposes: ["compliance_monitoring", "aml_screening", "regulatory_reporting"],
    dataSubjectTypes: ["customers", "employees"],
    piiVolume: "high",
    crossBorderTransfers: true,
    thirdPartyDataSharing: true,
    riskTolerance: "moderate",
    currentMaturityLevel: "optimized",
    targetMaturityLevel: "optimized",
    currentStage: "monitoring" as const,
    onboardingCompleted: true,
    onboardingCompletedAt: new Date("2024-01-01"),
    subscriptionTier: "enterprise_plus" as const,
    subscriptionStartedAt: new Date("2024-01-01"),
    overallProgress: 100,
    assessmentProgress: 100,
    implementationProgress: 100,
    monitoringProgress: 100,
    dataRegion: "us-east",
    timezone: "America/New_York",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  };

  try {
    await db.insert(orgProfiles).values(orgData).onConflictDoNothing();
    logger.info(`[Seed] Halogate Core Org verified/created: ${HALOGATE_ORG_ID}`);
  } catch (error: any) {
    logger.error(`[Seed] Failed to ensure Halogate Core Org: ${error.message}`);
    throw error;
  }
}
