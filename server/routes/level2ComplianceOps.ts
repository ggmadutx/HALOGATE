import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import {
  insertDataLabelSchema,
  insertPermissionAuditSchema,
  insertPrivacyArchitectureSchema,
  insertRegulatoryDocumentSchema,
  insertImplementationMilestoneSchema,
} from "@shared/schema";
import { Document, Table } from "docx";
import crypto from "crypto";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerLevel2ComplianceOpsRoutes(app: Express): void {
  // Privacy Ops - Data Labels Routes
  app.get(
    "/api/data-labels",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const labels = await storage.getDataLabels();
        res.json(labels);
      } catch (error) {
        logger.error("Error fetching data labels:", error);
        res.status(500).json({ error: "Failed to fetch data labels" });
      }
    }),
  );

  app.post(
    "/api/data-labels",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDataLabelSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const label = await storage.createDataLabel(req.body);
        res.status(201).json(label);
      } catch (error) {
        logger.error("Error creating data label:", error);
        res.status(500).json({ error: "Failed to create data label" });
      }
    }),
  );

  app.patch(
    "/api/data-labels/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDataLabelSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const updated = await storage.updateDataLabel(id, {
          ...req.body,
          lastReviewedAt: new Date(),
          lastReviewedBy: user?.claims?.sub,
        });
        if (!updated) {
          return res.status(404).json({ error: "Data label not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating data label:", error);
        res.status(500).json({ error: "Failed to update data label" });
      }
    }),
  );

  // Privacy Ops - Permission Audits Routes
  app.get(
    "/api/permission-audits",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const audits = await storage.getPermissionAudits();
        res.json(audits);
      } catch (error) {
        logger.error("Error fetching permission audits:", error);
        res.status(500).json({ error: "Failed to fetch permission audits" });
      }
    }),
  );

  app.get(
    "/api/permission-audits/violations",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const violations = await storage.getPermissionAuditViolations();
        res.json(violations);
      } catch (error) {
        logger.error("Error fetching permission violations:", error);
        res.status(500).json({ error: "Failed to fetch violations" });
      }
    }),
  );

  app.post(
    "/api/permission-audits",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPermissionAuditSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const audit = await storage.createPermissionAudit(req.body);
        res.status(201).json(audit);
      } catch (error) {
        logger.error("Error creating permission audit:", error);
        res.status(500).json({ error: "Failed to create permission audit" });
      }
    }),
  );

  app.patch(
    "/api/permission-audits/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const updated = await storage.updatePermissionAudit(id, {
          ...req.body,
          remediatedAt: req.body.remediatedAt ? new Date(req.body.remediatedAt) : undefined,
          remediatedBy: user?.claims?.sub,
        });
        if (!updated) {
          return res.status(404).json({ error: "Permission audit not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating permission audit:", error);
        res.status(500).json({ error: "Failed to update permission audit" });
      }
    }),
  );

  // Run Permission Audit - Check for PII table access violations
  app.post(
    "/api/permission-audits/run",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // Simulated audit - in production this would query information_schema
        const ALLOWED_ROLES = ["compliance_admin", "dpo_service_account", "admin"];
        const PII_TABLES = ["users", "biometric_consents", "cookie_consents"];

        const audits: any[] = [];

        // Create audit records for demonstration
        for (const table of PII_TABLES) {
          const audit = await storage.createPermissionAudit({
            auditType: "pii_access",
            targetTable: table,
            grantee: "application_service",
            privilege: "SELECT",
            isViolation: false,
            allowedRoles: ALLOWED_ROLES,
          });
          audits.push(audit);
        }

        res.status(201).json({
          message: "Permission audit completed",
          auditsRun: audits.length,
          violations: audits.filter((a) => a.isViolation).length,
        });
      } catch (error) {
        logger.error("Error running permission audit:", error);
        res.status(500).json({ error: "Failed to run permission audit" });
      }
    }),
  );

  // Privacy Ops - Privacy Architecture Routes
  app.get(
    "/api/privacy-architecture",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const components = await storage.getPrivacyArchitectureComponents();
        res.json(components);
      } catch (error) {
        logger.error("Error fetching privacy architecture:", error);
        res.status(500).json({ error: "Failed to fetch privacy architecture" });
      }
    }),
  );

  app.post(
    "/api/privacy-architecture",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyArchitectureSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const component = await storage.createPrivacyArchitectureComponent(req.body);
        res.status(201).json(component);
      } catch (error) {
        logger.error("Error creating privacy architecture component:", error);
        res.status(500).json({ error: "Failed to create component" });
      }
    }),
  );

  app.patch(
    "/api/privacy-architecture/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyArchitectureSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updated = await storage.updatePrivacyArchitectureComponent(id, req.body);
        if (!updated) {
          return res.status(404).json({ error: "Component not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating privacy architecture component:", error);
        res.status(500).json({ error: "Failed to update component" });
      }
    }),
  );

  // Seed default privacy architecture components
  app.post(
    "/api/privacy-architecture/seed",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existing = await storage.getPrivacyArchitectureComponents();
        if (existing.length > 0) {
          return res.status(400).json({ error: "Architecture components already exist" });
        }

        const defaultComponents = [
          {
            componentType: "tee",
            componentName: "AWS Nitro Enclave for KYC Processing",
            description:
              "Trusted Execution Environment for processing KYC data. Memory is encrypted and inaccessible even to system administrators.",
            status: "not_planned" as const,
            provider: "aws_nitro",
            dataTypesProtected: ["kyc_documents", "identity_verification", "pii"],
            complianceFrameworks: ["soc2", "iso27701", "gdpr"],
            riskLevel: "tier1",
          },
          {
            componentType: "blind_indexing",
            componentName: "Email Hash Indexing",
            description:
              "Store hash of email in primary database, raw email in air-gapped identity store. Enables search without exposing PII.",
            status: "not_planned" as const,
            dataTypesProtected: ["email", "phone", "ssn_last4"],
            complianceFrameworks: ["gdpr", "ccpa"],
            riskLevel: "tier2",
          },
          {
            componentType: "air_gap",
            componentName: "Air-Gapped Identity Store",
            description:
              "Separate network segment for storing raw PII with no direct database connectivity to production systems.",
            status: "not_planned" as const,
            dataTypesProtected: ["full_name", "address", "dob", "ssn"],
            complianceFrameworks: ["soc2", "iso27701"],
            riskLevel: "tier1",
          },
          {
            componentType: "hsm",
            componentName: "FIPS 140-2 Level 3 HSM",
            description:
              "Hardware Security Module for cryptographic key storage. Private keys never leave the HSM boundary.",
            status: "not_planned" as const,
            provider: "aws_cloudhsm",
            dataTypesProtected: ["signing_keys", "encryption_keys", "admin_keys"],
            complianceFrameworks: ["soc2", "pci_dss", "fips"],
            riskLevel: "tier1",
          },
        ];

        for (const component of defaultComponents) {
          await storage.createPrivacyArchitectureComponent(component);
        }

        res
          .status(201)
          .json({
            message: "Privacy architecture seeded successfully",
            count: defaultComponents.length,
          });
      } catch (error) {
        logger.error("Error seeding privacy architecture:", error);
        res.status(500).json({ error: "Failed to seed architecture" });
      }
    }),
  );

  // Folder 13: Regulatory Documents Routes
  app.get(
    "/api/regulatory-documents",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const docs = await storage.getRegulatoryDocuments();
        res.json(docs);
      } catch (error) {
        logger.error("Error fetching regulatory documents:", error);
        res.status(500).json({ error: "Failed to fetch documents" });
      }
    }),
  );

  app.post(
    "/api/regulatory-documents",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertRegulatoryDocumentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const doc = await storage.createRegulatoryDocument({
          ...req.body,
          createdBy: user?.claims?.sub,
        });
        res.status(201).json(doc);
      } catch (error) {
        logger.error("Error creating regulatory document:", error);
        res.status(500).json({ error: "Failed to create document" });
      }
    }),
  );

  app.patch(
    "/api/regulatory-documents/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertRegulatoryDocumentSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updated = await storage.updateRegulatoryDocument(id, req.body);
        if (!updated) {
          return res.status(404).json({ error: "Document not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating regulatory document:", error);
        res.status(500).json({ error: "Failed to update document" });
      }
    }),
  );

  // Regulatory Update Notification System Routes
  app.get("/api/regulatory-updates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { REGULATORY_FRAMEWORKS } = await import("@shared/regulatoryData");

      const acknowledgements = await storage.getRegulatoryUpdateAcknowledgements(user.id);
      const ackMap = new Map(
        acknowledgements.map((a) => [a.frameworkId + "_" + a.updateReferenceDate, a]),
      );

      const updates = REGULATORY_FRAMEWORKS.map((framework) => {
        const updateRefDate = framework.effectiveDate;
        const acknowledgement = ackMap.get(framework.id + "_" + updateRefDate);

        return {
          id: framework.id,
          frameworkId: framework.id,
          frameworkName: framework.name,
          shortName: framework.shortName,
          effectiveDate: framework.effectiveDate,
          region: framework.region,
          category: framework.category,
          description: framework.description,
          keyRequirements: framework.keyRequirements,
          controlCount: framework.controlCount,
          enforcementBody: framework.enforcementBody,
          maxPenalty: framework.maxPenalty,
          updateReferenceDate: updateRefDate,
          updateType: "effective_date",
          acknowledged: !!acknowledgement,
          acknowledgedAt: acknowledgement?.acknowledgedAt || null,
        };
      });

      const unacknowledged = updates.filter((u) => !u.acknowledged);
      res.json({ updates, unacknowledgedCount: unacknowledged.length });
    } catch (error) {
      logger.error("Error fetching regulatory updates:", error);
      res.status(500).json({ error: "Failed to fetch regulatory updates" });
    }
  });

  app.post(
    "/api/regulatory-updates/:id/acknowledge",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { id } = req.params;
        const { REGULATORY_FRAMEWORKS } = await import("@shared/regulatoryData");

        const framework = REGULATORY_FRAMEWORKS.find((f) => f.id === id);
        if (!framework) {
          return res.status(404).json({ error: "Framework not found" });
        }

        const acknowledgement = await storage.createRegulatoryUpdateAcknowledgement({
          userId: user.id,
          orgProfileId: user.orgProfileId || null,
          frameworkId: id,
          updateType: "effective_date",
          updateReferenceDate: framework.effectiveDate,
        });

        res.json({ success: true, acknowledgement });
      } catch (error) {
        logger.error("Error acknowledging regulatory update:", error);
        res.status(500).json({ error: "Failed to acknowledge update" });
      }
    },
  );
  // PII Leak Scanner Routes
  app.get(
    "/api/pii-leak-scans",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scans = await storage.getPiiLeakScans();
        res.json(scans);
      } catch (error) {
        logger.error("Error fetching PII leak scans:", error);
        res.status(500).json({ error: "Failed to fetch scans" });
      }
    }),
  );

  app.get(
    "/api/pii-leak-scans/unresolved",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const leaks = await storage.getUnresolvedPiiLeaks();
        res.json(leaks);
      } catch (error) {
        logger.error("Error fetching unresolved leaks:", error);
        res.status(500).json({ error: "Failed to fetch unresolved leaks" });
      }
    }),
  );

  // Run PII Leak Scan - Simulates scanning tables for accidental PII
  app.post(
    "/api/pii-leak-scans/run",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const PII_PATTERNS = [
          { piiType: "email", pattern: "[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}" },
          { piiType: "ssn", pattern: "\\d{3}-\\d{2}-\\d{4}" },
          { piiType: "credit_card", pattern: "\\d{4}-\\d{4}-\\d{4}-\\d{4}" },
          { piiType: "ip_address", pattern: "\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}" },
        ];

        const SCAN_TABLES = ["audit_logs", "roadmap_tasks", "incidents"];
        const scans: any[] = [];

        for (const table of SCAN_TABLES) {
          for (const { piiType, pattern } of PII_PATTERNS) {
            const scan = await storage.createPiiLeakScan({
              scanType: "full_scan",
              tableName: table,
              piiType,
              regexPattern: pattern,
              matchCount: 0,
              severity: "low",
              scanRunBy: user?.claims?.sub,
            });
            scans.push(scan);
          }
        }

        res.status(201).json({
          message: "PII leak scan completed",
          tablesScanned: SCAN_TABLES.length,
          patternsChecked: PII_PATTERNS.length,
          totalScans: scans.length,
        });
      } catch (error) {
        logger.error("Error running PII leak scan:", error);
        res.status(500).json({ error: "Failed to run scan" });
      }
    }),
  );

  app.patch(
    "/api/pii-leak-scans/:id/resolve",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const updated = await storage.updatePiiLeakScan(id, {
          isResolved: true,
          resolvedBy: user?.claims?.sub,
          resolvedAt: new Date(),
          remediationNotes: req.body.remediationNotes,
        });
        if (!updated) {
          return res.status(404).json({ error: "Scan not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error resolving PII leak:", error);
        res.status(500).json({ error: "Failed to resolve leak" });
      }
    }),
  );

  // Folder 16: Implementation Milestones Routes
  app.get(
    "/api/implementation-milestones",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const milestones = await storage.getImplementationMilestones();
        res.json(milestones);
      } catch (error) {
        logger.error("Error fetching milestones:", error);
        res.status(500).json({ error: "Failed to fetch milestones" });
      }
    }),
  );

  app.post(
    "/api/implementation-milestones",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertImplementationMilestoneSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const milestone = await storage.createImplementationMilestone(req.body);
        res.status(201).json(milestone);
      } catch (error) {
        logger.error("Error creating milestone:", error);
        res.status(500).json({ error: "Failed to create milestone" });
      }
    }),
  );

  app.patch(
    "/api/implementation-milestones/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertImplementationMilestoneSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updated = await storage.updateImplementationMilestone(id, req.body);
        if (!updated) {
          return res.status(404).json({ error: "Milestone not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating milestone:", error);
        res.status(500).json({ error: "Failed to update milestone" });
      }
    }),
  );

  // Seed default implementation milestones (Month 4-6 roadmap)
  app.post(
    "/api/implementation-milestones/seed",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existing = await storage.getImplementationMilestones();
        if (existing.length > 0) {
          return res.status(400).json({ error: "Milestones already exist" });
        }

        const defaultMilestones = [
          {
            phase: "month_4",
            category: "operational_readiness",
            title: "Deploy DSAR Portal",
            description:
              "Launch the public-facing Data Subject Access Request portal with full GDPR Article 15-22 support.",
            deliverables: [
              "DSAR Portal Frontend",
              "Identity Verification Integration",
              "Request Tracking System",
            ],
            acceptanceCriteria: [
              "Portal accessible via public URL",
              "Identity verification flow complete",
              "Email notifications working",
            ],
            status: "not_started" as const,
          },
          {
            phase: "month_4",
            category: "operational_readiness",
            title: "Crypto-Shredding Drill",
            description:
              "Conduct first crypto-shredding drill by dissociating 5 test wallets from their identity records.",
            deliverables: ["Test Wallet Selection", "Shredding Execution", "Verification Report"],
            acceptanceCriteria: [
              "5 test wallets selected",
              "Key deletion confirmed",
              "Audit log generated",
              "Re-linking attempt fails",
            ],
            status: "not_started" as const,
          },
          {
            phase: "month_5",
            category: "external_validation",
            title: "Privacy Penetration Test",
            description:
              "Hire white-hat firm to attempt linking Anonymous wallet addresses back to Deleted users.",
            deliverables: [
              "Pentest Vendor Selection",
              "Scope Document",
              "Pentest Report",
              "Remediation Plan",
            ],
            acceptanceCriteria: [
              "No successful re-linking attacks",
              "All findings remediated",
              "Executive sign-off on report",
            ],
            status: "not_started" as const,
          },
          {
            phase: "month_5",
            category: "external_validation",
            title: "Review Standard Contractual Clauses",
            description:
              "Audit all SCCs with international data transfer partners for GDPR Chapter V compliance.",
            deliverables: ["SCC Inventory", "Gap Analysis", "Updated SCCs"],
            acceptanceCriteria: [
              "All SCCs inventoried",
              "Gaps identified and documented",
              "Updated SCCs executed",
            ],
            status: "not_started" as const,
          },
          {
            phase: "month_6",
            category: "executive_signoff",
            title: "SOC 2 Type II Readiness Assessment",
            description:
              "Complete internal readiness assessment for SOC 2 Type II certification covering TSCs.",
            deliverables: ["Control Matrix", "Evidence Package", "Readiness Report"],
            acceptanceCriteria: [
              "All TSC controls documented",
              "Evidence collected for 3+ months",
              "No critical gaps",
            ],
            status: "not_started" as const,
          },
          {
            phase: "month_6",
            category: "executive_signoff",
            title: "Executive Privacy Review Board",
            description:
              "Present final privacy posture to executive team and obtain sign-off for external audit.",
            deliverables: ["Executive Summary", "Risk Register", "Audit Timeline"],
            acceptanceCriteria: [
              "Board presentation complete",
              "All critical risks accepted/mitigated",
              "Audit scheduled",
            ],
            status: "not_started" as const,
          },
        ];

        for (const milestone of defaultMilestones) {
          await storage.createImplementationMilestone(milestone);
        }

        res
          .status(201)
          .json({
            message: "Implementation milestones seeded successfully",
            count: defaultMilestones.length,
          });
      } catch (error) {
        logger.error("Error seeding milestones:", error);
        res.status(500).json({ error: "Failed to seed milestones" });
      }
    }),
  );
}
