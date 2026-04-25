import { db } from "../db";
import { logger } from "../logger";
import {
  micaWhitepaperRecords,
  micaReserveAssets,
  micaClientFunds,
  micaMarketAbuseMonitoring,
} from "@shared/schema-mica-modules";
import { sql } from "drizzle-orm";

export async function seedMicaModulesData(): Promise<void> {
  try {
    const existing = await db.select({ count: sql<number>`count(*)` }).from(micaWhitepaperRecords);
    if (Number(existing[0]?.count) > 0) {
      logger.info("[MiCA Modules Seed] Data already exists, skipping seed");
      return;
    }

    const defaultOrg = "1";
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    await db.insert(micaWhitepaperRecords).values([
      {
        orgProfileId: defaultOrg,
        assetName: "HaloToken (HLT)",
        assetType: "utility_token",
        version: "2.1",
        status: "published",
        riskDisclosures:
          "Market volatility risk, regulatory risk, technology risk, liquidity risk. Token value may fluctuate significantly.",
        technologyDescription:
          "ERC-20 token on Ethereum mainnet with cross-chain bridge to Polygon. Smart contract audited by CertiK.",
        rightsAndObligations:
          "Token holders gain access to platform governance voting and premium compliance features.",
        issuerInformation:
          "Halogate Technologies Ltd, registered in EU under MiCA framework. LEI: 529900T8BM49AXXJ5Z12",
        approvedBy: "Chief Compliance Officer",
        approvedAt: sixtyDaysAgo,
        publishedAt: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
      },
      {
        orgProfileId: defaultOrg,
        assetName: "StableEUR (sEUR)",
        assetType: "e_money_token",
        version: "1.3",
        status: "published",
        riskDisclosures:
          "Redemption risk, reserve adequacy risk, operational risk. Pegged 1:1 to EUR.",
        technologyDescription:
          "ERC-20 compliant e-money token backed by EUR reserves held in segregated accounts.",
        rightsAndObligations:
          "Holders have right to redeem at par value. Monthly reserve attestation reports published.",
        issuerInformation:
          "Halogate Payments AG, licensed EMI under MiCA Title IV. Supervised by BaFin.",
        approvedBy: "Regulatory Affairs Director",
        approvedAt: ninetyDaysAgo,
        publishedAt: sixtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
      },
      {
        orgProfileId: defaultOrg,
        assetName: "GoldRef Token (GRT)",
        assetType: "asset_referenced_token",
        version: "1.0",
        status: "approved",
        riskDisclosures:
          "Gold price volatility, custodian risk, redemption delays possible during market stress.",
        technologyDescription:
          "Asset-referenced token backed by allocated gold bars stored in Swiss vaults. Real-time proof of reserves.",
        rightsAndObligations:
          "Each token represents 1/1000th troy ounce of gold. Quarterly independent audit of reserves.",
        issuerInformation:
          "Halogate Asset Management SA, Luxembourg. Authorized under MiCA Title III.",
        approvedBy: "Board of Directors",
        approvedAt: thirtyDaysAgo,
        nextReviewDate: oneYearFromNow,
      },
      {
        orgProfileId: defaultOrg,
        assetName: "ComplianceDAO (CDAO)",
        assetType: "utility_token",
        version: "1.2",
        status: "approved",
        riskDisclosures:
          "Governance participation risk, smart contract risk, regulatory classification risk.",
        technologyDescription:
          "Governance token for decentralized compliance protocol. Built on Polygon with Snapshot voting.",
        rightsAndObligations:
          "Token provides voting rights on protocol upgrades and treasury allocation proposals.",
        issuerInformation:
          "Halogate DAO Foundation, Cayman Islands. MiCA whitepaper filed with ESMA.",
        approvedBy: "Legal Counsel",
        approvedAt: thirtyDaysAgo,
        nextReviewDate: oneYearFromNow,
      },
      {
        orgProfileId: defaultOrg,
        assetName: "PrivacyShield Token (PST)",
        assetType: "utility_token",
        version: "0.9",
        status: "under_review",
        riskDisclosures: "Draft - pending risk assessment completion.",
        technologyDescription:
          "Privacy-preserving utility token using ZK-proofs for compliant anonymous transactions.",
        rightsAndObligations:
          "Access to privacy-enhanced compliance tools and zero-knowledge audit services.",
        issuerInformation: "Halogate Privacy Labs GmbH, Berlin.",
        nextReviewDate: sixMonthsFromNow,
      },
      {
        orgProfileId: defaultOrg,
        assetName: "YieldVault Token (YVT)",
        assetType: "asset_referenced_token",
        version: "0.1",
        status: "draft",
        riskDisclosures: "Early draft - comprehensive risk disclosures to be developed.",
        technologyDescription:
          "Multi-asset referenced token tracking a diversified basket of EU government bonds.",
        issuerInformation: "Halogate Capital Markets, pending registration.",
        nextReviewDate: oneYearFromNow,
      },
    ]);

    await db.insert(micaReserveAssets).values([
      {
        orgProfileId: defaultOrg,
        assetClass: "cash",
        custodian: "Deutsche Bank AG",
        valuationAmount: "15000000",
        valuationCurrency: "EUR",
        lastAuditDate: thirtyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "compliant",
        reportingFrequency: "monthly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "cash",
        custodian: "BNP Paribas SA",
        valuationAmount: "8500000",
        valuationCurrency: "EUR",
        lastAuditDate: thirtyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "compliant",
        reportingFrequency: "monthly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "government_bonds",
        custodian: "Clearstream Banking AG",
        valuationAmount: "25000000",
        valuationCurrency: "EUR",
        lastAuditDate: sixtyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "compliant",
        reportingFrequency: "quarterly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "government_bonds",
        custodian: "Euroclear Bank SA",
        valuationAmount: "12000000",
        valuationCurrency: "EUR",
        lastAuditDate: sixtyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "compliant",
        reportingFrequency: "quarterly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "high_quality_liquid_assets",
        custodian: "State Street Global Advisors",
        valuationAmount: "18000000",
        valuationCurrency: "EUR",
        lastAuditDate: thirtyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "compliant",
        reportingFrequency: "quarterly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "high_quality_liquid_assets",
        custodian: "Northern Trust Corporation",
        valuationAmount: "7500000",
        valuationCurrency: "EUR",
        lastAuditDate: ninetyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "review_required",
        reportingFrequency: "quarterly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "cash",
        custodian: "Societe Generale SA",
        valuationAmount: "5000000",
        valuationCurrency: "EUR",
        lastAuditDate: thirtyDaysAgo,
        segregationStatus: "commingled",
        complianceStatus: "remediation_required",
        reportingFrequency: "monthly",
      },
      {
        orgProfileId: defaultOrg,
        assetClass: "government_bonds",
        custodian: "Credit Suisse (successor UBS)",
        valuationAmount: "10000000",
        valuationCurrency: "CHF",
        lastAuditDate: sixtyDaysAgo,
        segregationStatus: "segregated",
        complianceStatus: "compliant",
        reportingFrequency: "quarterly",
      },
    ]);

    await db.insert(micaClientFunds).values([
      {
        orgProfileId: defaultOrg,
        fundType: "fiat_currency",
        custodialArrangement: "segregated",
        segregationVerified: true,
        lastReconciliationDate: now,
        reconciliationFrequency: "daily",
        insuranceCoverage: "EUR 50,000,000 - Lloyd's of London",
        thirdPartyCustodian: "Deutsche Bank AG",
        complianceStatus: "compliant",
      },
      {
        orgProfileId: defaultOrg,
        fundType: "crypto_assets",
        custodialArrangement: "segregated",
        segregationVerified: true,
        lastReconciliationDate: now,
        reconciliationFrequency: "daily",
        insuranceCoverage: "USD 100,000,000 - Aon Crypto Guard",
        thirdPartyCustodian: "Fireblocks Inc.",
        complianceStatus: "compliant",
      },
      {
        orgProfileId: defaultOrg,
        fundType: "mixed",
        custodialArrangement: "omnibus",
        segregationVerified: true,
        lastReconciliationDate: thirtyDaysAgo,
        reconciliationFrequency: "weekly",
        insuranceCoverage: "EUR 25,000,000 - Swiss Re",
        thirdPartyCustodian: "BitGo Trust Company",
        complianceStatus: "compliant",
      },
      {
        orgProfileId: defaultOrg,
        fundType: "crypto_assets",
        custodialArrangement: "self_custody",
        segregationVerified: true,
        lastReconciliationDate: thirtyDaysAgo,
        reconciliationFrequency: "daily",
        insuranceCoverage: "EUR 10,000,000 - Coincover",
        complianceStatus: "compliant",
      },
      {
        orgProfileId: defaultOrg,
        fundType: "fiat_currency",
        custodialArrangement: "segregated",
        segregationVerified: false,
        lastReconciliationDate: sixtyDaysAgo,
        reconciliationFrequency: "weekly",
        insuranceCoverage: "Pending renewal",
        thirdPartyCustodian: "Societe Generale SA",
        complianceStatus: "pending_verification",
      },
    ]);

    await db.insert(micaMarketAbuseMonitoring).values([
      {
        orgProfileId: defaultOrg,
        monitoringType: "insider_trading",
        detectionMethod: "automated",
        alertsGenerated: 142,
        alertsInvestigated: 138,
        alertsEscalated: 3,
        falsePositiveRate: "12.5%",
        reportingToNca: true,
        lastReviewDate: thirtyDaysAgo,
        reviewFrequency: "monthly",
        status: "active",
      },
      {
        orgProfileId: defaultOrg,
        monitoringType: "market_manipulation",
        detectionMethod: "hybrid",
        alertsGenerated: 89,
        alertsInvestigated: 85,
        alertsEscalated: 2,
        falsePositiveRate: "15.2%",
        reportingToNca: true,
        lastReviewDate: thirtyDaysAgo,
        reviewFrequency: "monthly",
        status: "active",
      },
      {
        orgProfileId: defaultOrg,
        monitoringType: "front_running",
        detectionMethod: "automated",
        alertsGenerated: 56,
        alertsInvestigated: 56,
        alertsEscalated: 1,
        falsePositiveRate: "8.9%",
        reportingToNca: true,
        lastReviewDate: thirtyDaysAgo,
        reviewFrequency: "weekly",
        status: "active",
      },
      {
        orgProfileId: defaultOrg,
        monitoringType: "wash_trading",
        detectionMethod: "automated",
        alertsGenerated: 234,
        alertsInvestigated: 220,
        alertsEscalated: 8,
        falsePositiveRate: "18.3%",
        reportingToNca: true,
        lastReviewDate: thirtyDaysAgo,
        reviewFrequency: "monthly",
        status: "active",
      },
      {
        orgProfileId: defaultOrg,
        monitoringType: "insider_trading",
        detectionMethod: "manual",
        alertsGenerated: 15,
        alertsInvestigated: 12,
        alertsEscalated: 0,
        falsePositiveRate: "20.0%",
        reportingToNca: false,
        lastReviewDate: sixtyDaysAgo,
        reviewFrequency: "quarterly",
        status: "under_review",
      },
      {
        orgProfileId: defaultOrg,
        monitoringType: "market_manipulation",
        detectionMethod: "automated",
        alertsGenerated: 0,
        alertsInvestigated: 0,
        alertsEscalated: 0,
        falsePositiveRate: "0%",
        reportingToNca: false,
        lastReviewDate: now,
        reviewFrequency: "monthly",
        status: "testing",
      },
    ]);

    logger.info(
      "[MiCA Modules Seed] Successfully seeded MiCA compliance module data: 6 whitepapers, 8 reserve assets, 5 client funds, 6 market abuse monitors",
    );
  } catch (error) {
    logger.error("[MiCA Modules Seed] Error seeding MiCA modules data:", error);
  }
}
