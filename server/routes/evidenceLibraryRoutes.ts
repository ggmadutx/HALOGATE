import type { Express, Request, Response } from "express";
import {
  isAuthenticated,
  auditReadSide,
  requireRole,
  requirePlatformRole,
  validateBody,
} from "./shared/middleware";
import { logAuditEvent, createRegulatoryAlertNotifications } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { cache } from "../lib/cache";
import { db } from "../db";
import { z } from "zod";
import { eq, and, or, desc, ne, count } from "drizzle-orm";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";
import { auditLogger } from "../logging/auditLogger";
import { getTenantContext } from "../lib/asyncTenantContext";
import { awsSESService } from "../services/awsSESService";
import OpenAI from "openai";
import * as path from "path";
import * as crypto from "crypto";
import { Document } from "docx";
import {
  dataInventorySeedData,
  dsarResponseTemplatesSeedData,
  trainingModulesSeedData,
  regulatoryUpdatesSeedData,
  complianceArtifactsSeedData,
  privacyControlsSeedData,
} from "../seeds/enterpriseSeedData";
import { seedSupportTicketsOnStartup } from "../seeds/helpdeskSeedData";
import { seedRegulatoryUpdatesOnStartup } from "../seeds/regulatoryUpdatesSeed";
import {
  insertEvidenceItemSchema,
  insertEvidenceControlLinkSchema,
  insertEvidenceRequirementSchema,
  insertBlockchainCustomerConnectionSchema,
  insertDataInventorySchema,
  insertJourneyProgressSchema,
  insertJourneyStepCompletionSchema,
} from "@shared/schema";
import { insertPartnerQbrTemplateSchema } from "@shared/schema";
import {
  blockchainCustomerConnections,
  blockchainConnectionEvents,
  blockchainConnectionAuditLog,
} from "@shared/schema";
import { partnerQbrTemplates, partnerQbrReports } from "@shared/schema";

