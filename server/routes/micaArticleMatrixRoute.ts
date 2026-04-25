/**
 * MiCA / DORA Article Compliance Matrix
 *
 * Returns a per-article compliance status for MiCA (Regulation EU 2023/1114)
 * and DORA (Regulation EU 2022/2554) by cross-referencing each article's
 * requirements against the org's actual data in the platform.
 *
 * Each article has a deterministic checker function that queries the relevant
 * tables and returns: compliant | partial | not_started, evidence count, and
 * a list of evidence links.
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import { eq, and, or, sql } from "drizzle-orm";
import {
  evidenceItems,
  policies,
  complianceControls,
  vendorRegistry,
  incidents,
  bcdrPlans,
  bcdrTests,
} from "@shared/schema";
import {
  micaWhitepaperRecords,
  micaReserveAssets,
  micaClientFunds,
  micaMarketAbuseMonitoring,
} from "@shared/schema-mica-modules";
import {
  micaConsumerProtection,
  micaFinancialPromotions,
  micaRegistrationRequirements,
} from "@shared/schema-mica-extended";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { sendSuccess, sendError } from "../services/responseHelpers";
import { logger } from "../logger";

const router = Router();

type ComplianceStatus = "compliant" | "partial" | "not_started";

interface ArticleResult {
  id: string;
  regulation: "MiCA" | "DORA";
  article: string;
  title: string;
  description: string;
  category: string;
  status: ComplianceStatus;
  evidenceCount: number;
  requiredActions: string[];
  link: string;
}

function getOrgProfileId(req: Request): string | null {
  return (
    (req as any).user?.claims?.metadata?.orgProfileId || (req as any).user?.orgProfileId || null
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Article checkers — each returns { status, evidenceCount }
// ─────────────────────────────────────────────────────────────────────────────

async function checkWhitepaper(orgId: string) {
  const rows = await db
    .select({ id: micaWhitepaperRecords.id, status: micaWhitepaperRecords.status })
    .from(micaWhitepaperRecords)
    .where(eq(micaWhitepaperRecords.orgProfileId, orgId));
  const published = rows.filter((r) => r.status === "published" || r.status === "approved").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : published > 0 ? "compliant" : "partial",
  } as const;
}

async function checkRegistration(orgId: string) {
  const rows = await db
    .select({ id: micaRegistrationRequirements.id, status: micaRegistrationRequirements.status })
    .from(micaRegistrationRequirements)
    .where(eq(micaRegistrationRequirements.orgProfileId, orgId));
  const completed = rows.filter((r) => r.status === "completed" || r.status === "approved").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : completed === rows.length ? "compliant" : "partial",
  } as const;
}

async function checkConsumerProtection(orgId: string) {
  const rows = await db
    .select({ id: micaConsumerProtection.id, status: micaConsumerProtection.status })
    .from(micaConsumerProtection)
    .where(eq(micaConsumerProtection.orgProfileId, orgId));
  const approved = rows.filter((r) => r.status === "approved" || r.status === "compliant").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : approved > 0 ? "compliant" : "partial",
  } as const;
}

async function checkMarketingComms(orgId: string) {
  const rows = await db
    .select({
      id: micaFinancialPromotions.id,
      riskWarningsIncluded: micaFinancialPromotions.riskWarningsIncluded,
      regulatoryDisclosures: micaFinancialPromotions.regulatoryDisclosures,
    })
    .from(micaFinancialPromotions)
    .where(eq(micaFinancialPromotions.orgProfileId, orgId));
  const compliant = rows.filter((r) => r.riskWarningsIncluded && r.regulatoryDisclosures).length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : compliant === rows.length ? "compliant" : "partial",
  } as const;
}

async function checkReserveAssets(orgId: string) {
  const rows = await db
    .select({ id: micaReserveAssets.id, complianceStatus: micaReserveAssets.complianceStatus })
    .from(micaReserveAssets)
    .where(eq(micaReserveAssets.orgProfileId, orgId));
  const compliant = rows.filter((r) => r.complianceStatus === "compliant").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : compliant === rows.length ? "compliant" : "partial",
  } as const;
}

async function checkClientFunds(orgId: string) {
  const rows = await db
    .select({
      id: micaClientFunds.id,
      segregationVerified: micaClientFunds.segregationVerified,
      complianceStatus: micaClientFunds.complianceStatus,
    })
    .from(micaClientFunds)
    .where(eq(micaClientFunds.orgProfileId, orgId));
  const ok = rows.filter((r) => r.segregationVerified && r.complianceStatus === "compliant").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : ok === rows.length ? "compliant" : "partial",
  } as const;
}

async function checkMarketAbuse(orgId: string) {
  const rows = await db
    .select({ id: micaMarketAbuseMonitoring.id, status: micaMarketAbuseMonitoring.status })
    .from(micaMarketAbuseMonitoring)
    .where(eq(micaMarketAbuseMonitoring.orgProfileId, orgId));
  const active = rows.filter((r) => r.status === "active").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : active > 0 ? "compliant" : "partial",
  } as const;
}

async function checkPoliciesByKeyword(orgId: string, keyword: string) {
  const rows = await db
    .select({ id: policies.id, status: policies.status })
    .from(policies)
    .where(
      and(
        eq(policies.orgProfileId, orgId),
        sql`lower(${policies.title}) like ${"%" + keyword.toLowerCase() + "%"} or lower(${policies.category}) like ${"%" + keyword.toLowerCase() + "%"}`,
      ),
    );
  const published = rows.filter((r) => r.status === "published" || r.status === "approved").length;
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : published > 0 ? "compliant" : "partial",
  } as const;
}

async function checkEvidenceByTag(orgId: string, tag: string) {
  const rows = await db
    .select({ id: evidenceItems.id, status: evidenceItems.status })
    .from(evidenceItems)
    .where(
      and(
        eq(evidenceItems.orgProfileId, orgId),
        eq(evidenceItems.status, "active"),
        sql`${evidenceItems.tags}::text ilike ${"%" + tag + "%"}`,
      ),
    );
  return {
    evidenceCount: rows.length,
    status: rows.length === 0 ? "not_started" : rows.length >= 2 ? "compliant" : "partial",
  } as const;
}

async function checkDoraIctRisk(orgId: string) {
  const controls = await db
    .select({
      id: complianceControls.id,
      implementationStatus: complianceControls.implementationStatus,
    })
    .from(complianceControls)
    .where(
      sql`lower(${complianceControls.framework}) like '%dora%' or lower(${complianceControls.domain}) like '%ict risk%'`,
    );
  if (controls.length === 0) return { evidenceCount: 0, status: "not_started" } as const;
  const implemented = controls.filter((c) => c.implementationStatus === "implemented").length;
  const pct = Math.round((implemented / controls.length) * 100);
  return {
    evidenceCount: implemented,
    status: pct >= 80 ? "compliant" : pct >= 40 ? "partial" : "not_started",
  } as const;
}

async function checkDoraIncidents(orgId: string) {
  const recent = await db
    .select({ id: incidents.id, status: incidents.status })
    .from(incidents)
    .where(eq(incidents.orgProfileId, orgId));
  const hasProcess = recent.length > 0; // having an incident register counts as process existing
  const hasClosedIncidents = recent.some((i) => i.status === "closed" || i.status === "resolved");
  return {
    evidenceCount: recent.length,
    status: !hasProcess ? "not_started" : hasClosedIncidents ? "compliant" : "partial",
  } as const;
}

async function checkDoraResilience(orgId: string) {
  const plans = await db
    .select({ id: bcdrPlans.id })
    .from(bcdrPlans)
    .where(eq(bcdrPlans.orgProfileId, orgId));
  const tests = await db
    .select({ id: bcdrTests.id, status: bcdrTests.status, planId: bcdrTests.planId })
    .from(bcdrTests)
    .where(eq(bcdrTests.orgProfileId, orgId));
  if (plans.length === 0) return { evidenceCount: 0, status: "not_started" } as const;
  const testedPlanIds = new Set(
    tests
      .filter((t) => t.status === "passed" || t.status === "passed_with_findings")
      .map((t) => t.planId),
  );
  const allTested = plans.every((p) => testedPlanIds.has(p.id));
  return {
    evidenceCount: tests.length,
    status: tests.length === 0 ? "partial" : allTested ? "compliant" : "partial",
  } as const;
}

async function checkDoraThirdParty(orgId: string) {
  const vendors = await db
    .select({
      id: vendorRegistry.id,
      status: vendorRegistry.status,
      riskLevel: vendorRegistry.riskLevel,
    })
    .from(vendorRegistry)
    .where(eq(vendorRegistry.orgProfileId, orgId));
  if (vendors.length === 0) return { evidenceCount: 0, status: "not_started" } as const;
  const assessed = vendors.filter(
    (v) => v.status === "approved" || v.status === "compliant",
  ).length;
  const pct = Math.round((assessed / vendors.length) * 100);
  return {
    evidenceCount: assessed,
    status: pct >= 80 ? "compliant" : pct >= 40 ? "partial" : "not_started",
  } as const;
}

// ─────────────────────────────────────────────────────────────────────────────
// Static article catalogue — law doesn't change, only status does
// ─────────────────────────────────────────────────────────────────────────────

type ArticleDef = {
  id: string;
  regulation: "MiCA" | "DORA";
  article: string;
  title: string;
  description: string;
  category: string;
  requiredActions: string[];
  link: string;
  check: (
    orgId: string,
  ) => Promise<{ status: "compliant" | "partial" | "not_started"; evidenceCount: number }>;
};

const ARTICLE_CATALOGUE: ArticleDef[] = [
  // ─── MiCA ──────────────────────────────────────────────────────────────────
  {
    id: "mica-6-12",
    regulation: "MiCA",
    article: "Articles 6–12",
    title: "Crypto-Asset White Paper",
    description:
      "CASPs and issuers must prepare, notify the NCA, and publish a white paper before offering crypto-assets to the public.",
    category: "Issuance",
    requiredActions: [
      "Draft and publish a compliant crypto-asset white paper",
      "Submit to NCA before issuance",
      "Include mandatory risk disclosures",
    ],
    link: "/mica-dora-hub?tab=whitepaper",
    check: checkWhitepaper,
  },
  {
    id: "mica-16-20",
    regulation: "MiCA",
    article: "Articles 16–20",
    title: "Authorization as CASP",
    description:
      "Entities providing crypto-asset services must obtain authorization from the NCA of their home member state before commencing activities.",
    category: "Authorization",
    requiredActions: [
      "Complete NCA authorization application",
      "Evidence of management fit-and-proper assessment",
      "Maintain authorized services register",
    ],
    link: "/mica-dora-hub?tab=registration",
    check: checkRegistration,
  },
  {
    id: "mica-23",
    regulation: "MiCA",
    article: "Article 23",
    title: "Conflicts of Interest",
    description:
      "CASPs must establish, implement, and maintain effective policies to identify, prevent, manage, and disclose conflicts of interest.",
    category: "Governance",
    requiredActions: ["Publish conflicts of interest policy", "Annual review and update"],
    link: "/policy-workspace",
    check: (orgId) => checkPoliciesByKeyword(orgId, "conflict"),
  },
  {
    id: "mica-24",
    regulation: "MiCA",
    article: "Article 24",
    title: "Client Communication",
    description:
      "All communications to clients must be fair, clear, and not misleading. CASPs must have documented client communication standards.",
    category: "Consumer Protection",
    requiredActions: [
      "Establish client communication standards",
      "Document approval process for client-facing materials",
    ],
    link: "/mica-dora-hub?tab=consumer",
    check: checkConsumerProtection,
  },
  {
    id: "mica-35",
    regulation: "MiCA",
    article: "Article 35",
    title: "Marketing Communications",
    description:
      "All marketing communications about crypto-assets must be clearly identifiable as marketing, include risk warnings, and be pre-approved.",
    category: "Marketing",
    requiredActions: [
      "Implement marketing approval workflow",
      "Include mandatory risk warnings on all materials",
    ],
    link: "/mica-dora-hub?tab=marketing",
    check: checkMarketingComms,
  },
  {
    id: "mica-45-55",
    regulation: "MiCA",
    article: "Articles 45–55",
    title: "Reserve Asset Management (ART)",
    description:
      "Issuers of asset-referenced tokens must maintain a reserve of assets at all times equal to or greater than the circulating supply.",
    category: "Reserve Management",
    requiredActions: [
      "Maintain custodied reserve assets",
      "Regular independent audits of reserve",
      "Report reserve composition quarterly",
    ],
    link: "/mica-dora-hub?tab=reserves",
    check: checkReserveAssets,
  },
  {
    id: "mica-70",
    regulation: "MiCA",
    article: "Article 70",
    title: "Safeguarding Client Funds",
    description:
      "CASPs holding client funds must segregate client assets from own funds and maintain client fund reconciliation records.",
    category: "Client Asset Protection",
    requiredActions: [
      "Implement client fund segregation",
      "Daily reconciliation process",
      "Third-party custodian agreements",
    ],
    link: "/mica-dora-hub?tab=funds",
    check: checkClientFunds,
  },
  {
    id: "mica-83-92",
    regulation: "MiCA",
    article: "Articles 83–92",
    title: "Market Abuse Prevention",
    description:
      "CASPs must establish systems and procedures to detect, prevent, and report market manipulation and insider dealing.",
    category: "Market Integrity",
    requiredActions: [
      "Deploy market surveillance system",
      "Establish suspicious transaction reporting (STR)",
      "Train staff on market abuse indicators",
    ],
    link: "/mica-dora-hub?tab=market-abuse",
    check: checkMarketAbuse,
  },
  {
    id: "mica-97",
    regulation: "MiCA",
    article: "Article 97",
    title: "Record Keeping",
    description:
      "CASPs must maintain records of all services, activities, and transactions for at least 5 years.",
    category: "Record Keeping",
    requiredActions: [
      "Implement immutable transaction audit log",
      "Evidence retention policy (≥5 years)",
    ],
    link: "/evidence-library",
    check: (orgId) => checkEvidenceByTag(orgId, "record-keeping"),
  },
  // ─── DORA ──────────────────────────────────────────────────────────────────
  {
    id: "dora-5-16",
    regulation: "DORA",
    article: "Articles 5–16",
    title: "ICT Risk Management Framework",
    description:
      "Financial entities must implement a comprehensive ICT risk management framework with board-level governance, risk appetite, and annual review.",
    category: "ICT Risk Management",
    requiredActions: [
      "Implement ICT risk management policy",
      "Board-level ICT risk governance",
      "Annual ICT risk assessment",
    ],
    link: "/controls-library",
    check: checkDoraIctRisk,
  },
  {
    id: "dora-17-23",
    regulation: "DORA",
    article: "Articles 17–23",
    title: "ICT-Related Incident Management",
    description:
      "Entities must classify, manage, and report major ICT incidents to competent authorities within prescribed timeframes.",
    category: "Incident Management",
    requiredActions: [
      "Implement ICT incident classification matrix",
      "NCA reporting procedure (4h initial, 72h intermediate, 1-month final)",
      "Post-incident reviews",
    ],
    link: "/incidents",
    check: checkDoraIncidents,
  },
  {
    id: "dora-24-27",
    regulation: "DORA",
    article: "Articles 24–27",
    title: "Digital Operational Resilience Testing",
    description:
      "Entities must test their ICT tools, systems, and processes through annual basic tests and, for significant entities, Threat-Led Penetration Testing (TLPT) every 3 years.",
    category: "Resilience Testing",
    requiredActions: [
      "Annual BCDR test programme",
      "TLPT engagement for significant entities",
      "Documented test results and remediation",
    ],
    link: "/operations/bcdr",
    check: checkDoraResilience,
  },
  {
    id: "dora-28-44",
    regulation: "DORA",
    article: "Articles 28–44",
    title: "ICT Third-Party Risk Management",
    description:
      "Entities must assess, monitor, and manage risks from ICT third-party service providers (TPPs), including mandatory contractual provisions.",
    category: "Third-Party Risk",
    requiredActions: [
      "Maintain ICT vendor register",
      "Risk assessment for all critical ICT vendors",
      "Contractual DORA clauses in vendor agreements",
    ],
    link: "/vendor-management",
    check: checkDoraThirdParty,
  },
  {
    id: "dora-45-56",
    regulation: "DORA",
    article: "Articles 45–56",
    title: "Information Sharing Arrangements",
    description:
      "Entities may participate in cyber threat intelligence sharing arrangements. Participation must be documented and governed.",
    category: "Intelligence Sharing",
    requiredActions: [
      "Document information sharing policy",
      "Enrol in relevant ISACs/ISAOs if applicable",
    ],
    link: "/policy-workspace",
    check: (orgId) => checkPoliciesByKeyword(orgId, "information sharing"),
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Route
// ─────────────────────────────────────────────────────────────────────────────

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendError(res, "Organization context required", 403);

      const regulationFilter = req.query.regulation as string | undefined; // "MiCA" | "DORA"

      const catalogue = regulationFilter
        ? ARTICLE_CATALOGUE.filter((a) => a.regulation === regulationFilter)
        : ARTICLE_CATALOGUE;

      // Run all checkers in parallel
      const results = await Promise.all(
        catalogue.map(async (def): Promise<ArticleResult> => {
          try {
            const { status, evidenceCount } = await def.check(orgProfileId);
            return {
              id: def.id,
              regulation: def.regulation,
              article: def.article,
              title: def.title,
              description: def.description,
              category: def.category,
              status,
              evidenceCount,
              requiredActions: def.requiredActions,
              link: def.link,
            };
          } catch (err) {
            logger.warn(`[MicaArticleMatrix] Checker failed for ${def.id}:`, err);
            return {
              id: def.id,
              regulation: def.regulation,
              article: def.article,
              title: def.title,
              description: def.description,
              category: def.category,
              status: "not_started",
              evidenceCount: 0,
              requiredActions: def.requiredActions,
              link: def.link,
            };
          }
        }),
      );

      // Summary stats
      const total = results.length;
      const compliant = results.filter((r) => r.status === "compliant").length;
      const partial = results.filter((r) => r.status === "partial").length;
      const notStarted = results.filter((r) => r.status === "not_started").length;
      const overallPct = total > 0 ? Math.round(((compliant + partial * 0.5) / total) * 100) : 0;

      const byRegulation = {
        MiCA: results.filter((r) => r.regulation === "MiCA"),
        DORA: results.filter((r) => r.regulation === "DORA"),
      };

      return sendSuccess(res, {
        articles: results,
        summary: { total, compliant, partial, notStarted, overallPct },
        byRegulation: {
          MiCA: {
            total: byRegulation.MiCA.length,
            compliant: byRegulation.MiCA.filter((r) => r.status === "compliant").length,
            partial: byRegulation.MiCA.filter((r) => r.status === "partial").length,
            notStarted: byRegulation.MiCA.filter((r) => r.status === "not_started").length,
          },
          DORA: {
            total: byRegulation.DORA.length,
            compliant: byRegulation.DORA.filter((r) => r.status === "compliant").length,
            partial: byRegulation.DORA.filter((r) => r.status === "partial").length,
            notStarted: byRegulation.DORA.filter((r) => r.status === "not_started").length,
          },
        },
      });
    } catch (error) {
      logger.error("[MicaArticleMatrix] Error:", error);
      return sendError(res, "Failed to compute MiCA/DORA article compliance matrix");
    }
  }),
);

export default router;
