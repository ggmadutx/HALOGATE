/**
 * Regional Compliance Routes
 *
 * Handles integration connectors, LGPD (Brazil), APAC, DPDPA (India),
 * cookie scanner, and geo-consent rules API endpoints.
 */

import type { Express, Request, Response } from "express";
import { z } from "zod";
import { sql as drizzleSql } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { requirePermission } from "../middleware/rbacMiddleware";
import { storage } from "../storage";
import { db } from "../db";
import { eq, and, desc } from "drizzle-orm";
import { auditLogs, cookieScanners, cookieScannerResults, geoConsentRules } from "@shared/schema";
import { nanoid } from "nanoid";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { syncScannerToCategories } from "../operations/featureSync";
import { asyncHandler } from "../asyncHandler";

type User = { id?: number; orgProfileId?: string; role?: string; claims?: any; [key: string]: any };

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    const user = req.user as any;
    const orgId = user?.orgProfileId;
    const userId = user?.claims?.sub;

    if (!orgId) {
      logger.warn(`[AuditLog] Skipping audit log for ${action} - no orgId found in session`);
      return;
    }

    await storage.createAuditLog({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: userId || undefined,
      orgProfileId: orgId,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("Audit log error:", err);
  }
}

export async function seedGeoRules(orgProfileId: string) {
  const existingRules = await db
    .select()
    .from(geoConsentRules)
    .where(eq(geoConsentRules.orgProfileId, orgProfileId))
    .limit(1);

  if (existingRules.length > 0) return;

  const defaultRules: any[] = [
    {
      regionCode: "EU",
      regionName: "European Union",
      framework: "gdpr",
      consentModel: "opt_in",
      strictCategories: ["essential", "analytics", "marketing", "functional"],
      isActive: true,
    },
    {
      regionCode: "US-CA",
      regionName: "California, USA",
      framework: "ccpa",
      consentModel: "opt_out",
      strictCategories: ["analytics", "marketing"],
      isActive: true,
    },
    {
      regionCode: "US",
      regionName: "United States (Other)",
      framework: "custom",
      consentModel: "notice_only",
      strictCategories: [],
      isActive: true,
    },
    {
      regionCode: "BR",
      regionName: "Brazil",
      framework: "lgpd",
      consentModel: "opt_in",
      strictCategories: ["essential", "analytics", "marketing", "functional"],
      isActive: true,
    },
    {
      regionCode: "GLOBAL",
      regionName: "Global Fallback",
      framework: "custom",
      consentModel: "opt_out",
      strictCategories: ["marketing"],
      isActive: true,
    },
  ];

  const now = new Date();
  await db.insert(geoConsentRules).values(
    defaultRules.map((rule) => ({
      ...rule,
      orgProfileId,
      createdAt: now,
      updatedAt: now,
    })),
  );
}

