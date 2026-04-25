import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { seedDoraModulesData } from "../seeds/doraModulesSeed";
import {
  doraIctThirdPartyRegister,
  doraIctIncidentReports,
  doraResilienceTestResults,
} from "@shared/schema-dora-modules";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerDoraComplianceModuleRoutes(app: Express): void {
  logger.info("[Routes] Registering DORA Compliance Module routes");

  // ============================================================================
  // Module 1: ICT Third-Party Service Provider Register (DORA Article 28)
  // ============================================================================

  app.get(
    "/api/dora/third-party",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraIctThirdPartyRegister)
          .where(eq(doraIctThirdPartyRegister.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch DORA third-party register", { error });
        res.status(500).json({ error: "Failed to fetch DORA third-party register" });
      }
    }),
  );

  app.get(
    "/api/dora/third-party/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(doraIctThirdPartyRegister)
          .where(eq(doraIctThirdPartyRegister.orgProfileId, orgProfileId));

        const total = all.length;
        const critical = all.filter((p) => p.criticality === "critical").length;
        const important = all.filter((p) => p.criticality === "important").length;
        const nonCritical = all.filter((p) => p.criticality === "non-critical").length;
        const riskCompleted = all.filter((p) => p.riskAssessmentStatus === "completed").length;
        const riskInProgress = all.filter((p) => p.riskAssessmentStatus === "in_progress").length;
        const riskPending = all.filter((p) => p.riskAssessmentStatus === "pending").length;
        const riskOverdue = all.filter((p) => p.riskAssessmentStatus === "overdue").length;
        const concentrationRisks = all.filter((p) => p.concentrationRisk).length;

        const byProviderType: Record<string, number> = {};
        for (const provider of all) {
          if (provider.providerType) {
            byProviderType[provider.providerType] =
              (byProviderType[provider.providerType] || 0) + 1;
          }
        }

        res.json({
          total,
          critical,
          important,
          nonCritical,
          riskCompleted,
          riskInProgress,
          riskPending,
          riskOverdue,
          concentrationRisks,
          byProviderType,
        });
      } catch (error) {
        logger.error("Failed to fetch DORA third-party stats", { error });
        res.status(500).json({ error: "Failed to fetch DORA third-party stats" });
      }
    }),
  );

  app.post(
    "/api/dora/third-party",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraIctThirdPartyRegister)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA third-party provider created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create DORA third-party provider", { error });
        res.status(500).json({ error: "Failed to create DORA third-party provider" });
      }
    }),
  );

  // ============================================================================
  // Module 2: ICT Incident Reporting (DORA Articles 17-18)
  // ============================================================================

  app.get(
    "/api/dora/incidents",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraIctIncidentReports)
          .where(eq(doraIctIncidentReports.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch DORA incident reports", { error });
        res.status(500).json({ error: "Failed to fetch DORA incident reports" });
      }
    }),
  );

  app.get(
    "/api/dora/incidents/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(doraIctIncidentReports)
          .where(eq(doraIctIncidentReports.orgProfileId, orgProfileId));

        const total = all.length;
        const open = all.filter((i) => i.status === "open").length;
        const resolved = all.filter((i) => i.status === "resolved").length;
        const underInvestigation = all.filter((i) => i.status === "under_investigation").length;
        const major = all.filter((i) => i.classification === "major").length;
        const significant = all.filter((i) => i.classification === "significant").length;
        const minor = all.filter((i) => i.classification === "minor").length;
        const ncaNotified = all.filter((i) => i.ncaNotified).length;

        const byIncidentType: Record<string, number> = {};
        for (const incident of all) {
          if (incident.incidentType) {
            byIncidentType[incident.incidentType] =
              (byIncidentType[incident.incidentType] || 0) + 1;
          }
        }

        res.json({
          total,
          open,
          resolved,
          underInvestigation,
          major,
          significant,
          minor,
          ncaNotified,
          byIncidentType,
        });
      } catch (error) {
        logger.error("Failed to fetch DORA incident stats", { error });
        res.status(500).json({ error: "Failed to fetch DORA incident stats" });
      }
    }),
  );

  app.post(
    "/api/dora/incidents",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraIctIncidentReports)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA incident report created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create DORA incident report", { error });
        res.status(500).json({ error: "Failed to create DORA incident report" });
      }
    }),
  );

  // ============================================================================
  // Module 3: Digital Operational Resilience Testing (DORA Articles 24-27)
  // ============================================================================

  app.get(
    "/api/dora/resilience-tests",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const results = await db
          .select()
          .from(doraResilienceTestResults)
          .where(eq(doraResilienceTestResults.orgProfileId, orgProfileId));
        res.json(results);
      } catch (error) {
        logger.error("Failed to fetch DORA resilience test results", { error });
        res.status(500).json({ error: "Failed to fetch DORA resilience test results" });
      }
    }),
  );

  app.get(
    "/api/dora/resilience-tests/stats",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const all = await db
          .select()
          .from(doraResilienceTestResults)
          .where(eq(doraResilienceTestResults.orgProfileId, orgProfileId));

        const total = all.length;
        const passed = all.filter((t) => t.result === "passed").length;
        const passedWithFindings = all.filter((t) => t.result === "passed_with_findings").length;
        const failed = all.filter((t) => t.result === "failed").length;
        const inProgress = all.filter((t) => t.result === "in_progress").length;
        const tlptCompliant = all.filter((t) => t.tlptCompliant).length;

        const byTestType: Record<string, number> = {};
        for (const test of all) {
          if (test.testType) {
            byTestType[test.testType] = (byTestType[test.testType] || 0) + 1;
          }
        }

        res.json({
          total,
          passed,
          passedWithFindings,
          failed,
          inProgress,
          tlptCompliant,
          byTestType,
        });
      } catch (error) {
        logger.error("Failed to fetch DORA resilience test stats", { error });
        res.status(500).json({ error: "Failed to fetch DORA resilience test stats" });
      }
    }),
  );

  app.post(
    "/api/dora/resilience-tests",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [created] = await db
          .insert(doraResilienceTestResults)
          .values({
            ...req.body,
            orgProfileId,
          })
          .returning();
        logger.info("DORA resilience test result created", { id: created.id, orgProfileId });
        res.status(201).json(created);
      } catch (error) {
        logger.error("Failed to create DORA resilience test result", { error });
        res.status(500).json({ error: "Failed to create DORA resilience test result" });
      }
    }),
  );

  // ============================================================================
  // Seed Endpoint
  // ============================================================================

  app.post(
    "/api/dora/modules/seed",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        await seedDoraModulesData(orgProfileId);
        res.json({ success: true, message: "DORA modules data seeded successfully" });
      } catch (error) {
        logger.error("Failed to seed DORA modules data", { error });
        res.status(500).json({ error: "Failed to seed DORA modules data" });
      }
    }),
  );

  // ============================================================================
  // Combined DORA Readiness Stats
  // ============================================================================

  app.get(
    "/api/dora/modules/readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const [thirdParty, incidents, resilienceTests] = await Promise.all([
          db
            .select()
            .from(doraIctThirdPartyRegister)
            .where(eq(doraIctThirdPartyRegister.orgProfileId, orgProfileId)),
          db
            .select()
            .from(doraIctIncidentReports)
            .where(eq(doraIctIncidentReports.orgProfileId, orgProfileId)),
          db
            .select()
            .from(doraResilienceTestResults)
            .where(eq(doraResilienceTestResults.orgProfileId, orgProfileId)),
        ]);

        const thirdPartyScore =
          thirdParty.length > 0
            ? Math.round(
                (thirdParty.filter((p) => p.riskAssessmentStatus === "completed").length /
                  thirdParty.length) *
                  100,
              )
            : 0;

        const incidentScore =
          incidents.length > 0
            ? Math.round(
                (incidents.filter((i) => i.status === "resolved" && i.ncaNotified).length /
                  incidents.length) *
                  100,
              )
            : 0;

        const resilienceScore =
          resilienceTests.length > 0
            ? Math.round(
                (resilienceTests.filter((t) =>
                  ["passed", "passed_with_findings"].includes(t.result || ""),
                ).length /
                  resilienceTests.length) *
                  100,
              )
            : 0;

        const overallScore = Math.round((thirdPartyScore + incidentScore + resilienceScore) / 3);

        res.json({
          overall: overallScore,
          modules: {
            ictThirdPartyManagement: {
              score: thirdPartyScore,
              total: thirdParty.length,
              compliant: thirdParty.filter((p) => p.riskAssessmentStatus === "completed").length,
            },
            ictIncidentReporting: {
              score: incidentScore,
              total: incidents.length,
              compliant: incidents.filter((i) => i.status === "resolved" && i.ncaNotified).length,
            },
            resilienceTesting: {
              score: resilienceScore,
              total: resilienceTests.length,
              compliant: resilienceTests.filter((t) =>
                ["passed", "passed_with_findings"].includes(t.result || ""),
              ).length,
            },
          },
        });
      } catch (error) {
        logger.error("Failed to fetch DORA readiness stats", { error });
        res.status(500).json({ error: "Failed to fetch DORA readiness stats" });
      }
    }),
  );
}
