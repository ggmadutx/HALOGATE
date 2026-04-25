/**
 * MiCA Obligations Seed Data
 *
 * Seeds the mica_obligations table with comprehensive regulatory requirements
 * for Markets in Crypto-Assets Regulation (EU) 2023/1114
 *
 * Categories covered:
 * - Crypto-Asset Service Provider (CASP) obligations
 * - Asset-Referenced Token (ART) issuer obligations
 * - E-Money Token (EMT) issuer obligations
 * - White paper requirements
 * - Governance and operational resilience
 * - Consumer protection
 */

import { db } from "../db";
import { micaObligations, type InsertMicaObligation } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";

const MICA_OBLIGATIONS_DATA: Omit<
  InsertMicaObligation,
  "id" | "orgProfileId" | "assignedTo" | "createdAt" | "updatedAt"
>[] = [
  // ============================================
  // TITLE II - CRYPTO-ASSET WHITE PAPERS
  // ============================================
  {
    regulation: "mica",
    articleReference: "Article 6",
    title: "White Paper Publication Requirement",
    description:
      "Crypto-asset issuers must draw up and publish a crypto-asset white paper before offering to the public or seeking admission to trading. The white paper must be notified to the competent authority.",
    status: "not_started",
    dueDate: new Date("2026-06-30"),
    evidence: null,
    notes:
      "Core MiCA requirement for all crypto-asset offerings. White paper must contain specific disclosures per Article 6(1).",
  },
  {
    regulation: "mica",
    articleReference: "Article 7",
    title: "White Paper Content Requirements",
    description:
      "White paper must include: issuer information, project description, rights and obligations, underlying technology, risks, and sustainability impacts. Format must follow Annex I requirements.",
    status: "not_started",
    dueDate: new Date("2026-06-30"),
    evidence: null,
    notes:
      "Detailed content requirements in Annex I. ESMA provides regulatory technical standards for format.",
  },
  {
    regulation: "mica",
    articleReference: "Article 8",
    title: "Marketing Communications Compliance",
    description:
      "All marketing communications relating to crypto-assets must be clearly identifiable, fair and not misleading, consistent with white paper information, and include prominent warnings about risks.",
    status: "not_started",
    dueDate: new Date("2026-06-30"),
    evidence: null,
    notes:
      "Marketing materials must reference the white paper. Risk warnings required in all communications.",
  },
  {
    regulation: "mica",
    articleReference: "Article 12",
    title: "White Paper Modification Notification",
    description:
      "Any material modification to the white paper must be notified to the competent authority. Updated white paper must be published on the issuer's website.",
    status: "not_started",
    dueDate: new Date("2026-06-30"),
    evidence: null,
    notes: "Ongoing obligation. Material changes require notification within specified timeframes.",
  },

  // ============================================
  // TITLE III - ASSET-REFERENCED TOKENS (ARTs)
  // ============================================
  {
    regulation: "mica",
    articleReference: "Article 16",
    title: "ART Issuer Authorization",
    description:
      "Issuers of asset-referenced tokens must be authorized by a competent authority before offering tokens to the public or seeking admission to trading within the EU.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Authorization required unless exemptions apply. Significant ARTs subject to enhanced requirements.",
  },
  {
    regulation: "mica",
    articleReference: "Article 19",
    title: "ART Reserve of Assets",
    description:
      "ART issuers must maintain a reserve of assets that covers the value of tokens in circulation. Reserve must be segregated, custody arrangements with qualified custodians required.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Reserve composition rules in Article 36. At least 30% with credit institutions. Monthly attestation required.",
  },
  {
    regulation: "mica",
    articleReference: "Article 21",
    title: "ART Governance Requirements",
    description:
      "ART issuers must have robust governance arrangements including clear organizational structure, effective processes, and sound administrative procedures for risk management.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Management body requirements, conflicts of interest policies, business continuity planning required.",
  },
  {
    regulation: "mica",
    articleReference: "Article 22",
    title: "ART Own Funds Requirements",
    description:
      "ART issuers must maintain own funds equal to higher of EUR 350,000 or 2% of average reserve assets. Significant ART issuers: 3% of reserve assets.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Capital requirements to ensure financial stability. Significant ART thresholds in Article 43.",
  },
  {
    regulation: "mica",
    articleReference: "Article 24",
    title: "ART Conflicts of Interest Management",
    description:
      "ART issuers must identify, prevent, manage, and disclose conflicts of interest that may arise with holders of tokens, any persons connected with the issuer, or the issuer's activities.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Written conflicts policy required. Disclosure to token holders when conflicts cannot be avoided.",
  },
  {
    regulation: "mica",
    articleReference: "Article 26",
    title: "ART Token Holder Redemption Rights",
    description:
      "ART holders must have permanent right of redemption against the issuer at market value of assets referenced, or delivery of assets referenced if applicable.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Redemption procedures must be clear in white paper. No minimum threshold for redemption allowed.",
  },

  // ============================================
  // TITLE IV - E-MONEY TOKENS (EMTs)
  // ============================================
  {
    regulation: "mica",
    articleReference: "Article 48",
    title: "EMT Issuer Authorization",
    description:
      "E-money tokens may only be issued by authorized credit institutions or electronic money institutions. EMT issuers must comply with EMD2 requirements plus MiCA-specific obligations.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "EMTs treated as e-money under EMD2. Additional white paper requirements under MiCA.",
  },
  {
    regulation: "mica",
    articleReference: "Article 49",
    title: "EMT White Paper Requirements",
    description:
      "EMT issuers must draw up and publish a white paper meeting MiCA requirements, notify to competent authority. Content requirements in Annex II.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "EMT white paper format specified in Annex II. Different requirements from general crypto-asset white paper.",
  },
  {
    regulation: "mica",
    articleReference: "Article 51",
    title: "EMT Funds Safeguarding",
    description:
      "Funds received in exchange for EMTs must be safeguarded per EMD2 Article 7. Investment of funds limited to secure, low-risk assets. Segregation required.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Stricter than general crypto requirements due to e-money classification.",
  },
  {
    regulation: "mica",
    articleReference: "Article 54",
    title: "EMT Holder Redemption Rights",
    description:
      "EMT holders must be able to redeem monetary value of tokens held at any time at par value. No minimum threshold or fees charged for redemption below EUR 1.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Par value redemption distinguishes EMTs from ARTs. Redemption on demand required.",
  },

  // ============================================
  // TITLE V - CASP AUTHORIZATION & OBLIGATIONS
  // ============================================
  {
    regulation: "mica",
    articleReference: "Article 59",
    title: "CASP Authorization Requirement",
    description:
      "Crypto-asset service providers must obtain authorization from competent authority before providing crypto-asset services. Authorization valid across EU via passporting.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "10 crypto-asset services defined in Article 3(1)(16). Each service requires specific authorization.",
  },
  {
    regulation: "mica",
    articleReference: "Article 60",
    title: "CASP Authorization Application",
    description:
      "Authorization application must include: program of operations, business plan, governance arrangements, internal control mechanisms, ICT systems, and safeguarding procedures.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Detailed application requirements. Competent authority decision within 40 working days.",
  },
  {
    regulation: "mica",
    articleReference: "Article 63",
    title: "CASP Prudential Safeguards",
    description:
      "CASPs must maintain own funds at all times at least equal to higher of: permanent minimum capital requirement, or one quarter of fixed overheads of preceding year.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Minimum capital varies by service type: EUR 50,000 to EUR 150,000.",
  },
  {
    regulation: "mica",
    articleReference: "Article 65",
    title: "CASP Organizational Requirements",
    description:
      "CASPs must have sound internal control mechanisms, effective procedures for risk assessment, and adequate systems and procedures to ensure service continuity.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Business continuity, disaster recovery, and operational resilience required.",
  },
  {
    regulation: "mica",
    articleReference: "Article 66",
    title: "CASP Management Body Requirements",
    description:
      "CASP management body members must possess sufficient good repute, knowledge, skills, and experience. No convictions for financial crimes, money laundering, or terrorist financing.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Fit and proper assessment required. Ongoing obligation to maintain qualifications.",
  },
  {
    regulation: "mica",
    articleReference: "Article 67",
    title: "CASP Client Information Requirements",
    description:
      "CASPs must provide clients with clear, fair, and not misleading information about crypto-asset services, risks, and fees. Information must be in durable medium.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Pre-contractual disclosure requirements. Risk warnings mandatory.",
  },
  {
    regulation: "mica",
    articleReference: "Article 68",
    title: "CASP Conflicts of Interest",
    description:
      "CASPs must maintain and operate effective organizational and administrative arrangements to prevent conflicts of interest from adversely affecting client interests.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Written conflicts policy required. Disclosure when conflicts cannot be prevented.",
  },
  {
    regulation: "mica",
    articleReference: "Article 70",
    title: "CASP Custody Service Requirements",
    description:
      "CASPs providing custody must enter into agreement with client, maintain register of positions, segregate client assets, and have procedures to return assets on request.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Custody-specific requirements. Liability for loss of client crypto-assets.",
  },
  {
    regulation: "mica",
    articleReference: "Article 72",
    title: "CASP Exchange Service Requirements",
    description:
      "CASPs operating trading platforms must establish transparent and non-discriminatory rules, fair price formation, and publish bid/offer prices and depth of trading interests.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Exchange-specific requirements. Pre- and post-trade transparency required.",
  },
  {
    regulation: "mica",
    articleReference: "Article 75",
    title: "CASP Order Execution Requirements",
    description:
      "CASPs executing orders must execute at best conditions for clients, establish execution policy, and obtain client consent to execution policy.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Best execution requirements similar to MiFID II. Execution policy disclosure required.",
  },
  {
    regulation: "mica",
    articleReference: "Article 78",
    title: "CASP Advice Service Requirements",
    description:
      "CASPs providing advice must assess client knowledge, experience, objectives, and ability to bear losses. Suitability assessment required before recommendation.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Suitability assessment similar to MiFID II. Warning if crypto-assets unsuitable.",
  },

  // ============================================
  // TITLE VI - MARKET ABUSE PREVENTION
  // ============================================
  {
    regulation: "mica",
    articleReference: "Article 86",
    title: "Prohibition of Insider Dealing",
    description:
      "Prohibition on use of inside information to acquire or dispose of crypto-assets. Inside information must not be disclosed except in normal course of employment.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Similar to MAR requirements. Applies to all crypto-assets admitted to trading.",
  },
  {
    regulation: "mica",
    articleReference: "Article 88",
    title: "Prohibition of Market Manipulation",
    description:
      "Prohibition on market manipulation including: wash trading, spoofing, layering, and disseminating false or misleading information.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Market manipulation definitions in Article 91. Applies to traded crypto-assets.",
  },
  {
    regulation: "mica",
    articleReference: "Article 89",
    title: "Inside Information Disclosure",
    description:
      "Issuers must disclose inside information as soon as possible. Delay only permitted if conditions met and documented. Insider lists must be maintained.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Continuous disclosure obligation. Delayed disclosure requires notification to authority.",
  },

  // ============================================
  // SIGNIFICANT TOKEN ENHANCED REQUIREMENTS
  // ============================================
  {
    regulation: "mica",
    articleReference: "Article 43",
    title: "Significant ART Classification",
    description:
      "ARTs meeting significance thresholds subject to enhanced requirements including EBA supervision. Thresholds: customer base, value issued, transactions, cross-border activity.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes:
      "Significance criteria in Article 43(1). Issuers may voluntarily apply for significant classification.",
  },
  {
    regulation: "mica",
    articleReference: "Article 45",
    title: "Significant ART Remuneration Policy",
    description:
      "Significant ART issuers must establish remuneration policies promoting sound and effective risk management, not encouraging excessive risk-taking.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Enhanced governance for significant issuers. Variable remuneration restrictions.",
  },
  {
    regulation: "mica",
    articleReference: "Article 46",
    title: "Significant ART Liquidity Requirements",
    description:
      "Significant ART issuers must maintain higher liquidity buffers in reserve assets. Minimum 60% of reserve in highly liquid assets with credit institutions.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Stricter reserve composition. Stress testing requirements for significant issuers.",
  },

  // ============================================
  // DORA INTEGRATION REQUIREMENTS
  // ============================================
  {
    regulation: "dora",
    articleReference: "Article 5",
    title: "ICT Risk Management Framework",
    description:
      "Financial entities must have sound, comprehensive, and well-documented ICT risk management framework as part of overall risk management system.",
    status: "not_started",
    dueDate: new Date("2025-01-17"),
    evidence: null,
    notes: "DORA applies to all MiCA-authorized entities. ICT risk framework mandatory.",
  },
  {
    regulation: "dora",
    articleReference: "Article 17",
    title: "ICT Incident Reporting",
    description:
      "Major ICT-related incidents must be reported to competent authorities using standardized templates. Initial notification within 4 hours, intermediate within 72 hours.",
    status: "not_started",
    dueDate: new Date("2025-01-17"),
    evidence: null,
    notes: "Incident classification criteria in RTS. Major incidents require immediate escalation.",
  },
  {
    regulation: "dora",
    articleReference: "Article 26",
    title: "Digital Operational Resilience Testing",
    description:
      "Financial entities must establish testing programs for ICT tools and systems. Threat-led penetration testing required for significant entities.",
    status: "not_started",
    dueDate: new Date("2025-01-17"),
    evidence: null,
    notes: "Annual testing minimum. TLPT every 3 years for significant entities.",
  },
  {
    regulation: "dora",
    articleReference: "Article 28",
    title: "Third-Party ICT Risk Management",
    description:
      "Financial entities must manage ICT third-party risk including maintaining register of all ICT services from third parties, due diligence, and contractual arrangements.",
    status: "not_started",
    dueDate: new Date("2025-01-17"),
    evidence: null,
    notes: "Critical ICT providers subject to oversight. Exit strategies required.",
  },

  // ============================================
  // TRAVEL RULE REQUIREMENTS
  // ============================================
  {
    regulation: "travel_rule",
    articleReference: "TFR Article 14",
    title: "Originator Information Requirements",
    description:
      "CASPs must ensure transfers of crypto-assets are accompanied by originator name, account number, address/ID number, and LEI or registration number.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "No de minimis threshold in EU TFR. All transfers require full information.",
  },
  {
    regulation: "travel_rule",
    articleReference: "TFR Article 15",
    title: "Beneficiary Information Requirements",
    description:
      "CASPs must ensure transfers include beneficiary name and account number. Additional information for high-risk transfers.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Beneficiary verification requirements. Enhanced due diligence for high-risk.",
  },
  {
    regulation: "travel_rule",
    articleReference: "TFR Article 22",
    title: "Self-Hosted Wallet Transfers",
    description:
      "Transfers to/from self-hosted wallets above EUR 1,000 require verification of wallet ownership. Enhanced due diligence and risk assessment required.",
    status: "not_started",
    dueDate: new Date("2025-12-30"),
    evidence: null,
    notes: "Proof of ownership required for self-hosted wallets. Risk-based approach.",
  },

  // ============================================
  // ADDITIONAL GDPR INTEGRATION
  // ============================================
  {
    regulation: "gdpr",
    articleReference: "Article 35",
    title: "Data Protection Impact Assessment",
    description:
      "Conduct DPIA for high-risk processing activities including crypto-asset services that involve systematic monitoring, large-scale processing, or innovative technologies.",
    status: "not_started",
    dueDate: new Date("2025-06-30"),
    evidence: null,
    notes:
      "Crypto services likely high-risk due to financial data and innovative tech. DPO consultation required.",
  },
  {
    regulation: "gdpr",
    articleReference: "Article 30",
    title: "Records of Processing Activities",
    description:
      "Maintain detailed records of all processing activities for crypto-asset services including purposes, categories, recipients, transfers, and security measures.",
    status: "not_started",
    dueDate: new Date("2025-06-30"),
    evidence: null,
    notes: "RoPA required for all MiCA-authorized entities. Regular review and update.",
  },
];

export async function seedMicaObligations(): Promise<{ seeded: number; skipped: number }> {
  let seeded = 0;
  let skipped = 0;

  logger.info("[MiCA Obligations] Starting seed process...");

  for (const obligation of MICA_OBLIGATIONS_DATA) {
    try {
      const existingObligation = await db
        .select()
        .from(micaObligations)
        .where(
          and(
            eq(micaObligations.articleReference, obligation.articleReference || ""),
            eq(micaObligations.title, obligation.title),
          ),
        )
        .limit(1);

      if (existingObligation.length === 0) {
        await db.insert(micaObligations).values({
          ...obligation,
          orgProfileId: null,
          assignedTo: null,
        });
        seeded++;
      } else {
        skipped++;
      }
    } catch (error: any) {
      logger.error(
        `[MiCA Obligations] Failed to seed obligation "${obligation.title}":`,
        error.message,
      );
    }
  }

  logger.info(
    `[MiCA Obligations] Seed complete: ${seeded} seeded, ${skipped} skipped (already exist)`,
  );
  return { seeded, skipped };
}
