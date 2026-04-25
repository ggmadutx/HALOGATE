/**
 * Policy Workspace Routes
 *
 * Handles policy templates, policy drafts, policy draft approval workflow,
 * policy version history, template library document generation, template
 * auto-generation, template publishing to customers, and control suggestion
 * endpoints.
 */

import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { eq, and, desc, or, sql as drizzleSql, count as drizzleCount } from "drizzle-orm";
import {
  getPaginationParams,
  getPaginationOptions,
  createPaginatedResponse,
} from "../utils/pagination";
const sql = drizzleSql;
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { strictRateLimiter, auditLog } from "../middleware/security";
import { storage } from "../storage";
import { db } from "../db";
import { phase2AutomationService } from "../services/phase2AutomationService";
import { onPolicyPublished } from "../services/operationalEvidenceCaptureService";
import {
  policyDrafts,
  policyDraftApprovals,
  customerPolicyDeployments,
  policyTemplates as policyTemplatesTable,
  orgProfiles,
  policies as policiesTable,
  policyAcknowledgments,
  insertPolicyDraftSchema,
  insertPolicyTemplateSchema,
  insertPolicyVersionHistorySchema,
} from "@shared/schema";
import {
  linkPolicyToControl,
  unlinkPolicyFromControl,
  getPolicyControls,
  getControlPolicies,
} from "../storage/complianceStorage";
import { asyncHandler } from "../asyncHandler";

