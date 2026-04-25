import type { Express, Request, Response } from "express";
import { db } from "../db";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { automationLogs } from "@shared/schema";
import { createIncidentFromBlockchainAlert } from "../services/blockchainIncidentService";
import { isAuthenticated } from "./shared/middleware";
import { z } from "zod";
import crypto from "crypto";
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

const COMPLIANCE_GAPS = [
  {
    id: "gap-1",
    framework: "MiCA",
    article: "Article 68 - Reserve Requirements",
    status: "missing_evidence",
    severity: "critical",
    description: "Proof of reserve attestation not anchored on-chain",
    requiredEvidence: "Reserve audit report with blockchain verification",
    remediationAction: "anchor_evidence",
    remediationTarget: "/evidence-hub?tab=blockchain-anchoring",
    estimatedEffort: "2 hours",
    dueDate: "2026-03-15",
  },
  {
    id: "gap-2",
    framework: "DORA",
    article: "Article 11 - ICT Risk Management",
    status: "partial",
    severity: "high",
    description: "ICT risk assessment incomplete for smart contract infrastructure",
    requiredEvidence: "Smart contract audit report",
    remediationAction: "upload_evidence",
    remediationTarget: "/evidence-hub",
    estimatedEffort: "4 hours",
    dueDate: "2026-03-01",
  },
  {
    id: "gap-3",
    framework: "MiCA",
    article: "Article 76 - Whitepaper Disclosure",
    status: "missing_evidence",
    severity: "critical",
    description: "Crypto-asset whitepaper not published or anchored for immutability",
    requiredEvidence: "Published whitepaper with on-chain hash anchoring",
    remediationAction: "anchor_evidence",
    remediationTarget: "/evidence-hub?tab=blockchain-anchoring",
    estimatedEffort: "3 hours",
    dueDate: "2026-03-10",
  },
  {
    id: "gap-4",
    framework: "DORA",
    article: "Article 25 - ICT Third-Party Risk",
    status: "partial",
    severity: "high",
    description: "Third-party smart contract dependency risk not fully assessed",
    requiredEvidence: "Third-party dependency audit and risk register",
    remediationAction: "upload_evidence",
    remediationTarget: "/evidence-hub",
    estimatedEffort: "6 hours",
    dueDate: "2026-02-28",
  },
  {
    id: "gap-5",
    framework: "Travel Rule",
    article: "FATF Recommendation 16",
    status: "partial",
    severity: "high",
    description: "Originator/beneficiary data exchange not fully automated",
    requiredEvidence: "Travel rule compliance test results",
    remediationAction: "configure_integration",
    remediationTarget: "/blockchain-hub?tab=travel-rule",
    estimatedEffort: "8 hours",
    dueDate: "2026-03-05",
  },
  {
    id: "gap-6",
    framework: "MiCA",
    article: "Article 83 - Insider Dealing Prevention",
    status: "not_started",
    severity: "medium",
    description: "Insider trading prevention controls not documented",
    requiredEvidence: "Insider dealing prevention policy and monitoring evidence",
    remediationAction: "create_policy",
    remediationTarget: "/policies?category=blockchain",
    estimatedEffort: "4 hours",
    dueDate: "2026-04-01",
  },
  {
    id: "gap-7",
    framework: "MiCA",
    article: "Article 72 - Custody Safeguards",
    status: "partial",
    severity: "medium",
    description: "Custody segregation controls partially implemented",
    requiredEvidence: "Custody architecture diagram and segregation audit",
    remediationAction: "upload_evidence",
    remediationTarget: "/evidence-hub",
    estimatedEffort: "5 hours",
    dueDate: "2026-03-20",
  },
  {
    id: "gap-8",
    framework: "DORA",
    article: "Article 15 - ICT Incident Reporting",
    status: "not_started",
    severity: "medium",
    description: "ICT incident classification taxonomy not aligned with DORA requirements",
    requiredEvidence: "Incident classification framework with DORA mapping",
    remediationAction: "create_policy",
    remediationTarget: "/incident-hub?tab=classification",
    estimatedEffort: "3 hours",
    dueDate: "2026-03-25",
  },
];

const FRAMEWORK_SUMMARY = [
  { framework: "MiCA", totalControls: 24, compliant: 18, gapCount: 6, complianceRate: 75 },
  { framework: "DORA", totalControls: 15, compliant: 12, gapCount: 3, complianceRate: 80 },
  { framework: "Travel Rule", totalControls: 8, compliant: 7, gapCount: 1, complianceRate: 87.5 },
];

let incidentCounter = 0;

