import { db } from "../db";
import { logger } from "../logger";
import {
  micaUtilityTokenRequirements,
  micaAssetReferencedTokenObligations,
  micaEmoneyTokenObligations,
  micaCaspOperatingConditions,
} from "@shared/schema-mica-completion";
import { sql, eq } from "drizzle-orm";

export async function seedMicaCompletionData(orgProfileId: string = "1"): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(micaUtilityTokenRequirements)
      .where(eq(micaUtilityTokenRequirements.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(
        `[MiCA Completion Seed] Data already exists for org ${orgProfileId}, skipping seed`,
      );
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

    await db.insert(micaUtilityTokenRequirements).values([
      {
        orgProfileId,
        tokenName: "HALO Utility Token",
        requirementType: "whitepaper_update",
        description:
          "Crypto-asset whitepaper must be updated whenever there is a significant change affecting token holders or prospective purchasers.",
        complianceStatus: "compliant",
        evidenceReference: "WP-UTR-001-WhitepaperUpdate-v3.pdf",
        marketingRestrictions: null,
        whitepaperUpdateFrequency: "quarterly",
        regulatoryReference: "MiCA Art. 16-18",
        reviewDate: thirtyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        tokenName: "HALO Utility Token",
        requirementType: "marketing_limitation",
        description:
          "Marketing communications must be fair, clear and not misleading, and must be identifiable as such. Risk warnings must be prominently displayed.",
        complianceStatus: "compliant",
        evidenceReference: "WP-UTR-002-MarketingPolicy-v2.pdf",
        marketingRestrictions:
          "All promotional materials require compliance review before publication. No claims of guaranteed returns. Risk warnings mandatory.",
        whitepaperUpdateFrequency: null,
        regulatoryReference: "MiCA Art. 19-20",
        reviewDate: sixtyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        tokenName: "HALO Utility Token",
        requirementType: "issuer_obligation",
        description:
          "Issuers must act honestly, fairly and professionally, and in the best interest of token holders. Must maintain adequate organisational arrangements.",
        complianceStatus: "in_progress",
        evidenceReference: "WP-UTR-003-IssuerObligations.pdf",
        marketingRestrictions: null,
        whitepaperUpdateFrequency: null,
        regulatoryReference: "MiCA Art. 21-23",
        reviewDate: ninetyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        tokenName: "HALO Utility Token",
        requirementType: "trading_restriction",
        description:
          "Trading restrictions for utility tokens including insider trading prevention and market manipulation safeguards during initial offering period.",
        complianceStatus: "compliant",
        evidenceReference: "WP-UTR-004-TradingRestrictions.pdf",
        marketingRestrictions: null,
        whitepaperUpdateFrequency: null,
        regulatoryReference: "MiCA Art. 24-26",
        reviewDate: thirtyDaysAgo,
        status: "active",
      },
    ]);

    await db.insert(micaAssetReferencedTokenObligations).values([
      {
        orgProfileId,
        obligationType: "governance_arrangement",
        description:
          "ART issuers must have robust governance arrangements including clear organisational structure, well-defined responsibilities, and effective internal control mechanisms.",
        tokenIdentifier: "ART-EUR-001",
        complianceStatus: "compliant",
        stabilisationMechanism: null,
        custodyArrangement: null,
        redemptionProcedure: null,
        reserveAuditFrequency: null,
        regulatoryReference: "MiCA Art. 27-30",
        lastAuditDate: thirtyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "stabilisation_mechanism",
        description:
          "Reserve of assets backing the ART must be composed and managed to cover risks associated with the referenced assets and minimise concentration risk.",
        tokenIdentifier: "ART-EUR-001",
        complianceStatus: "compliant",
        stabilisationMechanism:
          "Full reserve backing with diversified high-quality liquid assets. Daily NAV calculation and monthly reconciliation.",
        custodyArrangement: null,
        redemptionProcedure: null,
        reserveAuditFrequency: null,
        regulatoryReference: "MiCA Art. 32-36",
        lastAuditDate: sixtyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "custody_segregation",
        description:
          "Reserve assets must be held in custody by authorised credit institutions or crypto-asset service providers, segregated from the issuer's own assets.",
        tokenIdentifier: "ART-EUR-001",
        complianceStatus: "compliant",
        stabilisationMechanism: null,
        custodyArrangement:
          "Multi-custodian arrangement with segregated accounts at three EU-authorised credit institutions. Independent reconciliation.",
        redemptionProcedure: null,
        reserveAuditFrequency: null,
        regulatoryReference: "MiCA Art. 37",
        lastAuditDate: thirtyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "redemption_right",
        description:
          "ART holders have a permanent right of redemption at market value or against the reserve assets. Redemption must be processed within specified timeframes.",
        tokenIdentifier: "ART-EUR-001",
        complianceStatus: "in_progress",
        stabilisationMechanism: null,
        custodyArrangement: null,
        redemptionProcedure:
          "T+2 settlement for standard redemptions. Instant redemption available for amounts under EUR 5,000. Fee cap of 0.1% per redemption.",
        reserveAuditFrequency: null,
        regulatoryReference: "MiCA Art. 38-39",
        lastAuditDate: sixtyDaysAgo,
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "reserve_audit",
        description:
          "Independent auditor must verify the reserve assets on a regular basis, with audit reports made available to competent authorities.",
        tokenIdentifier: "ART-EUR-001",
        complianceStatus: "compliant",
        stabilisationMechanism: null,
        custodyArrangement: null,
        redemptionProcedure: null,
        reserveAuditFrequency: "quarterly",
        regulatoryReference: "MiCA Art. 40-42",
        lastAuditDate: thirtyDaysAgo,
        status: "active",
      },
    ]);

    await db.insert(micaEmoneyTokenObligations).values([
      {
        orgProfileId,
        obligationType: "issuance_authorization",
        description:
          "EMT issuers must be authorised as a credit institution or electronic money institution under applicable EU directives before issuing e-money tokens.",
        tokenIdentifier: "EMT-EUR-001",
        complianceStatus: "compliant",
        redemptionPolicy: null,
        safeguardingMethod: null,
        capitalAdequacy: null,
        regulatoryReference: "MiCA Art. 43-48",
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "redemption_at_par",
        description:
          "EMT holders must be able to redeem their tokens at par value at any time. The issuer must ensure immediate redemption upon request.",
        tokenIdentifier: "EMT-EUR-001",
        complianceStatus: "compliant",
        redemptionPolicy:
          "Instant redemption at par value for all token holders. No minimum redemption amount. Redemption available 24/7 through digital portal.",
        safeguardingMethod: null,
        capitalAdequacy: null,
        regulatoryReference: "MiCA Art. 49-50",
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "safeguarding_funds",
        description:
          "Funds received in exchange for EMTs must be safeguarded in accordance with electronic money directive requirements.",
        tokenIdentifier: "EMT-EUR-001",
        complianceStatus: "in_progress",
        redemptionPolicy: null,
        safeguardingMethod: "segregated_account",
        capitalAdequacy: null,
        regulatoryReference: "MiCA Art. 51-54",
        status: "active",
      },
      {
        orgProfileId,
        obligationType: "capital_requirement",
        description:
          "EMT issuers must maintain own funds equal to at least the higher of EUR 350,000 or 2% of the average outstanding EMTs.",
        tokenIdentifier: "EMT-EUR-001",
        complianceStatus: "compliant",
        redemptionPolicy: null,
        safeguardingMethod: null,
        capitalAdequacy:
          "Own funds: EUR 2.4M. Outstanding EMTs average: EUR 45M. Required minimum: EUR 900K (2%). Capital buffer ratio: 267%.",
        regulatoryReference: "MiCA Art. 55-58",
        status: "active",
      },
    ]);

    await db.insert(micaCaspOperatingConditions).values([
      {
        orgProfileId,
        operatingConditionType: "prudential_requirements",
        description:
          "CASPs must maintain minimum prudential safeguards including own funds requirements and professional indemnity insurance.",
        policyReference: "CASP-OC-001-PrudentialSafeguards-v2.pdf",
        complianceStatus: "compliant",
        implementationEvidence:
          "Own funds maintained at EUR 150K (Class 2 CASP). PI insurance cover of EUR 5M. Monthly capital adequacy reporting.",
        lastReviewDate: thirtyDaysAgo,
        regulatoryReference: "MiCA Art. 67-68",
        status: "active",
      },
      {
        orgProfileId,
        operatingConditionType: "organisational_requirements",
        description:
          "CASPs must have adequate organisational arrangements including internal control mechanisms, IT systems security, and business continuity plans.",
        policyReference: "CASP-OC-002-OrgRequirements-v3.pdf",
        complianceStatus: "compliant",
        implementationEvidence:
          "Organisational chart reviewed quarterly. BCP tested bi-annually. IT security audit completed by external assessor.",
        lastReviewDate: sixtyDaysAgo,
        regulatoryReference: "MiCA Art. 68-71",
        status: "active",
      },
      {
        orgProfileId,
        operatingConditionType: "conflicts_of_interest",
        description:
          "CASPs must identify, prevent, manage and disclose conflicts of interest including those between the CASP and its clients or between clients.",
        policyReference: "CASP-OC-003-ConflictsPolicy-v2.pdf",
        complianceStatus: "in_progress",
        implementationEvidence:
          "Conflicts register maintained. Personal account dealing policy implemented. Independence of compliance function ensured.",
        lastReviewDate: ninetyDaysAgo,
        regulatoryReference: "MiCA Art. 72-73",
        status: "active",
      },
      {
        orgProfileId,
        operatingConditionType: "client_asset_custody",
        description:
          "CASPs providing custody and administration must safeguard client assets, maintain segregation, and ensure clients can exercise their rights.",
        policyReference: "CASP-OC-004-CustodyPolicy-v4.pdf",
        complianceStatus: "compliant",
        implementationEvidence:
          "Client assets held in segregated cold storage. Multi-sig controls. Daily reconciliation. Independent custody audit quarterly.",
        lastReviewDate: thirtyDaysAgo,
        regulatoryReference: "MiCA Art. 75-76",
        status: "active",
      },
      {
        orgProfileId,
        operatingConditionType: "best_execution",
        description:
          "CASPs executing orders must take all sufficient steps to obtain the best possible result for their clients considering price, costs, speed, and execution quality.",
        policyReference: "CASP-OC-005-BestExecution-v2.pdf",
        complianceStatus: "compliant",
        implementationEvidence:
          "Best execution policy published. Order execution monitoring dashboard. Monthly best execution reports to clients.",
        lastReviewDate: sixtyDaysAgo,
        regulatoryReference: "MiCA Art. 80-83",
        status: "active",
      },
    ]);

    logger.info(
      `[MiCA Completion Seed] Successfully seeded utility token, ART, EMT, and CASP data for org ${orgProfileId}`,
    );
  } catch (error) {
    logger.error("[MiCA Completion Seed] Failed to seed data:", error);
  }
}