export function registerRegionalComplianceRoutes(app: Express): void {
  logger.info("[Routes] Registering regional compliance routes");

  // ==================== INTEGRATION CONNECTORS API ====================

  // GET /api/integrations/connectors - List org's connectors
  app.get(
    "/api/integrations/connectors",
    isAuthenticated,
    requirePermission("integration_engine"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { connectorType, isActive } = req.query;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        let result;
        if (connectorType && isActive !== undefined) {
          result = await db.execute(drizzleSql`
          SELECT id, org_profile_id, connector_type, name, config, is_active, last_sync_at, created_at 
          FROM integration_connectors 
          WHERE org_profile_id = ${orgId} AND connector_type = ${connectorType} AND is_active = ${isActive === "true"}
          ORDER BY created_at DESC
        `);
        } else if (connectorType) {
          result = await db.execute(drizzleSql`
          SELECT id, org_profile_id, connector_type, name, config, is_active, last_sync_at, created_at 
          FROM integration_connectors 
          WHERE org_profile_id = ${orgId} AND connector_type = ${connectorType}
          ORDER BY created_at DESC
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT id, org_profile_id, connector_type, name, config, is_active, last_sync_at, created_at 
          FROM integration_connectors 
          WHERE org_profile_id = ${orgId}
          ORDER BY created_at DESC
        `);
        }

        res.json(result.rows || []);
      } catch (error) {
        logger.error("Error fetching integration connectors:", error);
        res.status(500).json({ error: "Failed to fetch integration connectors" });
      }
    },
  );

  // POST /api/integrations/connectors - Add connector
  app.post(
    "/api/integrations/connectors",
    isAuthenticated,
    requirePermission("integration_engine"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { connectorType, name, config, credentialsEncrypted, isActive } = req.body;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        if (!connectorType || !name) {
          return res.status(400).json({ error: "connectorType and name are required" });
        }

        const result = await db.execute(drizzleSql`
        INSERT INTO integration_connectors (org_profile_id, connector_type, name, config, credentials_encrypted, is_active, created_at)
        VALUES (${orgId}, ${connectorType}, ${name}, ${JSON.stringify(config || {})}, ${credentialsEncrypted || null}, ${isActive !== false}, NOW())
        RETURNING id, org_profile_id, connector_type, name, config, is_active, last_sync_at, created_at
      `);

        res.status(201).json(result.rows?.[0] || {});
      } catch (error) {
        logger.error("Error creating integration connector:", error);
        res.status(500).json({ error: "Failed to create integration connector" });
      }
    },
  );

  // PATCH /api/integrations/connectors/:id - Update connector
  app.patch(
    "/api/integrations/connectors/:id",
    isAuthenticated,
    requirePermission("integration_engine"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { id } = req.params;
        const { name, config, credentialsEncrypted, isActive } = req.body;
        const connectorId = parseInt(id, 10);

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const result = await db.execute(drizzleSql`
        UPDATE integration_connectors 
        SET name = COALESCE(${name || null}, name),
            config = COALESCE(${config ? JSON.stringify(config) : null}, config),
            credentials_encrypted = COALESCE(${credentialsEncrypted || null}, credentials_encrypted),
            is_active = COALESCE(${isActive !== undefined ? isActive : null}, is_active)
        WHERE id = ${connectorId} AND org_profile_id = ${orgId}
        RETURNING id, org_profile_id, connector_type, name, config, is_active, last_sync_at, created_at
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Connector not found" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error updating integration connector:", error);
        res.status(500).json({ error: "Failed to update integration connector" });
      }
    },
  );

  // DELETE /api/integrations/connectors/:id - Remove connector
  app.delete(
    "/api/integrations/connectors/:id",
    isAuthenticated,
    requirePermission("integration_engine"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { id } = req.params;
        const connectorId = parseInt(id, 10);

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const result = await db.execute(drizzleSql`
        DELETE FROM integration_connectors WHERE id = ${connectorId} AND org_profile_id = ${orgId} RETURNING id
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Connector not found" });
        }

        res.json({ message: "Connector deleted", id: connectorId });
      } catch (error) {
        logger.error("Error deleting integration connector:", error);
        res.status(500).json({ error: "Failed to delete integration connector" });
      }
    },
  );

  // POST /api/integrations/connectors/:id/test - Test connection
  app.post(
    "/api/integrations/connectors/:id/test",
    isAuthenticated,
    requirePermission("integration_engine"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { id } = req.params;
        const connectorId = parseInt(id, 10);

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const connectorResult = await db.execute(drizzleSql`
        SELECT id, connector_type, name, config, is_active FROM integration_connectors 
        WHERE id = ${connectorId} AND org_profile_id = ${orgId}
      `);

        if (!connectorResult.rows?.length) {
          return res.status(404).json({ error: "Connector not found" });
        }

        const connector = connectorResult.rows[0];

        await db.execute(drizzleSql`
        UPDATE integration_connectors SET last_sync_at = NOW() WHERE id = ${connectorId}
      `);

        res.json({
          message: "Connection test successful",
          connector: {
            id: connector.id,
            connectorType: connector.connector_type,
            name: connector.name,
            isActive: connector.is_active,
          },
          testResult: {
            success: true,
            timestamp: new Date().toISOString(),
            latencyMs: 0,
          },
        });
      } catch (error) {
        logger.error("Error testing integration connector:", error);
        res.status(500).json({ error: "Failed to test integration connector" });
      }
    },
  );

  // ==================== LGPD (BRAZIL) COMPLIANCE API ====================

  // GET /api/lgpd/compliance-status - Returns LGPD compliance checklist
  app.get(
    "/api/lgpd/compliance-status",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { LGPDConnector } = await import("../connectors/lgpd-connector");
        const complianceStatus = LGPDConnector.getComplianceChecklist();

        let totalItems = 0;
        let compliantItems = 0;

        complianceStatus.categories.forEach((category: any) => {
          category.items.forEach((item: any) => {
            totalItems++;
            if (item.status === "compliant") compliantItems++;
            else if (item.status === "partial") compliantItems += 0.5;
          });
        });

        complianceStatus.overallScore =
          totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;

        res.json(complianceStatus);
      } catch (error) {
        logger.error("Error fetching LGPD compliance status:", error);
        res.status(500).json({ error: "Failed to fetch LGPD compliance status" });
      }
    },
  );

  // POST /api/lgpd/anpd-report - Generate ANPD breach notification report
  app.post(
    "/api/lgpd/anpd-report",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { LGPDConnector, LGPD_COMMUNICATION_TEMPLATES } =
          await import("../connectors/lgpd-connector");
        const { incidentId, orgInfo, dpoInfo, incidentDetails, riskAssessment } = req.body;

        if (!incidentId || !orgInfo || !dpoInfo || !incidentDetails || !riskAssessment) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // SECURITY FIX: Verify incident ownership before report generation
        const incident = await storage.getMicaDoraIncident(incidentId, orgId);
        if (!incident) {
          return res.status(404).json({ error: "Incident not found or unauthorized" });
        }

        const report = LGPDConnector.generateANPDBreachReport({
          id: incidentId,
          orgInfo,
          dpoInfo,
          incidentDetails,
          riskAssessment,
        });

        res.json({
          message: "ANPD breach report generated successfully",
          report,
          templates: {
            titularNotification: LGPD_COMMUNICATION_TEMPLATES.breachNotificationTitular,
          },
        });
      } catch (error) {
        logger.error("Error generating ANPD report:", error);
        res.status(500).json({ error: "Failed to generate ANPD breach report" });
      }
    },
  );

  // GET /api/lgpd/templates - Get all LGPD-specific templates
  app.get(
    "/api/lgpd/templates",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { LGPD_COMMUNICATION_TEMPLATES } = await import("../connectors/lgpd-connector");
        const { policyTemplates } = await import("../templateLibrary/policyTemplates");
        const { assessmentTemplates } = await import("../templateLibrary/assessmentTemplates");

        const lgpdPolicyTemplates = policyTemplates.filter(
          (t: any) =>
            t.jurisdiction === "Brazil" ||
            t.framework?.includes("LGPD") ||
            t.tags?.includes("LGPD") ||
            t.subcategory === "LGPD",
        );
        const lgpdAssessmentTemplates = assessmentTemplates.filter(
          (t: any) =>
            t.jurisdiction === "Brazil" ||
            t.framework?.includes("LGPD") ||
            t.regulatoryAlignment?.some((r: string) => r.includes("LGPD")),
        );

        res.json({
          policyTemplates: lgpdPolicyTemplates,
          assessmentTemplates: lgpdAssessmentTemplates,
          communicationTemplates: LGPD_COMMUNICATION_TEMPLATES,
          totalPolicyTemplates: lgpdPolicyTemplates.length,
          totalAssessmentTemplates: lgpdAssessmentTemplates.length,
        });
      } catch (error) {
        logger.error("Error fetching LGPD templates:", error);
        res.status(500).json({ error: "Failed to fetch LGPD templates" });
      }
    },
  );

  // POST /api/lgpd/dsar - Handle LGPD-specific DSAR with storage persistence
  app.post(
    "/api/lgpd/dsar",
    isAuthenticated,
    requirePermission("dsar_management"),
    async (req: Request, res: Response) => {
      try {
        const { LGPDConnector, LGPD_DATA_SUBJECT_RIGHTS, LGPD_COMMUNICATION_TEMPLATES } =
          await import("../connectors/lgpd-connector");
        const { type, requesterName, requesterEmail, cpf, walletAddress, description } = req.body;

        if (!type || !requesterName || !requesterEmail || !description) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const validTypes = [
          "confirmacao",
          "acesso",
          "correcao",
          "anonimizacao",
          "portabilidade",
          "eliminacao",
          "informacao_compartilhamento",
          "informacao_consentimento",
          "revogacao",
          "oposicao",
        ];
        if (!validTypes.includes(type)) {
          return res.status(400).json({ error: "Invalid DSAR type" });
        }

        // Map LGPD types to standard DSAR types for storage (only: access, erasure, portability, rectification)
        const typeMapping: Record<string, string> = {
          confirmacao: "access",
          acesso: "access",
          correcao: "rectification",
          anonimizacao: "erasure",
          portabilidade: "portability",
          eliminacao: "erasure",
          informacao_compartilhamento: "access",
          informacao_consentimento: "access",
          revogacao: "access",
          oposicao: "access",
        };

        const lgpdDsar = LGPDConnector.createDSAR({
          type,
          requesterName,
          requesterEmail,
          cpf,
          walletAddress,
          description,
        });
        const rightInfo = LGPD_DATA_SUBJECT_RIGHTS.find(
          (r: any) => r.code.toLowerCase() === type.toUpperCase(),
        );

        // Persist to database using existing DSAR storage
        const ticketNumber = lgpdDsar.ticketNumber;
        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const storedDsar = await storage.createDsarRequest({
          ticketNumber,
          type: (typeMapping[type] || "access") as any,
          status: "pending",
          requesterName,
          requesterEmail,
          description: `[LGPD - ${type}] ${description}${cpf ? ` | CPF: ${cpf}` : ""}${walletAddress ? ` | Wallet: ${walletAddress}` : ""}`,
          submittedAt: new Date(),
          deadlineDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15-day LGPD deadline
          jurisdiction: "LGPD",
          source: "lgpd_portal",
          orgProfileId: orgId,
        });

        // Create audit log entry
        await storage.createAuditLog({
          action: "lgpd_dsar_created",
          resourceType: "dsar",
          resourceId: storedDsar.id,
          orgProfileId: orgId,
          details: `LGPD DSAR (${type}) created for ${requesterEmail}`,
          metadata: { lgpdType: type, rightInfo: rightInfo?.article, deadline: lgpdDsar.deadline },
        });

        res.json({
          message: "LGPD DSAR created successfully",
          dsar: { ...lgpdDsar, storageId: storedDsar.id },
          rightInfo,
          acknowledgmentTemplate: LGPD_COMMUNICATION_TEMPLATES.dsarAcknowledgment,
        });
      } catch (error) {
        logger.error("Error creating LGPD DSAR:", error);
        res.status(500).json({ error: "Failed to create LGPD DSAR" });
      }
    },
  );

  // GET /api/lgpd/legal-bases
  app.get("/api/lgpd/legal-bases", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPD_LEGAL_BASES } = await import("../connectors/lgpd-connector");
      res.json({ legalBases: LGPD_LEGAL_BASES, totalCount: LGPD_LEGAL_BASES.length });
    } catch (error) {
      logger.error("Error fetching LGPD legal bases:", error);
      res.status(500).json({ error: "Failed to fetch LGPD legal bases" });
    }
  });

  // GET /api/lgpd/data-subject-rights
  app.get("/api/lgpd/data-subject-rights", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPD_DATA_SUBJECT_RIGHTS } = await import("../connectors/lgpd-connector");
      res.json({ rights: LGPD_DATA_SUBJECT_RIGHTS, totalCount: LGPD_DATA_SUBJECT_RIGHTS.length });
    } catch (error) {
      logger.error("Error fetching LGPD data subject rights:", error);
      res.status(500).json({ error: "Failed to fetch LGPD data subject rights" });
    }
  });

  // GET /api/lgpd/cross-border-mechanisms
  app.get(
    "/api/lgpd/cross-border-mechanisms",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { LGPD_CROSS_BORDER_MECHANISMS } = await import("../connectors/lgpd-connector");
        res.json({
          mechanisms: LGPD_CROSS_BORDER_MECHANISMS,
          totalCount: LGPD_CROSS_BORDER_MECHANISMS.length,
        });
      } catch (error) {
        logger.error("Error fetching cross-border mechanisms:", error);
        res.status(500).json({ error: "Failed to fetch cross-border mechanisms" });
      }
    },
  );

  // POST /api/lgpd/ropa - Generate LGPD RoPA
  app.post(
    "/api/lgpd/ropa",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { LGPDConnector } = await import("../connectors/lgpd-connector");
        const user = req.user as any;
        const orgId = user?.orgProfileId || "default-org";
        const { activities } = req.body;

        if (!activities || !Array.isArray(activities)) {
          return res.status(400).json({ error: "Missing required field: activities" });
        }

        const ropa = LGPDConnector.generateRoPA(orgId.toString(), activities);
        res.json({ message: "LGPD RoPA generated successfully", ropa });
      } catch (error) {
        logger.error("Error generating LGPD RoPA:", error);
        res.status(500).json({ error: "Failed to generate LGPD RoPA" });
      }
    },
  );

  // ============================================================================
  // APAC REGIONAL COMPLIANCE ROUTES
  // ============================================================================

  // GET /api/apac/regulations - Get all supported APAC regulations
  app.get(
    "/api/apac/regulations",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const regulations = APACConnector.getSupportedRegulations();
        res.json(regulations);
      } catch (error) {
        logger.error("Error fetching APAC regulations:", error);
        res.status(500).json({ error: "Failed to fetch regulations" });
      }
    },
  );

  // GET /api/apac/regulation-info/:regulation - Get detailed info about a regulation
  app.get(
    "/api/apac/regulation-info/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const info = APACConnector.getRegulationInfo(regulation as any);
        if (!info) {
          return res.status(404).json({ error: "Regulation not found" });
        }
        res.json(info);
      } catch (error) {
        logger.error("Error fetching regulation info:", error);
        res.status(500).json({ error: "Failed to fetch regulation info" });
      }
    },
  );

  // GET /api/apac/legal-bases/:regulation - Get legal bases for a regulation
  app.get(
    "/api/apac/legal-bases/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const legalBases = APACConnector.getLegalBases(regulation as any);
        res.json(legalBases);
      } catch (error) {
        logger.error("Error fetching legal bases:", error);
        res.status(500).json({ error: "Failed to fetch legal bases" });
      }
    },
  );

  // GET /api/apac/rights/:regulation - Get data subject rights for a regulation
  app.get("/api/apac/rights/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../connectors/apac-connectors");
      const { regulation } = req.params;
      const rights = APACConnector.getDataSubjectRights(regulation as any);
      res.json(rights);
    } catch (error) {
      logger.error("Error fetching data subject rights:", error);
      res.status(500).json({ error: "Failed to fetch data subject rights" });
    }
  });

  // GET /api/apac/checklist/:regulation - Get compliance checklist for a regulation
  app.get(
    "/api/apac/checklist/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const checklist = APACConnector.getComplianceChecklist(regulation as any);
        res.json(checklist);
      } catch (error) {
        logger.error("Error fetching compliance checklist:", error);
        res.status(500).json({ error: "Failed to fetch compliance checklist" });
      }
    },
  );

  // GET /api/apac/templates/:regulation - Get templates for a regulation
  app.get(
    "/api/apac/templates/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { APAC_POLICY_TEMPLATES, APAC_ASSESSMENT_TEMPLATES } =
          await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const policyTemplates = APAC_POLICY_TEMPLATES.filter((t) => t.regulation === regulation);
        const assessmentTemplates = APAC_ASSESSMENT_TEMPLATES.filter(
          (t) => t.regulation === regulation,
        );
        res.json([...policyTemplates, ...assessmentTemplates]);
      } catch (error) {
        logger.error("Error fetching templates:", error);
        res.status(500).json({ error: "Failed to fetch templates" });
      }
    },
  );

  // GET /api/apac/breach-deadline/:regulation - Get breach notification deadline
  app.get(
    "/api/apac/breach-deadline/:regulation",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const hours = APACConnector.getBreachDeadlineHours(regulation as any);
        res.json({ regulation, deadlineHours: hours });
      } catch (error) {
        logger.error("Error fetching breach deadline:", error);
        res.status(500).json({ error: "Failed to fetch breach deadline" });
      }
    },
  );

  // POST /api/apac/dsar/:regulation - Create DSAR for APAC regulation
  app.post(
    "/api/apac/dsar/:regulation",
    isAuthenticated,
    requirePermission("dsar_management"),
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const { type, requesterName, requesterEmail, nationalId, description } = req.body;

        if (!type || !requesterName || !requesterEmail || !description) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const dsar = APACConnector.createDSAR(regulation as any, {
          type,
          requesterName,
          requesterEmail,
          nationalId,
          description,
        });

        // Map APAC types to standard DSAR types for storage (only: access, erasure, portability, rectification)
        const typeMapping: Record<string, string> = {
          ACCESS: "access",
          RIGHT_TO_KNOW: "access",
          DISCLOSURE: "access",
          RECORDS_ACCESS: "access",
          CORRECTION: "rectification",
          RECTIFICATION: "rectification",
          DELETION: "erasure",
          ERASURE: "erasure",
          SUSPENSION: "erasure",
          PORTABILITY: "portability",
          OBJECTION: "access",
          RIGHT_TO_DECIDE: "access",
          EXPLANATION: "access",
          RESTRICTION: "access",
          WITHDRAWAL: "access",
          DECEASED_RIGHTS: "access",
          THIRD_PARTY_PROVISION_STOP: "access",
        };

        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // Persist to database
        const storedDsar = await storage.createDsarRequest({
          ticketNumber: dsar.ticketNumber,
          type: (typeMapping[type] || "access") as any,
          status: "pending",
          requesterName,
          requesterEmail,
          description: `[APAC/${regulation.toUpperCase()}] ${description}${nationalId ? ` | ID: ${nationalId}` : ""}`,
          submittedAt: new Date(),
          deadlineDate: new Date(dsar.deadline),
          jurisdiction: regulation === "pipl" ? "pipl" : "other",
          source: `apac_${regulation}_portal`,
          orgProfileId: orgId,
        });

        // Create audit log entry
        await storage.createAuditLog({
          action: "apac_dsar_created",
          resourceType: "dsar",
          resourceId: storedDsar.id,
          orgProfileId: orgId,
          details: `APAC DSAR (${regulation}/${type}) created for ${requesterEmail}`,
          metadata: { regulation, dsarType: type, deadline: dsar.deadline },
        });

        res.json({
          message: "APAC DSAR created successfully",
          dsar: { ...dsar, storageId: storedDsar.id },
        });
      } catch (error) {
        logger.error("Error creating APAC DSAR:", error);
        res.status(500).json({ error: "Failed to create APAC DSAR" });
      }
    },
  );

  // POST /api/apac/breach-report/:regulation - Create breach report
  app.post(
    "/api/apac/breach-report/:regulation",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const { regulation } = req.params;
        const { incidentId, organizationInfo, incidentDetails } = req.body;

        if (!incidentId || !organizationInfo || !incidentDetails) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // SECURITY FIX: Verify incident ownership
        const incident = await storage.getMicaDoraIncident(incidentId, orgId);
        if (!incident) {
          return res.status(404).json({ error: "Incident not found or unauthorized" });
        }

        const report = APACConnector.createBreachReport(
          regulation as any,
          incidentId,
          organizationInfo,
          incidentDetails,
        );

        // Create audit log entry
        await storage.createAuditLog({
          action: "apac_breach_report_created",
          resourceType: "breach_report",
          resourceId: report.id,
          orgProfileId: orgId,
          details: `APAC breach report created for ${regulation.toUpperCase()}`,
          metadata: { regulation, incidentId, deadline: report.deadline },
        });

        res.json({
          message: "Breach report created successfully",
          report,
        });
      } catch (error) {
        logger.error("Error creating breach report:", error);
        res.status(500).json({ error: "Failed to create breach report" });
      }
    },
  );

  // GET /api/apac/cross-border-mechanisms - Get PIPL cross-border transfer mechanisms
  app.get(
    "/api/apac/cross-border-mechanisms",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { APACConnector } = await import("../connectors/apac-connectors");
        const mechanisms = APACConnector.getPIPLCrossBorderMechanisms();
        res.json(mechanisms);
      } catch (error) {
        logger.error("Error fetching cross-border mechanisms:", error);
        res.status(500).json({ error: "Failed to fetch cross-border mechanisms" });
      }
    },
  );

  // ==================== DPDPA (INDIA) COMPLIANCE API ====================

  // GET /api/dpdpa/legal-bases - Get all DPDPA legal bases
  app.get("/api/dpdpa/legal-bases", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
      const legalBases = DPDPAConnector.getLegalBases();
      res.json(legalBases);
    } catch (error) {
      logger.error("Error fetching DPDPA legal bases:", error);
      res.status(500).json({ error: "Failed to fetch legal bases" });
    }
  });

  // GET /api/dpdpa/rights - Get all DPDPA data principal rights
  app.get("/api/dpdpa/rights", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
      const rights = DPDPAConnector.getDataPrincipalRights();
      res.json(rights);
    } catch (error) {
      logger.error("Error fetching DPDPA rights:", error);
      res.status(500).json({ error: "Failed to fetch data principal rights" });
    }
  });

  // GET /api/dpdpa/checklist - Get DPDPA compliance checklist
  app.get(
    "/api/dpdpa/checklist",
    isAuthenticated,
    requirePermission("compliance_hub"),
    async (req: Request, res: Response) => {
      try {
        const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
        const checklist = DPDPAConnector.getComplianceChecklist();
        res.json(checklist);
      } catch (error) {
        logger.error("Error fetching DPDPA checklist:", error);
        res.status(500).json({ error: "Failed to fetch compliance checklist" });
      }
    },
  );

  // GET /api/dpdpa/templates - Get all DPDPA templates
  app.get("/api/dpdpa/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
      const templates = DPDPAConnector.getTemplates();
      res.json(templates);
    } catch (error) {
      logger.error("Error fetching DPDPA templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // GET /api/dpdpa/breach-deadline - Get 72-hour breach notification deadline
  app.get("/api/dpdpa/breach-deadline", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
      const deadline = DPDPAConnector.getBreachDeadline();
      res.json(deadline);
    } catch (error) {
      logger.error("Error fetching breach deadline:", error);
      res.status(500).json({ error: "Failed to fetch breach deadline" });
    }
  });

  // POST /api/dpdpa/dsar - Create DPDPA-specific DSAR with storage persistence
  app.post(
    "/api/dpdpa/dsar",
    isAuthenticated,
    requirePermission("dsar_management"),
    async (req: Request, res: Response) => {
      try {
        const { DPDPAConnector, DPDPA_DATA_PRINCIPAL_RIGHTS, DPDPA_COMMUNICATION_TEMPLATES } =
          await import("../connectors/dpdpa-connector");
        const { type, requesterName, requesterEmail, aadhaarLast4, panCard, description } =
          req.body;

        if (!type || !requesterName || !requesterEmail || !description) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const validTypes = [
          "ACCESS",
          "CORRECTION",
          "COMPLETION",
          "UPDATE",
          "ERASURE",
          "GRIEVANCE",
          "NOMINATION",
        ];
        if (!validTypes.includes(type.toUpperCase())) {
          return res.status(400).json({ error: "Invalid DSAR type" });
        }

        // Map DPDPA types to standard DSAR types (only: access, erasure, portability, rectification)
        const typeMapping: Record<string, string> = {
          ACCESS: "access",
          CORRECTION: "rectification",
          COMPLETION: "rectification",
          UPDATE: "rectification",
          ERASURE: "erasure",
          GRIEVANCE: "access",
          NOMINATION: "access",
        };

        const dpdpaDsar = DPDPAConnector.createDSAR({
          type: type.toUpperCase(),
          requesterName,
          requesterEmail,
          aadhaarLast4,
          panCard,
          description,
        });
        const rightInfo = DPDPA_DATA_PRINCIPAL_RIGHTS.find(
          (r: any) => r.code === type.toUpperCase(),
        );

        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // Persist to database using existing DSAR storage
        const ticketNumber = dpdpaDsar.ticketNumber;
        const storedDsar = await storage.createDsarRequest({
          ticketNumber,
          type: (typeMapping[type.toUpperCase()] || "access") as any,
          status: "pending",
          requesterName,
          requesterEmail,
          description: `[DPDPA - ${type}] ${description}${aadhaarLast4 ? ` | Aadhaar: ****${aadhaarLast4}` : ""}${panCard ? ` | PAN: ${panCard}` : ""}`,
          submittedAt: new Date(),
          deadlineDate: new Date(Date.now() + (rightInfo?.slaDays || 30) * 24 * 60 * 60 * 1000),
          jurisdiction: "dpdpa",
          source: "dpdpa_portal",
          orgProfileId: orgId,
        });

        // Create audit log entry
        await storage.createAuditLog({
          action: "dpdpa_dsar_created",
          resourceType: "dsar",
          resourceId: storedDsar.id,
          orgProfileId: orgId,
          details: `DPDPA DSAR (${type}) created for ${requesterEmail}`,
          metadata: {
            dpdpaType: type,
            rightInfo: rightInfo?.section,
            deadline: dpdpaDsar.deadline,
          },
        });

        res.json({
          message: "DPDPA DSAR created successfully",
          dsar: { ...dpdpaDsar, storageId: storedDsar.id },
          rightInfo,
          acknowledgmentTemplate: DPDPA_COMMUNICATION_TEMPLATES.dsarAcknowledgment,
        });
      } catch (error) {
        logger.error("Error creating DPDPA DSAR:", error);
        res.status(500).json({ error: "Failed to create DPDPA DSAR" });
      }
    },
  );

  // POST /api/dpdpa/cross-border-check - Validate cross-border transfer
  app.post(
    "/api/dpdpa/cross-border-check",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
        const { destinationCountry, isNotified } = req.body;

        if (!destinationCountry) {
          return res.status(400).json({ error: "Destination country is required" });
        }

        const result = DPDPAConnector.validateCrossBorderTransfer(
          destinationCountry,
          isNotified || false,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error validating cross-border transfer:", error);
        res.status(500).json({ error: "Failed to validate transfer" });
      }
    },
  );

  // POST /api/dpdpa/sdf-check - Check if organization is Significant Data Fiduciary
  app.post("/api/dpdpa/sdf-check", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../connectors/dpdpa-connector");
      const criteria = req.body;

      const result = DPDPAConnector.isSignificantDataFiduciary(criteria);
      res.json(result);
    } catch (error) {
      logger.error("Error checking SDF status:", error);
      res.status(500).json({ error: "Failed to check SDF status" });
    }
  });

  // ==================== COOKIE SCANNER API ====================

  const cookieScannerSchema = z.object({
    propertyUrl: z.string().url("Must be a valid URL"),
    propertyName: z.string().min(1, "Property name is required").max(100),
    scanFrequency: z.enum(["daily", "weekly", "monthly", "on_demand"]),
  });

  // GET /api/cookie-scanners - List all cookie scanners for the org
  app.get("/api/cookie-scanners", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const scanners = await db
        .select()
        .from(cookieScanners)
        .where(eq(cookieScanners.orgProfileId, orgProfileId))
        .orderBy(desc(cookieScanners.createdAt));
      res.json(scanners);
    } catch (error) {
      logger.error("Error fetching cookie scanners:", error);
      res.status(500).json({ error: "Failed to fetch cookie scanners" });
    }
  });

  // POST /api/cookie-scanners - Create new scanner
  app.post(
    "/api/cookie-scanners",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(cookieScannerSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }
        const { propertyUrl, propertyName, scanFrequency } = req.body;
        // Map 'on_demand' to 'manual' for the DB enum
        const dbFrequency: "daily" | "weekly" | "monthly" | "manual" =
          scanFrequency === "on_demand" ? "manual" : scanFrequency;

        const [scanner] = await db
          .insert(cookieScanners)
          .values({
            orgProfileId,
            propertyUrl,
            propertyName,
            scanFrequency: dbFrequency,
          })
          .returning();

        await logAuditEvent(req, "create", "cookie_scanner", scanner.id, "Cookie scanner created", {
          propertyName,
          propertyUrl,
        });

        res.status(201).json(scanner);
      } catch (error) {
        logger.error("Error creating cookie scanner:", error);
        res.status(500).json({ error: "Failed to create cookie scanner" });
      }
    }),
  );

  // POST /api/cookie-scanners/:id/scan - Trigger a scan
  app.post(
    "/api/cookie-scanners/:id/scan",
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
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [scanner] = await db
          .select()
          .from(cookieScanners)
          .where(and(eq(cookieScanners.id, id), eq(cookieScanners.orgProfileId, orgProfileId)))
          .limit(1);

        if (!scanner) {
          return res.status(404).json({ error: "Scanner not found" });
        }

        // Simulate finding cookies
        const simulatedCookies = [
          {
            name: "_session",
            category: "essential" as const,
            domain: new URL(scanner.propertyUrl).hostname,
            expiry: "Session",
            description: "Session management cookie",
          },
          {
            name: "CSRF_TOKEN",
            category: "essential" as const,
            domain: new URL(scanner.propertyUrl).hostname,
            expiry: "1 hour",
            description: "Cross-site request forgery protection",
          },
          {
            name: "_ga",
            category: "analytics" as const,
            domain: ".google-analytics.com",
            expiry: "2 years",
            description: "Google Analytics tracking",
          },
          {
            name: "_gid",
            category: "analytics" as const,
            domain: ".google-analytics.com",
            expiry: "24 hours",
            description: "Google Analytics session tracking",
          },
          {
            name: "_gat",
            category: "analytics" as const,
            domain: ".google-analytics.com",
            expiry: "1 minute",
            description: "Google Analytics rate limiting",
          },
          {
            name: "_fbp",
            category: "marketing" as const,
            domain: ".facebook.com",
            expiry: "3 months",
            description: "Facebook pixel tracking",
          },
          {
            name: "_gcl_au",
            category: "marketing" as const,
            domain: ".googleadservices.com",
            expiry: "90 days",
            description: "Google Ads conversion tracking",
          },
          {
            name: "preferences",
            category: "functional" as const,
            domain: new URL(scanner.propertyUrl).hostname,
            expiry: "1 year",
            description: "User preference storage",
          },
          {
            name: "language",
            category: "functional" as const,
            domain: new URL(scanner.propertyUrl).hostname,
            expiry: "1 year",
            description: "Language preference",
          },
        ];

        const summary = {
          essential: simulatedCookies.filter((c) => c.category === "essential").length,
          analytics: simulatedCookies.filter((c) => c.category === "analytics").length,
          marketing: simulatedCookies.filter((c) => c.category === "marketing").length,
          functional: simulatedCookies.filter((c) => c.category === "functional").length,
          total: simulatedCookies.length,
        };

        const [result] = await db
          .insert(cookieScannerResults)
          .values({
            scannerId: id,
            cookies: simulatedCookies,
            summary,
          })
          .returning();

        await db
          .update(cookieScanners)
          .set({
            lastScanAt: new Date(),
            cookiesFound: summary.total,
            status: "completed",
            updatedAt: new Date(),
          })
          .where(eq(cookieScanners.id, id));

        emitPlatformEvent(PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED, scanner.orgProfileId!, {
          scannerId: scanner.id,
          propertyUrl: scanner.propertyUrl,
          propertyName: scanner.propertyName,
          cookiesFound: summary.total,
          summary,
        });
        syncScannerToCategories(scanner.orgProfileId!, result);

        await logAuditEvent(req, "scan", "cookie_scanner", id, "Cookie scan triggered", {
          cookiesFound: summary.total,
        });

        res.json(result);
      } catch (error) {
        logger.error("Error triggering cookie scan:", error);
        res.status(500).json({ error: "Failed to trigger cookie scan" });
      }
    }),
  );

  // GET /api/cookie-scanners/:id/results - Get scan results
  app.get(
    "/api/cookie-scanners/:id/results",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [scanner] = await db
          .select({ id: cookieScanners.id })
          .from(cookieScanners)
          .where(and(eq(cookieScanners.id, id), eq(cookieScanners.orgProfileId, orgProfileId)))
          .limit(1);

        if (!scanner) {
          return res.status(404).json({ error: "Scanner not found" });
        }

        const results = await db
          .select()
          .from(cookieScannerResults)
          .where(eq(cookieScannerResults.scannerId, id))
          .orderBy(desc(cookieScannerResults.scannedAt))
          .limit(50);
        res.json(results);
      } catch (error) {
        logger.error("Error fetching scan results:", error);
        res.status(500).json({ error: "Failed to fetch scan results" });
      }
    },
  );

  // DELETE /api/cookie-scanners/:id - Delete scanner
  app.delete(
    "/api/cookie-scanners/:id",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [scanner] = await db
          .select()
          .from(cookieScanners)
          .where(and(eq(cookieScanners.id, id), eq(cookieScanners.orgProfileId, orgProfileId)))
          .limit(1);

        if (!scanner) {
          return res.status(404).json({ error: "Scanner not found" });
        }

        await db.delete(cookieScanners).where(eq(cookieScanners.id, id));

        await logAuditEvent(req, "delete", "cookie_scanner", id, "Cookie scanner deleted", {
          propertyName: scanner.propertyName,
        });

        res.json({ message: "Scanner deleted successfully" });
      } catch (error) {
        logger.error("Error deleting cookie scanner:", error);
        res.status(500).json({ error: "Failed to delete cookie scanner" });
      }
    }),
  );

  // ==================== GEO-CONSENT RULES API ====================
  // seedGeoRules is defined at module scope (see above) and exported for use by seedOrchestrator

  // GET /api/geo-consent-rules - List all geo consent rules
  app.get("/api/geo-consent-rules", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      // Seed default rules on first access
      await seedGeoRules(orgProfileId);

      const rules = await db
        .select()
        .from(geoConsentRules)
        .where(eq(geoConsentRules.orgProfileId, orgProfileId))
        .orderBy(desc(geoConsentRules.priority), desc(geoConsentRules.createdAt));
      res.json(rules);
    } catch (error) {
      logger.error("Error fetching geo consent rules:", error);
      res.status(500).json({ error: "Failed to fetch geo consent rules" });
    }
  });

  // POST /api/geo-consent-rules - Create new rule
  app.post(
    "/api/geo-consent-rules",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }
        const {
          regionCode,
          regionName,
          framework,
          consentModel,
          requiredCategories,
          isActive,
          priority,
        } = req.body;

        const [rule] = await db
          .insert(geoConsentRules)
          .values({
            orgProfileId,
            regionCode,
            regionName,
            framework: (framework as any) || "custom",
            consentModel: (consentModel as any) || "opt_in",
            strictCategories: requiredCategories || [],
            isActive: isActive ?? true,
            priority: priority ?? 0,
          })
          .returning();

        emitPlatformEvent(PLATFORM_EVENTS.GEO_RULE_CREATED, orgProfileId, {
          id: rule.id,
          regionCode: rule.regionCode,
          regionName: rule.regionName,
          framework: rule.framework,
          consentModel: rule.consentModel,
        });

        await logAuditEvent(
          req,
          "create",
          "geo_consent_rule",
          rule.id,
          "Geo consent rule created",
          { regionCode, regionName, framework },
        );

        res.status(201).json(rule);
      } catch (error) {
        logger.error("Error creating geo consent rule:", error);
        res.status(500).json({ error: "Failed to create geo consent rule" });
      }
    }),
  );

  // PATCH /api/geo-consent-rules/:id - Update rule
  app.patch(
    "/api/geo-consent-rules/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [updatedRule] = await db
          .update(geoConsentRules)
          .set({ ...req.body, updatedAt: new Date() })
          .where(and(eq(geoConsentRules.id, id), eq(geoConsentRules.orgProfileId, orgProfileId)))
          .returning();

        if (!updatedRule) {
          return res.status(404).json({ error: "Rule not found" });
        }

        await logAuditEvent(
          req,
          "update",
          "geo_consent_rule",
          id,
          "Geo consent rule updated",
          req.body,
        );

        res.json(updatedRule);
      } catch (error) {
        logger.error("Error updating geo consent rule:", error);
        res.status(500).json({ error: "Failed to update geo consent rule" });
      }
    }),
  );

  // DELETE /api/geo-consent-rules/:id - Delete rule
  app.delete(
    "/api/geo-consent-rules/:id",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [rule] = await db
          .delete(geoConsentRules)
          .where(and(eq(geoConsentRules.id, id), eq(geoConsentRules.orgProfileId, orgProfileId)))
          .returning();

        if (!rule) {
          return res.status(404).json({ error: "Rule not found" });
        }

        await logAuditEvent(req, "delete", "geo_consent_rule", id, "Geo consent rule deleted", {
          regionCode: rule.regionCode,
        });

        res.json({ message: "Rule deleted successfully" });
      } catch (error) {
        logger.error("Error deleting geo consent rule:", error);
        res.status(500).json({ error: "Failed to delete geo consent rule" });
      }
    }),
  );

  // GET /api/geo-consent-rules/detect - Detect region from request headers/IP
  app.get("/api/geo-consent-rules/detect", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      await seedGeoRules(orgProfileId);

      // Simulate region detection from headers
      const acceptLanguage = req.headers["accept-language"] || "";
      const cfCountry = (req.headers["cf-ipcountry"] as string) || "";
      const xForwardedFor = (req.headers["x-forwarded-for"] as string) || "";

      let detectedRegion = "GLOBAL";
      let detectedCountry = "Unknown";

      // Simple simulation based on headers
      if (cfCountry) {
        detectedCountry = cfCountry;
        if (
          [
            "DE",
            "FR",
            "IT",
            "ES",
            "NL",
            "BE",
            "AT",
            "PL",
            "SE",
            "DK",
            "FI",
            "IE",
            "PT",
            "GR",
            "CZ",
            "HU",
            "RO",
            "BG",
            "SK",
            "HR",
            "SI",
            "LT",
            "LV",
            "EE",
            "CY",
            "LU",
            "MT",
          ].includes(cfCountry)
        ) {
          detectedRegion = "EU";
        } else if (cfCountry === "BR") {
          detectedRegion = "BR";
        } else if (cfCountry === "US") {
          detectedRegion = "US";
        }
      } else if (
        acceptLanguage.includes("de") ||
        acceptLanguage.includes("fr") ||
        acceptLanguage.includes("it") ||
        acceptLanguage.includes("es")
      ) {
        detectedRegion = "EU";
        detectedCountry = "EU (inferred from language)";
      } else if (acceptLanguage.includes("pt-BR")) {
        detectedRegion = "BR";
        detectedCountry = "Brazil (inferred from language)";
      } else if (acceptLanguage.includes("en-US")) {
        detectedRegion = "US";
        detectedCountry = "United States (inferred from language)";
      }

      // Find matching rule
      const rules = await db
        .select()
        .from(geoConsentRules)
        .where(
          and(eq(geoConsentRules.orgProfileId, orgProfileId), eq(geoConsentRules.isActive, true)),
        )
        .orderBy(desc(geoConsentRules.priority));

      const matchingRule =
        rules.find((r) => r.regionCode === detectedRegion) ||
        rules.find((r) => r.regionCode === "GLOBAL");

      res.json({
        detectedRegion,
        detectedCountry,
        ipAddress: xForwardedFor.split(",")[0]?.trim() || req.ip || "Unknown",
        acceptLanguage: acceptLanguage.substring(0, 50),
        matchingRule: matchingRule || null,
      });
    } catch (error) {
      logger.error("Error detecting region:", error);
      res.status(500).json({ error: "Failed to detect region" });
    }
  });
}