export function registerBlockchainComplianceGapsRoutes(app: Express): void {
  logger.info("[Routes] Registering Blockchain Compliance Gaps routes");

  app.get(
    "/api/blockchain/compliance-gaps",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const criticalGaps = COMPLIANCE_GAPS.filter((g) => g.severity === "critical").length;
        const highGaps = COMPLIANCE_GAPS.filter((g) => g.severity === "high").length;
        const mediumGaps = COMPLIANCE_GAPS.filter((g) => g.severity === "medium").length;

        apiSuccess(res, {
          totalGaps: COMPLIANCE_GAPS.length,
          criticalGaps,
          highGaps,
          mediumGaps,
          gaps: COMPLIANCE_GAPS,
          frameworkSummary: FRAMEWORK_SUMMARY,
        });
      } catch (error) {
        logger.error("Failed to fetch blockchain compliance gaps", { error });
        apiError(res, 500, "Failed to fetch blockchain compliance gaps");
      }
    }),
  );

  app.post(
    "/api/blockchain/compliance-gaps/:gapId/remediate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const { gapId } = req.params;

        const remediateSchema = z.object({
          action: z.enum(["create_task", "create_incident", "navigate"]),
          assignee: z.string().max(200).optional(),
          priority: z.enum(["high", "medium", "low"]).optional(),
          notes: z.string().max(2000).optional(),
        });
        const parsed = remediateSchema.safeParse(req.body);
        if (!parsed.success) {
          return apiError(
            res,
            400,
            `Invalid request: ${parsed.error.errors.map((e) => e.message).join(", ")}`,
          );
        }
        const { action, assignee, priority, notes } = parsed.data;

        const gap = COMPLIANCE_GAPS.find((g) => g.id === gapId);
        if (!gap) {
          return apiError(res, 404, `Compliance gap '${gapId}' not found`);
        }

        const taskId = `TASK-${Date.now().toString(36).toUpperCase()}`;
        const incidentId = `INC-2026-${String(++incidentCounter).padStart(3, "0")}`;

        let resultRef: any;

        if (action === "create_task") {
          resultRef = {
            type: "task",
            taskId,
            gapId: gap.id,
            framework: gap.framework,
            article: gap.article,
            priority: priority || "medium",
            assignee: assignee || null,
            status: "open",
            link: gap.remediationTarget,
          };
        } else if (action === "create_incident") {
          resultRef = {
            type: "incident",
            incidentId,
            gapId: gap.id,
            framework: gap.framework,
            article: gap.article,
            severity: gap.severity,
            status: "open",
            link: "/incident-hub?tab=response",
          };
        } else {
          resultRef = {
            type: "navigation",
            gapId: gap.id,
            target: gap.remediationTarget,
          };
        }

        try {
          await db.insert(automationLogs).values({
            ruleId: "blockchain-compliance-gap-remediation",
            orgProfileId,
            triggerEvent: `compliance_gap_remediation_${action}`,
            triggerData: {
              gapId: gap.id,
              framework: gap.framework,
              article: gap.article,
              severity: gap.severity,
              notes: notes || null,
            },
            actionTaken: action,
            resultData: resultRef,
            success: true,
          });
        } catch (logError) {
          logger.warn("Failed to log remediation action to automation_logs", { logError });
        }

        apiSuccess(res, {
          message: `Remediation ${action} created for gap ${gapId}`,
          gap: {
            id: gap.id,
            framework: gap.framework,
            article: gap.article,
            severity: gap.severity,
          },
          result: resultRef,
        });
      } catch (error) {
        logger.error("Failed to create remediation for compliance gap", { error });
        apiError(res, 500, "Failed to create remediation for compliance gap");
      }
    }),
  );

  app.post(
    "/api/incidents/from-onchain-alert",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const alertSchema = z.object({
          alertType: z.enum([
            "suspicious_transaction",
            "smart_contract_vulnerability",
            "compliance_breach",
            "network_anomaly",
          ]),
          chainNetwork: z.string().max(100).optional(),
          severity: z.enum(["critical", "high", "medium", "low"]),
          description: z.string().min(1).max(5000),
          alertData: z.record(z.unknown()).optional(),
        });
        const parsed = alertSchema.safeParse(req.body);
        if (!parsed.success) {
          return apiError(
            res,
            400,
            `Invalid request: ${parsed.error.errors.map((e) => e.message).join(", ")}`,
          );
        }
        const { alertType, chainNetwork, severity, description, alertData } = parsed.data;

        const result = await createIncidentFromBlockchainAlert(
          orgProfileId,
          alertType,
          severity,
          description,
          chainNetwork,
          alertData,
        );

        if (!result) {
          return apiError(res, 500, "Failed to create incident record");
        }

        apiSuccess(res, {
          incidentId: result.incidentId,
          status: "detected",
          link: "/incident-hub?tab=response",
        });
      } catch (error) {
        logger.error("Failed to create incident from on-chain alert", { error });
        apiError(res, 500, "Failed to create incident from on-chain alert");
      }
    }),
  );
}
