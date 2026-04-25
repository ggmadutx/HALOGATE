import type { Express, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerCompliancePostureRoutes(app: Express) {
  app.get(
    "/api/compliance-posture/score",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          overallScore: 72,
          previousScore: 65,
          trend: "up",
          trendDelta: 7,
          lastAssessmentDate: "2026-02-15T10:30:00Z",
          frameworks: [
            {
              id: "iso27001",
              name: "ISO 27001",
              score: 78,
              previousScore: 71,
              totalControls: 93,
              implementedControls: 73,
            },
            {
              id: "gdpr",
              name: "GDPR",
              score: 82,
              previousScore: 76,
              totalControls: 48,
              implementedControls: 39,
            },
            {
              id: "mica",
              name: "MiCA",
              score: 58,
              previousScore: 52,
              totalControls: 64,
              implementedControls: 37,
            },
            {
              id: "soc2",
              name: "SOC 2",
              score: 69,
              previousScore: 62,
              totalControls: 61,
              implementedControls: 42,
            },
          ],
        });
      } catch (error) {
        logger.error("Error fetching compliance posture score:", error);
        res.status(500).json({ error: "Failed to fetch compliance posture score" });
      }
    }),
  );

  app.get(
    "/api/compliance-posture/control-effectiveness",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          totalControls: 266,
          overallEffectiveness: 71,
          categories: [
            {
              name: "Organizational",
              effective: 32,
              partiallyEffective: 12,
              ineffective: 4,
              total: 48,
            },
            {
              name: "People",
              effective: 28,
              partiallyEffective: 8,
              ineffective: 6,
              total: 42,
            },
            {
              name: "Physical",
              effective: 18,
              partiallyEffective: 10,
              ineffective: 2,
              total: 30,
            },
            {
              name: "Technological",
              effective: 85,
              partiallyEffective: 38,
              ineffective: 23,
              total: 146,
            },
          ],
        });
      } catch (error) {
        logger.error("Error fetching control effectiveness:", error);
        res.status(500).json({ error: "Failed to fetch control effectiveness" });
      }
    }),
  );

  app.get(
    "/api/compliance-posture/risk-heatmap",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const cells: {
          likelihood: number;
          impact: number;
          count: number;
          risks: { id: string; title: string; category: string }[];
        }[] = [];

        const riskData: Record<
          string,
          { count: number; risks: { id: string; title: string; category: string }[] }
        > = {
          "1-1": { count: 0, risks: [] },
          "1-2": {
            count: 1,
            risks: [{ id: "r1", title: "Minor config drift", category: "Technical" }],
          },
          "1-3": { count: 0, risks: [] },
          "1-4": { count: 0, risks: [] },
          "1-5": { count: 0, risks: [] },
          "2-1": {
            count: 1,
            risks: [{ id: "r2", title: "Outdated training materials", category: "People" }],
          },
          "2-2": {
            count: 2,
            risks: [
              { id: "r3", title: "Vendor SLA gaps", category: "Organizational" },
              { id: "r4", title: "Incomplete data mapping", category: "Technical" },
            ],
          },
          "2-3": {
            count: 1,
            risks: [{ id: "r5", title: "Delayed patch cycles", category: "Technical" }],
          },
          "2-4": { count: 0, risks: [] },
          "2-5": { count: 0, risks: [] },
          "3-1": { count: 0, risks: [] },
          "3-2": {
            count: 3,
            risks: [
              { id: "r6", title: "Access review overdue", category: "Organizational" },
              { id: "r7", title: "Backup recovery gap", category: "Physical" },
              { id: "r8", title: "API auth weakness", category: "Technical" },
            ],
          },
          "3-3": {
            count: 2,
            risks: [
              { id: "r9", title: "Insufficient logging", category: "Technical" },
              { id: "r10", title: "Third-party data exposure", category: "Organizational" },
            ],
          },
          "3-4": {
            count: 1,
            risks: [{ id: "r11", title: "Crypto key rotation gap", category: "Technical" }],
          },
          "3-5": { count: 0, risks: [] },
          "4-1": { count: 0, risks: [] },
          "4-2": {
            count: 1,
            risks: [{ id: "r12", title: "Consent mechanism gap", category: "Organizational" }],
          },
          "4-3": {
            count: 2,
            risks: [
              { id: "r13", title: "Incident response delay", category: "People" },
              { id: "r14", title: "DLP policy gaps", category: "Technical" },
            ],
          },
          "4-4": {
            count: 1,
            risks: [{ id: "r15", title: "Cloud misconfiguration", category: "Technical" }],
          },
          "4-5": {
            count: 1,
            risks: [{ id: "r16", title: "Ransomware exposure", category: "Technical" }],
          },
          "5-1": { count: 0, risks: [] },
          "5-2": { count: 0, risks: [] },
          "5-3": {
            count: 1,
            risks: [{ id: "r17", title: "Supply chain compromise", category: "Organizational" }],
          },
          "5-4": {
            count: 1,
            risks: [{ id: "r18", title: "Zero-day vulnerability", category: "Technical" }],
          },
          "5-5": {
            count: 1,
            risks: [{ id: "r19", title: "Critical data breach", category: "Technical" }],
          },
        };

        for (let l = 1; l <= 5; l++) {
          for (let i = 1; i <= 5; i++) {
            const key = `${l}-${i}`;
            const data = riskData[key] || { count: 0, risks: [] };
            cells.push({
              likelihood: l,
              impact: i,
              count: data.count,
              risks: data.risks,
            });
          }
        }

        res.json({
          totalRisks: 19,
          criticalRisks: 3,
          highRisks: 5,
          mediumRisks: 8,
          lowRisks: 3,
          cells,
        });
      } catch (error) {
        logger.error("Error fetching risk heatmap:", error);
        res.status(500).json({ error: "Failed to fetch risk heatmap" });
      }
    }),
  );

  app.get(
    "/api/compliance-posture/audit-readiness",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          overallReadiness: "nearly_ready",
          readinessScore: 74,
          daysUntilNextAudit: 42,
          nextAuditDate: "2026-04-03T09:00:00Z",
          nextAuditType: "ISO 27001 Surveillance Audit",
          evidenceCoverage: 78,
          checklist: [
            { id: "c1", label: "Policies reviewed and approved", completed: true },
            { id: "c2", label: "Risk assessment completed", completed: true },
            { id: "c3", label: "Internal audit conducted", completed: true },
            { id: "c4", label: "Management review held", completed: false },
            { id: "c5", label: "Corrective actions documented", completed: true },
            { id: "c6", label: "Evidence library organized", completed: false },
            { id: "c7", label: "Staff training completed", completed: true },
            { id: "c8", label: "Vendor assessments current", completed: false },
            { id: "c9", label: "Incident response tested", completed: true },
            { id: "c10", label: "Continuity plan validated", completed: false },
          ],
        });
      } catch (error) {
        logger.error("Error fetching audit readiness:", error);
        res.status(500).json({ error: "Failed to fetch audit readiness" });
      }
    }),
  );
}
