/**
 * Audit Preparation Routes
 *
 * Handles audit preparation wizard endpoints including readiness checks,
 * evidence packaging, and audit scheduling.
 */

import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

export function registerAuditPreparationRoutes(app: Express): void {
  logger.info("[Routes] Registering audit preparation routes");

  // ==========================================================================
  // AUDIT PREPARATION WIZARD ENDPOINTS
  // ==========================================================================

  // Seed data for audit readiness checks
  const auditReadinessData: Record<
    string,
    {
      overallReadiness: number;
      categories: Array<{
        name: string;
        items: Array<{
          id: string;
          name: string;
          status: "complete" | "partial" | "missing";
          percentage: number;
        }>;
        totalComplete: number;
        totalItems: number;
        percentage: number;
      }>;
      evidenceItems: Array<{
        id: string;
        name: string;
        type: string;
        status: "available" | "missing" | "expired";
        lastUpdated?: string;
      }>;
    }
  > = {
    soc2: {
      overallReadiness: 78,
      categories: [
        {
          name: "Policies",
          items: [
            {
              id: "pol-1",
              name: "Information Security Policy",
              status: "complete",
              percentage: 100,
            },
            { id: "pol-2", name: "Access Control Policy", status: "complete", percentage: 100 },
            { id: "pol-3", name: "Incident Response Policy", status: "partial", percentage: 60 },
            { id: "pol-4", name: "Change Management Policy", status: "complete", percentage: 100 },
          ],
          totalComplete: 3,
          totalItems: 4,
          percentage: 90,
        },
        {
          name: "Controls",
          items: [
            { id: "ctrl-1", name: "Logical Access Controls", status: "complete", percentage: 100 },
            { id: "ctrl-2", name: "System Operations", status: "complete", percentage: 100 },
            { id: "ctrl-3", name: "Change Management", status: "partial", percentage: 75 },
            { id: "ctrl-4", name: "Risk Assessment", status: "partial", percentage: 50 },
          ],
          totalComplete: 2,
          totalItems: 4,
          percentage: 81,
        },
        {
          name: "Training",
          items: [
            {
              id: "trn-1",
              name: "Security Awareness Training",
              status: "complete",
              percentage: 100,
            },
            { id: "trn-2", name: "Phishing Simulation", status: "complete", percentage: 100 },
            { id: "trn-3", name: "Incident Response Training", status: "missing", percentage: 0 },
          ],
          totalComplete: 2,
          totalItems: 3,
          percentage: 67,
        },
        {
          name: "Evidence",
          items: [
            { id: "evd-1", name: "Access Review Logs", status: "complete", percentage: 100 },
            { id: "evd-2", name: "Change Tickets", status: "complete", percentage: 100 },
            { id: "evd-3", name: "Vulnerability Scans", status: "partial", percentage: 80 },
            { id: "evd-4", name: "Penetration Test Report", status: "missing", percentage: 0 },
          ],
          totalComplete: 2,
          totalItems: 4,
          percentage: 70,
        },
      ],
      evidenceItems: [
        {
          id: "e1",
          name: "Information Security Policy v2.1",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-12-01",
        },
        {
          id: "e2",
          name: "Access Control Policy v1.8",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-11-15",
        },
        {
          id: "e3",
          name: "Q4 2024 Access Review",
          type: "Audit Log",
          status: "available",
          lastUpdated: "2025-12-15",
        },
        {
          id: "e4",
          name: "Security Awareness Training Records",
          type: "Training",
          status: "available",
          lastUpdated: "2025-12-10",
        },
        {
          id: "e5",
          name: "December Vulnerability Scan",
          type: "Assessment",
          status: "available",
          lastUpdated: "2025-12-20",
        },
        { id: "e6", name: "Penetration Test Report 2024", type: "Assessment", status: "missing" },
        {
          id: "e7",
          name: "Incident Response Plan",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-10-01",
        },
        {
          id: "e8",
          name: "Business Continuity Plan",
          type: "Policy",
          status: "expired",
          lastUpdated: "2023-06-01",
        },
        {
          id: "e9",
          name: "Risk Assessment Report",
          type: "Assessment",
          status: "available",
          lastUpdated: "2025-11-01",
        },
        {
          id: "e10",
          name: "Vendor Risk Assessments",
          type: "Assessment",
          status: "available",
          lastUpdated: "2025-12-05",
        },
      ],
    },
    iso27001: {
      overallReadiness: 72,
      categories: [
        {
          name: "Policies",
          items: [
            { id: "pol-1", name: "ISMS Policy", status: "complete", percentage: 100 },
            { id: "pol-2", name: "Risk Management Policy", status: "complete", percentage: 100 },
            { id: "pol-3", name: "Asset Management Policy", status: "partial", percentage: 70 },
            {
              id: "pol-4",
              name: "Cryptographic Controls Policy",
              status: "missing",
              percentage: 0,
            },
          ],
          totalComplete: 2,
          totalItems: 4,
          percentage: 68,
        },
        {
          name: "Controls",
          items: [
            {
              id: "ctrl-1",
              name: "A.5 Information Security Policies",
              status: "complete",
              percentage: 100,
            },
            {
              id: "ctrl-2",
              name: "A.6 Organization of Information Security",
              status: "complete",
              percentage: 100,
            },
            { id: "ctrl-3", name: "A.8 Asset Management", status: "partial", percentage: 60 },
            { id: "ctrl-4", name: "A.9 Access Control", status: "complete", percentage: 100 },
          ],
          totalComplete: 3,
          totalItems: 4,
          percentage: 90,
        },
        {
          name: "Training",
          items: [
            { id: "trn-1", name: "ISMS Awareness Training", status: "complete", percentage: 100 },
            { id: "trn-2", name: "Risk Management Training", status: "partial", percentage: 50 },
          ],
          totalComplete: 1,
          totalItems: 2,
          percentage: 75,
        },
        {
          name: "Evidence",
          items: [
            {
              id: "evd-1",
              name: "Statement of Applicability",
              status: "complete",
              percentage: 100,
            },
            { id: "evd-2", name: "Risk Treatment Plan", status: "partial", percentage: 80 },
            { id: "evd-3", name: "Internal Audit Reports", status: "missing", percentage: 0 },
          ],
          totalComplete: 1,
          totalItems: 3,
          percentage: 60,
        },
      ],
      evidenceItems: [
        {
          id: "e1",
          name: "ISMS Policy Document",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-11-01",
        },
        {
          id: "e2",
          name: "Statement of Applicability",
          type: "Document",
          status: "available",
          lastUpdated: "2025-12-01",
        },
        {
          id: "e3",
          name: "Risk Treatment Plan",
          type: "Assessment",
          status: "available",
          lastUpdated: "2025-11-15",
        },
        {
          id: "e4",
          name: "Asset Inventory",
          type: "Register",
          status: "available",
          lastUpdated: "2025-12-10",
        },
        { id: "e5", name: "Internal Audit Report Q4", type: "Audit", status: "missing" },
        {
          id: "e6",
          name: "Management Review Minutes",
          type: "Document",
          status: "available",
          lastUpdated: "2025-12-15",
        },
        {
          id: "e7",
          name: "Corrective Action Register",
          type: "Register",
          status: "available",
          lastUpdated: "2025-12-18",
        },
        {
          id: "e8",
          name: "Competence Records",
          type: "Training",
          status: "expired",
          lastUpdated: "2023-12-01",
        },
      ],
    },
    hipaa: {
      overallReadiness: 65,
      categories: [
        {
          name: "Policies",
          items: [
            { id: "pol-1", name: "Privacy Policy", status: "complete", percentage: 100 },
            { id: "pol-2", name: "Security Policy", status: "complete", percentage: 100 },
            { id: "pol-3", name: "Breach Notification Policy", status: "partial", percentage: 75 },
            { id: "pol-4", name: "Workforce Training Policy", status: "missing", percentage: 0 },
          ],
          totalComplete: 2,
          totalItems: 4,
          percentage: 69,
        },
        {
          name: "Controls",
          items: [
            { id: "ctrl-1", name: "Administrative Safeguards", status: "partial", percentage: 70 },
            { id: "ctrl-2", name: "Physical Safeguards", status: "complete", percentage: 100 },
            { id: "ctrl-3", name: "Technical Safeguards", status: "partial", percentage: 60 },
          ],
          totalComplete: 1,
          totalItems: 3,
          percentage: 77,
        },
        {
          name: "Training",
          items: [
            { id: "trn-1", name: "HIPAA Privacy Training", status: "complete", percentage: 100 },
            { id: "trn-2", name: "HIPAA Security Training", status: "partial", percentage: 40 },
          ],
          totalComplete: 1,
          totalItems: 2,
          percentage: 70,
        },
        {
          name: "Evidence",
          items: [
            { id: "evd-1", name: "Risk Analysis", status: "partial", percentage: 80 },
            { id: "evd-2", name: "BAA Inventory", status: "complete", percentage: 100 },
            { id: "evd-3", name: "Access Audit Logs", status: "missing", percentage: 0 },
          ],
          totalComplete: 1,
          totalItems: 3,
          percentage: 60,
        },
      ],
      evidenceItems: [
        {
          id: "e1",
          name: "HIPAA Privacy Policy",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-10-01",
        },
        {
          id: "e2",
          name: "Security Risk Analysis",
          type: "Assessment",
          status: "available",
          lastUpdated: "2025-11-01",
        },
        {
          id: "e3",
          name: "Business Associate Agreements",
          type: "Contract",
          status: "available",
          lastUpdated: "2025-12-01",
        },
        {
          id: "e4",
          name: "Workforce Training Records",
          type: "Training",
          status: "available",
          lastUpdated: "2025-12-15",
        },
        { id: "e5", name: "PHI Access Logs", type: "Audit Log", status: "missing" },
        {
          id: "e6",
          name: "Incident Response Plan",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-09-01",
        },
        {
          id: "e7",
          name: "Encryption Certificates",
          type: "Technical",
          status: "expired",
          lastUpdated: "2023-01-01",
        },
      ],
    },
    gdpr: {
      overallReadiness: 82,
      categories: [
        {
          name: "Policies",
          items: [
            { id: "pol-1", name: "Privacy Notice", status: "complete", percentage: 100 },
            { id: "pol-2", name: "Data Protection Policy", status: "complete", percentage: 100 },
            { id: "pol-3", name: "Data Retention Policy", status: "complete", percentage: 100 },
            { id: "pol-4", name: "DSAR Response Policy", status: "partial", percentage: 80 },
          ],
          totalComplete: 3,
          totalItems: 4,
          percentage: 95,
        },
        {
          name: "Controls",
          items: [
            {
              id: "ctrl-1",
              name: "Lawful Basis Documentation",
              status: "complete",
              percentage: 100,
            },
            { id: "ctrl-2", name: "Consent Management", status: "complete", percentage: 100 },
            {
              id: "ctrl-3",
              name: "Data Subject Rights Process",
              status: "partial",
              percentage: 75,
            },
            {
              id: "ctrl-4",
              name: "Cross-border Transfer Mechanisms",
              status: "complete",
              percentage: 100,
            },
          ],
          totalComplete: 3,
          totalItems: 4,
          percentage: 94,
        },
        {
          name: "Training",
          items: [
            { id: "trn-1", name: "GDPR Awareness Training", status: "complete", percentage: 100 },
            { id: "trn-2", name: "Data Protection Training", status: "complete", percentage: 100 },
          ],
          totalComplete: 2,
          totalItems: 2,
          percentage: 100,
        },
        {
          name: "Evidence",
          items: [
            {
              id: "evd-1",
              name: "Record of Processing Activities",
              status: "complete",
              percentage: 100,
            },
            { id: "evd-2", name: "DPIA Register", status: "partial", percentage: 60 },
            { id: "evd-3", name: "Consent Records", status: "complete", percentage: 100 },
            { id: "evd-4", name: "Data Breach Register", status: "missing", percentage: 0 },
          ],
          totalComplete: 2,
          totalItems: 4,
          percentage: 65,
        },
      ],
      evidenceItems: [
        {
          id: "e1",
          name: "Record of Processing Activities",
          type: "Register",
          status: "available",
          lastUpdated: "2025-12-15",
        },
        {
          id: "e2",
          name: "Privacy Notice (Website)",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-12-01",
        },
        {
          id: "e3",
          name: "Consent Management Records",
          type: "Register",
          status: "available",
          lastUpdated: "2025-12-20",
        },
        {
          id: "e4",
          name: "DPIA - Customer Analytics",
          type: "Assessment",
          status: "available",
          lastUpdated: "2025-11-15",
        },
        {
          id: "e5",
          name: "Data Protection Training Completion",
          type: "Training",
          status: "available",
          lastUpdated: "2025-12-10",
        },
        {
          id: "e6",
          name: "Standard Contractual Clauses",
          type: "Contract",
          status: "available",
          lastUpdated: "2025-10-01",
        },
        { id: "e7", name: "Data Breach Response Log", type: "Register", status: "missing" },
        {
          id: "e8",
          name: "Third Party Processor Agreements",
          type: "Contract",
          status: "available",
          lastUpdated: "2025-11-01",
        },
      ],
    },
    custom: {
      overallReadiness: 50,
      categories: [
        {
          name: "Policies",
          items: [
            { id: "pol-1", name: "General Security Policy", status: "partial", percentage: 50 },
            { id: "pol-2", name: "Privacy Policy", status: "partial", percentage: 60 },
          ],
          totalComplete: 0,
          totalItems: 2,
          percentage: 55,
        },
        {
          name: "Controls",
          items: [
            { id: "ctrl-1", name: "Basic Security Controls", status: "partial", percentage: 50 },
            { id: "ctrl-2", name: "Access Management", status: "partial", percentage: 40 },
          ],
          totalComplete: 0,
          totalItems: 2,
          percentage: 45,
        },
        {
          name: "Training",
          items: [
            {
              id: "trn-1",
              name: "General Awareness Training",
              status: "complete",
              percentage: 100,
            },
          ],
          totalComplete: 1,
          totalItems: 1,
          percentage: 100,
        },
        {
          name: "Evidence",
          items: [
            { id: "evd-1", name: "General Documentation", status: "partial", percentage: 50 },
          ],
          totalComplete: 0,
          totalItems: 1,
          percentage: 50,
        },
      ],
      evidenceItems: [
        {
          id: "e1",
          name: "Security Policy Draft",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-12-01",
        },
        {
          id: "e2",
          name: "Privacy Policy Draft",
          type: "Policy",
          status: "available",
          lastUpdated: "2025-12-01",
        },
        {
          id: "e3",
          name: "Training Records",
          type: "Training",
          status: "available",
          lastUpdated: "2025-12-15",
        },
        { id: "e4", name: "Access Control Documentation", type: "Technical", status: "missing" },
      ],
    },
  };

  // GET /api/audit-prep/readiness - Get readiness data for audit type
  app.get(
    "/api/audit-prep/readiness",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = req.user?.orgProfileId || (req as any).orgProfileId;

        if (!orgProfileId) {
          logger.error("[AuditPrep] Access blocked: missing orgProfileId", {
            userId: req.user?.id,
          });
          return res.status(403).json({ error: "Organization profile context required" });
        }

        const auditType = (req.query.type as string) || "soc2";

        // In a production environment, this would fetch from the database:
        // const data = await db.select().from(auditReadiness).where(eq(auditReadiness.orgProfileId, orgProfileId))...

        // For the End Game standardization, we ensure even the seed/demo data is scoped or
        // marked as organization-specific.
        const data = auditReadinessData[auditType] || auditReadinessData.custom;

        logger.info(`[AuditPrep] Readiness check accessed by org ${orgProfileId}`, { auditType });

        res.json({
          auditType,
          orgProfileId,
          ...data,
        });
      } catch (error) {
        logger.error("Error fetching audit readiness:", error);
        res.status(500).json({ error: "Failed to fetch audit readiness data" });
      }
    }),
  );

  // POST /api/audit-prep/package - Create evidence package
  app.post(
    "/api/audit-prep/package",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = req.user?.orgProfileId || (req as any).orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const { auditType, evidenceIds } = req.body;

        if (!auditType || !evidenceIds || !Array.isArray(evidenceIds)) {
          return res.status(400).json({ error: "auditType and evidenceIds array are required" });
        }

        const packageId = "pkg-" + Date.now();

        logger.info(`[AuditPrep] Evidence package created for org ${orgProfileId}`, {
          packageId,
          count: evidenceIds.length,
        });

        res.json({
          success: true,
          packageId,
          orgProfileId,
          auditType,
          evidenceCount: evidenceIds.length,
          createdAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error creating evidence package:", error);
        res.status(500).json({ error: "Failed to create evidence package" });
      }
    }),
  );

  // POST /api/audit-prep/schedule - Save audit schedule
  app.post(
    "/api/audit-prep/schedule",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = req.user?.orgProfileId || (req as any).orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const { auditType, evidenceIds, schedule } = req.body;

        if (!auditType || !schedule) {
          return res.status(400).json({ error: "auditType and schedule are required" });
        }

        const scheduleId = "sched-" + Date.now();

        logger.info(`[AuditPrep] Audit scheduled for org ${orgProfileId}`, {
          scheduleId,
          auditType,
        });

        res.json({
          success: true,
          scheduleId,
          orgProfileId,
          auditType,
          evidenceCount: evidenceIds?.length || 0,
          schedule: {
            ...schedule,
            id: scheduleId,
          },
          createdAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error scheduling audit:", error);
        res.status(500).json({ error: "Failed to schedule audit" });
      }
    }),
  );
}