export function registerPolicyWorkspaceRoutes(app: Express): void {
  logger.info("[Routes] Registering policy workspace routes");

  // ============================================
  // Policy Workspace API Routes
  // ============================================

  // GET /api/policy-templates - List all templates with optional search and pagination
  app.get("/api/policy-templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { search } = req.query;
      const searchQuery = typeof search === "string" ? search.trim() : "";
      const pagination = getPaginationParams(req);
      const { offset, limit } = getPaginationOptions(pagination);

      const whereClause = searchQuery
        ? or(
            drizzleSql`${policyTemplatesTable.name} ILIKE ${"%" + searchQuery + "%"}`,
            drizzleSql`${policyTemplatesTable.description} ILIKE ${"%" + searchQuery + "%"}`,
            drizzleSql`${policyTemplatesTable.category} ILIKE ${"%" + searchQuery + "%"}`,
            drizzleSql`${policyTemplatesTable.framework} ILIKE ${"%" + searchQuery + "%"}`,
            drizzleSql`${policyTemplatesTable.content} ILIKE ${"%" + searchQuery + "%"}`,
          )
        : undefined;

      if (!pagination.isPaginated) {
        // Backward-compatible: return full list
        const templates = whereClause
          ? await db
              .select()
              .from(policyTemplatesTable)
              .where(whereClause)
              .orderBy(policyTemplatesTable.name)
          : await storage.getPolicyTemplates();
        return res.json(templates);
      }

      // Paginated path: COUNT + LIMIT/OFFSET
      const [{ total }] = await db
        .select({ total: drizzleCount() })
        .from(policyTemplatesTable)
        .where(whereClause);

      const templates = await db
        .select()
        .from(policyTemplatesTable)
        .where(whereClause)
        .orderBy(policyTemplatesTable.name)
        .limit(limit)
        .offset(offset);

      res.json(createPaginatedResponse(templates, Number(total), pagination));
    } catch (error: any) {
      logger.error("Error fetching policy templates:", error);
      res.status(500).json({ error: "Failed to fetch policy templates" });
    }
  });

  // POST /api/policy-templates - Create a new template
  app.post("/api/policy-templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const validated = insertPolicyTemplateSchema.parse(req.body);
      const template = await storage.createPolicyTemplate(validated);
      res.status(201).json(template);
    } catch (error: any) {
      logger.error("Error creating policy template:", error);
      res.status(400).json({ error: error.message || "Failed to create policy template" });
    }
  });

  // GET /api/policy-templates/:id - Get single template
  app.get("/api/policy-templates/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const template = await storage.getPolicyTemplate(id);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json(template);
    } catch (error: any) {
      logger.error("Error fetching policy template:", error);
      res.status(500).json({ error: "Failed to fetch policy template" });
    }
  });

  // PATCH /api/policy-templates/:id - Update template
  app.patch("/api/policy-templates/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await storage.updatePolicyTemplate(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json(updated);
    } catch (error: any) {
      logger.error("Error updating policy template:", error);
      res.status(400).json({ error: error.message || "Failed to update policy template" });
    }
  });

  // DELETE /api/policy-templates/:id - Delete template
  app.delete("/api/policy-templates/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deletePolicyTemplate(id);
      if (!deleted) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json({ success: true, deleted });
    } catch (error: any) {
      logger.error("Error deleting policy template:", error);
      res.status(500).json({ error: "Failed to delete policy template" });
    }
  });

  // POST /api/policy-templates/seed - Seed the database with policy templates
  app.post("/api/policy-templates/seed", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const existingTemplates = await db.select().from(policyTemplatesTable).limit(1);
      if (existingTemplates.length > 0) {
        return res
          .status(400)
          .json({ error: "Templates already exist. Clear existing templates first." });
      }

      const seedTemplatesData = [
        {
          name: "GDPR Privacy Notice Template",
          category: "Core Privacy",
          framework: "GDPR",
          description:
            "Comprehensive privacy notice template compliant with GDPR Article 13/14 requirements",
          complexity: "intermediate",
          sections: 12,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# GDPR Privacy Notice\n\nThis template provides a comprehensive privacy notice structure compliant with GDPR requirements.\n\n## 1. Data Controller Information\n[Organization details]\n\n## 2. Purpose of Processing\n[Processing purposes]\n\n## 3. Legal Basis\n[Legal basis for each processing activity]\n\n## 4. Data Subject Rights\n[GDPR rights explanation]",
        },
        {
          name: "SOC 2 Security Policy Pack",
          category: "Security",
          framework: "SOC 2",
          description: "Complete set of security policies for SOC 2 Type II certification",
          complexity: "advanced",
          sections: 18,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# SOC 2 Security Policy Pack\n\n## Security Policies\n- Access Control Policy\n- Change Management Policy\n- Incident Response Policy\n- Risk Assessment Policy\n\n## Trust Service Criteria\n- Security\n- Availability\n- Processing Integrity\n- Confidentiality\n- Privacy",
        },
        {
          name: "ISO 27001 ISMS Policy",
          category: "Security",
          framework: "ISO 27001",
          description: "Information security management system policy aligned with ISO 27001:2022",
          complexity: "advanced",
          sections: 20,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# ISO 27001 ISMS Policy\n\n## 1. Information Security Policy Statement\n[Policy statement]\n\n## 2. Scope\n[ISMS scope]\n\n## 3. Security Objectives\n[Objectives]\n\n## 4. Risk Management\n[Risk assessment and treatment]",
        },
        {
          name: "HIPAA Privacy Rule Policy",
          category: "Industry-Specific",
          framework: "HIPAA",
          description: "Healthcare privacy policy template for HIPAA covered entities",
          complexity: "advanced",
          sections: 16,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# HIPAA Privacy Rule Policy\n\n## 1. Purpose\n[Purpose statement]\n\n## 2. PHI Definition\n[Protected Health Information definition]\n\n## 3. Permitted Uses and Disclosures\n[Use and disclosure rules]\n\n## 4. Individual Rights\n[Patient rights under HIPAA]",
        },
        {
          name: "CCPA Consumer Rights Notice",
          category: "Jurisdiction-Specific",
          framework: "CCPA",
          description: "California Consumer Privacy Act compliant consumer rights disclosure",
          complexity: "basic",
          sections: 8,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# CCPA Consumer Rights Notice\n\n## Your Rights Under CCPA\n\n1. Right to Know\n2. Right to Delete\n3. Right to Opt-Out\n4. Right to Non-Discrimination\n\n## Categories of Personal Information Collected\n[List categories]",
        },
        {
          name: "MiCA Crypto Asset Policy",
          category: "Industry-Specific",
          framework: "MiCA",
          description: "Markets in Crypto-Assets Regulation compliance policy template",
          complexity: "advanced",
          sections: 14,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# MiCA Compliance Policy\n\n## 1. Scope and Applicability\n[Scope of crypto-asset services]\n\n## 2. Governance Requirements\n[Governance structure]\n\n## 3. Customer Protection\n[Consumer protection measures]\n\n## 4. Reserve Requirements\n[Asset reserve management]",
        },
        {
          name: "DORA ICT Risk Management Policy",
          category: "Industry-Specific",
          framework: "DORA",
          description: "Digital Operational Resilience Act ICT risk management framework",
          complexity: "advanced",
          sections: 15,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# DORA ICT Risk Management Policy\n\n## 1. ICT Risk Management Framework\n[Framework overview]\n\n## 2. ICT-related Incident Management\n[Incident procedures]\n\n## 3. Digital Operational Resilience Testing\n[Testing requirements]\n\n## 4. Third-Party Risk Management\n[ICT third-party risk]",
        },
        {
          name: "PCI-DSS Data Security Policy",
          category: "Security",
          framework: "PCI-DSS",
          description: "Payment Card Industry Data Security Standard compliance policy",
          complexity: "advanced",
          sections: 12,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# PCI-DSS Data Security Policy\n\n## 1. Cardholder Data Protection\n[Protection requirements]\n\n## 2. Access Control\n[Access management]\n\n## 3. Network Security\n[Network protection measures]\n\n## 4. Monitoring and Testing\n[Continuous monitoring]",
        },
        {
          name: "NIST Cybersecurity Framework Policy",
          category: "Security",
          framework: "NIST-CSF",
          description: "NIST Cybersecurity Framework aligned security policy template",
          complexity: "intermediate",
          sections: 10,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# NIST CSF Security Policy\n\n## Identify\n[Asset management, governance]\n\n## Protect\n[Access control, awareness training]\n\n## Detect\n[Anomaly detection, monitoring]\n\n## Respond\n[Response planning, communications]\n\n## Recover\n[Recovery planning, improvements]",
        },
        {
          name: "Data Processing Agreement Template",
          category: "Legal Agreements",
          framework: "GDPR",
          description: "Standard DPA template for processor relationships under GDPR Article 28",
          complexity: "advanced",
          sections: 15,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# Data Processing Agreement\n\n## 1. Definitions\n[Key terms]\n\n## 2. Subject Matter and Duration\n[Processing scope]\n\n## 3. Processor Obligations\n[Article 28 requirements]\n\n## 4. Sub-processor Management\n[Sub-processing rules]",
        },
        {
          name: "Employee Privacy Notice",
          category: "HR Privacy",
          framework: "GDPR",
          description: "Privacy notice for employee personal data processing activities",
          complexity: "intermediate",
          sections: 10,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# Employee Privacy Notice\n\n## 1. Data We Collect\n[Employee data categories]\n\n## 2. How We Use Your Data\n[Processing purposes]\n\n## 3. Data Retention\n[Retention periods]\n\n## 4. Your Rights\n[Employee privacy rights]",
        },
        {
          name: "Incident Response Playbook",
          category: "Operations",
          framework: "NIST-CSF",
          description: "Step-by-step incident response procedures aligned with NIST framework",
          complexity: "intermediate",
          sections: 14,
          downloads: 0,
          isBuiltIn: true,
          content:
            "# Incident Response Playbook\n\n## 1. Preparation\n[Preparation activities]\n\n## 2. Detection & Analysis\n[Detection procedures]\n\n## 3. Containment, Eradication & Recovery\n[Response steps]\n\n## 4. Post-Incident Activity\n[Lessons learned]",
        },
      ];

      const inserted = await db.insert(policyTemplatesTable).values(seedTemplatesData);
      res.status(201).json({ success: true, count: inserted.length, templates: inserted });
    } catch (error: any) {
      logger.error("Error seeding policy templates:", error);
      res.status(500).json({ error: error.message || "Failed to seed policy templates" });
    }
  });

  // GET /api/policy-drafts - List all drafts with optional search
  app.get("/api/policy-drafts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      const { search } = req.query;
      const searchQuery = typeof search === "string" ? search.trim() : "";

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }

      if (searchQuery) {
        // Full-text search across policy drafts
        const searchPattern = `%${searchQuery}%`;
        const drafts = await db
          .select()
          .from(policyDrafts)
          .where(
            and(
              eq(policyDrafts.orgProfileId, orgProfileId),
              or(
                drizzleSql`${policyDrafts.title} ILIKE ${searchPattern}`,
                drizzleSql`${policyDrafts.content} ILIKE ${searchPattern}`,
                drizzleSql`${policyDrafts.type} ILIKE ${searchPattern}`,
                drizzleSql`${policyDrafts.author} ILIKE ${searchPattern}`,
              ),
            ),
          )
          .orderBy(desc(policyDrafts.updatedAt));

        res.json(drafts);
      } else {
        const drafts = await storage.getPolicyDrafts(orgProfileId);
        res.json(drafts);
      }
    } catch (error: any) {
      logger.error("Error fetching policy drafts:", error);
      res.status(500).json({ error: "Failed to fetch policy drafts" });
    }
  });

  // POST /api/policy-drafts - Create new draft
  app.post("/api/policy-drafts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      const author = user?.claims?.sub || user?.email || "Unknown";

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }

      // CRITICAL FIX: Inject orgProfileId to ensure multi-tenant isolation
      const validated = insertPolicyDraftSchema.parse({ ...req.body, author, orgProfileId });
      const draft = await storage.createPolicyDraft(validated);
      res.status(201).json(draft);
    } catch (error: any) {
      logger.error("Error creating policy draft:", error);
      res.status(400).json({ error: error.message || "Failed to create policy draft" });
    }
  });

  // GET /api/policy-drafts/:id - Get single draft
  app.get("/api/policy-drafts/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }

      const draft = await storage.getPolicyDraft(id, orgProfileId);
      if (!draft) {
        return res.status(404).json({ error: "Draft not found" });
      }
      res.json(draft);
    } catch (error: any) {
      logger.error("Error fetching policy draft:", error);
      res.status(500).json({ error: "Failed to fetch policy draft" });
    }
  });

  // PATCH /api/policy-drafts/:id - Update draft
  app.patch("/api/policy-drafts/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }

      const updated = await storage.updatePolicyDraft(id, orgProfileId, req.body);

      if (!updated) {
        return res.status(404).json({ error: "Draft not found" });
      }
      res.json(updated);
    } catch (error: any) {
      logger.error("Error updating policy draft:", error);
      res.status(400).json({ error: error.message || "Failed to update policy draft" });
    }
  });

  // DELETE /api/policy-drafts/:id - Delete draft
  app.delete("/api/policy-drafts/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }

      const deleted = await storage.deletePolicyDraft(id, orgProfileId);
      if (!deleted) {
        return res.status(404).json({ error: "Draft not found" });
      }
      res.json({ success: true, deleted });
    } catch (error: any) {
      logger.error("Error deleting policy draft:", error);
      res.status(500).json({ error: "Failed to delete policy draft" });
    }
  });

  // =====================================================
  // POLICY DRAFT APPROVAL WORKFLOW (SOC 2 Type II)
  // =====================================================

  // POST /api/policy-drafts/:id/submit-for-review - Submit draft for approval
  app.post(
    "/api/policy-drafts/:id/submit-for-review",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { approverIds } = req.body; // Array of user IDs who should approve
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        if (!approverIds || !Array.isArray(approverIds) || approverIds.length === 0) {
          return res.status(400).json({ error: "At least one approver is required" });
        }

        // Verify draft exists and belongs to org
        const draft = await storage.getPolicyDraft(id, orgProfileId);
        if (!draft) {
          return res.status(404).json({ error: "Draft not found" });
        }

        // Update draft status to pending_review
        await db
          .update(policyDrafts)
          .set({ status: "pending_review", updatedAt: new Date() })
          .where(and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId)));

        // Create approval requests for each approver
        const approvals = await Promise.all(
          approverIds.map((approverId) =>
            db
              .insert(policyDraftApprovals)
              .values({
                draftId: id,
                approverId,
                status: "pending",
              })
              .returning(),
          ),
        );

        res.status(201).json({ success: true, approvals: approvals.flat() });
      } catch (error: any) {
        logger.error("Error submitting draft for review:", error);
        res.status(500).json({ error: "Failed to submit draft for review" });
      }
    },
  );

  // GET /api/policy-drafts/:id/approvals - Get all approvals for a draft
  app.get(
    "/api/policy-drafts/:id/approvals",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        // Verify draft exists and belongs to org
        const draft = await storage.getPolicyDraft(id, orgProfileId);
        if (!draft) {
          return res.status(404).json({ error: "Draft not found" });
        }

        // Get all approvals for this draft
        const approvals = await db
          .select()
          .from(policyDraftApprovals)
          .where(eq(policyDraftApprovals.draftId, id));

        res.json(approvals);
      } catch (error: any) {
        logger.error("Error fetching draft approvals:", error);
        res.status(500).json({ error: "Failed to fetch draft approvals" });
      }
    },
  );

  // POST /api/policy-drafts/:id/approve - Approve a draft
  app.post(
    "/api/policy-drafts/:id/approve",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { comments } = req.body;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        const approverId = user?.claims?.sub;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        // Verify draft exists and belongs to org
        const draft = await storage.getPolicyDraft(id, orgProfileId);
        if (!draft) {
          return res.status(404).json({ error: "Draft not found" });
        }

        // Find pending approval for this user
        const [existingApproval] = await db
          .select()
          .from(policyDraftApprovals)
          .where(
            and(
              eq(policyDraftApprovals.draftId, id),
              eq(policyDraftApprovals.approverId, approverId),
              eq(policyDraftApprovals.status, "pending"),
            ),
          )
          .limit(1);

        if (!existingApproval) {
          return res.status(404).json({ error: "No pending approval found for this user" });
        }

        // Update approval status
        await db
          .update(policyDraftApprovals)
          .set({
            status: "approved",
            comments,
            approvedAt: new Date(),
          })
          .where(eq(policyDraftApprovals.id, existingApproval.id));

        // Check if all approvals are complete
        const allApprovals = await db
          .select()
          .from(policyDraftApprovals)
          .where(eq(policyDraftApprovals.draftId, id));

        const allApproved = allApprovals.every((a) => a.status === "approved");
        const anyRejected = allApprovals.some((a) => a.status === "rejected");

        // Update draft status based on approval state
        if (allApproved) {
          await db
            .update(policyDrafts)
            .set({ status: "approved", updatedAt: new Date() })
            .where(eq(policyDrafts.id, id));
        } else if (anyRejected) {
          await db
            .update(policyDrafts)
            .set({ status: "needs_revision", updatedAt: new Date() })
            .where(eq(policyDrafts.id, id));
        }

        res.json({ success: true, allApproved, anyRejected });
      } catch (error: any) {
        logger.error("Error approving draft:", error);
        res.status(500).json({ error: "Failed to approve draft" });
      }
    },
  );

  // POST /api/policy-drafts/:id/reject - Reject a draft
  app.post(
    "/api/policy-drafts/:id/reject",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { comments } = req.body;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        const approverId = user?.claims?.sub;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        if (!comments || comments.trim().length === 0) {
          return res.status(400).json({ error: "Rejection comments are required" });
        }

        // Verify draft exists and belongs to org
        const draft = await storage.getPolicyDraft(id, orgProfileId);
        if (!draft) {
          return res.status(404).json({ error: "Draft not found" });
        }

        // Find pending approval for this user
        const [existingApproval] = await db
          .select()
          .from(policyDraftApprovals)
          .where(
            and(
              eq(policyDraftApprovals.draftId, id),
              eq(policyDraftApprovals.approverId, approverId),
              eq(policyDraftApprovals.status, "pending"),
            ),
          )
          .limit(1);

        if (!existingApproval) {
          return res.status(404).json({ error: "No pending approval found for this user" });
        }

        // Update approval status
        await db
          .update(policyDraftApprovals)
          .set({
            status: "rejected",
            comments,
            approvedAt: new Date(),
          })
          .where(eq(policyDraftApprovals.id, existingApproval.id));

        // Update draft status to needs_revision
        await db
          .update(policyDrafts)
          .set({ status: "needs_revision", updatedAt: new Date() })
          .where(eq(policyDrafts.id, id));

        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error rejecting draft:", error);
        res.status(500).json({ error: "Failed to reject draft" });
      }
    },
  );

  // POST /api/policy-drafts/:id/publish - Publish draft as active policy
  app.post(
    "/api/policy-drafts/:id/publish",
    isAuthenticated,
    strictRateLimiter,
    auditLog("publish_policy_draft"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { versionType = "minor" } = req.body; // "major" or "minor" (default: minor)
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        const createdBy = user?.claims?.sub;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        // CRITICAL FIX: Fetch draft with tenant isolation
        const draft = await storage.getPolicyDraft(id, orgProfileId);
        if (!draft) {
          return res.status(404).json({ error: "Draft not found" });
        }

        const now = new Date();

        // HIGH FIX #2: Support revision workflow
        // If draft.policyId exists, this is a revision draft - update existing policy
        // Otherwise, create a new policy
        let policy;
        if (draft.policyId) {
          // This is a revision draft - update existing policy with new version
          const existingPolicy = await storage.getPolicy(draft.policyId);
          if (!existingPolicy) {
            return res.status(404).json({ error: "Original policy not found" });
          }

          // Calculate next version based on version type
          const [major, minor] = (existingPolicy.version || "1.0").split(".").map(Number);
          const nextVersion =
            versionType === "major"
              ? `${major + 1}.0` // Major version bump (e.g., 1.5 → 2.0)
              : `${major}.${minor + 1}`; // Minor version bump (e.g., 1.0 → 1.1)

          policy = await storage.updatePolicy(draft.policyId, {
            title: draft.title,
            type: draft.type,
            content: draft.content || "",
            version: nextVersion,
            status: "published",
            publishedAt: now,
          });

          await storage.createPolicyVersionHistory({
            policyId: policy.id,
            version: nextVersion,
            changeType: "revised",
            author: draft.author,
            summary: "Policy revised from draft",
            changes: ["Policy content updated via draft revision"],
          });
        } else {
          // New policy from scratch
          policy = await storage.createPolicy({
            orgProfileId,
            title: draft.title,
            type: draft.type,
            version: "1.0",
            status: "published",
            content: draft.content || "",
            createdBy,
            publishedAt: now,
            templateId: draft.templateId,
            frameworks: [],
            category: "Privacy",
            owner: draft.author,
            description: "",
          });

          await storage.createPolicyVersionHistory({
            policyId: policy.id,
            version: "1.0",
            changeType: "published",
            author: draft.author,
            summary: "Initial publication from draft",
            changes: ["Draft published as active policy"],
          });
        }

        // CRITICAL FIX: Delete draft with tenant isolation
        await storage.deletePolicyDraft(id, orgProfileId);

        // Automation: policy published → schedule 1-year review task (fire-and-forget)
        phase2AutomationService
          .setPolicyReviewSchedule(policy, orgProfileId)
          .catch((err) =>
            logger.warn("[AutomationWarn] Policy review schedule creation failed:", err),
          );

        // Evidence capture: policy published → auto-create evidence record linked to controls
        onPolicyPublished({
          type: "policy_published",
          orgProfileId,
          policyId: policy.id,
          policyTitle: policy.title,
          policyType: policy.type || "general",
          version: policy.version || "1.0",
          publishedBy: createdBy,
        }).catch((err) => logger.warn("[EvidenceCapture] Policy evidence capture failed:", err));

        res.status(201).json({ success: true, policy });
      } catch (error: any) {
        logger.error("Error publishing policy draft:", error);
        res.status(500).json({ error: error.message || "Failed to publish policy draft" });
      }
    }),
  );

  // GET /api/policy-version-history - Get version history (optionally filtered by policyId)
  app.get("/api/policy-version-history", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { policyId } = req.query;
      const policyIdParam = typeof policyId === "string" ? policyId : undefined;
      const history = await storage.getPolicyVersionHistory(policyIdParam);
      res.json(history);
    } catch (error: any) {
      logger.error("Error fetching policy version history:", error);
      res.status(500).json({ error: "Failed to fetch policy version history" });
    }
  });

  // POST /api/policy-version-history - Create new version entry
  app.post("/api/policy-version-history", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const validated = insertPolicyVersionHistorySchema.parse(req.body);
      const entry = await storage.createPolicyVersionHistory(validated);
      res.status(201).json(entry);
    } catch (error: any) {
      logger.error("Error creating policy version history entry:", error);
      res.status(400).json({ error: error.message || "Failed to create version history entry" });
    }
  });

  // ==================== TEMPLATE AUTO-GENERATION ====================

  // Get known template gaps
  app.get(
    "/api/template-library/auto-generate/gaps",
    isAuthenticated,
    async (_req: Request, res: Response) => {
      try {
        const { getKnownGaps } = await import("../documents/templateAutoGenerator");
        const gaps = getKnownGaps();
        res.json({ gaps });
      } catch (error) {
        logger.error("Error fetching template gaps:", error);
        res.status(500).json({ error: "Failed to fetch template gaps" });
      }
    },
  );

  // Auto-generate templates for a specific gap
  app.post(
    "/api/template-library/auto-generate/:gapId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { gapId } = req.params;
        const { getKnownGaps, generateTemplatesForGap, appendTemplatesToFile } =
          await import("../documents/templateAutoGenerator");

        const gaps = getKnownGaps();
        const gap = gaps.find((g) => g.id === gapId);

        if (!gap) {
          res.status(404).json({ error: "Gap not found" });
          return;
        }

        const result = await generateTemplatesForGap(gap);

        if (result.success && result.templates.length > 0) {
          const appended = await appendTemplatesToFile(result.templates);
          if (!appended) {
            res.status(500).json({ error: "Failed to save templates to file" });
            return;
          }
        }

        res.json(result);
      } catch (error) {
        logger.error("Error generating templates:", error);
        res.status(500).json({ error: "Failed to generate templates" });
      }
    },
  );

  // ==================== TEMPLATE DOCUMENT CONTENT ====================
  // Template Content Generation, Approval, and Export APIs

  // Generate content for a single template
  app.post(
    "/api/template-library/documents/generate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { templateId, templateType } = req.body;
        const { generateTemplateContent } = await import("../documents/templateContentGenerator");
        const result = await generateTemplateContent(templateId, templateType || "policy");
        res.json(result);
      } catch (error: any) {
        logger.error("Error generating template content:", error);
        res.status(500).json({ error: error.message || "Failed to generate template content" });
      }
    },
  );

  // Bulk generate content for multiple templates
  app.post(
    "/api/template-library/documents/generate-bulk",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        let { templateIds, templateType, skipExisting = false } = req.body;

        // If no templateIds provided, get all template IDs
        if (!templateIds || templateIds.length === 0) {
          const { policyTemplates } = await import("../templateLibrary/policyTemplates");
          const { assessmentTemplates } = await import("../templateLibrary/assessmentTemplates");

          // Generate for policies by default, or both if "all"
          if (!templateType || templateType === "all") {
            templateIds = policyTemplates.map((t) => t.id);
            templateType = "policy";
          } else {
            templateIds =
              templateType === "policy"
                ? policyTemplates.map((t) => t.id)
                : assessmentTemplates.map((t) => t.id);
          }
        }

        // If skipExisting is true, filter out already-generated templates
        if (skipExisting) {
          const { listTemplateDocuments } = await import("../documents/templateContentGenerator");
          const existingDocs = await listTemplateDocuments({
            templateType: templateType || "policy",
          });
          const existingIds = new Set(existingDocs.map((d) => d.templateId));
          const originalCount = templateIds.length;
          templateIds = templateIds.filter((id: string) => !existingIds.has(id));
          logger.info(
            `[BulkGenerate] Skipping ${originalCount - templateIds.length} already-generated templates, ${templateIds.length} remaining`,
          );
        }

        if (templateIds.length === 0) {
          res.json({
            success: true,
            message: "All templates already generated",
            jobId: null,
            remaining: 0,
          });
          return;
        }

        const { generateBulkContent } = await import("../documents/templateContentGenerator");
        const result = await generateBulkContent(templateIds, templateType || "policy");
        res.json({ success: true, jobId: result.jobId, remaining: templateIds.length });
      } catch (error: any) {
        logger.error("Error starting bulk generation:", error);
        res.status(500).json({ error: error.message || "Failed to start bulk generation" });
      }
    },
  );

  // Get generation job status
  app.get(
    "/api/template-library/documents/jobs/:jobId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { jobId } = req.params;
        const { getGenerationJobStatus } = await import("../documents/templateContentGenerator");
        const job = await getGenerationJobStatus(jobId);
        if (!job) {
          res.status(404).json({ error: "Job not found" });
          return;
        }
        // Compute progress percentage and map to frontend expected fields
        const progress =
          job.totalTemplates > 0 ? (job.processedCount / job.totalTemplates) * 100 : 0;
        res.json({
          jobId: job.id.toString(),
          status: job.status,
          progress,
          totalTemplates: job.totalTemplates,
          completedTemplates: job.successCount,
          failedTemplates: job.failedCount,
          startedAt: job.startedAt,
          completedAt: job.completedAt,
        });
      } catch (error: any) {
        logger.error("Error fetching job status:", error);
        res.status(500).json({ error: "Failed to fetch job status" });
      }
    },
  );

  // List template documents with optional filters
  app.get(
    "/api/template-library/documents",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { status, templateType, templateId } = req.query;
        const { listTemplateDocuments } = await import("../documents/templateContentGenerator");
        const documents = await listTemplateDocuments({
          status: status as string | undefined,
          templateType: templateType as string | undefined,
          templateId: templateId as string | undefined,
        });
        res.json({ documents, count: documents.length });
      } catch (error: any) {
        logger.error("Error listing template documents:", error);
        res.status(500).json({ error: "Failed to list template documents" });
      }
    },
  );

  // Get a specific template document with sections
  app.get(
    "/api/template-library/documents/by-template/:templateId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const { getTemplateDocument } = await import("../documents/templateContentGenerator");
        const document = await getTemplateDocument(templateId);
        if (!document) {
          res.status(404).json({ error: "Document not found for this template" });
          return;
        }
        res.json(document);
      } catch (error: any) {
        logger.error("Error fetching template document:", error);
        res.status(500).json({ error: "Failed to fetch template document" });
      }
    },
  );

  // Get document by document ID
  app.get(
    "/api/template-library/documents/:documentId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId } = req.params;
        const { getTemplateDocumentById } = await import("../documents/templateContentGenerator");
        const document = await getTemplateDocumentById(documentId);
        if (!document) {
          res.status(404).json({ error: "Document not found" });
          return;
        }
        res.json(document);
      } catch (error: any) {
        logger.error("Error fetching document:", error);
        res.status(500).json({ error: "Failed to fetch document" });
      }
    },
  );

  // Update document status (for approval workflow)
  app.patch(
    "/api/template-library/documents/:documentId/status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId } = req.params;
        const { status, reviewNotes } = req.body;
        const user = (req as any).user;
        const { updateDocumentStatus } = await import("../documents/templateContentGenerator");
        const result = await updateDocumentStatus(
          documentId,
          status,
          reviewNotes,
          user?.claims?.sub,
        );
        res.json(result);
      } catch (error: any) {
        logger.error("Error updating document status:", error);
        res.status(500).json({ error: error.message || "Failed to update document status" });
      }
    },
  );

  // Bulk update document status (accept all / reject all)
  app.post(
    "/api/template-library/documents/bulk-status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { status, reviewNotes } = req.body;
        if (status !== "approved" && status !== "rejected") {
          return res.status(400).json({ error: "Status must be approved or rejected" });
        }
        const user = (req as any).user;
        const { bulkUpdateDocumentStatus } = await import("../documents/templateContentGenerator");
        const result = await bulkUpdateDocumentStatus(status, reviewNotes, user?.claims?.sub);
        res.json(result);
      } catch (error: any) {
        logger.error("Error in bulk status update:", error);
        res.status(500).json({ error: error.message || "Failed to bulk update status" });
      }
    },
  );

  // Regenerate a specific section
  app.post(
    "/api/template-library/documents/:documentId/sections/:sectionId/regenerate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId, sectionId } = req.params;
        const { regenerateSection } = await import("../documents/templateContentGenerator");
        const result = await regenerateSection(documentId, sectionId);
        res.json(result);
      } catch (error: any) {
        logger.error("Error regenerating section:", error);
        res.status(500).json({ error: error.message || "Failed to regenerate section" });
      }
    },
  );

  // Delete a template document
  app.delete(
    "/api/template-library/documents/:documentId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId } = req.params;
        const { deleteTemplateDocument } = await import("../documents/templateContentGenerator");
        const result = await deleteTemplateDocument(documentId);
        res.json(result);
      } catch (error: any) {
        logger.error("Error deleting document:", error);
        res.status(500).json({ error: error.message || "Failed to delete document" });
      }
    },
  );

  // Export document to DOCX or PDF
  app.get(
    "/api/template-library/documents/:documentId/export/:format",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId, format } = req.params;
        const user = (req as any).user;

        if (!["docx", "pdf"].includes(format)) {
          res.status(400).json({ error: "Invalid format. Use 'docx' or 'pdf'" });
          return;
        }

        const { exportDocument } = await import("../documents/templateDocumentExporter");
        const result = await exportDocument(
          documentId,
          format as "docx" | "pdf",
          undefined,
          user?.claims?.sub,
        );

        res.setHeader("Content-Type", result.mimeType);
        res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
        res.send(result.buffer);
      } catch (error: any) {
        logger.error("Error exporting document:", error);
        res.status(500).json({ error: error.message || "Failed to export document" });
      }
    },
  );

  // Audit trail for template documents
  app.get(
    "/api/template-library/documents/:documentId/audit-trail",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId } = req.params;
        const { getTemplateDocumentById } = await import("../documents/templateContentGenerator");
        const result = await getTemplateDocumentById(documentId);
        if (!result) {
          res.status(404).json({ error: "Document not found" });
          return;
        }
        const auditEvents: any[] = [];
        auditEvents.push({
          id: `audit-${documentId}-created`,
          action: "created",
          actor: result.document.createdBy || "System",
          timestamp: result.document.createdAt || new Date().toISOString(),
          details: `Document "${result.document.title}" was created`,
          metadata: { templateId: result.document.templateId, version: result.document.version },
        });
        if (result.document.status === "approved" || result.document.status === "published") {
          auditEvents.push({
            id: `audit-${documentId}-approved`,
            action: "approved",
            actor: result.document.approvedBy || "Admin",
            timestamp: result.document.approvedAt || new Date().toISOString(),
            details: "Document was approved for publication",
            metadata: { status: result.document.status },
          });
        }
        if (result.document.status === "published") {
          auditEvents.push({
            id: `audit-${documentId}-published`,
            action: "status_changed",
            actor: result.document.approvedBy || "Admin",
            timestamp:
              result.document.publishedAt || result.document.approvedAt || new Date().toISOString(),
            details: "Document status changed to published",
            metadata: { status: "published" },
          });
        }
        if (result.sections && result.sections.length > 0) {
          auditEvents.push({
            id: `audit-${documentId}-content`,
            action: "updated",
            actor: "AI Content Generator",
            timestamp:
              result.document.contentGeneratedAt ||
              result.document.createdAt ||
              new Date().toISOString(),
            details: `Generated ${result.sections.length} sections using GPT-4o`,
            metadata: { sectionCount: result.sections.length },
          });
        }
        auditEvents.sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        );
        res.json(auditEvents);
      } catch (error: any) {
        logger.error("Error fetching audit trail:", error);
        res.status(500).json({ error: error.message || "Failed to fetch audit trail" });
      }
    },
  );

  // ==================== TEMPLATE PUBLISHING TO CUSTOMERS ====================

  // GET /api/template-library/documents/approved - List all approved templates ready for deployment
  app.get(
    "/api/template-library/documents/approved",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { getAllTemplateDocuments } = await import("../documents/templateContentGenerator");
        const allDocuments = await getAllTemplateDocuments();
        const approved = allDocuments.filter((doc: any) => doc.status === "approved");
        res.json({ documents: approved, count: approved.length });
      } catch (error: any) {
        logger.error("Error fetching approved documents:", error);
        res.status(500).json({ error: error.message || "Failed to fetch approved documents" });
      }
    },
  );

  // GET /api/template-library/deployments - Get all customer policy deployments
  app.get(
    "/api/template-library/deployments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const deployments = await db
          .select()
          .from(customerPolicyDeployments)
          .orderBy(desc(customerPolicyDeployments.deployedAt))
          .limit(100);
        res.json({ deployments, count: deployments.length });
      } catch (error: any) {
        logger.error("Error fetching deployments:", error);
        res.status(500).json({ error: error.message || "Failed to fetch deployments" });
      }
    },
  );

  // GET /api/org-profiles/active - Get all active customer organizations for deployment targeting
  app.get("/api/org-profiles/active", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profiles = await db
        .select({
          id: orgProfiles.id,
          name: orgProfiles.name,
          companyName: orgProfiles.companyName,
          subscriptionTier: orgProfiles.subscriptionTier,
          industry: orgProfiles.industry,
          companySize: orgProfiles.companySize,
          status: orgProfiles.status,
        })
        .from(orgProfiles)
        .where(eq(orgProfiles.status, "active"))
        .orderBy(orgProfiles.companyName);
      res.json({ organizations: profiles, count: profiles.length });
    } catch (error: any) {
      logger.error("Error fetching active organizations:", error);
      res.status(500).json({ error: error.message || "Failed to fetch organizations" });
    }
  });

  // POST /api/template-library/documents/publish - Publish approved templates to customer policy libraries
  app.post(
    "/api/template-library/documents/publish",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const { templateDocumentIds, orgProfileIds, deploymentType = "manual" } = req.body;

        if (
          !templateDocumentIds ||
          !Array.isArray(templateDocumentIds) ||
          templateDocumentIds.length === 0
        ) {
          return res
            .status(400)
            .json({ error: "templateDocumentIds is required and must be a non-empty array" });
        }

        if (!orgProfileIds || !Array.isArray(orgProfileIds) || orgProfileIds.length === 0) {
          return res
            .status(400)
            .json({ error: "orgProfileIds is required and must be a non-empty array" });
        }

        const { getTemplateDocumentById } = await import("../documents/templateContentGenerator");

        const results: { success: any[]; failed: any[] } = { success: [], failed: [] };

        for (const templateDocId of templateDocumentIds) {
          const result = await getTemplateDocumentById(templateDocId);
          if (!result || result.document.status !== "approved") {
            results.failed.push({ templateDocId, error: "Template not found or not approved" });
            continue;
          }

          const { document: templateDoc, sections } = result;

          const fullContent = sections
            .map((s: any) => `## ${s.heading}\n\n${s.content}`)
            .join("\n\n");

          for (const orgProfileId of orgProfileIds) {
            try {
              const existing = await db
                .select()
                .from(customerPolicyDeployments)
                .where(
                  and(
                    eq(customerPolicyDeployments.templateDocumentId, templateDocId),
                    eq(customerPolicyDeployments.orgProfileId, orgProfileId),
                  ),
                )
                .limit(1);

              if (existing.length > 0) {
                results.failed.push({ templateDocId, orgProfileId, error: "Already deployed" });
                continue;
              }

              const [newPolicy] = await db
                .insert(policies)
                .values({
                  title: templateDoc.title,
                  type: templateDoc.templateType || "policy",
                  content: fullContent,
                  version: "1.0",
                  status: "draft",
                  category: templateDoc.category || "Privacy",
                  frameworks: templateDoc.framework ? [templateDoc.framework] : [],
                  owner: userId,
                  description: templateDoc.description,
                  orgProfileId: orgProfileId,
                })
                .returning();

              const [deployment] = await db
                .insert(customerPolicyDeployments)
                .values({
                  templateDocumentId: templateDocId,
                  orgProfileId: orgProfileId,
                  policyId: newPolicy.id,
                  deployedBy: userId,
                  deploymentType: deploymentType,
                  status: "active",
                  version: 1,
                })
                .returning();

              results.success.push({
                templateDocId,
                orgProfileId,
                policyId: newPolicy.id,
                deploymentId: deployment.id,
                title: templateDoc.title,
              });

              // Create notification for the customer organization
              await storage.createNotification({
                userId: orgProfileId, // Notification for the org
                title: "New Policy Published",
                message: `A new policy "${templateDoc.title}" has been published to your policy library.`,
                type: "template_published",
                relatedItemType: "policy",
                relatedItemId: newPolicy.id,
              });
            } catch (err: any) {
              results.failed.push({ templateDocId, orgProfileId, error: err.message });
            }
          }
        }

        res.json({
          message: `Published ${results.success.length} policies successfully`,
          successCount: results.success.length,
          failedCount: results.failed.length,
          results,
        });
      } catch (error: any) {
        logger.error("Error publishing templates:", error);
        res.status(500).json({ error: error.message || "Failed to publish templates" });
      }
    },
  );

  // POST /api/template-library/documents/unpublish - Bulk unpublish/revoke deployed templates
  app.post(
    "/api/template-library/documents/unpublish",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const { deploymentIds, reason = "Manual revocation" } = req.body;

        if (!deploymentIds || !Array.isArray(deploymentIds) || deploymentIds.length === 0) {
          return res
            .status(400)
            .json({ error: "deploymentIds is required and must be a non-empty array" });
        }

        const results: { success: any[]; failed: any[] } = { success: [], failed: [] };

        for (const deploymentId of deploymentIds) {
          try {
            const [existing] = await db
              .select()
              .from(customerPolicyDeployments)
              .where(eq(customerPolicyDeployments.id, deploymentId))
              .limit(1);

            if (!existing) {
              results.failed.push({ deploymentId, error: "Deployment not found" });
              continue;
            }

            if (existing.status === "revoked") {
              results.failed.push({ deploymentId, error: "Already revoked" });
              continue;
            }

            await db
              .update(customerPolicyDeployments)
              .set({
                status: "revoked",
                updatedAt: new Date(),
              })
              .where(eq(customerPolicyDeployments.id, deploymentId));

            await db.insert(portalActivityLogs).values({
              portalType: "internal",
              userId: userId,
              action: "template_unpublished",
              resource: "/template-library/documents",
              resourceId: deploymentId,
              metadata: {
                reason,
                templateDocumentId: existing.templateDocumentId,
                orgProfileId: existing.orgProfileId,
                revokedAt: new Date().toISOString(),
              },
            });

            results.success.push({
              deploymentId,
              templateDocumentId: existing.templateDocumentId,
              orgProfileId: existing.orgProfileId,
            });
          } catch (err: any) {
            results.failed.push({ deploymentId, error: err.message });
          }
        }

        res.json({
          message: `Unpublished ${results.success.length} deployments successfully`,
          successCount: results.success.length,
          failedCount: results.failed.length,
          results,
        });
      } catch (error: any) {
        logger.error("Error unpublishing templates:", error);
        res.status(500).json({ error: error.message || "Failed to unpublish templates" });
      }
    },
  );

  // GET /api/template-library/documents/deployments - Get all deployments with version tracking
  app.get(
    "/api/template-library/documents/deployments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { status, templateDocumentId, orgProfileId } = req.query;

        const conditions: any[] = [];

        if (status && typeof status === "string") {
          conditions.push(eq(customerPolicyDeployments.status, status));
        }
        if (templateDocumentId && typeof templateDocumentId === "string") {
          conditions.push(eq(customerPolicyDeployments.templateDocumentId, templateDocumentId));
        }
        if (orgProfileId && typeof orgProfileId === "string") {
          conditions.push(eq(customerPolicyDeployments.orgProfileId, orgProfileId));
        }

        const deployments =
          conditions.length > 0
            ? await db
                .select()
                .from(customerPolicyDeployments)
                .where(and(...conditions))
                .orderBy(desc(customerPolicyDeployments.deployedAt))
            : await db
                .select()
                .from(customerPolicyDeployments)
                .orderBy(desc(customerPolicyDeployments.deployedAt));

        res.json({ deployments, count: deployments.length });
      } catch (error: any) {
        logger.error("Error fetching deployments:", error);
        res.status(500).json({ error: error.message || "Failed to fetch deployments" });
      }
    },
  );

  // AI Control Suggestions API
  app.post("/api/controls/suggest", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { content, title, preferredFrameworks } = req.body;
      const { suggestControlsForDocument } = await import("../ai/aiControlSuggestions");
      const result = await suggestControlsForDocument(content, title, preferredFrameworks);
      res.json(result);
    } catch (error: any) {
      logger.error("Error suggesting controls:", error);
      res.status(500).json({ error: error.message || "Failed to suggest controls" });
    }
  });

  // POST /api/controls/create-from-suggestion - Create enterprise control from AI suggestion
  app.post(
    "/api/controls/create-from-suggestion",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile not found" });
        }

        const { controlSuggestion, customControlId, additionalGuidance, assignOwner } = req.body;

        if (!controlSuggestion || !controlSuggestion.control) {
          return res.status(400).json({ error: "Control suggestion is required" });
        }

        const { control, confidence, relevanceReason, framework } = controlSuggestion;

        // Generate control ID if not provided
        const controlId = customControlId || `CTRL-AI-${Date.now()}`;

        // Create enterprise control from AI suggestion
        const enterpriseControl = await storage.createEnterpriseControl({
          orgProfileId,
          controlId,
          controlName: control.name,
          controlDescription: control.description || control.objective,
          controlCategory: control.category,
          controlObjective: control.objective,
          implementationGuidance: additionalGuidance || control.description,
          regulatoryMappings: [
            {
              regulation: framework,
              article: control.ref || control.id,
              requirement: control.name,
              coverageLevel: confidence >= 0.8 ? "full" : "partial",
            },
          ],
          isoMappings: framework.startsWith("ISO")
            ? [
                {
                  framework: framework,
                  controlRef: control.ref || control.id,
                  controlName: control.name,
                },
              ]
            : [],
          implementationStatus: "not_started",
          controlOwner: assignOwner || user?.claims?.sub,
        });

        // Log audit event
        await logAuditEvent(
          req,
          "CREATE",
          "enterprise_control",
          enterpriseControl.id,
          `Created control "${control.name}" from AI suggestion (confidence: ${(confidence * 100).toFixed(0)}%)`,
        );

        res.status(201).json({
          success: true,
          control: enterpriseControl,
          aiMetadata: {
            sourceFramework: framework,
            confidence,
            relevanceReason,
            generatedFrom: "AI Control Suggestions",
          },
          message: `Control "${control.name}" created successfully`,
        });
      } catch (error: any) {
        logger.error("Error creating control from suggestion:", error);
        res.status(500).json({ error: error.message || "Failed to create control" });
      }
    }),
  );

  // POST /api/controls/create-bulk-from-suggestions - Create multiple controls from AI suggestions
  app.post(
    "/api/controls/create-bulk-from-suggestions",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile not found" });
        }

        const { controlSuggestions, assignOwner } = req.body;

        if (
          !controlSuggestions ||
          !Array.isArray(controlSuggestions) ||
          controlSuggestions.length === 0
        ) {
          return res.status(400).json({ error: "Control suggestions array is required" });
        }

        const createdControls = [];
        const errors = [];

        for (const suggestion of controlSuggestions) {
          try {
            const { control, confidence, relevanceReason, framework } = suggestion;
            const controlId = `CTRL-AI-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

            const enterpriseControl = await storage.createEnterpriseControl({
              orgProfileId,
              controlId,
              controlName: control.name,
              controlDescription: control.description || control.objective,
              controlCategory: control.category,
              controlObjective: control.objective,
              implementationGuidance: control.description,
              regulatoryMappings: [
                {
                  regulation: framework,
                  article: control.ref || control.id,
                  requirement: control.name,
                  coverageLevel: confidence >= 0.8 ? "full" : "partial",
                },
              ],
              isoMappings: framework.startsWith("ISO")
                ? [
                    {
                      framework: framework,
                      controlRef: control.ref || control.id,
                      controlName: control.name,
                    },
                  ]
                : [],
              implementationStatus: "not_started",
              controlOwner: assignOwner || user?.claims?.sub,
            });

            createdControls.push({
              control: enterpriseControl,
              aiMetadata: { sourceFramework: framework, confidence, relevanceReason },
            });

            await logAuditEvent(
              req,
              "CREATE",
              "enterprise_control",
              enterpriseControl.id,
              `Bulk created control "${control.name}" from AI suggestion`,
            );
          } catch (error: any) {
            errors.push({
              controlName: suggestion.control?.name || "Unknown",
              error: error.message,
            });
          }
        }

        res.status(201).json({
          success: true,
          createdCount: createdControls.length,
          errorCount: errors.length,
          controls: createdControls,
          errors: errors.length > 0 ? errors : undefined,
          message: `Successfully created ${createdControls.length} of ${controlSuggestions.length} controls`,
        });
      } catch (error: any) {
        logger.error("Error bulk creating controls:", error);
        res.status(500).json({ error: error.message || "Failed to bulk create controls" });
      }
    }),
  );

  app.get(
    "/api/template-library/documents/:documentId/control-suggestions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { documentId } = req.params;
        const { getTemplateDocumentById } = await import("../documents/templateContentGenerator");
        const document = await getTemplateDocumentById(documentId);

        if (!document) {
          res.status(404).json({ error: "Document not found" });
          return;
        }

        // Combine section content for analysis
        const fullContent = document.sections
          .map((s: any) => `${s.heading}\n${s.content}`)
          .join("\n\n");
        const { suggestControlsForDocument } = await import("../ai/aiControlSuggestions");
        const result = await suggestControlsForDocument(fullContent, document.document.title);
        res.json(result);
      } catch (error: any) {
        logger.error("Error getting document control suggestions:", error);
        res.status(500).json({ error: error.message || "Failed to get control suggestions" });
      }
    },
  );
  // POST /api/template-library/integrity/validate - Validate template references and auto-generate missing ones
  app.post(
    "/api/template-library/integrity/validate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { validateTemplateIntegrity } =
          await import("../documents/templateIntegrityValidator");
        const report = await validateTemplateIntegrity();
        res.json({
          success: true,
          report,
        });
      } catch (error: any) {
        logger.error("Error validating template integrity:", error);
        res.status(500).json({ error: error.message || "Failed to validate template integrity" });
      }
    },
  );

  // POST /api/template-library/integrity/fix - Validate and auto-generate missing templates
  app.post(
    "/api/template-library/integrity/fix",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { runIntegrityCheckAndFix } = await import("../documents/templateIntegrityValidator");
        const report = await runIntegrityCheckAndFix();
        res.json({
          success: true,
          report,
        });
      } catch (error: any) {
        logger.error("Error fixing template integrity:", error);
        res.status(500).json({ error: error.message || "Failed to fix template integrity" });
      }
    },
  );

  // POST /api/template-library/integrity/generate-missing - Generate a specific missing template
  app.post(
    "/api/template-library/integrity/generate-missing",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { missingRefId, sourceTemplateId, sourceTemplateName } = req.body;

        if (!missingRefId) {
          res.status(400).json({ error: "Missing required field: missingRefId" });
          return;
        }

        // Use generateSingleMissingTemplate which adds to in-memory array and triggers content generation
        const { generateSingleMissingTemplate } =
          await import("../documents/templateIntegrityValidator");

        const generatedTemplate = await generateSingleMissingTemplate(
          missingRefId,
          sourceTemplateId,
          sourceTemplateName,
        );

        if (generatedTemplate) {
          res.json({
            success: true,
            template: generatedTemplate,
            message: `Generated template: ${generatedTemplate.name}`,
          });
        } else {
          res.status(500).json({ error: "Failed to generate template" });
        }
      } catch (error: any) {
        logger.error("Error generating missing template:", error);
        res.status(500).json({ error: error.message || "Failed to generate missing template" });
      }
    },
  );

  // ─── Policy ↔ Control Mappings ─────────────────────────────────────────────

  // GET /api/policies/:id/controls — list controls linked to a policy
  app.get("/api/policies/:id/controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId =
        (req.user as any)?.orgProfileId || (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "Organization profile ID required" });
      const mappings = await getPolicyControls(orgProfileId, req.params.id);
      res.json(mappings);
    } catch (error: any) {
      logger.error("[PolicyControls] Failed to get policy controls:", error);
      res.status(500).json({ error: "Failed to fetch policy controls" });
    }
  });

  // POST /api/policies/:id/controls — link a control to a policy
  app.post("/api/policies/:id/controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId =
        (req.user as any)?.orgProfileId || (req.user as any)?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) return res.status(403).json({ error: "Organization profile ID required" });
      const { controlId, mappingType, notes } = req.body;
      if (!controlId) return res.status(400).json({ error: "controlId is required" });
      const createdBy = (req.user as any)?.claims?.sub;
      const mapping = await linkPolicyToControl(
        orgProfileId,
        req.params.id,
        controlId,
        mappingType,
        notes,
        createdBy,
      );
      res.status(201).json(mapping);
    } catch (error: any) {
      logger.error("[PolicyControls] Failed to link policy to control:", error);
      res.status(500).json({ error: "Failed to link policy to control" });
    }
  });

  // DELETE /api/policies/:id/controls/:controlId — unlink a control from a policy
  app.delete(
    "/api/policies/:id/controls/:controlId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req.user as any)?.orgProfileId || (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId)
          return res.status(403).json({ error: "Organization profile ID required" });
        await unlinkPolicyFromControl(orgProfileId, req.params.id, req.params.controlId);
        res.json({ success: true });
      } catch (error: any) {
        logger.error("[PolicyControls] Failed to unlink policy from control:", error);
        res.status(500).json({ error: "Failed to unlink policy from control" });
      }
    },
  );

  // GET /api/controls/:controlId/policies — list policies linked to a control
  app.get(
    "/api/controls/:controlId/policies",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId =
          (req.user as any)?.orgProfileId || (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId)
          return res.status(403).json({ error: "Organization profile ID required" });
        const mappings = await getControlPolicies(orgProfileId, req.params.controlId);
        res.json(mappings);
      } catch (error: any) {
        logger.error("[PolicyControls] Failed to get control policies:", error);
        res.status(500).json({ error: "Failed to fetch control policies" });
      }
    },
  );

  // ============================================
  // Policy Acknowledgment Routes
  // ============================================

  // POST /api/policies/:id/acknowledge — record that the current user acknowledged this policy version
  app.post(
    "/api/policies/:id/acknowledge",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const userId = (req.user as any)?.id || (req.user as any)?.claims?.sub;
        const orgProfileId =
          (req.user as any)?.orgProfileId || (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!userId) return res.status(401).json({ error: "Authentication required" });

        const policyId = req.params.id;
        // Verify policy exists
        const [policy] = await db
          .select({ id: policiesTable.id, version: policiesTable.version })
          .from(policiesTable)
          .where(eq(policiesTable.id, policyId))
          .limit(1);
        if (!policy) return res.status(404).json({ error: "Policy not found" });

        const policyVersion = policy.version ?? "1.0";

        // Insert — ignore duplicate (same user + policy + version)
        const [existing] = await db
          .select({ id: policyAcknowledgments.id })
          .from(policyAcknowledgments)
          .where(
            and(
              eq(policyAcknowledgments.policyId, policyId),
              eq(policyAcknowledgments.userId, userId),
              eq(policyAcknowledgments.policyVersion, policyVersion),
            ),
          )
          .limit(1);

        if (existing) {
          return res.json({ acknowledged: true, duplicate: true, id: existing.id });
        }

        const [ack] = await db
          .insert(policyAcknowledgments)
          .values({
            policyId,
            userId,
            orgProfileId: orgProfileId ?? null,
            policyVersion,
            ipAddress: req.ip ?? null,
            userAgent: req.headers["user-agent"] ?? null,
          })
          .returning();

        auditLog(req, "policy_acknowledged", { policyId, policyVersion });
        logger.info(`[PolicyAck] User ${userId} acknowledged policy ${policyId} v${policyVersion}`);
        res
          .status(201)
          .json({ acknowledged: true, id: ack.id, acknowledgedAt: ack.acknowledgedAt });
      } catch (error: any) {
        logger.error("[PolicyAck] Failed to record acknowledgment:", error);
        res.status(500).json({ error: "Failed to record acknowledgment" });
      }
    },
  );

  // GET /api/policies/:id/acknowledgments — list all users who have acknowledged this policy
  app.get(
    "/api/policies/:id/acknowledgments",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const policyId = req.params.id;
        const [policy] = await db
          .select({ id: policiesTable.id })
          .from(policiesTable)
          .where(eq(policiesTable.id, policyId))
          .limit(1);
        if (!policy) return res.status(404).json({ error: "Policy not found" });

        const acks = await db
          .select()
          .from(policyAcknowledgments)
          .where(eq(policyAcknowledgments.policyId, policyId))
          .orderBy(desc(policyAcknowledgments.acknowledgedAt));

        res.json(acks);
      } catch (error: any) {
        logger.error("[PolicyAck] Failed to fetch acknowledgments:", error);
        res.status(500).json({ error: "Failed to fetch acknowledgments" });
      }
    }),
  );
}