export function registerEvidenceLibraryRoutes(app: Express) {
  // ===== Evidence Library Routes =====

  // GET /api/evidence-library/items - Get all evidence items
  app.get(
    "/api/evidence-library/items",
    isAuthenticated,
    auditReadSide("EVIDENCE_LIBRARY"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const raw = await storage.getEvidenceItems(dbUser?.orgProfileId || undefined);

        // Attach computed expiryStatus to every item
        const now = new Date();
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const items = raw.map((item: any) => {
          let expiryStatus: string;
          if (!item.expirationDate) {
            expiryStatus = "no_expiry";
          } else {
            const exp = new Date(item.expirationDate);
            if (exp < now) {
              expiryStatus = "expired";
            } else if (exp <= sevenDaysFromNow) {
              expiryStatus = "critical";
            } else if (exp <= thirtyDaysFromNow) {
              expiryStatus = "expiring_soon";
            } else {
              expiryStatus = "ok";
            }
          }
          return { ...item, expiryStatus };
        });

        // Server-side filters — supports single or comma-separated values
        const expiryStatusParam = req.query.expiryStatus as string | undefined;
        const documentTypeParam = req.query.documentType as string | undefined;
        const statusParam = req.query.status as string | undefined;

        let filtered = items;
        if (expiryStatusParam) {
          const allowed = expiryStatusParam.split(",").map((s) => s.trim());
          filtered = filtered.filter((item) => allowed.includes((item as any).expiryStatus));
        }
        if (documentTypeParam) {
          const allowed = documentTypeParam.split(",").map((s) => s.trim());
          filtered = filtered.filter((item) => allowed.includes((item as any).documentType));
        }
        if (statusParam) {
          const allowed = statusParam.split(",").map((s) => s.trim());
          filtered = filtered.filter((item) => allowed.includes((item as any).status));
        }

        if (req.query.page !== undefined) {
          const page = Math.max(1, parseInt(req.query.page as string) || 1);
          const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
          const { paginatedItems, totalCount } = paginateArray(filtered, page, limit);
          return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
        }
        res.json(filtered);
      } catch (error) {
        logger.error("Error fetching evidence items:", error);
        res.status(500).json({ error: "Failed to fetch evidence items" });
      }
    },
  );

  // POST /api/evidence-library/items - Create evidence item
  app.post(
    "/api/evidence-library/items",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "analyst"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const item = await storage.createEvidenceItem({
          ...req.body,
          orgProfileId: dbUser?.orgProfileId || null,
          uploadedBy: user?.claims?.sub || null,
        });
        await logAuditEvent(req, "CREATE", "evidence_item", item.id, `Created: ${item.title}`);
        res.status(201).json(item);
      } catch (error) {
        logger.error("Error creating evidence item:", error);
        res.status(500).json({ error: "Failed to create evidence item" });
      }
    },
  );

  // GET /api/evidence-library/items/:id - Get specific evidence item
  app.get(
    "/api/evidence-library/items/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const item = await storage.getEvidenceItem(req.params.id);
        if (!item) {
          return res.status(404).json({ error: "Evidence item not found" });
        }
        const userOrgProfileId = getSecureOrgProfileId(req);
        if (item.orgProfileId && userOrgProfileId && item.orgProfileId !== userOrgProfileId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const now = new Date();
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        let expiryStatus: string;
        if (!(item as any).expirationDate) {
          expiryStatus = "no_expiry";
        } else {
          const exp = new Date((item as any).expirationDate);
          if (exp < now) expiryStatus = "expired";
          else if (exp <= sevenDaysFromNow) expiryStatus = "critical";
          else if (exp <= thirtyDaysFromNow) expiryStatus = "expiring_soon";
          else expiryStatus = "ok";
        }
        res.json({ ...item, expiryStatus });
      } catch (error) {
        logger.error("Error fetching evidence item:", error);
        res.status(500).json({ error: "Failed to fetch evidence item" });
      }
    },
  );

  // PATCH /api/evidence-library/items/:id - Update evidence item
  app.patch(
    "/api/evidence-library/items/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "analyst"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getEvidenceItem(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Evidence item not found" });
        }
        const userOrgProfileId = getSecureOrgProfileId(req);
        if (
          existing.orgProfileId &&
          userOrgProfileId &&
          existing.orgProfileId !== userOrgProfileId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }
        const item = await storage.updateEvidenceItem(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "evidence_item",
          req.params.id,
          `Updated: ${req.body.title || existing.title}`,
        );
        res.json(item);
      } catch (error) {
        logger.error("Error updating evidence item:", error);
        res.status(500).json({ error: "Failed to update evidence item" });
      }
    },
  );

  // DELETE /api/evidence-library/items/:id - Delete evidence item
  app.delete(
    "/api/evidence-library/items/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getEvidenceItem(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Evidence item not found" });
        }
        const userOrgProfileId = getSecureOrgProfileId(req);
        if (
          existing.orgProfileId &&
          userOrgProfileId &&
          existing.orgProfileId !== userOrgProfileId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }
        await storage.deleteEvidenceItem(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "evidence_item",
          req.params.id,
          `Deleted: ${existing.title}`,
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting evidence item:", error);
        res.status(500).json({ error: "Failed to delete evidence item" });
      }
    },
  );

  // GET /api/evidence-library/items/:id/links - Get control links for evidence item
  app.get(
    "/api/evidence-library/items/:id/links",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const links = await storage.getEvidenceControlLinks(req.params.id);
        res.json(links);
      } catch (error) {
        logger.error("Error fetching evidence links:", error);
        res.status(500).json({ error: "Failed to fetch evidence links" });
      }
    },
  );

  // POST /api/evidence-library/items/:id/links - Create control link for evidence item
  app.post(
    "/api/evidence-library/items/:id/links",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin", "analyst"),
    async (req: Request, res: Response) => {
      try {
        const evidence = await storage.getEvidenceItem(req.params.id);
        if (!evidence) {
          return res.status(404).json({ error: "Evidence item not found" });
        }
        const user = req.user as any;
        const link = await storage.createEvidenceControlLink({
          ...req.body,
          evidenceId: req.params.id,
          linkedBy: user?.claims?.sub || null,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "evidence_control_link",
          link.id,
          `Linked evidence to control: ${req.body.controlId}`,
        );

        // Cache invalidation: Clear evidence library cache for this control
        const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
        if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
        const { invalidateEvidenceLibraryCaches } = await import("../lib/cache-invalidation");
        await invalidateEvidenceLibraryCaches(req.body.controlId, orgProfileId);

        res.status(201).json(link);
      } catch (error) {
        logger.error("Error creating evidence link:", error);
        res.status(500).json({ error: "Failed to create evidence link" });
      }
    },
  );

  // DELETE /api/evidence-library/items/:evidenceId/links/:id - Delete control link
  app.delete(
    "/api/evidence-library/items/:evidenceId/links/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        // Get the link before deleting to know which control cache to invalidate
        const link = await storage.getEvidenceControlLink(req.params.id);
        const evidence = await storage.getEvidenceItem(req.params.evidenceId);

        await storage.deleteEvidenceControlLink(req.params.id);
        await logAuditEvent(req, "DELETE", "evidence_control_link", req.params.id, "Link removed");

        // Cache invalidation: Clear evidence library cache for this control
        if (link && evidence) {
          const user = req.user as any;
          const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
          if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
          const { invalidateEvidenceLibraryCaches } = await import("../lib/cache-invalidation");
          await invalidateEvidenceLibraryCaches(link.controlId, orgProfileId);
        }

        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting evidence link:", error);
        res.status(500).json({ error: "Failed to delete evidence link" });
      }
    },
  );

  // GET /api/evidence-library/controls/:controlId/evidence - Get evidence for a control
  // Sprint 3.3 Day 1: Optimized to eliminate N+1 query pattern (was 1+N queries, now 1 query with JOIN)
  // Sprint 3.3 Day 3: Added caching for evidence library
  app.get(
    "/api/evidence-library/controls/:controlId/evidence",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
        if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
        const cacheKey = `evidence-library:control:${req.params.controlId}:${orgProfileId}`;

        // Try to get from cache
        const cached = await cache.get(cacheKey);
        if (cached) {
          return res.json(cached);
        }

        // Cache miss - fetch from database using optimized method that JOINs evidence_control_links with evidence_items
        const evidenceWithLinks = await storage.getEvidenceWithControlLinks(
          req.params.controlId,
          orgProfileId,
        );

        // Store in cache (10 minute TTL - evidence changes moderately)
        await cache.set(cacheKey, evidenceWithLinks, { ttl: 600 });

        res.json(evidenceWithLinks);
      } catch (error) {
        logger.error("Error fetching evidence for control:", error);
        res.status(500).json({ error: "Failed to fetch evidence for control" });
      }
    },
  );

  // GET /api/evidence-library/requirements - Get all evidence requirements
  app.get(
    "/api/evidence-library/requirements",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const requirements = await storage.getEvidenceRequirements(
          dbUser?.orgProfileId || undefined,
        );
        res.json(requirements);
      } catch (error) {
        logger.error("Error fetching evidence requirements:", error);
        res.status(500).json({ error: "Failed to fetch evidence requirements" });
      }
    },
  );

  // POST /api/evidence-library/requirements - Create evidence requirement
  app.post(
    "/api/evidence-library/requirements",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const requirement = await storage.createEvidenceRequirement({
          ...req.body,
          orgProfileId: dbUser?.orgProfileId || null,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "evidence_requirement",
          requirement.id,
          `Created: ${requirement.requirementCode}`,
        );
        res.status(201).json(requirement);
      } catch (error) {
        logger.error("Error creating evidence requirement:", error);
        res.status(500).json({ error: "Failed to create evidence requirement" });
      }
    },
  );

  // PUT /api/evidence-library/requirements/:id - Update evidence requirement
  app.put(
    "/api/evidence-library/requirements/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getEvidenceRequirement(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Evidence requirement not found" });
        }
        const requirement = await storage.updateEvidenceRequirement(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "evidence_requirement",
          req.params.id,
          `Updated: ${req.body.requirementCode || existing.requirementCode}`,
        );
        res.json(requirement);
      } catch (error) {
        logger.error("Error updating evidence requirement:", error);
        res.status(500).json({ error: "Failed to update evidence requirement" });
      }
    },
  );

  // =====================================================
  // EVIDENCE INTEGRITY & CRYPTOGRAPHIC ATTESTATION
  // =====================================================

  app.post(
    "/api/evidence-library/items/:id/attest",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { evidenceIntegrityService } = await import("../services/evidenceIntegrity");
        const network = req.body?.network;
        const result = await evidenceIntegrityService.attestEvidence(
          req.params.id,
          orgProfileId,
          network,
        );
        await logAuditEvent(
          req,
          "ATTEST",
          "evidence_item",
          req.params.id,
          `Attested evidence on ${result.network || "local"}`,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error attesting evidence:", error);
        res.status(500).json({ error: "Failed to attest evidence" });
      }
    },
  );

  app.post(
    "/api/evidence-library/items/:id/verify",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { evidenceIntegrityService } = await import("../services/evidenceIntegrity");
        const result = await evidenceIntegrityService.verifyEvidence(req.params.id, orgProfileId);
        res.json(result);
      } catch (error) {
        logger.error("Error verifying evidence:", error);
        res.status(500).json({ error: "Failed to verify evidence" });
      }
    },
  );

  app.post(
    "/api/evidence-library/batch-attest",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { evidenceIds, network } = req.body;
        if (!Array.isArray(evidenceIds) || evidenceIds.length === 0) {
          return res.status(400).json({ error: "evidenceIds array is required" });
        }
        const { evidenceIntegrityService } = await import("../services/evidenceIntegrity");
        const result = await evidenceIntegrityService.batchAttest(
          orgProfileId,
          evidenceIds,
          network,
        );
        await logAuditEvent(
          req,
          "BATCH_ATTEST",
          "evidence_items",
          evidenceIds.join(","),
          `Batch attested ${result.count} items`,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error batch attesting evidence:", error);
        res.status(500).json({ error: "Failed to batch attest evidence" });
      }
    },
  );

  app.get(
    "/api/evidence-library/attestation-stats",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { evidenceIntegrityService } = await import("../services/evidenceIntegrity");
        const stats = await evidenceIntegrityService.getAttestationStats(orgProfileId);
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching attestation stats:", error);
        res.status(500).json({ error: "Failed to fetch attestation stats" });
      }
    },
  );

  app.get(
    "/api/evidence-library/integrity-manifest",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { evidenceIntegrityService } = await import("../services/evidenceIntegrity");
        const evidenceIds = req.query.ids ? String(req.query.ids).split(",") : undefined;
        const manifest = await evidenceIntegrityService.generateIntegrityManifest(
          orgProfileId,
          evidenceIds,
        );
        res.json(manifest);
      } catch (error) {
        logger.error("Error generating integrity manifest:", error);
        res.status(500).json({ error: "Failed to generate integrity manifest" });
      }
    },
  );

  // POST /api/evidence-library/seed - Auto-seed evidence items and requirements for new orgs
  app.post("/api/evidence-library/seed", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || null;

      const existingItems = await storage.getEvidenceItems(orgProfileId || undefined);
      if (existingItems.length > 0) {
        return res.json({
          seeded: false,
          message: "Evidence items already exist",
          itemCount: existingItems.length,
        });
      }

      const seedItems = [
        {
          title: "Information Security Policy",
          description:
            "Organization-wide information security policy covering access controls, data protection, and incident response procedures.",
          documentType: "policy" as const,
          status: "active" as const,
          tags: ["security", "policy", "iso27001", "soc2"],
        },
        {
          title: "Access Control Procedure",
          description:
            "Detailed procedures for granting, reviewing, and revoking user access to systems and data.",
          documentType: "procedure" as const,
          status: "active" as const,
          tags: ["access-control", "procedure", "soc2"],
        },
        {
          title: "Annual Risk Assessment Report",
          description:
            "Comprehensive risk assessment covering all business-critical systems and data processing activities.",
          documentType: "audit_report" as const,
          status: "active" as const,
          tags: ["risk", "assessment", "annual"],
        },
        {
          title: "Employee Security Training Records",
          description: "Training completion records for annual security awareness program.",
          documentType: "training_record" as const,
          status: "active" as const,
          tags: ["training", "security", "awareness"],
        },
        {
          title: "SOC 2 Type II Certificate",
          description: "SOC 2 Type II audit report and certificate from independent auditor.",
          documentType: "certificate" as const,
          status: "active" as const,
          tags: ["soc2", "certificate", "audit"],
        },
        {
          title: "Data Processing Agreement Template",
          description: "Standard data processing agreement template for third-party vendors.",
          documentType: "contract" as const,
          status: "active" as const,
          tags: ["dpa", "gdpr", "vendor"],
        },
        {
          title: "Firewall Configuration Screenshot",
          description:
            "Network firewall rules and configuration screenshot from production environment.",
          documentType: "screenshot" as const,
          status: "active" as const,
          tags: ["network", "firewall", "screenshot"],
        },
        {
          title: "Vulnerability Scan Results",
          description: "Quarterly vulnerability scan results for all production systems.",
          documentType: "assessment" as const,
          status: "active" as const,
          tags: ["vulnerability", "scan", "quarterly"],
        },
        {
          title: "Audit Log Export - Q4",
          description:
            "System audit log export covering user authentication and data access events.",
          documentType: "log" as const,
          status: "active" as const,
          tags: ["audit-log", "authentication", "quarterly"],
        },
        {
          title: "Business Continuity Plan",
          description:
            "Business continuity and disaster recovery plan with recovery time objectives.",
          documentType: "policy" as const,
          status: "active" as const,
          tags: ["bcp", "disaster-recovery", "continuity"],
        },
        {
          title: "Encryption Key Management Policy",
          description:
            "Policy governing the lifecycle of encryption keys including generation, rotation, and destruction.",
          documentType: "policy" as const,
          status: "active" as const,
          tags: ["encryption", "key-management", "security"],
        },
        {
          title: "Incident Response Playbook",
          description:
            "Step-by-step incident response procedures for security events and data breaches.",
          documentType: "procedure" as const,
          status: "active" as const,
          tags: ["incident-response", "security", "breach"],
        },
      ];

      const createdItems = [];
      for (const item of seedItems) {
        const created = await storage.createEvidenceItem({
          ...item,
          orgProfileId,
          uploadedBy: user?.claims?.sub || null,
        });
        createdItems.push(created);
      }

      const existingReqs = await storage.getEvidenceRequirements(orgProfileId || undefined);
      let reqsSeeded = 0;
      if (existingReqs.length === 0) {
        const seedReqs = [
          {
            regulation: "SOC 2",
            requirementCode: "CC1.1",
            requirementDescription: "Demonstrates Commitment to Integrity and Ethical Values",
            evidenceCategory: "policy",
            frequency: "annual" as const,
            status: "compliant" as const,
          },
          {
            regulation: "SOC 2",
            requirementCode: "CC6.1",
            requirementDescription: "Logical Access Security Controls",
            evidenceCategory: "screenshot",
            frequency: "quarterly" as const,
            status: "compliant" as const,
          },
          {
            regulation: "SOC 2",
            requirementCode: "CC7.2",
            requirementDescription: "Security Incident Response Procedures",
            evidenceCategory: "procedure",
            frequency: "annual" as const,
            status: "due_soon" as const,
          },
          {
            regulation: "ISO 27001",
            requirementCode: "A.5.1",
            requirementDescription: "Information Security Policy",
            evidenceCategory: "policy",
            frequency: "annual" as const,
            status: "compliant" as const,
          },
          {
            regulation: "ISO 27001",
            requirementCode: "A.5.15",
            requirementDescription: "Access Control Policy",
            evidenceCategory: "policy",
            frequency: "annual" as const,
            status: "not_started" as const,
          },
          {
            regulation: "GDPR",
            requirementCode: "Art.30",
            requirementDescription: "Records of Processing Activities",
            evidenceCategory: "document",
            frequency: "annual" as const,
            status: "due_soon" as const,
          },
          {
            regulation: "GDPR",
            requirementCode: "Art.32",
            requirementDescription: "Security of Processing",
            evidenceCategory: "assessment",
            frequency: "annual" as const,
            status: "compliant" as const,
          },
          {
            regulation: "HIPAA",
            requirementCode: "164.308(a)(1)",
            requirementDescription: "Security Management Process",
            evidenceCategory: "policy",
            frequency: "annual" as const,
            status: "not_started" as const,
          },
        ];

        for (const req of seedReqs) {
          const now = new Date();
          const nextDueDate = new Date(
            now.getTime() + (req.frequency === "quarterly" ? 90 : 365) * 24 * 60 * 60 * 1000,
          );
          await storage.createEvidenceRequirement({
            ...req,
            orgProfileId,
            nextDueDate,
            lastCollectedDate:
              req.status === "compliant"
                ? new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
                : null,
          });
          reqsSeeded++;
        }
      }

      await logAuditEvent(
        req,
        "CREATE",
        "evidence_library",
        "seed",
        `Seeded ${createdItems.length} evidence items, ${reqsSeeded} requirements`,
      );
      res.json({ seeded: true, itemCount: createdItems.length, requirementCount: reqsSeeded });
    } catch (error) {
      logger.error("Error seeding evidence library:", error);
      res.status(500).json({ error: "Failed to seed evidence library" });
    }
  });

  // DATA INVENTORY ENDPOINTS
  // ==========================================

  // GET /api/data-inventory - Get all data inventory items
  // Sprint 3.3: Added caching for data inventory list
  app.get("/api/data-inventory", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
      if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
      const cacheKey = `data-inventory:list:${orgProfileId}`;

      // Try to get from cache
      const cached = await cache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      // Cache miss - fetch from database
      const items = await storage.getDataInventory();

      // Store in cache (10 minute TTL - data inventory changes infrequently)
      await cache.set(cacheKey, items, { ttl: 600 });

      res.json(items);
    } catch (error) {
      logger.error("Error fetching data inventory:", error);
      res.status(500).json({ error: "Failed to fetch data inventory" });
    }
  });

  // GET /api/data-inventory/:id - Get specific data inventory item
  app.get("/api/data-inventory/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const item = await storage.getDataInventoryItem(id);
      if (!item) {
        return res.status(404).json({ error: "Data inventory item not found" });
      }
      res.json(item);
    } catch (error) {
      logger.error("Error fetching data inventory item:", error);
      res.status(500).json({ error: "Failed to fetch data inventory item" });
    }
  });

  // POST /api/data-inventory - Create data inventory item
  app.post(
    "/api/data-inventory",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    async (req: Request, res: Response) => {
      try {
        const item = await storage.createDataInventoryItem(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "data_inventory",
          item.id,
          `Created data inventory item: ${item.dataType}`,
        );

        // Cache invalidation: Clear data inventory caches
        const user = req.user as any;
        if (user?.orgProfileId) {
          const { invalidateDataInventoryCaches } = await import("../lib/cache-invalidation");
          await invalidateDataInventoryCaches(user.orgProfileId);
        }

        res.status(201).json(item);
      } catch (error) {
        logger.error("Error creating data inventory item:", error);
        res.status(500).json({ error: "Failed to create data inventory item" });
      }
    },
  );

  // PATCH /api/data-inventory/:id - Update data inventory item
  app.patch(
    "/api/data-inventory/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const item = await storage.updateDataInventoryItem(id, req.body);
        if (!item) {
          return res.status(404).json({ error: "Data inventory item not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "data_inventory",
          item.id,
          `Updated data inventory item: ${item.dataType}`,
        );

        // Cache invalidation: Clear data inventory caches
        const user = req.user as any;
        if (user?.orgProfileId) {
          const { invalidateDataInventoryCaches } = await import("../lib/cache-invalidation");
          await invalidateDataInventoryCaches(user.orgProfileId);
        }

        res.json(item);
      } catch (error) {
        logger.error("Error updating data inventory item:", error);
        res.status(500).json({ error: "Failed to update data inventory item" });
      }
    },
  );

  // DELETE /api/data-inventory/:id - Delete data inventory item
  app.delete(
    "/api/data-inventory/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const item = await storage.getDataInventoryItem(id);
        if (!item) {
          return res.status(404).json({ error: "Data inventory item not found" });
        }
        // Implement deletion logic (you may want to add a soft delete)
        await logAuditEvent(
          req,
          "DELETE",
          "data_inventory",
          id,
          `Deleted data inventory item: ${item.dataType}`,
        );

        // Cache invalidation: Clear data inventory caches
        const user = req.user as any;
        if (user?.orgProfileId) {
          const { invalidateDataInventoryCaches } = await import("../lib/cache-invalidation");
          await invalidateDataInventoryCaches(user.orgProfileId);
        }

        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting data inventory item:", error);
        res.status(500).json({ error: "Failed to delete data inventory item" });
      }
    },
  );

  // ==========================================
  // ADMIN SEED DATA ENDPOINTS
  // ==========================================

  // POST /api/admin/seed/data-inventory - Seed data inventory items
  app.post(
    "/api/admin/seed/data-inventory",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getDataInventory();
        let addedCount = 0;
        let skippedCount = 0;

        for (const item of dataInventorySeedData) {
          const exists = existing.find(
            (e) => e.dataType === item.dataType && e.category === item.category,
          );
          if (!exists) {
            await storage.createDataInventoryItem(item);
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        res
          .status(201)
          .json({ message: "Data inventory seeded", added: addedCount, skipped: skippedCount });
      } catch (error) {
        logger.error("Error seeding data inventory:", error);
        res.status(500).json({ error: "Failed to seed data inventory" });
      }
    },
  );

  // POST /api/admin/seed/dsar-test-data - Seed DSAR test data (requests + templates)
  app.post(
    "/api/admin/seed/dsar-test-data",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const { seedDsarTestData } = await import("../seeds/dsarSeed");
        const result = await seedDsarTestData();
        res.json({
          success: true,
          message: "DSAR test data seeded successfully",
          ...result,
        });
      } catch (error) {
        logger.error("Error seeding DSAR test data:", error);
        res.status(500).json({ error: "Failed to seed DSAR test data" });
      }
    },
  );

  // POST /api/admin/seed/dsar-templates - Seed DSAR response templates
  app.post(
    "/api/admin/seed/dsar-templates",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getDsarResponseTemplates();
        let addedCount = 0;
        let skippedCount = 0;

        for (const template of dsarResponseTemplatesSeedData) {
          // Extract type from seed data to match schema requirements
          const templateData = {
            name: template.name,
            type: template.type as
              | "access"
              | "deletion"
              | "rectification"
              | "portability"
              | "objection",
            content: template.content,
            jurisdiction: template.jurisdiction,
            isDefault: template.isDefault,
          };
          const exists = existing.find(
            (e) => e.name === templateData.name && e.type === templateData.type,
          );
          if (!exists) {
            await storage.createDsarResponseTemplate(templateData);
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        res
          .status(201)
          .json({ message: "DSAR templates seeded", added: addedCount, skipped: skippedCount });
      } catch (error) {
        logger.error("Error seeding DSAR templates:", error);
        res.status(500).json({ error: "Failed to seed DSAR templates" });
      }
    },
  );

  // POST /api/admin/seed/training-modules-enhanced - Seed comprehensive training modules
  app.post(
    "/api/admin/seed/training-modules-enhanced",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getTrainingModules();
        let addedCount = 0;
        let skippedCount = 0;

        for (const module of trainingModulesSeedData) {
          const exists = existing.find((e) => e.title === module.title);
          if (!exists) {
            await storage.createTrainingModule(module);
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        res
          .status(201)
          .json({ message: "Training modules seeded", added: addedCount, skipped: skippedCount });
      } catch (error) {
        logger.error("Error seeding training modules:", error);
        res.status(500).json({ error: "Failed to seed training modules" });
      }
    },
  );

  // POST /api/admin/seed/training-questions - Seed comprehensive quiz questions for all 13 training modules
  app.post(
    "/api/admin/seed/training-questions",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const trainingQuestionsSeedData = [
          // MODULE 1: annual-privacy-2025 (Required Annual Training) - 10 questions
          {
            moduleId: "annual-privacy-2025",
            question: "What is the primary purpose of data minimization under privacy regulations?",
            options: [
              { id: "A", text: "To collect as much data as possible for future use" },
              {
                id: "B",
                text: "To limit data collection to what is necessary for the specified purpose",
              },
              { id: "C", text: "To minimize the number of data subjects" },
              { id: "D", text: "To reduce data storage costs" },
            ],
            correctOptionId: "B",
            explanation:
              "Data minimization is a core privacy principle requiring organizations to collect only the personal data that is directly relevant and necessary for the specified purpose.",
            order: 0,
          },
          {
            moduleId: "annual-privacy-2025",
            question:
              "Which of the following is NOT a valid lawful basis for processing personal data under GDPR?",
            options: [
              { id: "A", text: "Consent of the data subject" },
              { id: "B", text: "Performance of a contract" },
              { id: "C", text: "Business convenience" },
              { id: "D", text: "Legitimate interests" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR Article 6 specifies six lawful bases: consent, contract, legal obligation, vital interests, public task, and legitimate interests. Business convenience is not valid.",
            order: 1,
          },
          {
            moduleId: "annual-privacy-2025",
            question:
              "How long do organizations have to report a data breach to supervisory authorities under GDPR?",
            options: [
              { id: "A", text: "24 hours" },
              { id: "B", text: "72 hours" },
              { id: "C", text: "7 days" },
              { id: "D", text: "30 days" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 33 requires organizations to notify the supervisory authority within 72 hours of becoming aware of a personal data breach.",
            order: 2,
          },
          {
            moduleId: "annual-privacy-2025",
            question: "What does 'Privacy by Design' mean?",
            options: [
              { id: "A", text: "Adding privacy features after a product is launched" },
              { id: "B", text: "Designing attractive privacy policies" },
              {
                id: "C",
                text: "Integrating privacy protections into systems from the initial design stage",
              },
              { id: "D", text: "Hiring a dedicated privacy team" },
            ],
            correctOptionId: "C",
            explanation:
              "Privacy by Design requires that privacy and data protection be embedded into the design and architecture of IT systems from the outset.",
            order: 3,
          },
          {
            moduleId: "annual-privacy-2025",
            question:
              "Which right allows individuals to request their personal data in a portable format?",
            options: [
              { id: "A", text: "Right to erasure" },
              { id: "B", text: "Right to data portability" },
              { id: "C", text: "Right to rectification" },
              { id: "D", text: "Right to object" },
            ],
            correctOptionId: "B",
            explanation:
              "The right to data portability (GDPR Article 20) allows individuals to obtain and reuse their personal data across different services.",
            order: 4,
          },
          {
            moduleId: "annual-privacy-2025",
            question: "What is a Data Processing Agreement (DPA)?",
            options: [
              { id: "A", text: "An agreement between employees about data handling" },
              {
                id: "B",
                text: "A contract between a data controller and processor defining data handling obligations",
              },
              { id: "C", text: "A document for data subjects to sign" },
              { id: "D", text: "An internal policy document" },
            ],
            correctOptionId: "B",
            explanation:
              "A DPA is a legally binding contract between a data controller and processor that outlines the terms of data processing.",
            order: 5,
          },
          {
            moduleId: "annual-privacy-2025",
            question: "What is the 'Right to be Forgotten'?",
            options: [
              { id: "A", text: "The right to have login credentials reset" },
              {
                id: "B",
                text: "The right to request erasure of personal data under certain conditions",
              },
              { id: "C", text: "The right to remain anonymous online" },
              { id: "D", text: "The right to delete someone else's data" },
            ],
            correctOptionId: "B",
            explanation:
              "The Right to be Forgotten (GDPR Article 17) allows individuals to request erasure of their personal data when no longer necessary.",
            order: 6,
          },
          {
            moduleId: "annual-privacy-2025",
            question: "What constitutes 'personal data' under most privacy regulations?",
            options: [
              { id: "A", text: "Only names and addresses" },
              {
                id: "B",
                text: "Any information relating to an identified or identifiable natural person",
              },
              { id: "C", text: "Only financial information" },
              { id: "D", text: "Only data stored in databases" },
            ],
            correctOptionId: "B",
            explanation:
              "Personal data includes any information that can directly or indirectly identify an individual.",
            order: 7,
          },
          {
            moduleId: "annual-privacy-2025",
            question: "Who is responsible for ensuring GDPR compliance within an organization?",
            options: [
              { id: "A", text: "Only the IT department" },
              { id: "B", text: "Only the legal department" },
              { id: "C", text: "The entire organization, with leadership accountability" },
              { id: "D", text: "Only the Data Protection Officer" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR compliance is an organization-wide responsibility with leadership accountability.",
            order: 8,
          },
          {
            moduleId: "annual-privacy-2025",
            question: "What should you do if you suspect a data breach has occurred?",
            options: [
              { id: "A", text: "Wait to see if anyone notices" },
              {
                id: "B",
                text: "Immediately report it to your supervisor or designated privacy team",
              },
              { id: "C", text: "Try to fix it yourself before telling anyone" },
              { id: "D", text: "Delete all evidence of the breach" },
            ],
            correctOptionId: "B",
            explanation:
              "Immediate reporting is essential for breach response. Organizations have strict timelines for breach notification.",
            order: 9,
          },
          // MODULE 2: security-awareness-essentials - 9 questions
          {
            moduleId: "security-awareness-essentials",
            question: "What is phishing?",
            options: [
              { id: "A", text: "A type of firewall protection" },
              {
                id: "B",
                text: "A fraudulent attempt to obtain sensitive information by disguising as a trustworthy entity",
              },
              { id: "C", text: "A data backup method" },
              { id: "D", text: "A secure email protocol" },
            ],
            correctOptionId: "B",
            explanation:
              "Phishing is a social engineering attack where attackers send fraudulent communications to steal sensitive data.",
            order: 0,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "What is the purpose of multi-factor authentication (MFA)?",
            options: [
              { id: "A", text: "To make logging in faster" },
              { id: "B", text: "To add additional layers of verification beyond just a password" },
              { id: "C", text: "To replace passwords entirely" },
              { id: "D", text: "To share login credentials securely" },
            ],
            correctOptionId: "B",
            explanation:
              "MFA requires users to provide two or more verification factors, reducing unauthorized access risk.",
            order: 1,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "Which of the following is a strong password practice?",
            options: [
              { id: "A", text: "Using your birthday as your password" },
              { id: "B", text: "Using the same password for all accounts" },
              {
                id: "C",
                text: "Creating unique, complex passwords for each account using a password manager",
              },
              { id: "D", text: "Writing passwords on sticky notes near your computer" },
            ],
            correctOptionId: "C",
            explanation:
              "Using unique, complex passwords for each account protects against credential stuffing attacks.",
            order: 2,
          },
          {
            moduleId: "security-awareness-essentials",
            question:
              "What should you do if you receive a suspicious email asking for sensitive information?",
            options: [
              { id: "A", text: "Reply with the requested information" },
              { id: "B", text: "Click the links to verify if they are legitimate" },
              { id: "C", text: "Forward it to your IT security team and delete it" },
              { id: "D", text: "Ignore it and hope it goes away" },
            ],
            correctOptionId: "C",
            explanation:
              "Suspicious emails should be reported to IT security. Never click links or provide information.",
            order: 3,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "What is social engineering?",
            options: [
              { id: "A", text: "Building social media platforms" },
              {
                id: "B",
                text: "Psychological manipulation to trick people into divulging confidential information",
              },
              { id: "C", text: "Engineering social events" },
              { id: "D", text: "Creating social networks" },
            ],
            correctOptionId: "B",
            explanation:
              "Social engineering exploits human psychology rather than technical vulnerabilities.",
            order: 4,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "Why is it important to lock your computer when leaving your desk?",
            options: [
              { id: "A", text: "To save electricity" },
              { id: "B", text: "To prevent unauthorized access to sensitive data and systems" },
              { id: "C", text: "Company policy requires it for no particular reason" },
              { id: "D", text: "To prevent the screensaver from activating" },
            ],
            correctOptionId: "B",
            explanation:
              "An unlocked computer gives anyone physical access to your systems, data, and network.",
            order: 5,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "What is ransomware?",
            options: [
              { id: "A", text: "Software that speeds up your computer" },
              {
                id: "B",
                text: "Malware that encrypts your files and demands payment for decryption",
              },
              { id: "C", text: "A type of antivirus software" },
              { id: "D", text: "A legitimate software licensing model" },
            ],
            correctOptionId: "B",
            explanation:
              "Ransomware encrypts victims files and demands payment for the decryption key.",
            order: 6,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "What is the principle of least privilege?",
            options: [
              { id: "A", text: "Giving everyone administrative access" },
              {
                id: "B",
                text: "Providing users only the minimum access rights needed to perform their job",
              },
              { id: "C", text: "Restricting access to the executive team only" },
              { id: "D", text: "Removing all access rights from employees" },
            ],
            correctOptionId: "B",
            explanation:
              "The principle of least privilege limits user access to only what is necessary for their role.",
            order: 7,
          },
          {
            moduleId: "security-awareness-essentials",
            question: "How often should you update your software and systems?",
            options: [
              { id: "A", text: "Only when something breaks" },
              { id: "B", text: "Once a year" },
              { id: "C", text: "As soon as security patches and updates are available" },
              { id: "D", text: "Never, updates cause problems" },
            ],
            correctOptionId: "C",
            explanation:
              "Security patches fix known vulnerabilities that attackers actively exploit.",
            order: 8,
          },
          // MODULE 3: gdpr-comprehensive - 10 questions
          {
            moduleId: "gdpr-comprehensive",
            question: "What is the maximum fine for the most severe GDPR violations?",
            options: [
              { id: "A", text: "1% of annual global revenue" },
              { id: "B", text: "2% of annual global revenue or 10M euros" },
              { id: "C", text: "4% of annual global revenue or 20M euros, whichever is greater" },
              { id: "D", text: "10% of annual global revenue" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR Article 83 specifies maximum fines of 20 million euros or 4% of annual global turnover for the most severe violations.",
            order: 0,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "When is a Data Protection Impact Assessment (DPIA) required under GDPR?",
            options: [
              { id: "A", text: "For all data processing activities" },
              { id: "B", text: "Only for processing health data" },
              {
                id: "C",
                text: "When processing is likely to result in high risk to individuals rights and freedoms",
              },
              { id: "D", text: "Only when requested by the supervisory authority" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR Article 35 requires a DPIA for processing that is likely to result in high risk.",
            order: 1,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What is the territorial scope of GDPR?",
            options: [
              { id: "A", text: "Only companies headquartered in the EU" },
              { id: "B", text: "Only companies with offices in the EU" },
              {
                id: "C",
                text: "Any organization processing data of EU residents, regardless of location",
              },
              { id: "D", text: "Only government organizations in the EU" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR Article 3 has extraterritorial scope, applying to organizations outside the EU that process EU residents data.",
            order: 2,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What are special categories of data under GDPR?",
            options: [
              { id: "A", text: "Any data stored in special databases" },
              {
                id: "B",
                text: "Data revealing racial origin, political opinions, health, biometrics, etc.",
              },
              { id: "C", text: "Data marked as special by the controller" },
              { id: "D", text: "Encrypted data" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 9 defines special categories including racial/ethnic origin, political opinions, health data, and biometrics.",
            order: 3,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What is the role of a Data Protection Officer (DPO)?",
            options: [
              { id: "A", text: "To make all business decisions related to data" },
              {
                id: "B",
                text: "To inform, advise, and monitor GDPR compliance within an organization",
              },
              { id: "C", text: "To handle all IT operations" },
              { id: "D", text: "To approve marketing campaigns" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Articles 37-39 define the DPO role: informing, advising, monitoring compliance, and serving as contact for authorities.",
            order: 4,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What is a valid mechanism for transferring personal data outside the EEA?",
            options: [
              { id: "A", text: "Verbal agreements" },
              { id: "B", text: "Standard Contractual Clauses (SCCs)" },
              { id: "C", text: "Informal email confirmations" },
              { id: "D", text: "No mechanism is required" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Chapter 5 requires appropriate safeguards like SCCs or Binding Corporate Rules for international transfers.",
            order: 5,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "How long should personal data be retained under GDPR?",
            options: [
              { id: "A", text: "Indefinitely" },
              { id: "B", text: "Minimum of 7 years" },
              {
                id: "C",
                text: "Only as long as necessary for the purposes for which it was collected",
              },
              { id: "D", text: "Maximum of 1 year" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR Article 5(1)(e) requires data to be kept no longer than necessary for the purposes collected.",
            order: 6,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What is the right to restriction of processing?",
            options: [
              { id: "A", text: "The right to delete all data" },
              {
                id: "B",
                text: "The right to limit how an organization uses your data in certain circumstances",
              },
              { id: "C", text: "The right to access data" },
              { id: "D", text: "The right to transfer data" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 18 allows individuals to request limited processing when accuracy is contested or processing is unlawful.",
            order: 7,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What constitutes valid consent under GDPR?",
            options: [
              { id: "A", text: "Pre-ticked checkboxes" },
              { id: "B", text: "Silence or inactivity" },
              {
                id: "C",
                text: "Freely given, specific, informed, and unambiguous indication of agreement",
              },
              { id: "D", text: "Any form of agreement" },
            ],
            correctOptionId: "C",
            explanation:
              "GDPR requires consent to be freely given, specific, informed, and unambiguous with a clear affirmative action.",
            order: 8,
          },
          {
            moduleId: "gdpr-comprehensive",
            question: "What is the accountability principle under GDPR?",
            options: [
              { id: "A", text: "Only supervisory authorities are accountable" },
              { id: "B", text: "Controllers must demonstrate compliance with all GDPR principles" },
              { id: "C", text: "Data subjects are responsible for their own data" },
              { id: "D", text: "Processors have no accountability" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 5(2) requires controllers to be responsible for, and able to demonstrate compliance with, all data protection principles.",
            order: 9,
          },
          // MODULE 4: ccpa-cpra-mastery - 9 questions
          {
            moduleId: "ccpa-cpra-mastery",
            question: "Which businesses are subject to CCPA/CPRA?",
            options: [
              { id: "A", text: "Any business operating in California" },
              {
                id: "B",
                text: "Businesses meeting revenue, data volume, or data sale thresholds handling California residents data",
              },
              { id: "C", text: "Only technology companies" },
              { id: "D", text: "Only businesses headquartered in California" },
            ],
            correctOptionId: "B",
            explanation:
              "CCPA applies to for-profit businesses meeting thresholds: $25M+ revenue, 100,000+ consumers data, or 50%+ revenue from selling data.",
            order: 0,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What is the right to opt-out of sale under CCPA?",
            options: [
              { id: "A", text: "The right to return purchased products" },
              {
                id: "B",
                text: "The right to direct a business not to sell your personal information",
              },
              { id: "C", text: "The right to cancel subscriptions" },
              { id: "D", text: "The right to avoid marketing emails" },
            ],
            correctOptionId: "B",
            explanation:
              "CCPA Section 1798.120 gives consumers the right to opt-out of the sale of their personal information.",
            order: 1,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What new rights did CPRA add beyond CCPA?",
            options: [
              { id: "A", text: "Right to access" },
              {
                id: "B",
                text: "Right to correct inaccurate personal information and limit use of sensitive data",
              },
              { id: "C", text: "Right to deletion" },
              { id: "D", text: "Right to non-discrimination" },
            ],
            correctOptionId: "B",
            explanation:
              "CPRA expanded rights to include correction of inaccurate information and limiting use of sensitive personal information.",
            order: 2,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What is sensitive personal information under CPRA?",
            options: [
              { id: "A", text: "Only medical records" },
              {
                id: "B",
                text: "Social Security numbers, financial data, precise geolocation, biometrics, and more",
              },
              { id: "C", text: "Only passwords" },
              { id: "D", text: "Public information" },
            ],
            correctOptionId: "B",
            explanation:
              "CPRA defines sensitive PI to include SSN, financial accounts, geolocation, biometrics, health info, and more.",
            order: 3,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "How long do businesses have to respond to a CCPA consumer request?",
            options: [
              { id: "A", text: "72 hours" },
              { id: "B", text: "30 days" },
              { id: "C", text: "45 days, extendable by another 45 days with notice" },
              { id: "D", text: "90 days" },
            ],
            correctOptionId: "C",
            explanation:
              "CCPA requires response within 45 days, extendable by another 45 days when reasonably necessary.",
            order: 4,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What is the California Privacy Protection Agency (CPPA)?",
            options: [
              { id: "A", text: "A private consulting firm" },
              {
                id: "B",
                text: "The dedicated regulatory agency created by CPRA to enforce privacy laws",
              },
              { id: "C", text: "A consumer advocacy group" },
              { id: "D", text: "A federal agency" },
            ],
            correctOptionId: "B",
            explanation:
              "CPRA established the CPPA as the first dedicated state privacy enforcement agency in the US.",
            order: 5,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What does sharing mean under CPRA in addition to selling?",
            options: [
              { id: "A", text: "Sharing among employees" },
              {
                id: "B",
                text: "Disclosing personal information to third parties for cross-context behavioral advertising",
              },
              { id: "C", text: "Sharing with government agencies" },
              { id: "D", text: "Internal data transfers" },
            ],
            correctOptionId: "B",
            explanation:
              "CPRA added sharing to address personal information disclosed for cross-context behavioral advertising.",
            order: 6,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What are the penalties for CCPA violations?",
            options: [
              { id: "A", text: "No penalties, only warnings" },
              {
                id: "B",
                text: "Up to $2,500 per unintentional violation and $7,500 per intentional violation",
              },
              { id: "C", text: "$100 flat fee" },
              { id: "D", text: "Criminal charges only" },
            ],
            correctOptionId: "B",
            explanation:
              "Civil penalties up to $2,500 per unintentional violation and $7,500 per intentional violation.",
            order: 7,
          },
          {
            moduleId: "ccpa-cpra-mastery",
            question: "What is the private right of action under CCPA?",
            options: [
              { id: "A", text: "Consumers can sue for any privacy violation" },
              {
                id: "B",
                text: "Consumers can sue only for data breaches resulting from failure to implement reasonable security",
              },
              { id: "C", text: "No private right of action exists" },
              { id: "D", text: "Only businesses can file lawsuits" },
            ],
            correctOptionId: "B",
            explanation:
              "CCPA provides a limited private right of action only for data breaches due to failure to implement reasonable security.",
            order: 8,
          },
          // MODULE 5: hipaa-privacy-security - 9 questions
          {
            moduleId: "hipaa-privacy-security",
            question: "What is Protected Health Information (PHI) under HIPAA?",
            options: [
              { id: "A", text: "Any health-related data" },
              {
                id: "B",
                text: "Individually identifiable health information held by covered entities and business associates",
              },
              { id: "C", text: "Only electronic health records" },
              { id: "D", text: "Only data in hospitals" },
            ],
            correctOptionId: "B",
            explanation:
              "PHI is health information that identifies an individual and relates to their health condition or healthcare.",
            order: 0,
          },
          {
            moduleId: "hipaa-privacy-security",
            question: "Who are covered entities under HIPAA?",
            options: [
              { id: "A", text: "All healthcare workers" },
              {
                id: "B",
                text: "Health plans, healthcare clearinghouses, and healthcare providers who transmit health information electronically",
              },
              { id: "C", text: "Only hospitals" },
              { id: "D", text: "All businesses handling health data" },
            ],
            correctOptionId: "B",
            explanation:
              "HIPAA covered entities include health plans, healthcare clearinghouses, and healthcare providers conducting electronic transactions.",
            order: 1,
          },
          {
            moduleId: "hipaa-privacy-security",
            question: "What is the minimum necessary standard under HIPAA?",
            options: [
              { id: "A", text: "Using the minimum amount of storage space" },
              {
                id: "B",
                text: "Limiting PHI use, disclosure, and requests to the minimum necessary to accomplish the intended purpose",
              },
              { id: "C", text: "Having the minimum number of employees" },
              { id: "D", text: "Storing data for the minimum time" },
            ],
            correctOptionId: "B",
            explanation:
              "The minimum necessary standard requires limiting PHI to the minimum necessary to accomplish the intended purpose.",
            order: 2,
          },
          {
            moduleId: "hipaa-privacy-security",
            question:
              "What are the three HIPAA safeguard categories required by the Security Rule?",
            options: [
              { id: "A", text: "Financial, legal, and technical" },
              { id: "B", text: "Administrative, physical, and technical" },
              { id: "C", text: "Internal, external, and environmental" },
              { id: "D", text: "Primary, secondary, and tertiary" },
            ],
            correctOptionId: "B",
            explanation:
              "The HIPAA Security Rule requires Administrative, Physical, and Technical safeguards.",
            order: 3,
          },
          {
            moduleId: "hipaa-privacy-security",
            question: "When must a HIPAA breach be reported to HHS?",
            options: [
              { id: "A", text: "Within 24 hours for all breaches" },
              {
                id: "B",
                text: "Within 60 days for breaches affecting 500+ individuals; annual report for smaller breaches",
              },
              { id: "C", text: "Only if requested" },
              { id: "D", text: "Within 7 days" },
            ],
            correctOptionId: "B",
            explanation:
              "Breaches affecting 500+ individuals must be reported to HHS within 60 days; smaller breaches reported annually.",
            order: 4,
          },
          {
            moduleId: "hipaa-privacy-security",
            question: "What is a Business Associate Agreement (BAA)?",
            options: [
              { id: "A", text: "A partnership agreement between hospitals" },
              {
                id: "B",
                text: "A contract ensuring business associates comply with HIPAA when handling PHI",
              },
              { id: "C", text: "An employment contract" },
              { id: "D", text: "A patient consent form" },
            ],
            correctOptionId: "B",
            explanation:
              "A BAA is a required contract establishing permitted uses and disclosures of PHI and ensuring HIPAA compliance.",
            order: 5,
          },
          {
            moduleId: "hipaa-privacy-security",
            question: "What are the maximum civil penalties for HIPAA violations?",
            options: [
              { id: "A", text: "$1,000 per violation" },
              { id: "B", text: "Up to $1.9 million per violation category per year" },
              { id: "C", text: "$10,000 total" },
              { id: "D", text: "No financial penalties" },
            ],
            correctOptionId: "B",
            explanation:
              "HIPAA civil penalties are tiered, with annual maximums up to $1.9 million per violation category.",
            order: 6,
          },
          {
            moduleId: "hipaa-privacy-security",
            question: "What is the purpose of the HIPAA Privacy Rule?",
            options: [
              { id: "A", text: "To prevent all sharing of health information" },
              {
                id: "B",
                text: "To establish standards for the use and disclosure of PHI and give patients rights over their health information",
              },
              { id: "C", text: "To regulate hospital pricing" },
              { id: "D", text: "To manage health insurance claims" },
            ],
            correctOptionId: "B",
            explanation:
              "The Privacy Rule sets standards for when PHI may be used or disclosed and establishes patient rights.",
            order: 7,
          },
          {
            moduleId: "hipaa-privacy-security",
            question:
              "What are the 18 HIPAA identifiers that make health information identifiable?",
            options: [
              { id: "A", text: "Only name and SSN" },
              {
                id: "B",
                text: "Names, dates, geographic data, contact info, SSN, medical record numbers, biometrics, and more",
              },
              { id: "C", text: "Only medical record numbers" },
              { id: "D", text: "Only email addresses" },
            ],
            correctOptionId: "B",
            explanation:
              "HIPAA specifies 18 identifiers including names, dates, addresses, SSN, MRN, biometrics, photos, and more.",
            order: 8,
          },
          // MODULE 6: dsar-handling-mastery - 9 questions
          {
            moduleId: "dsar-handling-mastery",
            question: "What does DSAR stand for?",
            options: [
              { id: "A", text: "Data Security Access Report" },
              { id: "B", text: "Data Subject Access Request" },
              { id: "C", text: "Digital Storage Access Record" },
              { id: "D", text: "Database System Access Review" },
            ],
            correctOptionId: "B",
            explanation:
              "A Data Subject Access Request is a formal request from an individual to access their personal data.",
            order: 0,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "What is the first step when receiving a DSAR?",
            options: [
              { id: "A", text: "Immediately send all data you have" },
              { id: "B", text: "Verify the identity of the requester" },
              { id: "C", text: "Delete the request" },
              { id: "D", text: "Forward it to marketing" },
            ],
            correctOptionId: "B",
            explanation:
              "Identity verification is critical to prevent unauthorized disclosure of personal data.",
            order: 1,
          },
          {
            moduleId: "dsar-handling-mastery",
            question:
              "What information must be provided in response to an access request under GDPR?",
            options: [
              { id: "A", text: "Only the data subject name and email" },
              {
                id: "B",
                text: "Categories of data, purposes, recipients, retention periods, rights information, and the data itself",
              },
              { id: "C", text: "Only data from the past year" },
              { id: "D", text: "Only electronic records" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 15 requires providing the data plus information about processing purposes, categories, recipients, and more.",
            order: 2,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "Can an organization charge a fee for responding to a DSAR?",
            options: [
              { id: "A", text: "Always" },
              { id: "B", text: "Never" },
              {
                id: "C",
                text: "Only for manifestly unfounded or excessive requests, or for additional copies",
              },
              { id: "D", text: "Only for paper copies" },
            ],
            correctOptionId: "C",
            explanation:
              "Under GDPR, the first copy must be free. Fees can be charged for excessive requests or additional copies.",
            order: 3,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "What is a valid reason to extend the DSAR response deadline?",
            options: [
              { id: "A", text: "The organization is too busy" },
              { id: "B", text: "The request is complex or there are numerous requests" },
              { id: "C", text: "Management is on vacation" },
              { id: "D", text: "The organization does not want to respond" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR allows a 2-month extension when requests are complex or numerous, with proper notice.",
            order: 4,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "How should third-party data be handled in a DSAR response?",
            options: [
              { id: "A", text: "Include all third-party data without redaction" },
              {
                id: "B",
                text: "Redact or withhold information that would adversely affect the rights of others",
              },
              { id: "C", text: "Refuse the entire request" },
              { id: "D", text: "Include it only if the third party consents" },
            ],
            correctOptionId: "B",
            explanation:
              "Third-party personal data should be redacted to balance the requester rights against others rights.",
            order: 5,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "What must organizations maintain to efficiently handle DSARs?",
            options: [
              { id: "A", text: "A large legal team" },
              { id: "B", text: "Data maps and inventories showing where personal data is stored" },
              { id: "C", text: "Paper-only records" },
              { id: "D", text: "Relationships with data brokers" },
            ],
            correctOptionId: "B",
            explanation:
              "Data inventories and maps help organizations locate all personal data for complete and timely responses.",
            order: 6,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "When can an organization refuse to comply with a DSAR?",
            options: [
              { id: "A", text: "When it is inconvenient" },
              {
                id: "B",
                text: "When the request is manifestly unfounded, excessive, or would adversely affect others rights",
              },
              { id: "C", text: "When the data subject is a former customer" },
              { id: "D", text: "When the data is stored in paper format" },
            ],
            correctOptionId: "B",
            explanation:
              "Organizations may refuse manifestly unfounded or excessive requests, or when compliance would affect others rights.",
            order: 7,
          },
          {
            moduleId: "dsar-handling-mastery",
            question: "What format should DSAR response data be provided in?",
            options: [
              { id: "A", text: "Only paper printouts" },
              { id: "B", text: "Any format the organization prefers" },
              {
                id: "C",
                text: "A commonly used electronic format, especially when requested electronically",
              },
              { id: "D", text: "Encrypted files with no password" },
            ],
            correctOptionId: "C",
            explanation:
              "If requested electronically, information should be provided in a commonly used electronic format.",
            order: 8,
          },
          // MODULE 7: vendor-privacy-management - 9 questions
          {
            moduleId: "vendor-privacy-management",
            question: "Why is vendor privacy management important?",
            options: [
              { id: "A", text: "To reduce vendor costs" },
              {
                id: "B",
                text: "Organizations remain liable for data shared with vendors who fail to protect it",
              },
              { id: "C", text: "Vendors do not need to comply with privacy laws" },
              { id: "D", text: "To improve vendor relationships" },
            ],
            correctOptionId: "B",
            explanation:
              "Data controllers remain responsible for personal data even when processed by vendors.",
            order: 0,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "What should be included in vendor due diligence for privacy?",
            options: [
              { id: "A", text: "Only pricing information" },
              {
                id: "B",
                text: "Security measures, privacy policies, certifications, subprocessor use, and breach history",
              },
              { id: "C", text: "Only references from other customers" },
              { id: "D", text: "Marketing materials" },
            ],
            correctOptionId: "B",
            explanation:
              "Privacy due diligence should assess security controls, policies, certifications, subprocessors, and incident history.",
            order: 1,
          },
          {
            moduleId: "vendor-privacy-management",
            question:
              "What contract should be in place before sharing personal data with a vendor?",
            options: [
              { id: "A", text: "A purchase order only" },
              {
                id: "B",
                text: "A Data Processing Agreement (DPA) that meets regulatory requirements",
              },
              { id: "C", text: "A non-disclosure agreement only" },
              { id: "D", text: "No specific contract is needed" },
            ],
            correctOptionId: "B",
            explanation:
              "A DPA is legally required under GDPR Article 28 when using data processors.",
            order: 2,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "How often should vendor privacy assessments be conducted?",
            options: [
              { id: "A", text: "Only at initial onboarding" },
              { id: "B", text: "Periodically based on risk level, plus after significant changes" },
              { id: "C", text: "Once every 10 years" },
              { id: "D", text: "Only after a breach" },
            ],
            correctOptionId: "B",
            explanation:
              "Vendor assessments should be ongoing, with frequency based on risk level.",
            order: 3,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "What is a subprocessor in the context of vendor privacy?",
            options: [
              { id: "A", text: "A backup data center" },
              {
                id: "B",
                text: "A third party engaged by your vendor to process personal data on your behalf",
              },
              { id: "C", text: "An internal department" },
              { id: "D", text: "A data subject" },
            ],
            correctOptionId: "B",
            explanation:
              "A subprocessor is another processor engaged by your data processor to carry out processing activities.",
            order: 4,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "What rights should you retain when contracting with vendors?",
            options: [
              { id: "A", text: "No specific rights are needed" },
              {
                id: "B",
                text: "Audit rights, incident notification, data return or deletion, and termination for breach",
              },
              { id: "C", text: "Only pricing negotiation rights" },
              { id: "D", text: "The right to use their logo" },
            ],
            correctOptionId: "B",
            explanation:
              "Key contractual rights include audit rights, breach notification, data return or deletion, and termination rights.",
            order: 5,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "How should vendors be tiered for risk assessment?",
            options: [
              { id: "A", text: "By company size only" },
              { id: "B", text: "By the sensitivity and volume of personal data they process" },
              { id: "C", text: "By contract value only" },
              { id: "D", text: "By geographic location only" },
            ],
            correctOptionId: "B",
            explanation:
              "Vendor risk tiering should consider data sensitivity, volume, and processing activities.",
            order: 6,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "What should happen to personal data when a vendor relationship ends?",
            options: [
              { id: "A", text: "The vendor can keep the data indefinitely" },
              {
                id: "B",
                text: "Data should be returned and or securely deleted per contractual terms",
              },
              { id: "C", text: "The data automatically transfers to a new vendor" },
              { id: "D", text: "Nothing, data handling is no longer relevant" },
            ],
            correctOptionId: "B",
            explanation:
              "DPAs should specify data return or deletion requirements upon contract termination.",
            order: 7,
          },
          {
            moduleId: "vendor-privacy-management",
            question: "What certification demonstrates a vendor has implemented security controls?",
            options: [
              { id: "A", text: "ISO 9001 only" },
              { id: "B", text: "SOC 2 Type II, ISO 27001, or similar security certifications" },
              { id: "C", text: "Marketing excellence awards" },
              { id: "D", text: "Industry membership certificates" },
            ],
            correctOptionId: "B",
            explanation:
              "SOC 2 Type II and ISO 27001 certifications demonstrate independently audited security controls.",
            order: 8,
          },
          // MODULE 8: privacy-by-design - 9 questions
          {
            moduleId: "privacy-by-design",
            question: "What are the 7 foundational principles of Privacy by Design?",
            options: [
              { id: "A", text: "Only technical security measures" },
              {
                id: "B",
                text: "Proactive, default privacy, embedded design, full functionality, end-to-end security, visibility, user respect",
              },
              { id: "C", text: "Marketing principles" },
              { id: "D", text: "Legal compliance only" },
            ],
            correctOptionId: "B",
            explanation:
              "Ann Cavoukians 7 principles cover proactive measures, default privacy, embedded design, and user respect.",
            order: 0,
          },
          {
            moduleId: "privacy-by-design",
            question: "When should Privacy by Design be implemented in a project?",
            options: [
              { id: "A", text: "After the project is complete" },
              {
                id: "B",
                text: "From the earliest design stage and throughout the development lifecycle",
              },
              { id: "C", text: "Only when required by law" },
              { id: "D", text: "After a data breach" },
            ],
            correctOptionId: "B",
            explanation:
              "Privacy by Design requires embedding privacy from project inception through the entire lifecycle.",
            order: 1,
          },
          {
            moduleId: "privacy-by-design",
            question: "What does Privacy as the Default Setting mean?",
            options: [
              { id: "A", text: "Users must enable privacy settings themselves" },
              {
                id: "B",
                text: "Maximum privacy protection is automatically provided without user action",
              },
              { id: "C", text: "All data is public by default" },
              { id: "D", text: "Privacy settings are hidden from users" },
            ],
            correctOptionId: "B",
            explanation:
              "Privacy by default means the strictest privacy settings are automatically applied without user action.",
            order: 2,
          },
          {
            moduleId: "privacy-by-design",
            question: "How does Privacy by Design relate to GDPR?",
            options: [
              { id: "A", text: "GDPR does not mention Privacy by Design" },
              {
                id: "B",
                text: "GDPR Article 25 legally mandates data protection by design and by default",
              },
              { id: "C", text: "It is only a voluntary guideline" },
              { id: "D", text: "It only applies to large companies" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 25 requires controllers to implement data protection by design and by default.",
            order: 3,
          },
          {
            moduleId: "privacy-by-design",
            question: "What is data minimization in Privacy by Design?",
            options: [
              { id: "A", text: "Collecting all possible data for future use" },
              {
                id: "B",
                text: "Collecting only the minimum data necessary for the specified purpose",
              },
              { id: "C", text: "Minimizing storage costs" },
              { id: "D", text: "Using smaller databases" },
            ],
            correctOptionId: "B",
            explanation:
              "Data minimization means limiting personal data collection to what is necessary for the intended purpose.",
            order: 4,
          },
          {
            moduleId: "privacy-by-design",
            question: "What is pseudonymization?",
            options: [
              { id: "A", text: "Making data completely anonymous" },
              {
                id: "B",
                text: "Processing personal data so it can no longer be attributed to a specific individual without additional information",
              },
              { id: "C", text: "Creating fake data" },
              { id: "D", text: "Encrypting data" },
            ],
            correctOptionId: "B",
            explanation:
              "Pseudonymization replaces identifying information with artificial identifiers, with the key held separately.",
            order: 5,
          },
          {
            moduleId: "privacy-by-design",
            question: "What is a Privacy Impact Assessment (PIA)?",
            options: [
              { id: "A", text: "A marketing assessment" },
              {
                id: "B",
                text: "A systematic analysis to identify and minimize privacy risks of a project",
              },
              { id: "C", text: "A performance review" },
              { id: "D", text: "A financial assessment" },
            ],
            correctOptionId: "B",
            explanation:
              "A PIA systematically identifies privacy risks and recommends measures to mitigate them.",
            order: 6,
          },
          {
            moduleId: "privacy-by-design",
            question: "What is positive-sum thinking in Privacy by Design?",
            options: [
              { id: "A", text: "Privacy always wins over functionality" },
              { id: "B", text: "Achieving both privacy and functionality without trade-offs" },
              { id: "C", text: "Sacrificing privacy for user experience" },
              { id: "D", text: "Maximizing revenue at privacy expense" },
            ],
            correctOptionId: "B",
            explanation:
              "Privacy by Design seeks win-win outcomes where privacy is achieved alongside other objectives.",
            order: 7,
          },
          {
            moduleId: "privacy-by-design",
            question: "What technical measure helps implement Privacy by Design?",
            options: [
              { id: "A", text: "Collecting more data" },
              { id: "B", text: "Using plain text storage" },
              { id: "C", text: "Encryption, access controls, and automated data deletion" },
              { id: "D", text: "Sharing data with more vendors" },
            ],
            correctOptionId: "C",
            explanation:
              "Technical measures include encryption, access controls, audit logging, and automated retention or deletion.",
            order: 8,
          },
          // MODULE 9: incident-response-privacy - 9 questions
          {
            moduleId: "incident-response-privacy",
            question: "What is the first phase of incident response?",
            options: [
              { id: "A", text: "Recovery" },
              {
                id: "B",
                text: "Preparation having plans, teams, and tools ready before an incident",
              },
              { id: "C", text: "Notification" },
              { id: "D", text: "Post-incident review" },
            ],
            correctOptionId: "B",
            explanation:
              "Preparation is the foundational phase: establishing plans, forming teams, and deploying detection tools.",
            order: 0,
          },
          {
            moduleId: "incident-response-privacy",
            question: "What triggers the GDPR 72-hour breach notification requirement?",
            options: [
              { id: "A", text: "Any security event" },
              {
                id: "B",
                text: "When the organization becomes aware of a personal data breach likely to risk rights or freedoms",
              },
              { id: "C", text: "When the media reports the breach" },
              { id: "D", text: "When customers complain" },
            ],
            correctOptionId: "B",
            explanation:
              "The 72-hour clock starts when the controller becomes aware of a breach posing risk to individuals.",
            order: 1,
          },
          {
            moduleId: "incident-response-privacy",
            question:
              "What information must be included in a breach notification to the supervisory authority?",
            options: [
              { id: "A", text: "Just that a breach occurred" },
              {
                id: "B",
                text: "Nature of breach, categories and number affected, DPO contact, consequences, and mitigation measures",
              },
              { id: "C", text: "Only technical details" },
              { id: "D", text: "Financial impact only" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 33 requires detailed information about the breach, affected data, and mitigation measures.",
            order: 2,
          },
          {
            moduleId: "incident-response-privacy",
            question: "When must affected individuals be notified of a data breach under GDPR?",
            options: [
              { id: "A", text: "For every breach" },
              {
                id: "B",
                text: "When the breach is likely to result in a high risk to their rights and freedoms",
              },
              { id: "C", text: "Only if they request notification" },
              { id: "D", text: "Never" },
            ],
            correctOptionId: "B",
            explanation:
              "GDPR Article 34 requires individual notification when a breach is likely to result in high risk.",
            order: 3,
          },
          {
            moduleId: "incident-response-privacy",
            question: "What is containment in incident response?",
            options: [
              { id: "A", text: "Writing press releases" },
              {
                id: "B",
                text: "Limiting the scope and impact of the incident to prevent further damage",
              },
              { id: "C", text: "Notifying regulators" },
              { id: "D", text: "Collecting evidence" },
            ],
            correctOptionId: "B",
            explanation:
              "Containment involves immediate actions to stop the incident from spreading.",
            order: 4,
          },
          {
            moduleId: "incident-response-privacy",
            question: "What is the purpose of a post-incident review?",
            options: [
              { id: "A", text: "To assign blame" },
              {
                id: "B",
                text: "To identify root causes, improve processes, and prevent similar incidents",
              },
              { id: "C", text: "To satisfy legal requirements only" },
              { id: "D", text: "To reduce headcount" },
            ],
            correctOptionId: "B",
            explanation:
              "Post-incident reviews analyze what happened and identify improvements to prevent recurrence.",
            order: 5,
          },
          {
            moduleId: "incident-response-privacy",
            question: "What documentation should be maintained during incident response?",
            options: [
              { id: "A", text: "Minimal documentation to avoid liability" },
              {
                id: "B",
                text: "Detailed timeline, actions taken, decisions made, communications, and evidence collected",
              },
              { id: "C", text: "Only external communications" },
              { id: "D", text: "Financial records only" },
            ],
            correctOptionId: "B",
            explanation:
              "Thorough documentation demonstrates due diligence and supports regulatory compliance.",
            order: 6,
          },
          {
            moduleId: "incident-response-privacy",
            question: "Who should be on an incident response team?",
            options: [
              { id: "A", text: "IT only" },
              {
                id: "B",
                text: "Cross-functional team: IT security, legal, privacy, communications, HR, and management",
              },
              { id: "C", text: "External consultants only" },
              { id: "D", text: "Customer service only" },
            ],
            correctOptionId: "B",
            explanation:
              "Effective incident response requires cross-functional expertise from multiple departments.",
            order: 7,
          },
          {
            moduleId: "incident-response-privacy",
            question: "What is evidence preservation in incident response?",
            options: [
              { id: "A", text: "Deleting logs to protect privacy" },
              {
                id: "B",
                text: "Collecting and securing data that may be needed for investigation or legal proceedings",
              },
              { id: "C", text: "Notifying the media" },
              { id: "D", text: "Restoring from backup immediately" },
            ],
            correctOptionId: "B",
            explanation:
              "Evidence preservation involves creating forensic copies and securing logs for investigation.",
            order: 8,
          },
          // MODULE 10: blockchain-privacy-fundamentals - 9 questions
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "Why does blockchain immutability create privacy challenges?",
            options: [
              { id: "A", text: "Blockchain data can be easily deleted" },
              {
                id: "B",
                text: "Once personal data is on-chain, it cannot be erased, conflicting with the right to erasure",
              },
              { id: "C", text: "Blockchain has no privacy features" },
              { id: "D", text: "Blockchain is not transparent" },
            ],
            correctOptionId: "B",
            explanation: "Blockchain immutability directly conflicts with GDPR right to erasure.",
            order: 0,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question:
              "What is the recommended approach for storing personal data in blockchain applications?",
            options: [
              { id: "A", text: "Store all personal data directly on-chain" },
              {
                id: "B",
                text: "Store personal data off-chain with only hashes or references on-chain",
              },
              { id: "C", text: "Never use blockchain with personal data" },
              { id: "D", text: "Encrypt personal data but store it on-chain" },
            ],
            correctOptionId: "B",
            explanation:
              "Best practice is off-chain storage with on-chain references to enable erasure compliance.",
            order: 1,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "Are public blockchain addresses considered personal data under GDPR?",
            options: [
              { id: "A", text: "Never" },
              {
                id: "B",
                text: "Yes, when they can be linked to an identified or identifiable individual",
              },
              { id: "C", text: "Only for business accounts" },
              { id: "D", text: "Only for cryptocurrency exchanges" },
            ],
            correctOptionId: "B",
            explanation:
              "Blockchain addresses can be personal data if they can be linked to an identified individual.",
            order: 2,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "What is a Zero-Knowledge Proof (ZKP) in blockchain privacy?",
            options: [
              { id: "A", text: "A method to prove you know nothing" },
              {
                id: "B",
                text: "A cryptographic method to prove a statement is true without revealing the underlying data",
              },
              { id: "C", text: "A way to delete blockchain data" },
              { id: "D", text: "A consensus mechanism" },
            ],
            correctOptionId: "B",
            explanation:
              "ZKPs allow proving statements true without revealing additional information.",
            order: 3,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "Who is the data controller in a public blockchain network?",
            options: [
              { id: "A", text: "The miners and validators only" },
              {
                id: "B",
                text: "It is complex, potentially anyone who stores personal data on-chain for their purposes",
              },
              { id: "C", text: "No one, blockchains are decentralized" },
              { id: "D", text: "The blockchain foundation only" },
            ],
            correctOptionId: "B",
            explanation:
              "Controller status depends on who determines processing purposes and means.",
            order: 4,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question:
              "What privacy technique involves multiple parties computing on data without revealing it to each other?",
            options: [
              { id: "A", text: "Public key encryption" },
              { id: "B", text: "Secure Multi-Party Computation (MPC)" },
              { id: "C", text: "Hashing" },
              { id: "D", text: "Tokenization" },
            ],
            correctOptionId: "B",
            explanation:
              "MPC allows multiple parties to jointly compute functions while keeping inputs private.",
            order: 5,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "What is a privacy-preserving smart contract?",
            options: [
              { id: "A", text: "A smart contract with a privacy policy" },
              {
                id: "B",
                text: "A smart contract that can execute logic on encrypted or hidden data",
              },
              { id: "C", text: "A smart contract that deletes data automatically" },
              { id: "D", text: "A smart contract with access controls" },
            ],
            correctOptionId: "B",
            explanation:
              "Privacy-preserving smart contracts use techniques like ZKPs to process data while keeping it confidential.",
            order: 6,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "What is the purpose of data anchoring in blockchain privacy?",
            options: [
              { id: "A", text: "Storing all data on the blockchain" },
              {
                id: "B",
                text: "Storing a cryptographic hash on-chain to prove data existed at a point in time",
              },
              { id: "C", text: "Making data heavier" },
              { id: "D", text: "Preventing data updates" },
            ],
            correctOptionId: "B",
            explanation:
              "Data anchoring stores a hash of off-chain data on the blockchain for timestamped proof.",
            order: 7,
          },
          {
            moduleId: "blockchain-privacy-fundamentals",
            question: "How can the right to rectification be addressed in blockchain?",
            options: [
              { id: "A", text: "Directly edit the blockchain" },
              {
                id: "B",
                text: "Use off-chain storage for mutable data with on-chain pointers that can be updated",
              },
              { id: "C", text: "It cannot be addressed" },
              { id: "D", text: "Delete and recreate the blockchain" },
            ],
            correctOptionId: "B",
            explanation:
              "Rectification can be achieved by storing mutable personal data off-chain with on-chain pointers.",
            order: 8,
          },
          // MODULE 11: crypto-shredding-implementation - 9 questions
          {
            moduleId: "crypto-shredding-implementation",
            question: "What is crypto-shredding?",
            options: [
              { id: "A", text: "Physically destroying hardware" },
              {
                id: "B",
                text: "Destroying encryption keys to render encrypted data permanently unreadable",
              },
              { id: "C", text: "Deleting cryptocurrency wallets" },
              { id: "D", text: "A cryptocurrency mining technique" },
            ],
            correctOptionId: "B",
            explanation:
              "Crypto-shredding makes encrypted data unrecoverable by securely destroying the encryption keys.",
            order: 0,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "Why is crypto-shredding relevant to blockchain privacy?",
            options: [
              { id: "A", text: "Blockchain data is never encrypted" },
              {
                id: "B",
                text: "It provides a compliant way to achieve data deletion on immutable ledgers",
              },
              { id: "C", text: "It is only for cryptocurrency transactions" },
              { id: "D", text: "Blockchain already supports deletion" },
            ],
            correctOptionId: "B",
            explanation:
              "Since blockchain data cannot be physically deleted, crypto-shredding offers a GDPR-compliant alternative.",
            order: 1,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "What is a key management system (KMS)?",
            options: [
              { id: "A", text: "A physical key cabinet" },
              {
                id: "B",
                text: "A system that generates, stores, rotates, and destroys cryptographic keys securely",
              },
              { id: "C", text: "A password manager" },
              { id: "D", text: "A blockchain consensus mechanism" },
            ],
            correctOptionId: "B",
            explanation: "A KMS handles the full lifecycle of cryptographic keys.",
            order: 2,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "What is a Hardware Security Module (HSM)?",
            options: [
              { id: "A", text: "A software firewall" },
              {
                id: "B",
                text: "A tamper-resistant physical device that safeguards and manages cryptographic keys",
              },
              { id: "C", text: "A type of hard drive" },
              { id: "D", text: "A cloud storage service" },
            ],
            correctOptionId: "B",
            explanation:
              "HSMs are dedicated hardware devices designed to protect cryptographic keys from extraction.",
            order: 3,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question:
              "What encryption approach best supports crypto-shredding for multiple data subjects?",
            options: [
              { id: "A", text: "Using one master key for all data" },
              {
                id: "B",
                text: "Using individual encryption keys per data subject or data category",
              },
              { id: "C", text: "Not using encryption at all" },
              { id: "D", text: "Using the same key for encryption and decryption" },
            ],
            correctOptionId: "B",
            explanation:
              "Per-subject keys enable granular crypto-shredding for individual erasure requests.",
            order: 4,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "What evidence should be retained after crypto-shredding?",
            options: [
              { id: "A", text: "The encryption keys" },
              {
                id: "B",
                text: "Logs documenting key destruction, timestamp, reason, and authorization",
              },
              { id: "C", text: "The decrypted data" },
              { id: "D", text: "No evidence is needed" },
            ],
            correctOptionId: "B",
            explanation:
              "Destruction certificates document compliance without retaining the actual data.",
            order: 5,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "What is key rotation?",
            options: [
              { id: "A", text: "Spinning keys around" },
              {
                id: "B",
                text: "Periodically replacing encryption keys with new ones to limit exposure window",
              },
              { id: "C", text: "Sharing keys with partners" },
              { id: "D", text: "Using keys in alphabetical order" },
            ],
            correctOptionId: "B",
            explanation:
              "Key rotation involves regularly generating new keys and re-encrypting data.",
            order: 6,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "What is the difference between logical and cryptographic deletion?",
            options: [
              { id: "A", text: "They are the same thing" },
              {
                id: "B",
                text: "Logical deletion marks data as deleted; cryptographic deletion makes data permanently unreadable",
              },
              { id: "C", text: "Logical deletion uses encryption" },
              { id: "D", text: "Cryptographic deletion is temporary" },
            ],
            correctOptionId: "B",
            explanation:
              "Logical deletion is recoverable; cryptographic deletion permanently destroys access to data.",
            order: 7,
          },
          {
            moduleId: "crypto-shredding-implementation",
            question: "What backup considerations apply to crypto-shredding?",
            options: [
              { id: "A", text: "Backups do not matter" },
              { id: "B", text: "Keys must not be recoverable from backups after destruction" },
              { id: "C", text: "Only back up the encrypted data" },
              { id: "D", text: "Store keys and data in the same backup" },
            ],
            correctOptionId: "B",
            explanation:
              "Backup strategy must ensure destroyed keys cannot be recovered from backups.",
            order: 8,
          },
          // MODULE 12: defi-compliance - 9 questions
          {
            moduleId: "defi-compliance",
            question: "What is DeFi?",
            options: [
              { id: "A", text: "A type of traditional bank" },
              {
                id: "B",
                text: "Decentralized Finance, financial services built on blockchain without traditional intermediaries",
              },
              { id: "C", text: "A government financial program" },
              { id: "D", text: "A cryptocurrency exchange" },
            ],
            correctOptionId: "B",
            explanation:
              "DeFi refers to blockchain-based financial services operating through smart contracts.",
            order: 0,
          },
          {
            moduleId: "defi-compliance",
            question: "What is the Travel Rule in crypto compliance?",
            options: [
              { id: "A", text: "Rules about traveling with cryptocurrency" },
              {
                id: "B",
                text: "Requirement to share originator and beneficiary information for crypto transfers above a threshold",
              },
              { id: "C", text: "Regulations about cross-border travel" },
              { id: "D", text: "Rules about hardware wallet transportation" },
            ],
            correctOptionId: "B",
            explanation:
              "The Travel Rule requires VASPs to share originator and beneficiary information for transactions above thresholds.",
            order: 1,
          },
          {
            moduleId: "defi-compliance",
            question: "What is KYC in the context of DeFi?",
            options: [
              { id: "A", text: "Keep Your Crypto" },
              {
                id: "B",
                text: "Know Your Customer, identity verification requirements that may apply to DeFi platforms",
              },
              { id: "C", text: "A cryptocurrency token" },
              { id: "D", text: "A consensus mechanism" },
            ],
            correctOptionId: "B",
            explanation:
              "Know Your Customer requirements verify user identities to prevent money laundering.",
            order: 2,
          },
          {
            moduleId: "defi-compliance",
            question: "What is MiCA?",
            options: [
              { id: "A", text: "A cryptocurrency" },
              {
                id: "B",
                text: "The EU Markets in Crypto-Assets regulation for crypto service providers",
              },
              { id: "C", text: "A DeFi protocol" },
              { id: "D", text: "A blockchain consensus mechanism" },
            ],
            correctOptionId: "B",
            explanation:
              "MiCA is the EU comprehensive regulatory framework for crypto-assets and service providers.",
            order: 3,
          },
          {
            moduleId: "defi-compliance",
            question: "What privacy challenge does on-chain transaction transparency create?",
            options: [
              { id: "A", text: "No challenges, transparency is always good" },
              {
                id: "B",
                text: "All transactions are visible, potentially exposing financial information about identifiable individuals",
              },
              { id: "C", text: "Transactions are completely private" },
              { id: "D", text: "Only governments can see transactions" },
            ],
            correctOptionId: "B",
            explanation:
              "Public blockchain transparency can expose complete financial history when addresses are linked to individuals.",
            order: 4,
          },
          {
            moduleId: "defi-compliance",
            question: "What is a VASP?",
            options: [
              { id: "A", text: "A type of smart contract" },
              {
                id: "B",
                text: "Virtual Asset Service Provider, entities providing crypto-related services subject to regulation",
              },
              { id: "C", text: "A privacy protocol" },
              { id: "D", text: "A validation mechanism" },
            ],
            correctOptionId: "B",
            explanation:
              "VASPs include exchanges, custodians, and other crypto service providers subject to AML requirements.",
            order: 5,
          },
          {
            moduleId: "defi-compliance",
            question: "How can DeFi protocols implement compliant privacy?",
            options: [
              { id: "A", text: "Avoid all regulation" },
              {
                id: "B",
                text: "Use privacy-preserving KYC, zero-knowledge proofs, and selective disclosure mechanisms",
              },
              { id: "C", text: "Collect all user data on-chain" },
              { id: "D", text: "Only serve users in unregulated jurisdictions" },
            ],
            correctOptionId: "B",
            explanation:
              "Compliant privacy solutions include zero-knowledge KYC and selective disclosure mechanisms.",
            order: 6,
          },
          {
            moduleId: "defi-compliance",
            question: "What is AML in crypto compliance?",
            options: [
              { id: "A", text: "Advanced Machine Learning" },
              {
                id: "B",
                text: "Anti-Money Laundering, requirements to detect and prevent money laundering through crypto",
              },
              { id: "C", text: "A blockchain protocol" },
              { id: "D", text: "Automated Market Liquidity" },
            ],
            correctOptionId: "B",
            explanation:
              "AML requirements aim to prevent criminals from disguising illegally obtained funds.",
            order: 7,
          },
          {
            moduleId: "defi-compliance",
            question: "What is the challenge of determining jurisdiction in DeFi?",
            options: [
              { id: "A", text: "DeFi only operates in one jurisdiction" },
              {
                id: "B",
                text: "Decentralized protocols may operate globally without clear geographic boundaries, complicating regulatory compliance",
              },
              { id: "C", text: "All DeFi protocols are in the US" },
              { id: "D", text: "Jurisdiction is always clear in DeFi" },
            ],
            correctOptionId: "B",
            explanation:
              "DeFi protocols operate on global, decentralized networks without clear jurisdictional boundaries.",
            order: 8,
          },
          // MODULE 13: nft-digital-asset-privacy - 9 questions
          {
            moduleId: "nft-digital-asset-privacy",
            question: "What personal data concerns exist with NFTs?",
            options: [
              { id: "A", text: "NFTs contain no personal data" },
              {
                id: "B",
                text: "Wallet addresses linked to NFT ownership may be personal data; metadata may contain personal information",
              },
              { id: "C", text: "Only financial data is involved" },
              { id: "D", text: "NFTs are completely anonymous" },
            ],
            correctOptionId: "B",
            explanation:
              "NFTs create privacy concerns when wallet addresses can be linked to individuals.",
            order: 0,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "Where is NFT metadata typically stored?",
            options: [
              { id: "A", text: "Always directly on the blockchain" },
              {
                id: "B",
                text: "Often off-chain such as IPFS, Arweave, or centralized servers with on-chain pointers",
              },
              { id: "C", text: "Never stored anywhere" },
              { id: "D", text: "Only on mobile devices" },
            ],
            correctOptionId: "B",
            explanation:
              "NFT metadata is typically stored off-chain with on-chain URIs pointing to the content.",
            order: 1,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "What is a Soulbound Token (SBT)?",
            options: [
              { id: "A", text: "A tradeable NFT" },
              {
                id: "B",
                text: "A non-transferable token representing identity, credentials, or achievements",
              },
              { id: "C", text: "A type of cryptocurrency" },
              { id: "D", text: "A gaming token" },
            ],
            correctOptionId: "B",
            explanation:
              "SBTs are non-transferable NFTs tied to a specific wallet, used for credentials or reputation.",
            order: 2,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "How can NFT ownership transparency affect privacy?",
            options: [
              { id: "A", text: "NFT ownership is always private" },
              {
                id: "B",
                text: "Anyone can see which wallet owns which NFTs, potentially revealing collecting habits and wealth",
              },
              { id: "C", text: "Only the owner can see their NFTs" },
              { id: "D", text: "NFT ownership is encrypted" },
            ],
            correctOptionId: "B",
            explanation:
              "On public blockchains, NFT ownership is transparent and can reveal portfolio and wealth.",
            order: 3,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "What privacy consideration applies when NFTs represent real-world assets?",
            options: [
              { id: "A", text: "No privacy considerations" },
              {
                id: "B",
                text: "Links between on-chain tokens and real-world identity or assets may expose personal information",
              },
              { id: "C", text: "Real-world assets do not affect NFT privacy" },
              { id: "D", text: "The blockchain automatically protects privacy" },
            ],
            correctOptionId: "B",
            explanation:
              "NFTs representing real-world assets create links between on-chain activity and real-world identity.",
            order: 4,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "How can GDPR right to erasure apply to NFT metadata?",
            options: [
              { id: "A", text: "It cannot apply to NFTs" },
              {
                id: "B",
                text: "Metadata containing personal data stored off-chain may need to be deleted upon request",
              },
              { id: "C", text: "All NFT data must be deleted" },
              { id: "D", text: "Only on-chain data needs deletion" },
            ],
            correctOptionId: "B",
            explanation:
              "When NFT metadata contains personal data and is stored off-chain, GDPR may require deletion upon request.",
            order: 5,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "What is a privacy-preserving approach for NFT credentials?",
            options: [
              { id: "A", text: "Store all credential details on-chain" },
              {
                id: "B",
                text: "Use zero-knowledge proofs to verify credentials without revealing underlying data",
              },
              { id: "C", text: "Make all credentials public" },
              { id: "D", text: "Avoid using NFTs for credentials" },
            ],
            correctOptionId: "B",
            explanation:
              "ZKPs enable proving credential attributes without revealing the full credential.",
            order: 6,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question:
              "What consent considerations apply to NFT creators storing other people data?",
            options: [
              { id: "A", text: "No consent is needed for blockchain data" },
              {
                id: "B",
                text: "Minting NFTs containing other people personal data requires appropriate consent and legal basis",
              },
              { id: "C", text: "The blockchain automatically provides consent" },
              { id: "D", text: "Only the NFT buyer needs consent" },
            ],
            correctOptionId: "B",
            explanation:
              "NFTs containing personal data about third parties require valid legal basis under GDPR.",
            order: 7,
          },
          {
            moduleId: "nft-digital-asset-privacy",
            question: "What is the privacy implication of NFT royalty mechanisms?",
            options: [
              { id: "A", text: "Royalties have no privacy implications" },
              {
                id: "B",
                text: "On-chain royalty payments create transparent records of all secondary sales and recipient addresses",
              },
              { id: "C", text: "Royalties are always private" },
              { id: "D", text: "Only the original creator can see royalties" },
            ],
            correctOptionId: "B",
            explanation:
              "On-chain royalty mechanisms create permanent, public records of every secondary sale.",
            order: 8,
          },
        ];

        let addedCount = 0;
        let skippedModules = 0;
        const processedModules: string[] = [];

        const questionsByModule = trainingQuestionsSeedData.reduce(
          (acc, q) => {
            if (!acc[q.moduleId]) acc[q.moduleId] = [];
            acc[q.moduleId].push(q);
            return acc;
          },
          {} as Record<string, typeof trainingQuestionsSeedData>,
        );

        for (const [moduleId, questions] of Object.entries(questionsByModule)) {
          const existing = await storage.getTrainingQuestions(moduleId);
          if (existing.length === 0) {
            for (const question of questions) {
              await storage.createTrainingQuestion(question);
              addedCount++;
            }
            processedModules.push(moduleId);
          } else {
            skippedModules++;
          }
        }

        res.status(201).json({
          message: "Training quiz questions seeded successfully",
          questionsAdded: addedCount,
          modulesPopulated: processedModules.length,
          modulesSkipped: skippedModules,
          modulesProcessed: processedModules,
        });
      } catch (error) {
        logger.error("Error seeding training questions:", error);
        res.status(500).json({ error: "Failed to seed training questions" });
      }
    },
  );
  app.post(
    "/api/admin/seed/regulatory-updates",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getRegulatoryUpdates();
        let addedCount = 0;
        let skippedCount = 0;

        // Map string regulation values to enum values
        const regulationMap: Record<string, string> = {
          "EU AI Act": "ai_governance",
          GDPR: "gdpr",
          CCPA: "ccpa",
          DORA: "dora",
          MiCA: "mica",
          "SOC 2": "soc2",
          "NIST CSF": "security",
          HIPAA: "healthcare",
          LGPD: "lgpd",
          PIPL: "pipl",
          Privacy: "privacy",
          "Data Protection": "data_protection",
          Blockchain: "blockchain",
        };

        for (const update of regulatoryUpdatesSeedData) {
          const mappedRegulation = regulationMap[(update as any).regulation] || "privacy";
          const updateData = {
            title: update.title,
            regulation: mappedRegulation as any,
            summary: update.summary,
            fullContent: update.fullContent,
            sourceUrl: update.sourceUrl,
            publishedDate: (update as any).publishDate,
            impactLevel: update.impactLevel as any,
          };
          const exists = existing.find((e) => e.title === updateData.title);
          if (!exists) {
            const createdUpdate = await storage.createRegulatoryUpdate(updateData);
            await createRegulatoryAlertNotifications({
              ...createdUpdate,
              affectedIndustries: (update as any).affectedIndustries,
            });
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        res
          .status(201)
          .json({ message: "Regulatory updates seeded", added: addedCount, skipped: skippedCount });
      } catch (error) {
        logger.error("Error seeding regulatory updates:", error);
        res.status(500).json({ error: "Failed to seed regulatory updates" });
      }
    },
  );

  // POST /api/admin/seed/compliance-artifacts - Seed compliance artifacts (requires orgProfileId)
  app.post(
    "/api/admin/seed/compliance-artifacts",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        if (!dbUser?.orgProfileId) {
          return res
            .status(400)
            .json({ error: "No organization profile found. Please set up organization first." });
        }

        const existing = await storage.getComplianceArtifacts(dbUser.orgProfileId);
        let addedCount = 0;
        let skippedCount = 0;

        // Map artifact types to valid enum values
        const typeMap: Record<string, string> = {
          policy: "policy_document",
          procedure: "policy_document",
          training_record: "evidence",
          assessment: "audit_report",
          certification: "evidence",
          contract: "evidence",
        };

        for (const artifact of complianceArtifactsSeedData) {
          const mappedType = typeMap[(artifact as any).type] || "evidence";
          const artifactData = {
            title: (artifact as any).name,
            type: mappedType as any,
            description: (artifact as any).description,
            version: (artifact as any).version,
            status: "draft" as const,
            orgProfileId: dbUser.orgProfileId,
          };
          const exists = existing.find((e) => e.title === artifactData.title);
          if (!exists) {
            await storage.createComplianceArtifact(artifactData);
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        res
          .status(201)
          .json({
            message: "Compliance artifacts seeded",
            added: addedCount,
            skipped: skippedCount,
          });
      } catch (error) {
        logger.error("Error seeding compliance artifacts:", error);
        res.status(500).json({ error: "Failed to seed compliance artifacts" });
      }
    },
  );

  // POST /api/admin/seed/privacy-controls-enhanced - Seed comprehensive privacy controls
  app.post(
    "/api/admin/seed/privacy-controls-enhanced",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getPrivacyControls();
        let addedCount = 0;
        let skippedCount = 0;

        // Map domain values to valid enum values
        const domainMap: Record<string, string> = {
          data_governance: "governance",
          data_processing: "governance",
          consent_management: "individual_rights",
          breach_response: "security_incident",
          privacy_engineering: "technical_privacy",
          third_party: "vendor_risk",
        };

        for (const control of privacyControlsSeedData) {
          const mappedDomain = domainMap[(control as any).domain] || "governance";
          const controlData = {
            controlId: control.controlId,
            domain: mappedDomain as any,
            title: control.title,
            description: control.description,
            frequency: (control as any).frequency || "annually",
            status: (control as any).status || "not_implemented",
            frameworkMapping: ((control as any).frameworks || []).join(", "),
            evidenceRequired: (control as any).evidenceRequirements || [],
          };
          const exists = existing.find((e) => e.controlId === controlData.controlId);
          if (!exists) {
            await storage.createPrivacyControl(controlData);
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        res
          .status(201)
          .json({ message: "Privacy controls seeded", added: addedCount, skipped: skippedCount });
      } catch (error) {
        logger.error("Error seeding privacy controls:", error);
        res.status(500).json({ error: "Failed to seed privacy controls" });
      }
    },
  );

  // =============================================================================
  // JOURNEY PROGRESS API ROUTES
  // =============================================================================

  // GET /api/journey/progress - Get journey progress for current org
  app.get(
    "/api/journey/progress",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const tenantId = user.tenantId || user.organizationId || "default";

      const progress = await storage.getJourneyProgressByOrg(user.orgProfileId || tenantId);
      res.json(progress);
    }),
  );

  // POST /api/journey/progress - Create journey progress for org
  app.post(
    "/api/journey/progress",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const tenantId = user.tenantId || user.organizationId || "default";

      const parsed = insertJourneyProgressSchema.safeParse({
        ...req.body,
        orgProfileId: user.orgProfileId || tenantId,
      });

      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }

      const progress = await storage.createJourneyProgress(parsed.data);
      res.status(201).json(progress);
    }),
  );

  // PATCH /api/journey/progress/:id - Update journey progress
  app.patch(
    "/api/journey/progress/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const progress = await storage.updateJourneyProgress(id, req.body);

      if (!progress) {
        res.status(404).json({ error: "Journey progress not found" });
        return;
      }

      res.json(progress);
    }),
  );

  // GET /api/journey/progress/:id/steps - Get steps for journey
  app.get(
    "/api/journey/progress/:id/steps",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const steps = await storage.getJourneyStepCompletions(id);
      res.json(steps);
    }),
  );

  // POST /api/journey/progress/:id/steps - Complete a step
  app.post(
    "/api/journey/progress/:id/steps",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;

      const parsed = insertJourneyStepCompletionSchema.safeParse({
        ...req.body,
        journeyProgressId: id,
        completedBy: user.id,
      });

      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }

      const step = await storage.completeJourneyStep(parsed.data);
      res.status(201).json(step);
    }),
  );

  // PATCH /api/journey/progress/:id/steps/:stepId - Update step completion
  app.patch(
    "/api/journey/progress/:id/steps/:stepId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { stepId } = req.params;
      const step = await storage.updateJourneyStepCompletion(stepId, req.body);

      if (!step) {
        res.status(404).json({ error: "Step completion not found" });
        return;
      }

      res.json(step);
    }),
  );

  // GET /api/journey/templates - Get available journey templates
  app.get(
    "/api/journey/templates",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { journeyTemplates } = await import("../documents/journeyTemplates");
      res.json(journeyTemplates);
    }),
  );

  // =============================================================================
  // ECOSYSTEM SYNC API ROUTES
  // =============================================================================

  // GET /api/platform/ecosystem-sync/status - Get current sync status and latest run
  app.get(
    "/api/platform/ecosystem-sync/status",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { isSyncRunning, getNextScheduledRun } =
        await import("../operations/ecosystemSyncScheduler");
      const latestRun = await storage.getLatestEcosystemSyncRun();
      const unresolvedFindings = await storage.getUnresolvedSyncFindings();

      // Calculate findings summary by severity
      const findingsSummary = {
        total: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        info: 0,
      };

      if (latestRun) {
        const runFindings = await storage.getSyncFindingsBySyncRun(latestRun.id);
        findingsSummary.total = runFindings.length;
        for (const finding of runFindings) {
          const severity = finding.severity as keyof typeof findingsSummary;
          if (severity in findingsSummary && severity !== "total") {
            findingsSummary[severity]++;
          }
        }
      }

      res.json({
        isRunning: isSyncRunning(),
        lastRun: latestRun
          ? {
              id: latestRun.id,
              status: latestRun.status,
              healthScore: latestRun.healthScore,
              startedAt: latestRun.startedAt,
              completedAt: latestRun.completedAt,
              findingsSummary,
            }
          : null,
        unresolvedFindings: unresolvedFindings.length,
        nextScheduledRun: getNextScheduledRun(),
      });
    }),
  );

  // GET /api/platform/ecosystem-sync/runs
  app.get(
    "/api/platform/ecosystem-sync/runs",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const limit = parseInt(req.query.limit as string) || 10;
      const runs = await storage.getEcosystemSyncRuns(limit);
      res.json(runs);
    }),
  );

  // GET /api/platform/ecosystem-sync/runs/:id - Get specific sync run with findings
  app.get(
    "/api/platform/ecosystem-sync/runs/:id",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const run = await storage.getEcosystemSyncRun(id);

      if (!run) {
        res.status(404).json({ error: "Sync run not found" });
        return;
      }

      const findings = await storage.getSyncFindingsBySyncRun(id);
      res.json({ ...run, findings });
    }),
  );

  // POST /api/platform/ecosystem-sync/trigger - Manually trigger a sync
  app.post(
    "/api/platform/ecosystem-sync/trigger",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { runManualSync, isSyncRunning } = await import("../operations/ecosystemSyncScheduler");
      const user = req.user as any;

      if (isSyncRunning()) {
        res.status(409).json({ error: "Sync already in progress" });
        return;
      }

      const result = await runManualSync(user.id);
      res.json(result);
    }),
  );

  // GET /api/platform/ecosystem-sync/findings - Get all unresolved findings
  app.get(
    "/api/platform/ecosystem-sync/findings",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const unresolvedOnly = req.query.unresolved !== "false";
      const findings = unresolvedOnly
        ? await storage.getUnresolvedSyncFindings()
        : await storage.getSyncFindingsBySyncRun((req.query.syncRunId as string) || "");
      res.json(findings);
    }),
  );

  // PATCH /api/platform/ecosystem-sync/findings/:id/resolve - Resolve a finding
  app.patch(
    "/api/platform/ecosystem-sync/findings/:id/resolve",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const { notes } = req.body;
      const user = req.user as any;

      const finding = await storage.resolveSyncFinding(id, user.id, notes);

      if (!finding) {
        res.status(404).json({ error: "Finding not found" });
        return;
      }

      res.json(finding);
    }),
  );

  // Start the ecosystem sync scheduler

  // ============================================================
  // Blockchain Compliance Content Generation API Routes
  // ============================================================

  // Utility Routes - Must come before parameterized routes

  // ============================================
  // BYOK (Bring Your Own Key) API Routes
  // ============================================

  // GET /api/byok/keys - List organization's BYOK keys
  app.get(
    "/api/byok/keys",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const queryOrgId = parseInt(req.query.organizationId as string);
      const sessionOrgId = (req as any).user?.orgProfileId
        ? parseInt((req as any).user.orgProfileId)
        : NaN;
      const organizationId = !isNaN(queryOrgId) ? queryOrgId : sessionOrgId;
      if (isNaN(organizationId)) {
        res.status(400).json({ error: "organizationId query parameter is required" });
        return;
      }

      const keys = await storage.getByokClientKeysByOrganization(organizationId);
      res.json(keys);
    }),
  );

  // GET /api/byok/keys/:id - Get specific BYOK key
  app.get(
    "/api/byok/keys/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const keyId = parseInt(req.params.id);
      if (isNaN(keyId)) {
        res.status(400).json({ error: "Invalid key ID" });
        return;
      }

      const key = await storage.getByokClientKey(keyId);
      if (!key) {
        res.status(404).json({ error: "BYOK key not found" });
        return;
      }

      res.json(key);
    }),
  );

  // POST /api/byok/keys/register - Register new BYOK key
  app.post(
    "/api/byok/keys/register",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const {
        organizationId,
        keyArn,
        keyAlias,
        keyUsage,
        supportsEncryption,
        supportsDecryption,
        supportsSigning,
      } = req.body;

      if (!organizationId || !keyArn) {
        res.status(400).json({ error: "organizationId and keyArn are required" });
        return;
      }

      const user = req.user as any;
      const registeredBy = user?.id || "system";

      try {
        const key = await byokService.registerKey(organizationId, keyArn, keyAlias, registeredBy);

        // Update with additional params if provided
        if (
          supportsEncryption !== undefined ||
          supportsDecryption !== undefined ||
          supportsSigning !== undefined
        ) {
          const updated = await storage.updateByokClientKey(key.id, {
            keyUsage: keyUsage || key.keyUsage,
            supportsEncryption: supportsEncryption ?? false,
            supportsDecryption: supportsDecryption ?? false,
            supportsSigning: supportsSigning ?? false,
          });
          res.status(201).json(updated);
          return;
        }

        res.status(201).json(key);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        res.status(400).json({
          error: errMsg,
          code: errCode || "REGISTRATION_ERROR",
        });
      }
    }),
  );

  // POST /api/byok/keys/:id/verify - Verify BYOK key (3-point handshake)
  app.post(
    "/api/byok/keys/:id/verify",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const keyId = parseInt(req.params.id);
      if (isNaN(keyId)) {
        res.status(400).json({ error: "Invalid key ID" });
        return;
      }

      const user = req.user as any;
      const performedBy = user?.id || "system";

      try {
        const result = await byokService.executeHandshake(keyId, performedBy);
        res.json(result);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        res.status(400).json({
          error: errMsg,
          code: errCode || "HANDSHAKE_ERROR",
        });
      }
    }),
  );

  // POST /api/byok/keys/:id/revoke - Revoke/Kill Switch
  app.post(
    "/api/byok/keys/:id/revoke",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const keyId = parseInt(req.params.id);
      if (isNaN(keyId)) {
        res.status(400).json({ error: "Invalid key ID" });
        return;
      }

      const { reason } = req.body;
      if (!reason) {
        res.status(400).json({ error: "reason is required for revocation" });
        return;
      }

      const user = req.user as any;
      const revokedBy = user?.id || "system";

      try {
        const key = await byokService.revokeKey(keyId, revokedBy, reason);
        res.json({ success: true, key });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        res.status(400).json({
          error: errMsg,
          code: errCode || "REVOCATION_ERROR",
        });
      }
    }),
  );

  // GET /api/byok/keys/:id/handshake-events - Get handshake history
  app.get(
    "/api/byok/keys/:id/handshake-events",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const keyId = parseInt(req.params.id);
      if (isNaN(keyId)) {
        res.status(400).json({ error: "Invalid key ID" });
        return;
      }

      const key = await storage.getByokClientKey(keyId);
      if (!key) {
        res.status(404).json({ error: "BYOK key not found" });
        return;
      }

      const events = await storage.getByokHandshakeEvents(keyId);
      res.json(events);
    }),
  );

  // ============================================
  // Sovereign Reporting API Routes
  // ============================================

  // GET /api/sovereign-reports - List organization's sovereign reports
  app.get(
    "/api/sovereign-reports",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const organizationId = parseInt(req.query.organizationId as string);
      if (isNaN(organizationId)) {
        res.status(400).json({ error: "organizationId query parameter is required" });
        return;
      }

      const reports = await storage.getSovereignReportsByOrganization(organizationId);
      res.json(reports);
    }),
  );

  // GET /api/sovereign-reports/:id - Get specific report with audit log and signatures
  app.get(
    "/api/sovereign-reports/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const reportId = parseInt(req.params.id);
      if (isNaN(reportId)) {
        res.status(400).json({ error: "Invalid report ID" });
        return;
      }

      try {
        const reportDetails = await sovereignReportingEngine.getReportDetails(reportId);

        // Get signatures if any
        const signatures = await storage.getReportSignatures(reportId);

        res.json({ ...reportDetails, signatures });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        if (errCode === "REPORT_NOT_FOUND") {
          res.status(404).json({ error: "Report not found" });
          return;
        }
        throw error;
      }
    }),
  );

  // POST /api/sovereign-reports - Create new sovereign report
  app.post(
    "/api/sovereign-reports",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { organizationId, title, reportType, fiscalYear, reportingPeriod, byokKeyId, data } =
        req.body;

      if (!organizationId || !title || !reportType || !fiscalYear || !reportingPeriod) {
        res.status(400).json({
          error: "organizationId, title, reportType, fiscalYear, and reportingPeriod are required",
        });
        return;
      }

      const validReportTypes = [
        "esma_esef",
        "mica_white_paper",
        "dora_resilience",
        "vasp_registration",
        "travel_rule",
        "carf_dac8",
        "nca_passport",
        "market_abuse",
      ];

      if (!validReportTypes.includes(reportType)) {
        res.status(400).json({
          error: `Invalid reportType. Must be one of: ${validReportTypes.join(", ")}`,
        });
        return;
      }

      const user = req.user as any;

      try {
        const result = await sovereignReportingEngine.generateReport({
          organizationId,
          title,
          reportType,
          fiscalYear,
          reportingPeriod,
          byokKeyId,
          data: data || {},
          createdBy: user?.id || "system",
        });

        res.status(201).json(result);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        res.status(400).json({
          error: errMsg,
          code: errCode || "REPORT_GENERATION_ERROR",
        });
      }
    }),
  );

  // POST /api/sovereign-reports/:id/generate-ixbrl - Generate iXBRL content
  app.post(
    "/api/sovereign-reports/:id/generate-ixbrl",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const reportId = parseInt(req.params.id);
      if (isNaN(reportId)) {
        res.status(400).json({ error: "Invalid report ID" });
        return;
      }

      try {
        const ixbrlContent = await sovereignReportingEngine.generateIXBRL(reportId);
        res.json({
          success: true,
          ixbrlContent,
          contentLength: ixbrlContent.length,
          hash: require("crypto").createHash("sha256").update(ixbrlContent).digest("hex"),
        });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        if (errCode === "REPORT_NOT_FOUND") {
          res.status(404).json({ error: "Report not found" });
          return;
        }
        res.status(400).json({
          error: errMsg,
          code: errCode || "IXBRL_GENERATION_ERROR",
        });
      }
    }),
  );

  // POST /api/sovereign-reports/:id/encrypt - Encrypt report with BYOK key
  app.post(
    "/api/sovereign-reports/:id/encrypt",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const reportId = parseInt(req.params.id);
      if (isNaN(reportId)) {
        res.status(400).json({ error: "Invalid report ID" });
        return;
      }

      const user = req.user as any;
      const performedBy = user?.id || "system";

      try {
        await sovereignReportingEngine.encryptReport(reportId, performedBy);
        const report = await storage.getSovereignReport(reportId);
        res.json({
          success: true,
          message: "Report encrypted successfully",
          status: report?.status,
        });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        if (errCode === "REPORT_NOT_FOUND") {
          res.status(404).json({ error: "Report not found" });
          return;
        }
        res.status(400).json({
          error: errMsg,
          code: errCode || "ENCRYPTION_ERROR",
        });
      }
    }),
  );

  // POST /api/sovereign-reports/:id/sign - Sign report with BYOK key
  app.post(
    "/api/sovereign-reports/:id/sign",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const reportId = parseInt(req.params.id);
      if (isNaN(reportId)) {
        res.status(400).json({ error: "Invalid report ID" });
        return;
      }

      const user = req.user as any;
      const signedBy = user?.id || "system";

      try {
        await sovereignReportingEngine.signReport(reportId, signedBy);
        const report = await storage.getSovereignReport(reportId);
        res.json({
          success: true,
          message: "Report signed successfully",
          status: report?.status,
          signedAt: report?.signedAt,
          signatureAlgorithm: report?.signatureAlgorithm,
        });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        if (errCode === "REPORT_NOT_FOUND") {
          res.status(404).json({ error: "Report not found" });
          return;
        }
        res.status(400).json({
          error: errMsg,
          code: errCode || "SIGNING_ERROR",
        });
      }
    }),
  );

  // POST /api/sovereign-reports/:id/submit - Submit report to NCA
  app.post(
    "/api/sovereign-reports/:id/submit",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const reportId = parseInt(req.params.id);
      if (isNaN(reportId)) {
        res.status(400).json({ error: "Invalid report ID" });
        return;
      }

      const { ncaCode } = req.body;
      if (!ncaCode) {
        res.status(400).json({ error: "ncaCode is required" });
        return;
      }

      const user = req.user as any;
      const submittedBy = user?.id || "system";

      try {
        await sovereignReportingEngine.submitReport(reportId, ncaCode, submittedBy);
        const report = await storage.getSovereignReport(reportId);
        res.json({
          success: true,
          message: `Report submitted to ${ncaCode}`,
          status: report?.status,
          submittedAt: report?.submittedAt,
          ncaResponseCode: report?.ncaResponseCode,
          ncaResponseMessage: report?.ncaResponseMessage,
        });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        if (errCode === "REPORT_NOT_FOUND") {
          res.status(404).json({ error: "Report not found" });
          return;
        }
        res.status(400).json({
          error: errMsg,
          code: errCode || "SUBMISSION_ERROR",
        });
      }
    }),
  );

  // GET /api/esma-taxonomy-mappings - List taxonomy mappings
  app.get(
    "/api/esma-taxonomy-mappings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const organizationId = parseInt(req.query.organizationId as string);
      if (isNaN(organizationId)) {
        res.status(400).json({ error: "organizationId query parameter is required" });
        return;
      }

      const mappings = await storage.getEsmaTaxonomyMappings(organizationId);
      res.json(mappings);
    }),
  );

  // GET /api/calculation-linkbase-rules - List calculation rules
  app.get(
    "/api/calculation-linkbase-rules",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const reportType = req.query.reportType as string;
      if (!reportType) {
        res.status(400).json({ error: "reportType query parameter is required" });
        return;
      }

      const rules = await storage.getCalculationLinkbaseRules(reportType);
      res.json(rules);
    }),
  );

  // BLOCKCHAIN CUSTOMER CONNECTIONS API
  // Enables blockchain businesses to connect their systems to Halogate compliance
  // ============================================================================

  // GET /api/blockchain-connections - List all connections for org
  app.get(
    "/api/blockchain-connections",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const result = await db.query.blockchainCustomerConnections.findMany({
        where: eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        orderBy: (c, { desc }) => [desc(c.createdAt)],
      });
      res.json({ connections: result, total: result.length });
    }),
  );

  // GET /api/blockchain-connections/:id - Get single connection
  app.get(
    "/api/blockchain-connections/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const result = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!result) {
        res.status(404).json({ error: "Connection not found" });
        return;
      }
      res.json(result);
    }),
  );

  // POST /api/blockchain-connections - Create new connection
  app.post(
    "/api/blockchain-connections",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const parseResult = insertBlockchainCustomerConnectionSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({ error: "Validation failed", details: parseResult.error.format() });
        return;
      }
      const [connection] = await db
        .insert(blockchainCustomerConnections)
        .values({ ...parseResult.data, orgProfileId, configuredBy: user?.id })
        .returning();

      // Log audit trail
      await db.insert(blockchainConnectionAuditLog).values({
        connectionId: connection.id,
        action: "connection_created",
        performedBy: user?.id,
        newState: connection as any,
        details: `Created ${connection.connectionType} connection: ${connection.name}`,
      });

      res.status(201).json(connection);
    }),
  );

  // PATCH /api/blockchain-connections/:id - Update connection
  app.patch(
    "/api/blockchain-connections/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const existing = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!existing) {
        res.status(404).json({ error: "Connection not found" });
        return;
      }

      const [updated] = await db
        .update(blockchainCustomerConnections)
        .set({ ...req.body, updatedAt: new Date() })
        .where(
          and(
            eq(blockchainCustomerConnections.id, id),
            eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
          ),
        )
        .returning();

      await db.insert(blockchainConnectionAuditLog).values({
        connectionId: id,
        action: "connection_updated",
        performedBy: user?.id,
        previousState: existing as any,
        newState: updated as any,
        details: `Updated connection: ${updated.name}`,
      });

      res.json(updated);
    }),
  );

  // DELETE /api/blockchain-connections/:id - Delete connection
  app.delete(
    "/api/blockchain-connections/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const existing = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!existing) {
        res.status(404).json({ error: "Connection not found" });
        return;
      }

      await db.insert(blockchainConnectionAuditLog).values({
        connectionId: id,
        action: "connection_deleted",
        performedBy: user?.id,
        previousState: existing as any,
        details: `Deleted connection: ${existing.name}`,
      });

      await db
        .delete(blockchainCustomerConnections)
        .where(
          and(
            eq(blockchainCustomerConnections.id, id),
            eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
          ),
        );
      res.json({ success: true, message: "Connection deleted" });
    }),
  );

  // POST /api/blockchain-connections/:id/test - Test connection
  app.post(
    "/api/blockchain-connections/:id/test",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const connection = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!connection) {
        res.status(404).json({ error: "Connection not found" });
        return;
      }

      // Simulate connection test based on connection type
      const testResults: { success: boolean; latencyMs: number; details: string } = {
        success: true,
        latencyMs: 0,
        details: `${connection.connectionType} connection test successful`,
      };

      // Update last sync status
      await db
        .update(blockchainCustomerConnections)
        .set({
          lastSyncAt: new Date(),
          lastSyncStatus: testResults.success ? "success" : "failed",
          avgResponseTimeMs: testResults.latencyMs,
          status: testResults.success ? "active" : "error",
        })
        .where(
          and(
            eq(blockchainCustomerConnections.id, id),
            eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
          ),
        );

      res.json(testResults);
    }),
  );

  // POST /api/blockchain-connections/:id/sync - Trigger manual sync
  app.post(
    "/api/blockchain-connections/:id/sync",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const connection = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!connection) {
        res.status(404).json({ error: "Connection not found" });
        return;
      }

      // Simulate sync operation
      const syncResult = {
        success: true,
        eventsProcessed: 0,
        transactionsProcessed: 0,
        syncDurationMs: 0,
      };

      await db
        .update(blockchainCustomerConnections)
        .set({
          lastSyncAt: new Date(),
          lastSyncStatus: "success",
          totalEventsReceived: (connection.totalEventsReceived || 0) + syncResult.eventsProcessed,
          totalTransactionsProcessed:
            (connection.totalTransactionsProcessed || 0) + syncResult.transactionsProcessed,
        })
        .where(
          and(
            eq(blockchainCustomerConnections.id, id),
            eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
          ),
        );

      res.json(syncResult);
    }),
  );

  // GET /api/blockchain-connections/:id/events - Get connection events
  app.get(
    "/api/blockchain-connections/:id/events",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const conn = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!conn) {
        return res.status(404).json({ error: "Connection not found" });
      }
      const result = await db.query.blockchainConnectionEvents.findMany({
        where: eq(blockchainConnectionEvents.connectionId, id),
        orderBy: (e, { desc }) => [desc(e.createdAt)],
        limit: 100,
      });
      res.json(result);
    }),
  );

  // GET /api/blockchain-connections/:id/audit-log - Get connection audit log
  app.get(
    "/api/blockchain-connections/:id/audit-log",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const conn = await db.query.blockchainCustomerConnections.findFirst({
        where: and(
          eq(blockchainCustomerConnections.id, id),
          eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
        ),
      });
      if (!conn) {
        return res.status(404).json({ error: "Connection not found" });
      }
      const result = await db.query.blockchainConnectionAuditLog.findMany({
        where: eq(blockchainConnectionAuditLog.connectionId, id),
        orderBy: (l, { desc }) => [desc(l.createdAt)],
        limit: 50,
      });
      res.json(result);
    }),
  );

  // GET /api/blockchain-connections/health/overview - Get overall health status
  app.get(
    "/api/blockchain-connections/health/overview",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const connections = await db.query.blockchainCustomerConnections.findMany({
        where: eq(blockchainCustomerConnections.orgProfileId, orgProfileId),
      });

      const healthOverview = {
        totalConnections: connections.length,
        activeConnections: connections.filter((c) => c.status === "active").length,
        errorConnections: connections.filter((c) => c.status === "error").length,
        pendingConnections: connections.filter(
          (c) => c.status === "pending_setup" || c.status === "credentials_required",
        ).length,
        averageHealthScore:
          connections.length > 0
            ? Math.round(
                connections.reduce((sum, c) => sum + (c.healthScore || 0), 0) / connections.length,
              )
            : 100,
        connectionsByType: {
          api_direct: connections.filter((c) => c.connectionType === "api_direct").length,
          webhook_inbound: connections.filter((c) => c.connectionType === "webhook_inbound").length,
          travel_rule_network: connections.filter((c) => c.connectionType === "travel_rule_network")
            .length,
          rpc_node: connections.filter((c) => c.connectionType === "rpc_node").length,
          batch_upload: connections.filter((c) => c.connectionType === "batch_upload").length,
          custody_api: connections.filter((c) => c.connectionType === "custody_api").length,
        },
      };

      res.json(healthOverview);
    }),
  );

  // ============================================
  // Partner QBR Templates & Reports API
  // ============================================

  // GET /api/partner/qbr/templates - List partner's QBR templates
  app.get(
    "/api/partner/qbr/templates",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;

      let partnerId: string;

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        if (partner.tier !== "gold" && partner.tier !== "platinum") {
          return res
            .status(403)
            .json({
              error: "QBR Templates feature is only available for Gold and Platinum partners",
            });
        }
        partnerId = partner.id;
      } else {
        const { partnerId: reqPartnerId } = req.query;
        if (!reqPartnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        partnerId = reqPartnerId as string;
      }

      const templates = await db
        .select()
        .from(partnerQbrTemplates)
        .where(eq(partnerQbrTemplates.partnerId, partnerId))
        .orderBy(desc(partnerQbrTemplates.createdAt));
      res.json(templates);
    }),
  );

  // POST /api/partner/qbr/templates - Create new template
  app.post(
    "/api/partner/qbr/templates",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;

      let partnerId: string;
      let partnerCode: string;

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        if (partner.tier !== "gold" && partner.tier !== "platinum") {
          return res
            .status(403)
            .json({
              error: "QBR Templates feature is only available for Gold and Platinum partners",
            });
        }
        partnerId = partner.id;
        partnerCode = partner.partnerCode;
      } else {
        const { partnerId: reqPartnerId } = req.body;
        if (!reqPartnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        const partner = await storage.getResellerPartnerById(reqPartnerId);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        partnerId = partner.id;
        partnerCode = partner.partnerCode;
      }

      const data = insertPartnerQbrTemplateSchema.parse({
        ...req.body,
        partnerId,
        partnerCode,
      });

      // If this is being set as default, unset other defaults
      if (data.isDefault) {
        await db
          .update(partnerQbrTemplates)
          .set({ isDefault: false, updatedAt: new Date() })
          .where(eq(partnerQbrTemplates.partnerId, partnerId));
      }

      const [template] = await db.insert(partnerQbrTemplates).values(data).returning();
      res.status(201).json(template);
    }),
  );

  // PUT /api/partner/qbr/templates/:id - Update template
  app.put(
    "/api/partner/qbr/templates/:id",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const templateId = req.params.id;

      const [template] = await db
        .select()
        .from(partnerQbrTemplates)
        .where(eq(partnerQbrTemplates.id, templateId));
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner || partner.id !== template.partnerId) {
          return res.status(403).json({ error: "Access denied" });
        }
      }

      const { templateName, sections, isDefault } = req.body;

      // If this is being set as default, unset other defaults
      if (isDefault) {
        await db
          .update(partnerQbrTemplates)
          .set({ isDefault: false, updatedAt: new Date() })
          .where(
            and(
              eq(partnerQbrTemplates.partnerId, template.partnerId),
              ne(partnerQbrTemplates.id, templateId),
            ),
          );
      }

      const [updated] = await db
        .update(partnerQbrTemplates)
        .set({ templateName, sections, isDefault, updatedAt: new Date() })
        .where(eq(partnerQbrTemplates.id, templateId))
        .returning();

      res.json(updated);
    }),
  );

  // DELETE /api/partner/qbr/templates/:id - Delete template
  app.delete(
    "/api/partner/qbr/templates/:id",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const templateId = req.params.id;

      const [template] = await db
        .select()
        .from(partnerQbrTemplates)
        .where(eq(partnerQbrTemplates.id, templateId));
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner || partner.id !== template.partnerId) {
          return res.status(403).json({ error: "Access denied" });
        }
      }

      await db.delete(partnerQbrTemplates).where(eq(partnerQbrTemplates.id, templateId));
      res.json({ success: true });
    }),
  );

  // GET /api/partner/qbr/generate/:clientId - Generate QBR report for a client
  app.get(
    "/api/partner/qbr/generate/:clientId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const clientOrgId = req.params.clientId;
      const { templateId } = req.query;

      let partnerId: string;
      let partnerName: string;

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        if (partner.tier !== "gold" && partner.tier !== "platinum") {
          return res
            .status(403)
            .json({
              error: "QBR Reports feature is only available for Gold and Platinum partners",
            });
        }
        partnerId = partner.id;
        partnerName = partner.companyName;
      } else {
        const { partnerId: reqPartnerId } = req.query;
        if (!reqPartnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        const partner = await storage.getResellerPartnerById(reqPartnerId as string);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        partnerId = partner.id;
        partnerName = partner.companyName;
      }

      // Verify client belongs to partner
      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
      const client = submissions.find((s) => s.provisionedOrgId === clientOrgId);
      if (!client) {
        return res
          .status(404)
          .json({ error: "Client not found or not associated with this partner" });
      }

      // Get template if specified
      let template = null;
      if (templateId) {
        const [t] = await db
          .select()
          .from(partnerQbrTemplates)
          .where(eq(partnerQbrTemplates.id, templateId as string));
        template = t;
      } else {
        // Use default template
        const [t] = await db
          .select()
          .from(partnerQbrTemplates)
          .where(
            and(
              eq(partnerQbrTemplates.partnerId, partnerId),
              eq(partnerQbrTemplates.isDefault, true),
            ),
          );
        template = t;
      }

      // Calculate report period (last quarter)
      const now = new Date();
      const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 - 3, 1);
      const quarterEnd = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 0);

      // Generate report data
      const reportData = {
        clientName: client.clientCompanyName,
        reportPeriod: {
          start: quarterStart.toISOString(),
          end: quarterEnd.toISOString(),
        },
        generatedBy: partnerName,
        sections:
          template?.sections
            ?.filter((s: Record<string, unknown>) => s.enabled)
            .map((s: Record<string, unknown>) => ({
              type: s.type,
              title: s.title,
              data: generateSectionData(s.type),
            })) ||
          getDefaultSections().map((s) => ({
            type: s.type,
            title: s.title,
            data: generateSectionData(s.type),
          })),
        summary: {
          overallScore: 78,
          previousScore: 72,
          scoreTrend: "up",
          keyHighlights: [
            "Compliance score improved by 6 points",
            "All critical workflows adopted",
            "Zero high-severity incidents",
          ],
          actionItems: [
            "Complete vendor risk assessments",
            "Update data retention policies",
            "Schedule staff training sessions",
          ],
          nextQuarterGoals: [
            "Achieve 85% compliance score",
            "Implement automated evidence collection",
            "Complete SOC 2 audit preparation",
          ],
        },
      };

      // Save the report
      const [report] = await db
        .insert(partnerQbrReports)
        .values({
          partnerId,
          clientOrgId,
          templateId: template?.id || null,
          reportData,
          generatedAt: new Date(),
        })
        .returning();

      res.json(report);
    }),
  );

  // GET /api/partner/qbr/reports - List generated reports
  app.get(
    "/api/partner/qbr/reports",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const { clientId } = req.query;

      let partnerId: string;

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner) {
          return res.status(404).json({ error: "Partner not found" });
        }
        partnerId = partner.id;
      } else {
        const { partnerId: reqPartnerId } = req.query;
        if (!reqPartnerId) {
          return res.status(400).json({ error: "Partner ID required for admin access" });
        }
        partnerId = reqPartnerId as string;
      }

      let query = db
        .select()
        .from(partnerQbrReports)
        .where(eq(partnerQbrReports.partnerId, partnerId));

      if (clientId) {
        query = db
          .select()
          .from(partnerQbrReports)
          .where(
            and(
              eq(partnerQbrReports.partnerId, partnerId),
              eq(partnerQbrReports.clientOrgId, clientId as string),
            ),
          );
      }

      const reports = await query.orderBy(desc(partnerQbrReports.generatedAt));
      res.json(reports);
    }),
  );

  // POST /api/partner/qbr/reports/:reportId/mark-presented - Mark report as presented
  app.post(
    "/api/partner/qbr/reports/:reportId/mark-presented",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const reportId = req.params.reportId;
      const { notes } = req.body;

      const [report] = await db
        .select()
        .from(partnerQbrReports)
        .where(eq(partnerQbrReports.id, reportId));
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner || partner.id !== report.partnerId) {
          return res.status(403).json({ error: "Access denied" });
        }
      }

      const [updated] = await db
        .update(partnerQbrReports)
        .set({ presentedAt: new Date(), notes, updatedAt: new Date() })
        .where(eq(partnerQbrReports.id, reportId))
        .returning();

      res.json(updated);
    }),
  );

  // GET /api/partner/qbr/reports/:reportId - Get single report details
  app.get(
    "/api/partner/qbr/reports/:reportId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const reportId = req.params.reportId;

      const [report] = await db
        .select()
        .from(partnerQbrReports)
        .where(eq(partnerQbrReports.id, reportId));
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }

      if (user.role === "reseller") {
        const partner = await storage.getResellerPartnerByUserId(user.id);
        if (!partner || partner.id !== report.partnerId) {
          return res.status(403).json({ error: "Access denied" });
        }
      }

      res.json(report);
    }),
  );

  seedSupportTicketsOnStartup(storage).catch((err) =>
    logger.error("Error seeding support tickets:", err),
  );
}

