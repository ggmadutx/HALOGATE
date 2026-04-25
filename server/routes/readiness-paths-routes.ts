import { type Express, type Request, type Response } from "express";
import { db } from "../db";
import { orgReadinessPaths } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";

const DEFAULT_READINESS_PATHS = [
  {
    frameworkId: "GDPR",
    name: "GDPR Readiness",
    jurisdiction: "European Union",
    jurisdictionCode: "EU",
    requiredControls: 42,
    completedControls: 0,
    requiredDocuments: 12,
    completedDocuments: 0,
    estimatedWeeks: 16,
    nextAction: "Complete data inventory and processing activity records",
    nextActionUrl: "/data-inventory",
    description:
      "Full GDPR compliance path including data protection impact assessments, lawful basis documentation, cross-border transfer mechanisms, and DPO appointment.",
    priority: "high",
  },
  {
    frameworkId: "MiCA",
    name: "MiCA Authorization",
    jurisdiction: "European Union",
    jurisdictionCode: "EU",
    requiredControls: 38,
    completedControls: 0,
    requiredDocuments: 15,
    completedDocuments: 0,
    estimatedWeeks: 24,
    nextAction: "Prepare CASP authorization application with ESMA requirements",
    nextActionUrl: "/compliance-gap-assessment",
    description:
      "Markets in Crypto-Assets Regulation authorization path for CASPs. Covers whitepaper requirements, reserve asset segregation, custody controls, and market abuse prevention.",
    priority: "high",
  },
  {
    frameworkId: "DORA",
    name: "DORA Resilience",
    jurisdiction: "European Union",
    jurisdictionCode: "EU",
    requiredControls: 35,
    completedControls: 0,
    requiredDocuments: 10,
    completedDocuments: 0,
    estimatedWeeks: 20,
    nextAction: "Establish ICT risk management framework and incident reporting procedures",
    nextActionUrl: "/compliance-gap-assessment",
    description:
      "Digital Operational Resilience Act compliance covering ICT risk management, incident reporting, resilience testing, and third-party provider oversight.",
    priority: "high",
  },
  {
    frameworkId: "NDPA",
    name: "Nigeria NDPA Compliance",
    jurisdiction: "Nigeria",
    jurisdictionCode: "NG",
    requiredControls: 28,
    completedControls: 0,
    requiredDocuments: 8,
    completedDocuments: 0,
    estimatedWeeks: 12,
    nextAction: "Register with NDPC and appoint a Data Protection Officer",
    nextActionUrl: "/compliance-gap-assessment",
    description:
      "Nigeria Data Protection Act compliance path including NDPC registration, data protection impact assessments, cross-border transfer safeguards, and breach notification procedures.",
    priority: "medium",
  },
  {
    frameworkId: "POPIA",
    name: "South Africa POPIA",
    jurisdiction: "South Africa",
    jurisdictionCode: "ZA",
    requiredControls: 30,
    completedControls: 0,
    requiredDocuments: 9,
    completedDocuments: 0,
    estimatedWeeks: 14,
    nextAction: "Register with Information Regulator and complete PAIA manual",
    nextActionUrl: "/compliance-gap-assessment",
    description:
      "Protection of Personal Information Act compliance including Information Regulator registration, PAIA manual, operator agreements, and transborder data flow assessments.",
    priority: "medium",
  },
  {
    frameworkId: "SOC2",
    name: "SOC 2 Type II Readiness",
    jurisdiction: "United States",
    jurisdictionCode: "US",
    requiredControls: 45,
    completedControls: 0,
    requiredDocuments: 14,
    completedDocuments: 0,
    estimatedWeeks: 20,
    nextAction: "Define trust service criteria scope and begin control documentation",
    nextActionUrl: "/audit-workspace-hub",
    description:
      "SOC 2 Type II audit readiness covering security, availability, processing integrity, confidentiality, and privacy trust service criteria with continuous evidence collection.",
    priority: "high",
  },
  {
    frameworkId: "ISO27001",
    name: "ISO 27001 Certification",
    jurisdiction: "International",
    jurisdictionCode: "INTL",
    requiredControls: 93,
    completedControls: 0,
    requiredDocuments: 18,
    completedDocuments: 0,
    estimatedWeeks: 32,
    nextAction: "Complete information security risk assessment and Statement of Applicability",
    nextActionUrl: "/compliance-gap-assessment",
    description:
      "ISO 27001:2022 certification path covering ISMS establishment, Annex A controls implementation, risk treatment plans, and Stage 1/2 audit preparation.",
    priority: "medium",
  },
  {
    frameworkId: "KE-DPA",
    name: "Kenya Data Protection",
    jurisdiction: "Kenya",
    jurisdictionCode: "KE",
    requiredControls: 24,
    completedControls: 0,
    requiredDocuments: 7,
    completedDocuments: 0,
    estimatedWeeks: 10,
    nextAction: "Register with ODPC and complete data audit",
    nextActionUrl: "/compliance-gap-assessment",
    description:
      "Kenya Data Protection Act compliance path including ODPC registration, data audit, DPIA for high-risk processing, and cross-border transfer impact assessments.",
    priority: "medium",
  },
  {
    frameworkId: "AU-MALABO",
    name: "African Continental Data-Protection Readiness",
    jurisdiction: "Pan-African",
    jurisdictionCode: "AU",
    requiredControls: 36,
    completedControls: 0,
    requiredDocuments: 14,
    completedDocuments: 0,
    estimatedWeeks: 36,
    nextAction: "Map data flows across African jurisdictions and confirm DPO appointments",
    nextActionUrl: "/data-inventory",
    description:
      "Cross-jurisdiction readiness path covering AU regional baselines (Malabo Convention, ECOWAS Supplementary Act, SADC Model Law) and major Tier-2 national DPAs (Nigeria NDPA, Kenya DPA, South Africa POPIA, Ghana Act 843, Egypt Law 151/2020, Morocco 09-08, Mauritius DPA 2017, Rwanda Law 058/2021, Tanzania PDPA 2022, Uganda DPPA 2019, Ethiopia Proclamation 1321/2024). Designed for digital-asset service providers operating across multiple African jurisdictions.",
    priority: "medium",
  },
];

