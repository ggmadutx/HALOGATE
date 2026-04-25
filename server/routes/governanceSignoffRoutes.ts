import { Router, Request, Response } from "express";
import { db } from "../db";
import { governanceSignoffs, orgProfiles } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import crypto from "crypto";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import { DOCUMENT_DRAFTS } from "../governance/documentDrafts";
import { generateGovernanceDocumentPDF, type DocumentClassification } from "../lib/pdfGenerator";
import { asyncHandler } from "../asyncHandler";
import { onGovernanceSigned } from "../services/operationalEvidenceCaptureService";

const router = Router();

const REQUIRED_DOCUMENTS = [
  // ISO 27001
  {
    documentType: "iso27001-soa",
    documentCategory: "ISO 27001",
    documentTitle: "Statement of Applicability (SoA)",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27001-risk-treatment",
    documentCategory: "ISO 27001",
    documentTitle: "Risk Treatment Plan",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27001-isms-policy",
    documentCategory: "ISO 27001",
    documentTitle: "ISMS Policy Commitment",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27001-security-objectives",
    documentCategory: "ISO 27001",
    documentTitle: "Information Security Objectives",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27001-internal-audit-program",
    documentCategory: "ISO 27001",
    documentTitle: "Internal Audit Program Approval",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27001-management-review",
    documentCategory: "ISO 27001",
    documentTitle: "Management Review Minutes",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27001-bcdr-policy",
    documentCategory: "ISO 27001",
    documentTitle: "Business Continuity & DR Policy",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  // ISO 27701
  {
    documentType: "iso27701-pims-policy",
    documentCategory: "ISO 27701",
    documentTitle: "PIMS Policy Approval",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27701-pii-processing-register",
    documentCategory: "ISO 27701",
    documentTitle: "PII Processing Purposes Register",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
  {
    documentType: "iso27701-dpia-program",
    documentCategory: "ISO 27701",
    documentTitle: "Data Protection Impact Assessment Program",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
  // SOC 2
  {
    documentType: "soc2-system-description",
    documentCategory: "SOC 2",
    documentTitle: "System Description",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-management-assertion",
    documentCategory: "SOC 2",
    documentTitle: "Management Assertion",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-risk-assessment",
    documentCategory: "SOC 2",
    documentTitle: "Risk Assessment Report",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-control-environment",
    documentCategory: "SOC 2",
    documentTitle: "Control Environment Documentation",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-infosec-policy",
    documentCategory: "SOC 2",
    documentTitle: "Information Security Policy",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-incident-response",
    documentCategory: "SOC 2",
    documentTitle: "Incident Response Plan",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-change-management",
    documentCategory: "SOC 2",
    documentTitle: "Change Management Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-vendor-management",
    documentCategory: "SOC 2",
    documentTitle: "Vendor Management Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-data-classification",
    documentCategory: "SOC 2",
    documentTitle: "Data Classification Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-bcdr-plan",
    documentCategory: "SOC 2",
    documentTitle: "Business Continuity & DR Plan",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-logical-access",
    documentCategory: "SOC 2",
    documentTitle: "Logical Access Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  // Governance Charter
  {
    documentType: "gov-044-internal-audit-charter",
    documentCategory: "ISO 27001",
    documentTitle: "GOV-044 Internal Audit Program Charter",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  // Operational SOPs (Feb 2026)
  {
    documentType: "sop-009-internal-audit",
    documentCategory: "ISO 27001",
    documentTitle: "SOP-009 Internal Audit Execution",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "sop-010-change-management",
    documentCategory: "SOC 2",
    documentTitle: "SOP-010 Change Management Execution",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "sop-011-access-review",
    documentCategory: "SOC 2",
    documentTitle: "SOP-011 Access Review Procedures",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "sop-012-vendor-assessment",
    documentCategory: "SOC 2",
    documentTitle: "SOP-012 Vendor Assessment Execution",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "sop-013-incident-response",
    documentCategory: "SOC 2",
    documentTitle: "SOP-013 Incident Response Execution",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "sop-014-bcdr-testing",
    documentCategory: "SOC 2",
    documentTitle: "SOP-014 Business Continuity Testing",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "sop-015-backup-recovery",
    documentCategory: "SOC 2",
    documentTitle: "SOP-015 Data Backup & Recovery",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  // Monthly Records (must be renewed each month)
  {
    documentType: "monthly-backup-restoration-test",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly Backup & Restoration Test Record",
    requiredRole: "CISO",
    renewalMonths: 1,
  },
  {
    documentType: "monthly-access-rights-review",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly Access Rights Review",
    requiredRole: "CISO",
    renewalMonths: 1,
  },
  {
    documentType: "monthly-vulnerability-scan",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly Vulnerability Scan Report",
    requiredRole: "CISO",
    renewalMonths: 1,
  },
  {
    documentType: "monthly-incident-log",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly Incident Log Review",
    requiredRole: "CISO",
    renewalMonths: 1,
  },
  {
    documentType: "monthly-change-log",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly Change Management Log",
    requiredRole: "CISO",
    renewalMonths: 1,
  },
  {
    documentType: "monthly-vendor-status-review",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly Vendor Status Review",
    requiredRole: "Compliance Officer",
    renewalMonths: 1,
  },
  {
    documentType: "monthly-ai-governance-report",
    documentCategory: "Monthly Records",
    documentTitle: "Monthly AI Governance Report",
    requiredRole: "Compliance Officer",
    renewalMonths: 1,
  },
  // Policy Reviews — Annual attestation per GOV-028 review schedule
  {
    documentType: "gov-001-annual-review",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-001 Information Security Policy — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "gov-002-risk-appetite-review",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-002 Acceptable Use Policy — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "gov-003-security-metrics-review",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-003 Access Control Policy — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "gov-004-budget-review",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-004 Data Classification Policy — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "gov-007-pims-reaffirmation",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-007/008 Risk Management & Treatment — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "gov-009-privacy-policy-review",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-009/010 Business Continuity & DR — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "gov-026-incident-process-review",
    documentCategory: "Policy Reviews",
    documentTitle: "GOV-026 Incident Response Process — Annual Review",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  // SOC 2 Evidence — supporting audit evidence for Type 1 report
  {
    documentType: "soc2-fraud-risk-assessment",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Fraud Risk Assessment (FRA-001)",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-risk-acceptance-register",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Risk Acceptance Register",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-ir-tabletop-report",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Incident Response Tabletop Exercise Report",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-security-awareness-attestation",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Security Awareness Training Attestation",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-background-check-attestation",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Background Check Policy Attestation",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-aws-vendor-assessment",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "AWS Infrastructure Vendor Assessment",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-ai-vendor-assessment",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "AI Services Vendor Assessment (OpenAI / Bedrock)",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-subprocessor-register",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Sub-Processor Register",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-encryption-policy",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Encryption & Key Management Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-secure-development-policy",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Secure Development Lifecycle Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-availability-commitments",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Availability Commitments & SLA",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-bcdr-test-record",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "BCDR Test Record",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-monitoring-procedures",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Security Monitoring Procedures",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-data-retention-policy",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Data Retention & Disposal Policy",
    requiredRole: "CISO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-org-chart-roles",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Organizational Chart & Roles",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-management-representation-letter",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Management Representation Letter",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-sod-risk-acceptance",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Segregation of Duties Risk Acceptance & Compensating Controls (SOC2-SoD-001)",
    requiredRole: "CEO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-complaint-management-policy",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Privacy Complaint Management Policy & Escalation Procedures",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-retention-policy-attestation",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Data Retention Schedule Attestation",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-correction-propagation-attestation",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Data Correction Propagation Verification",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
  {
    documentType: "soc2-subject-rights-policy",
    documentCategory: "SOC 2 Evidence",
    documentTitle: "Data Subject Rights Policy & Procedures",
    requiredRole: "DPO",
    renewalMonths: 12,
  },
];

/**
 * Replace template placeholders with actual values so the PDF is fully
 * populated before it reaches the signer.
 *
 * System-knowable values (dates, org name, signer identity) are substituted
 * automatically. Fields requiring manual data entry ([N], [Brief description],
 * etc.) are left in place — the amber highlight in the PDF renderer flags them.
 */
const ROLE_TO_TITLE: Record<string, string> = {
  CEO: "Chief Executive Officer",
  CISO: "Chief Information Security Officer",
  DPO: "Data Protection Officer",
  "Compliance Officer": "Compliance Officer",
};

function preprocessContent(
  content: string,
  signoff: { signerName?: string; signedAt?: string } | null,
  orgName: string,
  signerName: string,
  signerTitle: string,
): string {
  const now = new Date();
  const sigDate = signoff?.signedAt ? new Date(signoff.signedAt) : now;

  const fullDate = now.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sigFullDate = sigDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const ddMonthYYYY = `${now.getDate().toString().padStart(2, "0")} ${now.toLocaleDateString("en-US", { month: "long" })} ${now.getFullYear()}`;
  const monthYear = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const yyyymm = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, "0")}`;
  const yyyy = now.getFullYear().toString();

  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const nextMonthLabel = nextMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    content
      // Org / signer identity
      .replace(/\[ORG_NAME\]/g, orgName)
      .replace(/\[SIGNER_NAME\]/g, signerName)
      .replace(/\[SIGNER_TITLE\]/g, signerTitle)
      // Dates
      .replace(/\[Signature Date\]/g, sigFullDate)
      .replace(/\[Current Date\]/g, fullDate)
      .replace(/\[Date\]/g, fullDate)
      .replace(/\[DD Month YYYY\]/g, ddMonthYYYY)
      .replace(/\[Month Year\]/g, monthYear)
      .replace(/\[YYYYMM\]/g, yyyymm)
      .replace(/\[YYYY\]/g, yyyy)
      .replace(/\[First week of next calendar month\]/g, `First week of ${nextMonthLabel}`)
      .replace(/\[Same review next calendar month\]/g, nextMonthLabel)
  );
}

function computeHmacSignature(payload: Record<string, unknown>): string {
  const key = process.env.FILE_ENCRYPTION_KEY;
  if (!key || key === "default-signing-key" || key.length < 32) {
    throw new Error(
      "[GovernanceSignoff] Refusing to compute HMAC: FILE_ENCRYPTION_KEY missing, weak, or set to the default fallback. Set a >=32-char random key via Replit Secrets and re-anchor existing signoffs.",
    );
  }
  const canonical = JSON.stringify(payload);
  return crypto.createHmac("sha256", key).update(canonical).digest("hex");
}

function getSignoffStatus(signoff: any, renewalMonths: number): string {
  if (!signoff) return "pending";
  if (signoff.status === "superseded") return "pending";
  const signedAt = new Date(signoff.signedAt);
  const now = new Date();
  const monthsDiff = (now.getTime() - signedAt.getTime()) / (1000 * 60 * 60 * 24 * 30);
  if (monthsDiff > renewalMonths + 1) return "expired";
  if (monthsDiff > renewalMonths) return "needs_renewal";
  return "signed";
}

router.get(
  "/required",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization context required" });
      }

      const results = await Promise.all(
        REQUIRED_DOCUMENTS.map(async (doc) => {
          const signoffs = await db
            .select()
            .from(governanceSignoffs)
            .where(
              and(
                eq(governanceSignoffs.orgProfileId, orgProfileId),
                eq(governanceSignoffs.documentType, doc.documentType),
                eq(governanceSignoffs.status, "signed"),
              ),
            )
            .orderBy(desc(governanceSignoffs.signedAt))
            .limit(1);

          const lastSignoff = signoffs[0] || null;
          const status = getSignoffStatus(lastSignoff, doc.renewalMonths);

          return {
            ...doc,
            status,
            lastSignoff,
          };
        }),
      );

      res.json({ documents: results });
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to fetch required documents", { error });
      res.status(500).json({ error: "Failed to fetch required documents" });
    }
  }),
);

router.post(
  "/sign",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization context required" });
      }

      const {
        documentType,
        documentCategory,
        documentTitle,
        documentVersion,
        signerRole,
        comments,
      } = req.body;
      if (!documentType || !documentCategory || !documentTitle || !signerRole) {
        return res
          .status(400)
          .json({
            error: "documentType, documentCategory, documentTitle, and signerRole are required",
          });
      }

      const reqDoc = REQUIRED_DOCUMENTS.find((d) => d.documentType === documentType);
      if (!reqDoc) {
        return res.status(400).json({ error: "Unknown document type" });
      }

      const allowedRoles: Record<string, string[]> = {
        CEO: ["CEO"],
        CISO: ["CEO", "CISO"],
        DPO: ["CEO", "DPO"],
        "Compliance Officer": ["CEO", "Compliance Officer"],
      };
      const permitted = allowedRoles[reqDoc.requiredRole] || [reqDoc.requiredRole];
      if (!permitted.includes(signerRole)) {
        return res
          .status(403)
          .json({
            error: `This document requires approval by ${reqDoc.requiredRole}. Role '${signerRole}' is not authorized.`,
          });
      }

      const signerUserId = user?.claims?.sub || user?.id || "unknown";
      const signerName = user?.claims?.first_name
        ? `${user.claims.first_name} ${user.claims.last_name || ""}`.trim()
        : user?.name || user?.email || "Unknown User";

      const signedAtDate = new Date();
      const signedAtIso = signedAtDate.toISOString();
      const canonicalPayload = {
        orgProfileId,
        documentType,
        documentTitle,
        documentVersion: documentVersion || "1.0",
        signerUserId,
        signerName,
        signerRole,
        signedAt: signedAtIso,
      };

      const signatureHash = computeHmacSignature(canonicalPayload);

      await db
        .update(governanceSignoffs)
        .set({ status: "superseded", updatedAt: new Date() })
        .where(
          and(
            eq(governanceSignoffs.orgProfileId, orgProfileId),
            eq(governanceSignoffs.documentType, documentType),
            eq(governanceSignoffs.status, "signed"),
          ),
        );

      const expiresAt = new Date(signedAtDate);
      expiresAt.setMonth(expiresAt.getMonth() + (reqDoc?.renewalMonths || 12));

      const [inserted] = await db
        .insert(governanceSignoffs)
        .values({
          orgProfileId,
          documentType,
          documentCategory,
          documentTitle,
          documentVersion: documentVersion || "1.0",
          signerUserId,
          signerName,
          signerRole,
          signedAt: signedAtDate,
          signatureHash,
          canonicalPayload: JSON.stringify(canonicalPayload),
          signatureAlgorithm: "HMAC-SHA256",
          signingKeyId: "FILE_ENCRYPTION_KEY",
          comments: comments || null,
          status: "signed",
          expiresAt,
        })
        .returning();

      logger.info("[Governance Signoffs] Document signed", {
        orgProfileId,
        documentType,
        signerUserId,
        signerRole,
        signoffId: inserted.id,
      });

      // Evidence capture: governance document signed → auto-create evidence record
      onGovernanceSigned({
        type: "governance_signed",
        orgProfileId,
        signoffId: inserted.id,
        documentType,
        documentTitle,
        documentVersion: documentVersion || "1.0",
        signerName,
        signerRole,
        signedAt: signedAtDate,
      }).catch((err) =>
        logger.warn("[EvidenceCapture] Governance signoff evidence capture failed:", err),
      );

      res.json({
        success: true,
        signoff: inserted,
      });
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to sign document", { error });
      res.status(500).json({ error: "Failed to sign document" });
    }
  }),
);

router.get(
  "/verify/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;
      const signoffId = parseInt(req.params.id, 10);

      if (isNaN(signoffId)) {
        return res.status(400).json({ error: "Invalid signoff ID" });
      }

      const signoffs = await db
        .select()
        .from(governanceSignoffs)
        .where(eq(governanceSignoffs.id, signoffId))
        .limit(1);

      const signoff = signoffs[0];
      if (!signoff) {
        return res.status(404).json({ error: "Signoff not found" });
      }

      if (orgProfileId && signoff.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      let storedPayload: Record<string, unknown> | null = null;
      if (signoff.canonicalPayload) {
        try {
          storedPayload = JSON.parse(signoff.canonicalPayload);
        } catch (err) {
          logger.warn("[GovernanceSignoff] Failed to parse signoff payload:", err);
        }
      }

      const recomputedHash = storedPayload ? computeHmacSignature(storedPayload) : null;
      const isValid = recomputedHash === signoff.signatureHash;

      res.json({
        signoffId: signoff.id,
        documentType: signoff.documentType,
        documentTitle: signoff.documentTitle,
        signerName: signoff.signerName,
        signerRole: signoff.signerRole,
        signedAt: signoff.signedAt,
        signatureAlgorithm: signoff.signatureAlgorithm,
        integrityValid: isValid,
        status: signoff.status,
      });
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to verify signoff", { error });
      res.status(500).json({ error: "Failed to verify signoff" });
    }
  }),
);

router.get(
  "/history",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization context required" });
      }

      const history = await db
        .select()
        .from(governanceSignoffs)
        .where(eq(governanceSignoffs.orgProfileId, orgProfileId))
        .orderBy(desc(governanceSignoffs.signedAt));

      res.json({ signoffs: history });
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to fetch history", { error });
      res.status(500).json({ error: "Failed to fetch sign-off history" });
    }
  }),
);

router.get(
  "/summary",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization context required" });
      }

      const allSignoffs = await db
        .select()
        .from(governanceSignoffs)
        .where(
          and(
            eq(governanceSignoffs.orgProfileId, orgProfileId),
            eq(governanceSignoffs.status, "signed"),
          ),
        );

      const latestByType: Record<string, any> = {};
      for (const s of allSignoffs) {
        if (
          !latestByType[s.documentType] ||
          new Date(s.signedAt) > new Date(latestByType[s.documentType].signedAt)
        ) {
          latestByType[s.documentType] = s;
        }
      }

      let signed = 0;
      let pending = 0;
      let needsRenewal = 0;
      let expired = 0;
      const byCategory: Record<
        string,
        { total: number; signed: number; pending: number; needsRenewal: number; expired: number }
      > = {};

      for (const doc of REQUIRED_DOCUMENTS) {
        const cat = doc.documentCategory;
        if (!byCategory[cat]) {
          byCategory[cat] = { total: 0, signed: 0, pending: 0, needsRenewal: 0, expired: 0 };
        }
        byCategory[cat].total++;

        const latestSignoff = latestByType[doc.documentType];
        const status = getSignoffStatus(latestSignoff, doc.renewalMonths);

        if (status === "signed") {
          signed++;
          byCategory[cat].signed++;
        } else if (status === "needs_renewal") {
          needsRenewal++;
          byCategory[cat].needsRenewal++;
        } else if (status === "expired") {
          expired++;
          byCategory[cat].expired++;
        } else {
          pending++;
          byCategory[cat].pending++;
        }
      }

      res.json({
        totalRequired: REQUIRED_DOCUMENTS.length,
        signed,
        pending,
        needsRenewal,
        expired,
        byCategory,
      });
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to fetch summary", { error });
      res.status(500).json({ error: "Failed to fetch summary" });
    }
  }),
);

/**
 * GET /api/governance-signoffs/documents/:type/pdf
 * Generate and return a professional PDF of the document, including signature block if signed.
 */
router.get(
  "/documents/:type/pdf",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { type } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;

      const doc = REQUIRED_DOCUMENTS.find((d) => d.documentType === type);
      if (!doc) {
        return res.status(404).json({ error: "Document type not found" });
      }
      const content = DOCUMENT_DRAFTS[type];
      if (!content) {
        return res.status(404).json({ error: "No draft available for this document type" });
      }

      // Resolve org name and signer identity for content pre-population
      let orgName = "Halogate";
      if (orgProfileId) {
        const orgs = await db
          .select({ name: orgProfiles.name })
          .from(orgProfiles)
          .where(eq(orgProfiles.id, orgProfileId))
          .limit(1);
        if (orgs[0]?.name) orgName = orgs[0].name;
      }

      const currentUserName = (() => {
        const claims = user?.claims;
        if (claims?.first_name) return `${claims.first_name} ${claims.last_name || ""}`.trim();
        return user?.name || user?.email || "Unknown";
      })();

      let signoff = null;
      if (orgProfileId) {
        const signoffs = await db
          .select()
          .from(governanceSignoffs)
          .where(
            and(
              eq(governanceSignoffs.orgProfileId, orgProfileId),
              eq(governanceSignoffs.documentType, type),
              eq(governanceSignoffs.status, "signed"),
            ),
          )
          .orderBy(desc(governanceSignoffs.signedAt))
          .limit(1);
        if (signoffs[0]) {
          const s = signoffs[0];
          signoff = {
            signerName: s.signerName || currentUserName,
            signerRole: s.signerRole || doc.requiredRole,
            signedAt: s.signedAt ? s.signedAt.toISOString() : new Date().toISOString(),
            documentVersion: s.documentVersion || "1.0",
            signatureHash: s.signatureHash || "",
          };
        }
      }

      // Use the actual signer name if signed, otherwise the current user viewing the doc
      const signerName = signoff?.signerName || currentUserName;
      const signerRole = signoff?.signerRole || doc.requiredRole;
      const signerTitle = ROLE_TO_TITLE[signerRole] || signerRole;

      // Derive classification from document type:
      // - RESTRICTED: risk assessments, encryption/key management, fraud risk, background checks
      // - INTERNAL: monthly records and policy review attestations
      // - CONFIDENTIAL: everything else (default for governance/compliance docs)
      let classificationLevel: DocumentClassification = "confidential";
      if (
        type.includes("risk-assessment") ||
        type.includes("encryption") ||
        type.includes("fraud-risk") ||
        type.includes("background-check") ||
        type.includes("sod-risk")
      ) {
        classificationLevel = "restricted";
      } else if (
        type.startsWith("monthly-") ||
        type.startsWith("gov-00") ||
        type.startsWith("gov-026")
      ) {
        classificationLevel = "internal";
      }

      const pdfBuffer = await generateGovernanceDocumentPDF({
        documentType: type,
        documentTitle: doc.documentTitle,
        documentCategory: doc.documentCategory,
        content: preprocessContent(content, signoff, orgName, signerName, signerTitle),
        classificationLevel,
        signoff,
      });

      const safeFilename = `${type}.pdf`.replace(/[^a-z0-9._-]/gi, "_");
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}"`);
      res.setHeader("Content-Length", pdfBuffer.length);
      res.send(pdfBuffer);
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to generate PDF", { error });
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  }),
);

/**
 * GET /api/governance-signoffs/documents/:type/draft
 * Return the pre-drafted content for a given document type.
 */
router.get(
  "/documents/:type/draft",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { type } = req.params;
      const doc = REQUIRED_DOCUMENTS.find((d) => d.documentType === type);
      if (!doc) {
        return res.status(404).json({ error: "Document type not found" });
      }
      const content = DOCUMENT_DRAFTS[type];
      if (!content) {
        return res.status(404).json({ error: "No draft available for this document type" });
      }
      res.json({
        documentType: type,
        documentTitle: doc.documentTitle,
        documentCategory: doc.documentCategory,
        content,
      });
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to fetch document draft", { error });
      res.status(500).json({ error: "Failed to fetch document draft" });
    }
  }),
);

