import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { z } from "zod";
import { trustCenterService } from "../services/trustCenterService";
import {
  insertTrustCenterSectionSchema,
  insertTrustCenterCertificationSchema,
  insertTrustCenterDocumentSchema,
  insertTrustCenterFaqSchema,
} from "@shared/schema";
import { createRateLimit } from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";

const publicRateLimit = createRateLimit({ windowMs: 60 * 60 * 1000, max: 10 });

export function registerTrustCenterRoutes(app: Express) {
  // GET /api/trust-center/:orgSlug - Public trust center view (no auth, rate limited)
  app.get("/api/trust-center/:orgSlug", publicRateLimit, async (req: Request, res: Response) => {
    try {
      const { orgSlug } = req.params;
      const orgProfile = await storage.getOrgProfileBySlug(orgSlug);
      if (!orgProfile) {
        return res.status(404).json({ error: "Organization not found" });
      }
      const section = await storage.getTrustCenterSection(orgProfile.id);
      const certifications = await storage.getTrustCenterCertifications(orgProfile.id);
      const documents = await storage.getTrustCenterDocuments(orgProfile.id);
      const faqs = await storage.getTrustCenterFaqs(orgProfile.id);

      const publicDocuments = documents.filter((d) => d.accessLevel === "public");

      res.json({
        organization: {
          id: orgProfile.id,
          name: orgProfile.name,
          slug: orgSlug,
        },
        section: section || null,
        certifications: certifications.filter((c) => c.status === "active"),
        documents: publicDocuments,
        faqs: faqs.filter((f) => f.isPublic),
      });
    } catch (error) {
      logger.error("Error fetching public trust center:", error);
      res.status(500).json({ error: "Failed to fetch trust center" });
    }
  });

  // GET /api/trust-center-admin - Get org's trust center config (requires auth)
  app.get("/api/trust-center-admin", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const section = await storage.getTrustCenterSection(orgProfileId);
      const certifications = await storage.getTrustCenterCertifications(orgProfileId);
      const documents = await storage.getTrustCenterDocuments(orgProfileId);
      const faqs = await storage.getTrustCenterFaqs(orgProfileId);
      res.json({ section, certifications, documents, faqs });
    } catch (error) {
      logger.error("Error fetching trust center admin:", error);
      res.status(500).json({ error: "Failed to fetch trust center config" });
    }
  });

  // PUT /api/trust-center-admin/section - Update trust center config
  app.put(
    "/api/trust-center-admin/section",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertTrustCenterSectionSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const section = await storage.upsertTrustCenterSection({ ...req.body, orgProfileId });
        await logAuditEvent(
          req,
          "UPDATE",
          "trust_center_section",
          section.id,
          "Updated trust center section config",
        );
        res.json(section);
      } catch (error) {
        logger.error("Error updating trust center section:", error);
        res.status(500).json({ error: "Failed to update trust center section" });
      }
    }),
  );

  // CRUD for /api/trust-center-admin/certifications
  app.get(
    "/api/trust-center-admin/certifications",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const certifications = await storage.getTrustCenterCertifications(orgProfileId);
        res.json(certifications);
      } catch (error) {
        logger.error("Error fetching trust center certifications:", error);
        res.status(500).json({ error: "Failed to fetch certifications" });
      }
    },
  );

  app.post(
    "/api/trust-center-admin/certifications",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertTrustCenterCertificationSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const certification = await storage.createTrustCenterCertification({
          ...req.body,
          orgProfileId,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "trust_center_certification",
          certification.id,
          `Created: ${certification.name}`,
        );
        res.status(201).json(certification);
      } catch (error) {
        logger.error("Error creating trust center certification:", error);
        res.status(500).json({ error: "Failed to create certification" });
      }
    }),
  );

  app.put(
    "/api/trust-center-admin/certifications/:id",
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
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }

        const certifications = await storage.getTrustCenterCertifications(orgProfileId);
        const existing = certifications.find((c) => c.id === req.params.id);

        if (!existing) {
          return res.status(404).json({ error: "Certification not found" });
        }

        const certification = await storage.updateTrustCenterCertification(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "trust_center_certification",
          req.params.id,
          `Updated: ${certification?.name || req.body.name}`,
        );
        res.json(certification);
      } catch (error) {
        logger.error("Error updating trust center certification:", error);
        res.status(500).json({ error: "Failed to update certification" });
      }
    }),
  );

  app.delete(
    "/api/trust-center-admin/certifications/:id",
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
        await storage.deleteTrustCenterCertification(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "trust_center_certification",
          req.params.id,
          "Deleted certification",
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting trust center certification:", error);
        res.status(500).json({ error: "Failed to delete certification" });
      }
    }),
  );

  // CRUD for /api/trust-center-admin/documents
  app.get(
    "/api/trust-center-admin/documents",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const documents = await storage.getTrustCenterDocuments(orgProfileId);
        res.json(documents);
      } catch (error) {
        logger.error("Error fetching trust center documents:", error);
        res.status(500).json({ error: "Failed to fetch documents" });
      }
    },
  );

  app.post(
    "/api/trust-center-admin/documents",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertTrustCenterDocumentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const document = await storage.createTrustCenterDocument({
          ...req.body,
          orgProfileId,
          uploadedBy: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "trust_center_document",
          document.id,
          `Created: ${document.title}`,
        );
        res.status(201).json(document);
      } catch (error) {
        logger.error("Error creating trust center document:", error);
        res.status(500).json({ error: "Failed to create document" });
      }
    }),
  );

  app.put(
    "/api/trust-center-admin/documents/:id",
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
        const document = await storage.updateTrustCenterDocument(req.params.id, req.body);
        if (!document) {
          return res.status(404).json({ error: "Document not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "trust_center_document",
          req.params.id,
          `Updated: ${document.title}`,
        );
        res.json(document);
      } catch (error) {
        logger.error("Error updating trust center document:", error);
        res.status(500).json({ error: "Failed to update document" });
      }
    }),
  );

  app.delete(
    "/api/trust-center-admin/documents/:id",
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
        await storage.deleteTrustCenterDocument(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "trust_center_document",
          req.params.id,
          "Deleted document",
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting trust center document:", error);
        res.status(500).json({ error: "Failed to delete document" });
      }
    }),
  );

  // CRUD for /api/trust-center-admin/faqs
  app.get("/api/trust-center-admin/faqs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const faqs = await storage.getTrustCenterFaqs(orgProfileId);
      res.json(faqs);
    } catch (error) {
      logger.error("Error fetching trust center FAQs:", error);
      res.status(500).json({ error: "Failed to fetch FAQs" });
    }
  });

  app.post(
    "/api/trust-center-admin/faqs",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertTrustCenterFaqSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const faq = await storage.createTrustCenterFaq({ ...req.body, orgProfileId });
        await logAuditEvent(
          req,
          "CREATE",
          "trust_center_faq",
          faq.id,
          `Created FAQ: ${faq.question.substring(0, 50)}`,
        );
        res.status(201).json(faq);
      } catch (error) {
        logger.error("Error creating trust center FAQ:", error);
        res.status(500).json({ error: "Failed to create FAQ" });
      }
    }),
  );

  app.put(
    "/api/trust-center-admin/faqs/:id",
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
        const faq = await storage.updateTrustCenterFaq(req.params.id, req.body);
        if (!faq) {
          return res.status(404).json({ error: "FAQ not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "trust_center_faq",
          req.params.id,
          `Updated FAQ: ${faq.question.substring(0, 50)}`,
        );
        res.json(faq);
      } catch (error) {
        logger.error("Error updating trust center FAQ:", error);
        res.status(500).json({ error: "Failed to update FAQ" });
      }
    }),
  );

  app.delete(
    "/api/trust-center-admin/faqs/:id",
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
        await storage.deleteTrustCenterFaq(req.params.id);
        await logAuditEvent(req, "DELETE", "trust_center_faq", req.params.id, "Deleted FAQ");
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting trust center FAQ:", error);
        res.status(500).json({ error: "Failed to delete FAQ" });
      }
    }),
  );

  // =====================================================
  // TRUST CENTER LIVE PUBLISHING SYSTEM
  // =====================================================

  const slugPattern = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;
  const trustCenterConfigSchema = z.object({
    displayName: z.string().min(1).max(100).optional(),
    description: z.string().max(500).optional(),
    logoUrl: z.string().url().max(500).optional().nullable(),
    primaryColor: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, "Must be valid hex color")
      .optional(),
    securityEmail: z.string().email().max(255).optional().nullable(),
    privacyEmail: z.string().email().max(255).optional().nullable(),
    customSlug: z
      .string()
      .min(3)
      .max(50)
      .regex(slugPattern, "Slug must be lowercase alphanumeric with hyphens, 3-50 chars")
      .optional(),
    sectionsEnabled: z
      .object({
        security_overview: z.boolean().optional(),
        compliance_status: z.boolean().optional(),
        certifications: z.boolean().optional(),
        data_handling: z.boolean().optional(),
        contact_info: z.boolean().optional(),
      })
      .optional(),
  });

  // GET /api/trust-center/config - Get current tenant's trust center config
  app.get("/api/trust-center/config", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const config = await trustCenterService.getTrustCenterConfig(orgProfileId);
      const orgProfile = await storage.getOrgProfile(orgProfileId);

      if (!config) {
        const suggestedSlug = await trustCenterService.generateSlugForOrg(orgProfileId);
        return res.json({
          config: null,
          suggestedSlug,
          companyName: orgProfile?.companyName || "Organization",
        });
      }

      res.json({ config, companyName: orgProfile?.companyName });
    } catch (error) {
      logger.error("Error fetching trust center config:", error);
      res.status(500).json({ error: "Failed to fetch trust center config" });
    }
  });

  // PUT /api/trust-center/config - Update trust center config
  app.put(
    "/api/trust-center/config",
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
        const parseResult = trustCenterConfigSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parseResult.error.errors });
        }

        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }

        const validatedData = parseResult.data;

        if (validatedData.customSlug) {
          const existingConfig = await storage.getTrustCenterConfigBySlug(validatedData.customSlug);
          const currentConfig = await trustCenterService.getTrustCenterConfig(orgProfileId);
          if (existingConfig && existingConfig.orgProfileId !== orgProfileId) {
            return res
              .status(409)
              .json({ error: "This slug is already taken by another organization" });
          }
        }

        const config = await trustCenterService.updateTrustCenterConfig(
          orgProfileId,
          validatedData,
        );
        await logAuditEvent(
          req,
          "UPDATE",
          "trust_center_config",
          config.id,
          "Updated trust center config",
        );
        res.json(config);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errCode = (error as Record<string, unknown>)?.code as string | undefined;
        if (errCode === "23505" || errMsg?.includes("unique constraint")) {
          return res
            .status(409)
            .json({ error: "This slug is already taken. Please try a different one." });
        }
        logger.error("Error updating trust center config:", error);
        res.status(500).json({ error: "Failed to update trust center config" });
      }
    }),
  );

  // POST /api/trust-center/publish - Publish trust center (creates publication snapshot)
  app.post(
    "/api/trust-center/publish",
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
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }

        const publication = await trustCenterService.publishTrustCenter(
          orgProfileId,
          user?.claims?.sub || "unknown",
        );

        await logAuditEvent(
          req,
          "CREATE",
          "trust_center_publication",
          publication.id,
          `Published trust center v${publication.version}`,
        );
        res.status(201).json(publication);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        logger.error("Error publishing trust center:", error);
        res.status(500).json({ error: errMsg || "Failed to publish trust center" });
      }
    }),
  );

  // GET /api/trust-center/publications - List publication history
  app.get(
    "/api/trust-center/publications",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }

        const publications = await trustCenterService.getPublications(orgProfileId);
        res.json(publications);
      } catch (error) {
        logger.error("Error fetching trust center publications:", error);
        res.status(500).json({ error: "Failed to fetch publications" });
      }
    },
  );

  // GET /api/public/trust-center/:slug - Public endpoint for trust center (rate limited)
  app.get(
    "/api/public/trust-center/:slug",
    publicRateLimit,
    async (req: Request, res: Response) => {
      try {
        const { slug } = req.params;
        const result = await trustCenterService.getPublicTrustCenter(slug);

        if (!result) {
          return res.status(404).json({ error: "Trust center not found" });
        }

        const { config, publication, usingSampleData } = result;

        if (publication) {
          return res.json({
            organization: {
              name: config.displayName || publication.content.organization.name,
              description: config.description || publication.content.organization.description,
              logo: config.logoUrl,
              primaryColor: config.primaryColor,
              securityEmail: config.securityEmail,
              privacyEmail: config.privacyEmail,
            },
            sectionsEnabled: config.sectionsEnabled,
            certifications: publication.content.certifications,
            documents: publication.content.documents,
            faqs: publication.content.faqs,
            publishedAt: publication.publishedAt,
            version: publication.version,
            usingSampleData: false,
          });
        }

        return res.json({
          organization: {
            name: config.displayName || "Organization",
            description:
              config.description ||
              "Committed to the highest standards of security and privacy compliance.",
            logo: config.logoUrl,
            primaryColor: config.primaryColor,
            securityEmail: config.securityEmail,
            privacyEmail: config.privacyEmail,
          },
          sectionsEnabled: config.sectionsEnabled,
          certifications: [
            {
              id: "sample-1",
              name: "SOC 2 Type II",
              issuer: "AICPA",
              status: "active",
              expiresAt: "2025-12-31",
            },
            {
              id: "sample-2",
              name: "ISO 27001",
              issuer: "ISO",
              status: "active",
              expiresAt: "2026-06-30",
            },
            {
              id: "sample-3",
              name: "GDPR Compliant",
              issuer: "EU DPA",
              status: "active",
              expiresAt: "2025-12-31",
            },
          ],
          documents: [
            {
              id: "sample-1",
              title: "Security Whitepaper",
              category: "policy",
              description: "Overview of security practices",
              fileUrl: "#",
              updatedAt: new Date().toISOString(),
            },
            {
              id: "sample-2",
              title: "Privacy Policy",
              category: "policy",
              description: "How we handle your data",
              fileUrl: "#",
              updatedAt: new Date().toISOString(),
            },
          ],
          faqs: [
            {
              id: "sample-1",
              question: "How do you protect my data?",
              answer:
                "We use industry-standard encryption (AES-256) for data at rest and TLS 1.3 for data in transit.",
            },
            {
              id: "sample-2",
              question: "Where is my data stored?",
              answer:
                "Your data is stored in secure cloud infrastructure with SOC 2 certified data centers.",
            },
          ],
          publishedAt: null,
          version: 0,
          usingSampleData: true,
        });
      } catch (error) {
        logger.error("Error fetching public trust center:", error);
        res.status(500).json({ error: "Failed to fetch trust center" });
      }
    },
  );
}