export function registerReadinessPathsRoutes(app: Express) {
  app.get("/api/readiness-paths", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

      let paths = await db
        .select()
        .from(orgReadinessPaths)
        .where(eq(orgReadinessPaths.orgProfileId, orgProfileId))
        .orderBy(orgReadinessPaths.priority, orgReadinessPaths.name);

      if (paths.length === 0) {
        const seeded = DEFAULT_READINESS_PATHS.map((p) => ({
          ...p,
          orgProfileId,
          stage: "not_started" as const,
        }));

        await db.insert(orgReadinessPaths).values(seeded).onConflictDoNothing();

        paths = await db
          .select()
          .from(orgReadinessPaths)
          .where(eq(orgReadinessPaths.orgProfileId, orgProfileId))
          .orderBy(orgReadinessPaths.priority, orgReadinessPaths.name);

        logger.info(
          `[ReadinessPaths] Seeded ${paths.length} default paths for org ${orgProfileId}`,
        );
      }

      res.json({ paths });
    } catch (error: any) {
      logger.error(`[ReadinessPaths] List error: ${error.message}`);
      res.status(500).json({ error: "Failed to fetch readiness paths" });
    }
  });

  app.get("/api/readiness-paths/summary", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

      const paths = await db
        .select()
        .from(orgReadinessPaths)
        .where(eq(orgReadinessPaths.orgProfileId, orgProfileId));

      const total = paths.length;
      const byStage = {
        not_started: paths.filter((p) => p.stage === "not_started").length,
        assessment: paths.filter((p) => p.stage === "assessment").length,
        in_progress: paths.filter((p) => p.stage === "in_progress").length,
        review: paths.filter((p) => p.stage === "review").length,
        ready: paths.filter((p) => p.stage === "ready").length,
      };
      const activeCount = total - byStage.not_started;
      const readyCount = byStage.ready;

      res.json({ total, activeCount, readyCount, byStage });
    } catch (error: any) {
      logger.error(`[ReadinessPaths] Summary error: ${error.message}`);
      res.status(500).json({ error: "Failed to fetch readiness paths summary" });
    }
  });

  app.patch("/api/readiness-paths/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.user?.orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "No organization profile" });

      const { id } = req.params;
      const { stage, completedControls, completedDocuments, nextAction, nextActionUrl } = req.body;

      const validStages = ["not_started", "assessment", "in_progress", "review", "ready"];
      if (stage && !validStages.includes(stage)) {
        return res.status(400).json({ error: "Invalid stage value" });
      }
      if (
        completedControls !== undefined &&
        (typeof completedControls !== "number" || completedControls < 0)
      ) {
        return res.status(400).json({ error: "completedControls must be a non-negative number" });
      }
      if (
        completedDocuments !== undefined &&
        (typeof completedDocuments !== "number" || completedDocuments < 0)
      ) {
        return res.status(400).json({ error: "completedDocuments must be a non-negative number" });
      }

      const updates: Record<string, any> = { updatedAt: new Date() };
      if (stage) updates.stage = stage;
      if (completedControls !== undefined) updates.completedControls = completedControls;
      if (completedDocuments !== undefined) updates.completedDocuments = completedDocuments;
      if (nextAction !== undefined) updates.nextAction = nextAction;
      if (nextActionUrl !== undefined) updates.nextActionUrl = nextActionUrl;

      const [updated] = await db
        .update(orgReadinessPaths)
        .set(updates)
        .where(and(eq(orgReadinessPaths.id, id), eq(orgReadinessPaths.orgProfileId, orgProfileId)))
        .returning();

      if (!updated) return res.status(404).json({ error: "Readiness path not found" });

      res.json(updated);
    } catch (error: any) {
      logger.error(`[ReadinessPaths] Update error: ${error.message}`);
      res.status(500).json({ error: "Failed to update readiness path" });
    }
  });
}