/**
 * GET /api/governance-signoffs/history/:signoffId/pdf
 * Re-generate a PDF for any historical signoff record using the current professional format.
 * All metadata (signer, dates, hash) is preserved — only the PDF presentation is updated.
 */
router.get(
  "/history/:signoffId/pdf",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { signoffId } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgId || user?.orgProfileId;

      // Fetch the specific signoff record
      const records = await db
        .select()
        .from(governanceSignoffs)
        .where(eq(governanceSignoffs.id, parseInt(signoffId, 10)))
        .limit(1);

      if (!records[0]) {
        return res.status(404).json({ error: "Signoff record not found" });
      }

      const s = records[0];

      // Enforce tenant isolation — only the owning org can download its own documents
      if (s.orgProfileId && orgProfileId && s.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const doc = REQUIRED_DOCUMENTS.find((d) => d.documentType === s.documentType);
      if (!doc) {
        return res.status(404).json({ error: "Document type not found" });
      }

      const content = DOCUMENT_DRAFTS[s.documentType];
      if (!content) {
        return res.status(404).json({ error: "Document template not available" });
      }

      // Resolve org name
      let orgName = "Halogate";
      if (s.orgProfileId) {
        const orgs = await db
          .select({ name: orgProfiles.name })
          .from(orgProfiles)
          .where(eq(orgProfiles.id, s.orgProfileId))
          .limit(1);
        if (orgs[0]?.name) orgName = orgs[0].name;
      }

      const signerName = s.signerName || "Unknown";
      const signerTitle = ROLE_TO_TITLE[s.signerRole || ""] || s.signerRole || doc.requiredRole;

      const signoff = {
        signerName,
        signerRole: s.signerRole || doc.requiredRole,
        signedAt: s.signedAt ? s.signedAt.toISOString() : new Date().toISOString(),
        documentVersion: s.documentVersion || "1.0",
        signatureHash: s.signatureHash || "",
      };

      // Determine classification level by document type
      let classificationLevel: DocumentClassification = "confidential";
      if (
        s.documentType.includes("risk-assessment") ||
        s.documentType.includes("encryption") ||
        s.documentType.includes("fraud-risk") ||
        s.documentType.includes("background-check") ||
        s.documentType.includes("sod-risk")
      ) {
        classificationLevel = "restricted";
      } else if (
        s.documentType.startsWith("monthly-") ||
        s.documentType.startsWith("gov-00") ||
        s.documentType.startsWith("gov-026")
      ) {
        classificationLevel = "internal";
      }

      const pdfBuffer = await generateGovernanceDocumentPDF({
        documentType: s.documentType,
        documentTitle: s.documentTitle || doc.documentTitle,
        documentCategory: s.documentCategory || doc.documentCategory,
        content: preprocessContent(content, signoff, orgName, signerName, signerTitle),
        classificationLevel,
        signoff,
      });

      const safeFilename = `${s.documentType}-v${s.documentVersion || "1.0"}.pdf`.replace(
        /[^a-z0-9._-]/gi,
        "_",
      );
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}"`);
      res.setHeader("Content-Length", pdfBuffer.length);
      res.send(pdfBuffer);
    } catch (error) {
      logger.error("[Governance Signoffs] Failed to regenerate historical PDF", { error });
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  }),
);

export default router;