function getDefaultSections() {
  return [
    { id: "1", type: "executive_summary", title: "Executive Summary", enabled: true, order: 1 },
    {
      id: "2",
      type: "compliance_score_trend",
      title: "Compliance Score Trend",
      enabled: true,
      order: 2,
    },
    { id: "3", type: "workflow_adoption", title: "Workflow Adoption", enabled: true, order: 3 },
    { id: "4", type: "feature_utilization", title: "Feature Utilization", enabled: true, order: 4 },
    { id: "5", type: "risk_highlights", title: "Risk Highlights", enabled: true, order: 5 },
    { id: "6", type: "action_items", title: "Action Items", enabled: true, order: 6 },
    { id: "7", type: "next_quarter_goals", title: "Next Quarter Goals", enabled: true, order: 7 },
  ];
}

function generateSectionData(sectionType: string): Record<string, unknown> {
  switch (sectionType) {
    case "executive_summary":
      return {
        overview: "This quarter showed strong progress in compliance maturity.",
        keyMetrics: {
          complianceScore: 78,
          activeUsers: 45,
          workflowsCompleted: 234,
          incidentsResolved: 12,
        },
      };
    case "compliance_score_trend":
      return {
        currentScore: 78,
        previousScore: 72,
        trend: [
          { month: "Jan", score: 68 },
          { month: "Feb", score: 72 },
          { month: "Mar", score: 78 },
        ],
        breakdown: { policies: 82, training: 75, incidents: 80, vendors: 74 },
      };
    case "workflow_adoption":
      return {
        totalWorkflows: 15,
        activeWorkflows: 12,
        adoptionRate: 80,
        topWorkflows: [
          { name: "Data Subject Access Request", usage: 156 },
          { name: "Vendor Risk Assessment", usage: 89 },
          { name: "Incident Response", usage: 45 },
        ],
      };
    case "feature_utilization":
      return {
        features: [
          { name: "Policy Management", usage: 92 },
          { name: "Training Module", usage: 78 },
          { name: "Risk Register", usage: 65 },
          { name: "Audit Trails", usage: 88 },
        ],
        recommendations: [
          "Consider enabling AI-powered document review",
          "Implement automated evidence collection",
        ],
      };
    case "risk_highlights":
      return {
        openRisks: 8,
        closedRisks: 15,
        criticalRisks: 1,
        highRisks: 3,
        mediumRisks: 4,
        topRisks: [
          { title: "Outdated vendor contracts", severity: "high", status: "in_progress" },
          { title: "Missing data retention policy", severity: "medium", status: "open" },
        ],
      };
    case "action_items":
      return {
        completed: 18,
        inProgress: 7,
        pending: 5,
        items: [
          { title: "Update privacy policy", status: "completed", dueDate: "2024-01-15" },
          {
            title: "Complete SOC 2 readiness assessment",
            status: "in_progress",
            dueDate: "2024-02-28",
          },
          { title: "Train new employees on GDPR", status: "pending", dueDate: "2024-03-15" },
        ],
      };
    case "next_quarter_goals":
      return {
        goals: [
          { goal: "Achieve 85% compliance score", priority: "high", target: "Q2 2024" },
          {
            goal: "Implement automated evidence collection",
            priority: "medium",
            target: "Q2 2024",
          },
          { goal: "Complete SOC 2 Type I audit", priority: "high", target: "Q2 2024" },
        ],
        milestones: [
          { date: "2024-04-01", milestone: "Kick off SOC 2 preparation" },
          { date: "2024-05-15", milestone: "Complete gap assessment" },
          { date: "2024-06-30", milestone: "Audit readiness review" },
        ],
      };
    default:
      return {};
  }
}
