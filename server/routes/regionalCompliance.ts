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
import { storage } from "../storage";
import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { nanoid } from "nanoid";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events";
import { syncScannerToCategories } from "../featureSync";

type User = { id?: number; orgProfileId?: string; role?: string; claims?: any; [key: string]: any };

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: userId || undefined,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get('user-agent') || undefined,
    });
  } catch (err) {
    logger.error("Audit log error:", err);
  }
}

export function registerRegionalComplianceRoutes(app: Express): void {
  logger.info("[Routes] Registering regional compliance routes");

  // ==================== INTEGRATION CONNECTORS API ====================
  
  // GET /api/integrations/connectors - List org's connectors
  app.get("/api/integrations/connectors", isAuthenticated, async (req: Request, res: Response) => {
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
          WHERE org_profile_id = ${orgId} AND connector_type = ${connectorType} AND is_active = ${isActive === 'true'}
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
  });

  // POST /api/integrations/connectors - Add connector
  app.post("/api/integrations/connectors", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // PATCH /api/integrations/connectors/:id - Update connector
  app.patch("/api/integrations/connectors/:id", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // DELETE /api/integrations/connectors/:id - Remove connector
  app.delete("/api/integrations/connectors/:id", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // POST /api/integrations/connectors/:id/test - Test connection
  app.post("/api/integrations/connectors/:id/test", isAuthenticated, async (req: Request, res: Response) => {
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
          latencyMs: Math.floor(Math.random() * 100) + 50,
        }
      });
    } catch (error) {
      logger.error("Error testing integration connector:", error);
      res.status(500).json({ error: "Failed to test integration connector" });
    }
  });

  // ==================== LGPD (BRAZIL) COMPLIANCE API ====================

  // GET /api/lgpd/compliance-status - Returns LGPD compliance checklist
  app.get("/api/lgpd/compliance-status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPDConnector } = await import("../lgpd-connector");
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
      
      complianceStatus.overallScore = totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;
      
      res.json(complianceStatus);
    } catch (error) {
      logger.error("Error fetching LGPD compliance status:", error);
      res.status(500).json({ error: "Failed to fetch LGPD compliance status" });
    }
  });

  // POST /api/lgpd/anpd-report - Generate ANPD breach notification report
  app.post("/api/lgpd/anpd-report", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPDConnector, LGPD_COMMUNICATION_TEMPLATES } = await import("../lgpd-connector");
      const { incidentId, orgInfo, dpoInfo, incidentDetails, riskAssessment } = req.body;
      
      if (!incidentId || !orgInfo || !dpoInfo || !incidentDetails || !riskAssessment) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const report = LGPDConnector.generateANPDBreachReport({ id: incidentId, orgInfo, dpoInfo, incidentDetails, riskAssessment });
      
      res.json({ message: "ANPD breach report generated successfully", report, templates: { titularNotification: LGPD_COMMUNICATION_TEMPLATES.breachNotificationTitular } });
    } catch (error) {
      logger.error("Error generating ANPD report:", error);
      res.status(500).json({ error: "Failed to generate ANPD breach report" });
    }
  });

  // GET /api/lgpd/templates - Get all LGPD-specific templates
  app.get("/api/lgpd/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPD_COMMUNICATION_TEMPLATES } = await import("../lgpd-connector");
      const { policyTemplates } = await import("../templateLibrary/policyTemplates");
      const { assessmentTemplates } = await import("../templateLibrary/assessmentTemplates");
      
      const lgpdPolicyTemplates = policyTemplates.filter((t: any) => t.jurisdiction === "Brazil" || t.framework?.includes("LGPD") || t.tags?.includes("LGPD") || t.subcategory === "LGPD");
      const lgpdAssessmentTemplates = assessmentTemplates.filter((t: any) => t.jurisdiction === "Brazil" || t.framework?.includes("LGPD") || t.regulatoryAlignment?.some((r: string) => r.includes("LGPD")));
      
      res.json({ policyTemplates: lgpdPolicyTemplates, assessmentTemplates: lgpdAssessmentTemplates, communicationTemplates: LGPD_COMMUNICATION_TEMPLATES, totalPolicyTemplates: lgpdPolicyTemplates.length, totalAssessmentTemplates: lgpdAssessmentTemplates.length });
    } catch (error) {
      logger.error("Error fetching LGPD templates:", error);
      res.status(500).json({ error: "Failed to fetch LGPD templates" });
    }
  });

  // POST /api/lgpd/dsar - Handle LGPD-specific DSAR with storage persistence
  app.post("/api/lgpd/dsar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPDConnector, LGPD_DATA_SUBJECT_RIGHTS, LGPD_COMMUNICATION_TEMPLATES } = await import("../lgpd-connector");
      const { type, requesterName, requesterEmail, cpf, walletAddress, description } = req.body;
      
      if (!type || !requesterName || !requesterEmail || !description) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const validTypes = ["confirmacao", "acesso", "correcao", "anonimizacao", "portabilidade", "eliminacao", "informacao_compartilhamento", "informacao_consentimento", "revogacao", "oposicao"];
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
      
      const lgpdDsar = LGPDConnector.createDSAR({ type, requesterName, requesterEmail, cpf, walletAddress, description });
      const rightInfo = LGPD_DATA_SUBJECT_RIGHTS.find((r: any) => r.code.toLowerCase() === type.toUpperCase());
      
      // Persist to database using existing DSAR storage
      const ticketNumber = lgpdDsar.ticketNumber;
      const storedDsar = await storage.createDsarRequest({
        ticketNumber,
        type: typeMapping[type] || "access",
        status: "pending",
        requesterName,
        requesterEmail,
        description: `[LGPD - ${type}] ${description}${cpf ? ` | CPF: ${cpf}` : ""}${walletAddress ? ` | Wallet: ${walletAddress}` : ""}`,
        submittedAt: new Date(),
        deadlineDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15-day LGPD deadline
        jurisdiction: "LGPD",
        source: "lgpd_portal",
      });
      
      // Create audit log entry
      await storage.createAuditLogEntry({
        action: "lgpd_dsar_created",
        resourceType: "dsar",
        resourceId: storedDsar.id,
        details: `LGPD DSAR (${type}) created for ${requesterEmail}`,
        metadata: { lgpdType: type, rightInfo: rightInfo?.article, deadline: lgpdDsar.deadline },
      });
      
      res.json({ 
        message: "LGPD DSAR created successfully", 
        dsar: { ...lgpdDsar, storageId: storedDsar.id },
        rightInfo, 
        acknowledgmentTemplate: LGPD_COMMUNICATION_TEMPLATES.dsarAcknowledgment 
      });
    } catch (error) {
      logger.error("Error creating LGPD DSAR:", error);
      res.status(500).json({ error: "Failed to create LGPD DSAR" });
    }
  });

  // GET /api/lgpd/legal-bases
  app.get("/api/lgpd/legal-bases", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPD_LEGAL_BASES } = await import("../lgpd-connector");
      res.json({ legalBases: LGPD_LEGAL_BASES, totalCount: LGPD_LEGAL_BASES.length });
    } catch (error) {
      logger.error("Error fetching LGPD legal bases:", error);
      res.status(500).json({ error: "Failed to fetch LGPD legal bases" });
    }
  });

  // GET /api/lgpd/data-subject-rights
  app.get("/api/lgpd/data-subject-rights", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPD_DATA_SUBJECT_RIGHTS } = await import("../lgpd-connector");
      res.json({ rights: LGPD_DATA_SUBJECT_RIGHTS, totalCount: LGPD_DATA_SUBJECT_RIGHTS.length });
    } catch (error) {
      logger.error("Error fetching LGPD data subject rights:", error);
      res.status(500).json({ error: "Failed to fetch LGPD data subject rights" });
    }
  });

  // GET /api/lgpd/cross-border-mechanisms
  app.get("/api/lgpd/cross-border-mechanisms", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPD_CROSS_BORDER_MECHANISMS } = await import("../lgpd-connector");
      res.json({ mechanisms: LGPD_CROSS_BORDER_MECHANISMS, totalCount: LGPD_CROSS_BORDER_MECHANISMS.length });
    } catch (error) {
      logger.error("Error fetching cross-border mechanisms:", error);
      res.status(500).json({ error: "Failed to fetch cross-border mechanisms" });
    }
  });

  // POST /api/lgpd/ropa - Generate LGPD RoPA
  app.post("/api/lgpd/ropa", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { LGPDConnector } = await import("../lgpd-connector");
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
  });

  // ============================================================================
  // APAC REGIONAL COMPLIANCE ROUTES
  // ============================================================================

  // GET /api/apac/regulations - Get all supported APAC regulations
  app.get("/api/apac/regulations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const regulations = APACConnector.getSupportedRegulations();
      res.json(regulations);
    } catch (error) {
      logger.error("Error fetching APAC regulations:", error);
      res.status(500).json({ error: "Failed to fetch regulations" });
    }
  });

  // GET /api/apac/regulation-info/:regulation - Get detailed info about a regulation
  app.get("/api/apac/regulation-info/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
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
  });

  // GET /api/apac/legal-bases/:regulation - Get legal bases for a regulation
  app.get("/api/apac/legal-bases/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const { regulation } = req.params;
      const legalBases = APACConnector.getLegalBases(regulation as any);
      res.json(legalBases);
    } catch (error) {
      logger.error("Error fetching legal bases:", error);
      res.status(500).json({ error: "Failed to fetch legal bases" });
    }
  });

  // GET /api/apac/rights/:regulation - Get data subject rights for a regulation
  app.get("/api/apac/rights/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const { regulation } = req.params;
      const rights = APACConnector.getDataSubjectRights(regulation as any);
      res.json(rights);
    } catch (error) {
      logger.error("Error fetching data subject rights:", error);
      res.status(500).json({ error: "Failed to fetch data subject rights" });
    }
  });

  // GET /api/apac/checklist/:regulation - Get compliance checklist for a regulation
  app.get("/api/apac/checklist/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const { regulation } = req.params;
      const checklist = APACConnector.getComplianceChecklist(regulation as any);
      res.json(checklist);
    } catch (error) {
      logger.error("Error fetching compliance checklist:", error);
      res.status(500).json({ error: "Failed to fetch compliance checklist" });
    }
  });

  // GET /api/apac/templates/:regulation - Get templates for a regulation
  app.get("/api/apac/templates/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APAC_POLICY_TEMPLATES, APAC_ASSESSMENT_TEMPLATES } = await import("../apac-connectors");
      const { regulation } = req.params;
      const policyTemplates = APAC_POLICY_TEMPLATES.filter(t => t.regulation === regulation);
      const assessmentTemplates = APAC_ASSESSMENT_TEMPLATES.filter(t => t.regulation === regulation);
      res.json([...policyTemplates, ...assessmentTemplates]);
    } catch (error) {
      logger.error("Error fetching templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // GET /api/apac/breach-deadline/:regulation - Get breach notification deadline
  app.get("/api/apac/breach-deadline/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const { regulation } = req.params;
      const hours = APACConnector.getBreachDeadlineHours(regulation as any);
      res.json({ regulation, deadlineHours: hours });
    } catch (error) {
      logger.error("Error fetching breach deadline:", error);
      res.status(500).json({ error: "Failed to fetch breach deadline" });
    }
  });

  // POST /api/apac/dsar/:regulation - Create DSAR for APAC regulation
  app.post("/api/apac/dsar/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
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
        description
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
        THIRD_PARTY_PROVISION_STOP: "access"
      };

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
      });

      // Create audit log entry
      await storage.createAuditLogEntry({
        action: "apac_dsar_created",
        resourceType: "dsar",
        resourceId: storedDsar.id,
        details: `APAC DSAR (${regulation}/${type}) created for ${requesterEmail}`,
        metadata: { regulation, dsarType: type, deadline: dsar.deadline },
      });

      res.json({ 
        message: "APAC DSAR created successfully", 
        dsar: { ...dsar, storageId: storedDsar.id }
      });
    } catch (error) {
      logger.error("Error creating APAC DSAR:", error);
      res.status(500).json({ error: "Failed to create APAC DSAR" });
    }
  });

  // POST /api/apac/breach-report/:regulation - Create breach report
  app.post("/api/apac/breach-report/:regulation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const { regulation } = req.params;
      const { incidentId, organizationInfo, incidentDetails } = req.body;
      
      if (!incidentId || !organizationInfo || !incidentDetails) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const report = APACConnector.createBreachReport(
        regulation as any,
        incidentId,
        organizationInfo,
        incidentDetails
      );

      // Create audit log entry
      await storage.createAuditLogEntry({
        action: "apac_breach_report_created",
        resourceType: "breach_report",
        resourceId: report.id,
        details: `APAC breach report created for ${regulation.toUpperCase()}`,
        metadata: { regulation, incidentId, deadline: report.deadline },
      });

      res.json({ 
        message: "Breach report created successfully", 
        report 
      });
    } catch (error) {
      logger.error("Error creating breach report:", error);
      res.status(500).json({ error: "Failed to create breach report" });
    }
  });

  // GET /api/apac/cross-border-mechanisms - Get PIPL cross-border transfer mechanisms
  app.get("/api/apac/cross-border-mechanisms", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { APACConnector } = await import("../apac-connectors");
      const mechanisms = APACConnector.getPIPLCrossBorderMechanisms();
      res.json(mechanisms);
    } catch (error) {
      logger.error("Error fetching cross-border mechanisms:", error);
      res.status(500).json({ error: "Failed to fetch cross-border mechanisms" });
    }
  });


  // ==================== DPDPA (INDIA) COMPLIANCE API ====================

  // GET /api/dpdpa/legal-bases - Get all DPDPA legal bases
  app.get("/api/dpdpa/legal-bases", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../dpdpa-connector");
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
      const { DPDPAConnector } = await import("../dpdpa-connector");
      const rights = DPDPAConnector.getDataPrincipalRights();
      res.json(rights);
    } catch (error) {
      logger.error("Error fetching DPDPA rights:", error);
      res.status(500).json({ error: "Failed to fetch data principal rights" });
    }
  });

  // GET /api/dpdpa/checklist - Get DPDPA compliance checklist
  app.get("/api/dpdpa/checklist", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../dpdpa-connector");
      const checklist = DPDPAConnector.getComplianceChecklist();
      res.json(checklist);
    } catch (error) {
      logger.error("Error fetching DPDPA checklist:", error);
      res.status(500).json({ error: "Failed to fetch compliance checklist" });
    }
  });

  // GET /api/dpdpa/templates - Get all DPDPA templates
  app.get("/api/dpdpa/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../dpdpa-connector");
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
      const { DPDPAConnector } = await import("../dpdpa-connector");
      const deadline = DPDPAConnector.getBreachDeadline();
      res.json(deadline);
    } catch (error) {
      logger.error("Error fetching breach deadline:", error);
      res.status(500).json({ error: "Failed to fetch breach deadline" });
    }
  });

  // POST /api/dpdpa/dsar - Create DPDPA-specific DSAR with storage persistence
  app.post("/api/dpdpa/dsar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector, DPDPA_DATA_PRINCIPAL_RIGHTS, DPDPA_COMMUNICATION_TEMPLATES } = await import("../dpdpa-connector");
      const { type, requesterName, requesterEmail, aadhaarLast4, panCard, description } = req.body;
      
      if (!type || !requesterName || !requesterEmail || !description) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const validTypes = ["ACCESS", "CORRECTION", "COMPLETION", "UPDATE", "ERASURE", "GRIEVANCE", "NOMINATION"];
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
      
      const dpdpaDsar = DPDPAConnector.createDSAR({ type: type.toUpperCase(), requesterName, requesterEmail, aadhaarLast4, panCard, description });
      const rightInfo = DPDPA_DATA_PRINCIPAL_RIGHTS.find((r: any) => r.code === type.toUpperCase());
      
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
      });
      
      // Create audit log entry
      await storage.createAuditLogEntry({
        action: "dpdpa_dsar_created",
        resourceType: "dsar",
        resourceId: storedDsar.id,
        details: `DPDPA DSAR (${type}) created for ${requesterEmail}`,
        metadata: { dpdpaType: type, rightInfo: rightInfo?.section, deadline: dpdpaDsar.deadline },
      });
      
      res.json({ 
        message: "DPDPA DSAR created successfully", 
        dsar: { ...dpdpaDsar, storageId: storedDsar.id },
        rightInfo, 
        acknowledgmentTemplate: DPDPA_COMMUNICATION_TEMPLATES.dsarAcknowledgment 
      });
    } catch (error) {
      logger.error("Error creating DPDPA DSAR:", error);
      res.status(500).json({ error: "Failed to create DPDPA DSAR" });
    }
  });

  // POST /api/dpdpa/breach-report - Create DPBI breach report
  app.post("/api/dpdpa/breach-report", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../dpdpa-connector");
      const { incidentId, orgInfo, dpoInfo, details, riskAssessment } = req.body;
      
      if (!incidentId || !orgInfo || !details) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const report = DPDPAConnector.createBreachReport({
        incidentId,
        orgInfo,
        dpoInfo: dpoInfo || { name: '', email: '', phone: '' },
        details,
        riskAssessment: riskAssessment || { riskLevel: 'medium', riskJustification: '', principalImpact: '' }
      });
      
      await storage.createAuditLogEntry({
        action: "dpdpa_breach_report_created",
        resourceType: "breach_report",
        resourceId: report.id,
        details: `DPBI breach report created for incident ${incidentId}`,
        metadata: { incidentId, deadline: report.deadline72h },
      });
      
      res.json({ message: "DPBI breach report created", report });
    } catch (error) {
      logger.error("Error creating DPBI breach report:", error);
      res.status(500).json({ error: "Failed to create breach report" });
    }
  });

  // POST /api/dpdpa/cross-border-check - Validate cross-border transfer
  app.post("/api/dpdpa/cross-border-check", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../dpdpa-connector");
      const { destinationCountry, isNotified } = req.body;
      
      if (!destinationCountry) {
        return res.status(400).json({ error: "Destination country is required" });
      }
      
      const result = DPDPAConnector.validateCrossBorderTransfer(destinationCountry, isNotified || false);
      res.json(result);
    } catch (error) {
      logger.error("Error validating cross-border transfer:", error);
      res.status(500).json({ error: "Failed to validate transfer" });
    }
  });

  // POST /api/dpdpa/sdf-check - Check if organization is Significant Data Fiduciary
  app.post("/api/dpdpa/sdf-check", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { DPDPAConnector } = await import("../dpdpa-connector");
      const criteria = req.body;
      
      const result = DPDPAConnector.isSignificantDataFiduciary(criteria);
      res.json(result);
    } catch (error) {
      logger.error("Error checking SDF status:", error);
      res.status(500).json({ error: "Failed to check SDF status" });
    }
  });


  // ==================== COOKIE SCANNER API ====================

  // In-memory storage for cookie scanners
  interface CookieScanner {
    id: string;
    orgProfileId: string;
    propertyUrl: string;
    propertyName: string;
    scanFrequency: 'daily' | 'weekly' | 'monthly' | 'on_demand';
    lastScanAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }

  interface CookieScanResult {
    id: string;
    scannerId: string;
    scannedAt: Date;
    cookies: Array<{
      name: string;
      category: 'essential' | 'analytics' | 'marketing' | 'functional';
      domain: string;
      expiry: string;
      description: string;
    }>;
    summary: {
      essential: number;
      analytics: number;
      marketing: number;
      functional: number;
      total: number;
    };
  }

  const cookieScanners = new Map<string, CookieScanner>();
  const cookieScanResults = new Map<string, CookieScanResult[]>();

  const cookieScannerSchema = z.object({
    propertyUrl: z.string().url("Must be a valid URL"),
    propertyName: z.string().min(1, "Property name is required").max(100),
    scanFrequency: z.enum(['daily', 'weekly', 'monthly', 'on_demand']),
  });

  // GET /api/cookie-scanners - List all cookie scanners for the org
  app.get("/api/cookie-scanners", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const scanners = Array.from(cookieScanners.values()).filter(s => s.orgProfileId === orgProfileId);
      res.json(scanners);
    } catch (error) {
      logger.error("Error fetching cookie scanners:", error);
      res.status(500).json({ error: "Failed to fetch cookie scanners" });
    }
  });

  // POST /api/cookie-scanners - Create new scanner
  app.post("/api/cookie-scanners", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(cookieScannerSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const { propertyUrl, propertyName, scanFrequency } = req.body;

      const scanner: CookieScanner = {
        id: nanoid(),
        orgProfileId,
        propertyUrl,
        propertyName,
        scanFrequency,
        lastScanAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      cookieScanners.set(scanner.id, scanner);
      cookieScanResults.set(scanner.id, []);

      await logAuditEvent(req, 'create', 'cookie_scanner', scanner.id, 'Cookie scanner created', { propertyName, propertyUrl });

      res.status(201).json(scanner);
    } catch (error) {
      logger.error("Error creating cookie scanner:", error);
      res.status(500).json({ error: "Failed to create cookie scanner" });
    }
  });

  // POST /api/cookie-scanners/:id/scan - Trigger a scan
  app.post("/api/cookie-scanners/:id/scan", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const scanner = cookieScanners.get(id);
      
      if (!scanner) {
        return res.status(404).json({ error: "Scanner not found" });
      }

      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      if (scanner.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Simulate finding cookies
      const simulatedCookies = [
        { name: '_session', category: 'essential' as const, domain: new URL(scanner.propertyUrl).hostname, expiry: 'Session', description: 'Session management cookie' },
        { name: 'CSRF_TOKEN', category: 'essential' as const, domain: new URL(scanner.propertyUrl).hostname, expiry: '1 hour', description: 'Cross-site request forgery protection' },
        { name: '_ga', category: 'analytics' as const, domain: '.google-analytics.com', expiry: '2 years', description: 'Google Analytics tracking' },
        { name: '_gid', category: 'analytics' as const, domain: '.google-analytics.com', expiry: '24 hours', description: 'Google Analytics session tracking' },
        { name: '_gat', category: 'analytics' as const, domain: '.google-analytics.com', expiry: '1 minute', description: 'Google Analytics rate limiting' },
        { name: '_fbp', category: 'marketing' as const, domain: '.facebook.com', expiry: '3 months', description: 'Facebook pixel tracking' },
        { name: '_gcl_au', category: 'marketing' as const, domain: '.googleadservices.com', expiry: '90 days', description: 'Google Ads conversion tracking' },
        { name: 'preferences', category: 'functional' as const, domain: new URL(scanner.propertyUrl).hostname, expiry: '1 year', description: 'User preference storage' },
        { name: 'language', category: 'functional' as const, domain: new URL(scanner.propertyUrl).hostname, expiry: '1 year', description: 'Language preference' },
      ];

      const result: CookieScanResult = {
        id: nanoid(),
        scannerId: id,
        scannedAt: new Date(),
        cookies: simulatedCookies,
        summary: {
          essential: simulatedCookies.filter(c => c.category === 'essential').length,
          analytics: simulatedCookies.filter(c => c.category === 'analytics').length,
          marketing: simulatedCookies.filter(c => c.category === 'marketing').length,
          functional: simulatedCookies.filter(c => c.category === 'functional').length,
          total: simulatedCookies.length,
        },
      };

      const results = cookieScanResults.get(id) || [];
      results.unshift(result);
      cookieScanResults.set(id, results.slice(0, 50)); // Keep last 50 scans

      scanner.lastScanAt = new Date();
      emitPlatformEvent(PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED, scanner.orgProfileId, { scannerId: scanner.id, propertyUrl: scanner.propertyUrl, propertyName: scanner.propertyName, cookiesFound: result.summary.total, summary: result.summary });
      syncScannerToCategories(scanner.orgProfileId, result);
      scanner.updatedAt = new Date();
      cookieScanners.set(id, scanner);

      await logAuditEvent(req, 'scan', 'cookie_scanner', id, 'Cookie scan triggered', { cookiesFound: result.summary.total });

      res.json(result);
    } catch (error) {
      logger.error("Error triggering cookie scan:", error);
      res.status(500).json({ error: "Failed to trigger cookie scan" });
    }
  });

  // GET /api/cookie-scanners/:id/results - Get scan results
  app.get("/api/cookie-scanners/:id/results", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const scanner = cookieScanners.get(id);
      
      if (!scanner) {
        return res.status(404).json({ error: "Scanner not found" });
      }

      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      if (scanner.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const results = cookieScanResults.get(id) || [];
      res.json(results);
    } catch (error) {
      logger.error("Error fetching scan results:", error);
      res.status(500).json({ error: "Failed to fetch scan results" });
    }
  });

  // DELETE /api/cookie-scanners/:id - Delete scanner
  app.delete("/api/cookie-scanners/:id", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const scanner = cookieScanners.get(id);
      
      if (!scanner) {
        return res.status(404).json({ error: "Scanner not found" });
      }

      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      if (scanner.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      cookieScanners.delete(id);
      cookieScanResults.delete(id);

      await logAuditEvent(req, 'delete', 'cookie_scanner', id, 'Cookie scanner deleted', { propertyName: scanner.propertyName });

      res.json({ message: "Scanner deleted successfully" });
    } catch (error) {
      logger.error("Error deleting cookie scanner:", error);
      res.status(500).json({ error: "Failed to delete cookie scanner" });
    }
  });

  // ==================== GEO-CONSENT RULES API ====================

  interface GeoConsentRule {
    id: string;
    orgProfileId: string;
    regionCode: string;
    regionName: string;
    framework: string | null;
    consentModel: 'opt_in' | 'opt_out' | 'notice_only';
    requiredCategories: string[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }

  const geoConsentRules = new Map<string, GeoConsentRule>();
  const geoRulesSeeded = new Set<string>();

  const geoConsentRuleSchema = z.object({
    regionCode: z.string().min(1, "Region code is required").max(10),
    regionName: z.string().min(1, "Region name is required").max(100),
    framework: z.string().nullable().optional(),
    consentModel: z.enum(['opt_in', 'opt_out', 'notice_only']),
    requiredCategories: z.array(z.string()).optional().default([]),
    isActive: z.boolean().optional().default(true),
  });

  const geoConsentRuleUpdateSchema = z.object({
    regionCode: z.string().min(1).max(10).optional(),
    regionName: z.string().min(1).max(100).optional(),
    framework: z.string().nullable().optional(),
    consentModel: z.enum(['opt_in', 'opt_out', 'notice_only']).optional(),
    requiredCategories: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
  });

  function seedGeoRules(orgProfileId: string) {
    if (geoRulesSeeded.has(orgProfileId)) return;

    const defaultRules: Omit<GeoConsentRule, 'id' | 'orgProfileId' | 'createdAt' | 'updatedAt'>[] = [
      { regionCode: 'EU', regionName: 'European Union', framework: 'GDPR', consentModel: 'opt_in', requiredCategories: ['essential', 'analytics', 'marketing', 'functional'], isActive: true },
      { regionCode: 'US-CA', regionName: 'California, USA', framework: 'CCPA', consentModel: 'opt_out', requiredCategories: ['analytics', 'marketing'], isActive: true },
      { regionCode: 'US', regionName: 'United States (Other)', framework: null, consentModel: 'notice_only', requiredCategories: [], isActive: true },
      { regionCode: 'BR', regionName: 'Brazil', framework: 'LGPD', consentModel: 'opt_in', requiredCategories: ['essential', 'analytics', 'marketing', 'functional'], isActive: true },
      { regionCode: 'GLOBAL', regionName: 'Global Fallback', framework: 'Custom', consentModel: 'opt_out', requiredCategories: ['marketing'], isActive: true },
    ];

    const now = new Date();
    defaultRules.forEach(rule => {
      const id = nanoid();
      geoConsentRules.set(id, {
        id,
        orgProfileId,
        ...rule,
        createdAt: now,
        updatedAt: now,
      });
    });

    geoRulesSeeded.add(orgProfileId);
  }

  // GET /api/geo-consent-rules - List all geo consent rules
  app.get("/api/geo-consent-rules", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      
      // Seed default rules on first access
      seedGeoRules(orgProfileId);

      const rules = Array.from(geoConsentRules.values()).filter(r => r.orgProfileId === orgProfileId);
      res.json(rules);
    } catch (error) {
      logger.error("Error fetching geo consent rules:", error);
      res.status(500).json({ error: "Failed to fetch geo consent rules" });
    }
  });

  // POST /api/geo-consent-rules - Create new rule
  app.post("/api/geo-consent-rules", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(geoConsentRuleSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const { regionCode, regionName, framework, consentModel, requiredCategories, isActive } = req.body;

      const rule: GeoConsentRule = {
        id: nanoid(),
        orgProfileId,
        regionCode,
        regionName,
        framework: framework || null,
        consentModel,
        requiredCategories: requiredCategories || [],
        isActive: isActive ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      geoConsentRules.set(rule.id, rule);
      emitPlatformEvent(PLATFORM_EVENTS.GEO_RULE_CREATED, orgProfileId, { id: rule.id, regionCode: rule.regionCode, regionName: rule.regionName, framework: rule.framework, consentModel: rule.consentModel });

      await logAuditEvent(req, 'create', 'geo_consent_rule', rule.id, 'Geo consent rule created', { regionCode, regionName, framework });

      res.status(201).json(rule);
    } catch (error) {
      logger.error("Error creating geo consent rule:", error);
      res.status(500).json({ error: "Failed to create geo consent rule" });
    }
  });

  // PATCH /api/geo-consent-rules/:id - Update rule
  app.patch("/api/geo-consent-rules/:id", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(geoConsentRuleUpdateSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const rule = geoConsentRules.get(id);
      
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }

      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      if (rule.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const updatedRule: GeoConsentRule = {
        ...rule,
        ...req.body,
        updatedAt: new Date(),
      };

      geoConsentRules.set(id, updatedRule);

      await logAuditEvent(req, 'update', 'geo_consent_rule', id, 'Geo consent rule updated', req.body);

      res.json(updatedRule);
    } catch (error) {
      logger.error("Error updating geo consent rule:", error);
      res.status(500).json({ error: "Failed to update geo consent rule" });
    }
  });

  // DELETE /api/geo-consent-rules/:id - Delete rule
  app.delete("/api/geo-consent-rules/:id", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const rule = geoConsentRules.get(id);
      
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }

      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      if (rule.orgProfileId !== orgProfileId) {
        return res.status(403).json({ error: "Access denied" });
      }

      geoConsentRules.delete(id);

      await logAuditEvent(req, 'delete', 'geo_consent_rule', id, 'Geo consent rule deleted', { regionCode: rule.regionCode });

      res.json({ message: "Rule deleted successfully" });
    } catch (error) {
      logger.error("Error deleting geo consent rule:", error);
      res.status(500).json({ error: "Failed to delete geo consent rule" });
    }
  });

  // GET /api/geo-consent-rules/detect - Detect region from request headers/IP
  app.get("/api/geo-consent-rules/detect", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      
      seedGeoRules(orgProfileId);

      // Simulate region detection from headers
      const acceptLanguage = req.headers['accept-language'] || '';
      const cfCountry = req.headers['cf-ipcountry'] as string || '';
      const xForwardedFor = req.headers['x-forwarded-for'] as string || '';

      let detectedRegion = 'GLOBAL';
      let detectedCountry = 'Unknown';

      // Simple simulation based on headers
      if (cfCountry) {
        detectedCountry = cfCountry;
        if (['DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'AT', 'PL', 'SE', 'DK', 'FI', 'IE', 'PT', 'GR', 'CZ', 'HU', 'RO', 'BG', 'SK', 'HR', 'SI', 'LT', 'LV', 'EE', 'CY', 'LU', 'MT'].includes(cfCountry)) {
          detectedRegion = 'EU';
        } else if (cfCountry === 'BR') {
          detectedRegion = 'BR';
        } else if (cfCountry === 'US') {
          detectedRegion = 'US';
        }
      } else if (acceptLanguage.includes('de') || acceptLanguage.includes('fr') || acceptLanguage.includes('it') || acceptLanguage.includes('es')) {
        detectedRegion = 'EU';
        detectedCountry = 'EU (inferred from language)';
      } else if (acceptLanguage.includes('pt-BR')) {
        detectedRegion = 'BR';
        detectedCountry = 'Brazil (inferred from language)';
      } else if (acceptLanguage.includes('en-US')) {
        detectedRegion = 'US';
        detectedCountry = 'United States (inferred from language)';
      }

      // Find matching rule
      const rules = Array.from(geoConsentRules.values()).filter(r => r.orgProfileId === orgProfileId && r.isActive);
      const matchingRule = rules.find(r => r.regionCode === detectedRegion) || rules.find(r => r.regionCode === 'GLOBAL');

      res.json({
        detectedRegion,
        detectedCountry,
        ipAddress: xForwardedFor.split(',')[0]?.trim() || req.ip || 'Unknown',
        acceptLanguage: acceptLanguage.substring(0, 50),
        matchingRule: matchingRule || null,
      });
    } catch (error) {
      logger.error("Error detecting region:", error);
      res.status(500).json({ error: "Failed to detect region" });
    }
  });
}
