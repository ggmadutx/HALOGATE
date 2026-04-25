/**
 * Regulatory Change Feed Service
 *
 * Surfaces recent and upcoming regulatory changes relevant to an org's
 * jurisdiction and framework exposure. Acts as an early-warning layer:
 * when a new regulation is added to the feed, orgs whose profiles match
 * receive an in-app notification and the impacted controls are flagged.
 *
 * Changes are maintained as a curated registry (updated by the compliance
 * team) rather than a live web-scrape, ensuring quality over volume.
 */

import { db } from "../db";
import { orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export type ChangeStatus = "upcoming" | "in_force" | "consultation" | "draft";
export type ImpactLevel = "critical" | "high" | "medium" | "low";

export interface RegulatoryChange {
  id: string;
  title: string;
  summary: string;
  jurisdiction: string[];
  frameworks: string[]; // e.g. ['GDPR', 'NIS2', 'DORA']
  impactLevel: ImpactLevel;
  status: ChangeStatus;
  effectiveDate: string; // ISO date
  publicationDate: string; // ISO date
  sourceUrl?: string;
  affectedControlAreas: string[]; // e.g. ['data_retention', 'incident_response']
  actionRequired: string;
}

// ─── Curated regulatory change registry ──────────────────────────────────────
// Maintained manually; sort by effectiveDate descending.

const REGULATORY_CHANGES: RegulatoryChange[] = [
  {
    id: "eu-ai-act-2024",
    title: "EU AI Act — General-Purpose AI Model Obligations",
    summary:
      "Providers of general-purpose AI models must document training data, perform adversarial testing, publish summaries of training content, and comply with copyright law. High-capability models (>10^25 FLOPs) face additional systemic risk obligations.",
    jurisdiction: ["EU"],
    frameworks: ["EU_AI_ACT", "GDPR"],
    impactLevel: "critical",
    status: "in_force",
    effectiveDate: "2025-08-01",
    publicationDate: "2024-07-12",
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    affectedControlAreas: [
      "ai_governance",
      "data_provenance",
      "model_documentation",
      "risk_management",
    ],
    actionRequired:
      "Document AI model training data, implement adversarial testing procedures, publish transparency summaries. Assess whether any deployed models qualify as high-capability.",
  },
  {
    id: "eu-dora-2025",
    title: "DORA — Digital Operational Resilience Act Full Application",
    summary:
      "Financial entities and ICT third-party providers must comply with DORA's operational resilience requirements including ICT risk management, incident reporting (within 4 hours for major incidents), resilience testing, and third-party risk management.",
    jurisdiction: ["EU"],
    frameworks: ["DORA", "ISO27001", "NIS2"],
    impactLevel: "critical",
    status: "in_force",
    effectiveDate: "2025-01-17",
    publicationDate: "2022-12-27",
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
    affectedControlAreas: [
      "incident_response",
      "third_party_risk",
      "business_continuity",
      "penetration_testing",
    ],
    actionRequired:
      "Implement ICT risk management framework, establish 4-hour incident notification pipeline, conduct TLPT (Threat-Led Penetration Testing) for significant entities.",
  },
  {
    id: "mica-asset-reference-tokens-2024",
    title: "MiCA — Asset-Referenced Token and E-Money Token Authorisation",
    summary:
      "Issuers of asset-referenced tokens (ARTs) and e-money tokens (EMTs) must be authorised by their national competent authority. White papers must be approved before publication. Reserve requirements and redemption rights apply.",
    jurisdiction: ["EU"],
    frameworks: ["MICA", "AML"],
    impactLevel: "critical",
    status: "in_force",
    effectiveDate: "2024-07-30",
    publicationDate: "2023-05-31",
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114",
    affectedControlAreas: [
      "token_issuance",
      "reserve_management",
      "whitepaper_disclosure",
      "casp_licensing",
    ],
    actionRequired:
      "Obtain ART/EMT authorisation from home member state NCA. Publish compliant white paper. Maintain reserve assets and publish monthly attestation.",
  },
  {
    id: "mica-casp-2024",
    title: "MiCA — Crypto-Asset Service Provider (CASP) Authorisation",
    summary:
      "All providers of crypto-asset services (exchanges, custody, portfolio management, advice, transfer) in the EU must obtain CASP authorisation. Travel Rule obligations apply to transfers above €1,000.",
    jurisdiction: ["EU"],
    frameworks: ["MICA", "TRAVEL_RULE", "AML"],
    impactLevel: "critical",
    status: "in_force",
    effectiveDate: "2024-12-30",
    publicationDate: "2023-05-31",
    affectedControlAreas: ["casp_licensing", "travel_rule", "kyc_aml", "market_abuse"],
    actionRequired:
      "Apply for CASP authorisation via national NCA. Implement Travel Rule for transfers >€1,000. Establish market abuse surveillance procedures.",
  },
  {
    id: "uk-psr-app-fraud-2024",
    title: "UK PSR — Mandatory APP Fraud Reimbursement",
    summary:
      "UK PSPs must reimburse Authorised Push Payment (APP) fraud victims up to £85,000 within 5 business days. Sending and receiving PSPs split the reimbursement equally. Enhanced due diligence required for high-risk payees.",
    jurisdiction: ["UK"],
    frameworks: ["FCA", "PSR"],
    impactLevel: "high",
    status: "in_force",
    effectiveDate: "2024-10-07",
    publicationDate: "2024-06-07",
    affectedControlAreas: ["fraud_controls", "payment_monitoring", "customer_protection"],
    actionRequired:
      "Implement APP fraud reimbursement process, establish 5-day payout SLA, deploy payee confirmation (CoP) for all outbound transfers.",
  },
  {
    id: "us-doj-crypto-enforcement-2024",
    title: "US DOJ — Crypto Asset Framework for Corporate Compliance",
    summary:
      "DOJ updated corporate compliance guidance to include crypto-specific factors: blockchain analytics capability, travel rule compliance, sanctions screening of wallet addresses, and on-chain transaction monitoring.",
    jurisdiction: ["US"],
    frameworks: ["OFAC", "BSA", "AML"],
    impactLevel: "high",
    status: "in_force",
    effectiveDate: "2024-09-01",
    publicationDate: "2024-09-01",
    affectedControlAreas: [
      "blockchain_analytics",
      "sanctions_screening",
      "travel_rule",
      "aml_monitoring",
    ],
    actionRequired:
      "Deploy blockchain analytics tooling, screen all wallet addresses against OFAC SDN list, implement Travel Rule for transfers >$3,000.",
  },
  {
    id: "eu-nis2-transposition-2024",
    title: "NIS2 Directive — National Transposition Deadline",
    summary:
      "EU member states must transpose NIS2 into national law by 17 October 2024. NIS2 expands scope to 18 essential/important sectors, introduces CEO personal liability, 24-hour incident notification for significant incidents.",
    jurisdiction: ["EU"],
    frameworks: ["NIS2", "ISO27001", "DORA"],
    impactLevel: "high",
    status: "in_force",
    effectiveDate: "2024-10-17",
    publicationDate: "2022-12-27",
    affectedControlAreas: [
      "incident_response",
      "supply_chain_security",
      "vulnerability_management",
      "access_control",
    ],
    actionRequired:
      "Determine if entity qualifies as essential or important under NIS2. Register with national NCA. Implement 24h early warning for significant incidents.",
  },
  {
    id: "gdpr-dsm-enforcement-2025",
    title: "GDPR — DPC/CNIL Coordinated Enforcement: Data Retention",
    summary:
      "The EDPB's 2025 coordinated enforcement focuses on retention periods and data minimisation. Controllers must demonstrate documented, justified retention schedules for all personal data categories.",
    jurisdiction: ["EU", "UK"],
    frameworks: ["GDPR", "UK_GDPR"],
    impactLevel: "high",
    status: "upcoming",
    effectiveDate: "2025-06-01",
    publicationDate: "2025-01-15",
    affectedControlAreas: ["data_retention", "data_minimisation", "records_of_processing"],
    actionRequired:
      "Audit and document retention schedules for all personal data categories. Implement automated deletion/pseudonymisation at end of retention period.",
  },
  {
    id: "eu-eidas2-wallet-2026",
    title: "eIDAS 2.0 — European Digital Identity Wallet",
    summary:
      "Member states must offer European Digital Identity Wallets to all citizens and residents by 2026. Relying parties in regulated sectors (banking, telecoms, utilities) must accept the wallet for authentication.",
    jurisdiction: ["EU"],
    frameworks: ["EIDAS", "GDPR"],
    impactLevel: "medium",
    status: "upcoming",
    effectiveDate: "2026-12-31",
    publicationDate: "2024-04-11",
    affectedControlAreas: ["identity_verification", "authentication", "kyc_aml"],
    actionRequired:
      "Monitor wallet standards development. Plan integration of eIDAS wallet as an accepted authentication method for regulated services.",
  },
  {
    id: "basel-iv-crr3-2025",
    title: "Basel IV / CRR3 — Crypto-Asset Risk Weights",
    summary:
      "CRR3 implements Basel IV including the crypto-asset exposure standard: Group 1 (tokenised traditional assets) receive standard risk weights; Group 2 (unbacked crypto) attract 1250% risk weight for exposures >1% of Tier 1 capital.",
    jurisdiction: ["EU", "UK"],
    frameworks: ["CRR3", "BASEL_IV"],
    impactLevel: "high",
    status: "upcoming",
    effectiveDate: "2025-01-01",
    publicationDate: "2023-06-19",
    affectedControlAreas: ["capital_adequacy", "crypto_risk_management", "prudential_reporting"],
    actionRequired:
      "Classify all crypto holdings under Basel IV Groups 1/2. Calculate risk-weighted exposures. Ensure Group 2 exposure remains within 1% Tier 1 capital limit.",
  },
];

// ─── Service ──────────────────────────────────────────────────────────────────

class RegulatoryChangeFeedService {
  /**
   * Returns all changes relevant to the given org based on their
   * jurisdiction and regulations profile. Sorted by effectiveDate desc.
   */
  async getChangesForOrg(orgProfileId: string): Promise<RegulatoryChange[]> {
    const [org] = await db
      .select({
        jurisdictions: orgProfiles.jurisdictions,
        regulations: orgProfiles.regulations,
      })
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId));

    if (!org) return [];

    const orgJurisdictions = new Set((org.jurisdictions || []).map((j) => j.toUpperCase()));
    const orgFrameworks = new Set((org.regulations || []).map((f) => f.toUpperCase()));

    return REGULATORY_CHANGES.filter((change) => {
      const jurisdictionMatch = change.jurisdiction.some((j) =>
        orgJurisdictions.has(j.toUpperCase()),
      );
      const frameworkMatch = change.frameworks.some((f) => orgFrameworks.has(f.toUpperCase()));
      return jurisdictionMatch || frameworkMatch;
    }).sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime());
  }

  /** Returns all changes — for the platform feed. */
  getAllChanges(): RegulatoryChange[] {
    return [...REGULATORY_CHANGES].sort(
      (a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime(),
    );
  }

  /** Returns changes filtered by jurisdiction. */
  getChangesByJurisdiction(jurisdiction: string): RegulatoryChange[] {
    const j = jurisdiction.toUpperCase();
    return REGULATORY_CHANGES.filter((c) => c.jurisdiction.some((x) => x.toUpperCase() === j));
  }

  /**
   * Returns changes relevant to the org that are upcoming (not yet in force)
   * and have effectiveDate within the next N days.
   */
  async getUpcomingChangesForOrg(
    orgProfileId: string,
    withinDays = 180,
  ): Promise<RegulatoryChange[]> {
    const all = await this.getChangesForOrg(orgProfileId);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + withinDays);
    const now = new Date();

    return all.filter((c) => {
      if (c.status !== "upcoming" && c.status !== "draft" && c.status !== "consultation")
        return false;
      const effective = new Date(c.effectiveDate);
      return effective >= now && effective <= cutoff;
    });
  }

  /**
   * Returns changes grouped by impact level for dashboard cards.
   */
  async getChangeSummaryForOrg(orgProfileId: string): Promise<{
    critical: number;
    high: number;
    medium: number;
    low: number;
    upcoming90Days: number;
    total: number;
    latestChange: RegulatoryChange | null;
  }> {
    const changes = await this.getChangesForOrg(orgProfileId);
    const now = new Date();
    const cutoff = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    return {
      critical: changes.filter((c) => c.impactLevel === "critical").length,
      high: changes.filter((c) => c.impactLevel === "high").length,
      medium: changes.filter((c) => c.impactLevel === "medium").length,
      low: changes.filter((c) => c.impactLevel === "low").length,
      upcoming90Days: changes.filter((c) => {
        const d = new Date(c.effectiveDate);
        return d >= now && d <= cutoff;
      }).length,
      total: changes.length,
      latestChange: changes[0] || null,
    };
  }
}

export const regulatoryChangeFeedService = new RegulatoryChangeFeedService();
