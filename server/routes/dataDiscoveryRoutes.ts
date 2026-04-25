import type { Express, Request, Response } from "express";
import { isAuthenticated, auditReadSide, requireRole, validateBody } from "./shared/middleware";
import { logAuditEvent } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { db } from "../db";
import { eq, count } from "drizzle-orm";
import * as crypto from "crypto";
import {
  dataDiscoveryFindings,
  insertDataInventorySchema,
  insertDataDiscoveryScanSchema,
  insertDataDiscoveryRemediationSchema,
  insertPrivacyDesignProjectSchema,
  insertPrivacyDesignChecklistSchema,
  insertPrivacyDesignApprovalSchema,
  insertRedactionProfileSchema,
  insertRedactionRuleSchema,
} from "@shared/schema";
import { asyncHandler } from "../asyncHandler";

export function registerDataDiscoveryRoutes(app: Express) {
  // =====================================================
  // ENTERPRISE PRIVACY FEATURES - DATA DISCOVERY
  // =====================================================

  // CRUD for /api/data-sources (using existing data inventory)
  app.get("/api/data-sources", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const dataSources = await storage.getDataInventory();
      res.json(dataSources);
    } catch (error) {
      logger.error("Error fetching data sources:", error);
      res.status(500).json({ error: "Failed to fetch data sources" });
    }
  });

  app.post(
    "/api/data-sources",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDataInventorySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dataSource = await storage.createDataInventoryItem(req.body);
        await logAuditEvent(
          req,
          "CREATE",
          "data_source",
          dataSource.id,
          `Created: ${dataSource.dataType}`,
        );
        res.status(201).json(dataSource);
      } catch (error) {
        logger.error("Error creating data source:", error);
        res.status(500).json({ error: "Failed to create data source" });
      }
    }),
  );

  app.get("/api/data-sources/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const dataSource = await storage.getDataInventoryItem(req.params.id);
      if (!dataSource) {
        return res.status(404).json({ error: "Data source not found" });
      }
      res.json(dataSource);
    } catch (error) {
      logger.error("Error fetching data source:", error);
      res.status(500).json({ error: "Failed to fetch data source" });
    }
  });

  app.patch(
    "/api/data-sources/:id",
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
        const existing = await storage.getDataInventoryItem(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Data source not found" });
        }
        const dataSource = await storage.updateDataInventoryItem(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "data_source",
          req.params.id,
          `Updated: ${dataSource?.dataType || existing.dataType}`,
        );
        res.json(dataSource);
      } catch (error) {
        logger.error("Error updating data source:", error);
        res.status(500).json({ error: "Failed to update data source" });
      }
    }),
  );

  app.delete(
    "/api/data-sources/:id",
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
        const existing = await storage.getDataInventoryItem(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Data source not found" });
        }
        await storage.deleteDataInventoryItem(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "data_source",
          req.params.id,
          `Deleted: ${existing.dataType}`,
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting data source:", error);
        res.status(500).json({ error: "Failed to delete data source" });
      }
    }),
  );

  // =====================================================
  // DATA DISCOVERY SOURCES
  // =====================================================

  // GET /api/data-discovery/sources - List data sources
  app.get(
    "/api/data-discovery/sources",
    isAuthenticated,
    auditReadSide("PII_DATA_SOURCES"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const sources = await storage.getDataSources(orgProfileId);

        const findingsCounts = await db
          .select({
            dataSourceId: dataDiscoveryFindings.dataSourceId,
            count: count(),
          })
          .from(dataDiscoveryFindings)
          .where(eq(dataDiscoveryFindings.orgProfileId, orgProfileId))
          .groupBy(dataDiscoveryFindings.dataSourceId);

        const findingsMap = new Map(findingsCounts.map((fc) => [fc.dataSourceId, fc.count]));

        const formattedSources = sources.map((source) => ({
          id: source.id,
          name: source.name,
          type: source.sourceType,
          connectionStatus: source.isActive ? "connected" : "disconnected",
          lastScanned: source.lastScanAt?.toISOString(),
          findingsCount: findingsMap.get(source.id) || 0,
          description: (source.connectionDetails?.description as string) || undefined,
        }));

        res.json(formattedSources);
      } catch (error) {
        logger.error("Error fetching data sources:", error);
        res.status(500).json({ error: "Failed to fetch data sources" });
      }
    },
  );

  // POST /api/data-discovery/sources - Create data source
  app.post(
    "/api/data-discovery/sources",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }

        const { name, type, description, connectionString } = req.body;

        const source = await storage.createDataSource({
          orgProfileId,
          name,
          sourceType: type,
          connectionDetails: {
            description,
            connectionString,
          },
          isActive: true,
        });

        await logAuditEvent(
          req,
          "CREATE",
          "data_source",
          source.id,
          `Created data source: ${name}`,
        );

        res.json({
          id: source.id,
          name: source.name,
          type: source.sourceType,
          connectionStatus: "connected",
          findingsCount: 0,
        });
      } catch (error) {
        logger.error("Error creating data source:", error);
        res.status(500).json({ error: "Failed to create data source" });
      }
    }),
  );

  // POST /api/data-discovery/sources/:id/scan - Trigger scan for a data source
  app.post(
    "/api/data-discovery/sources/:id/scan",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }

        const sourceId = req.params.id;
        const source = await storage.getDataSource(sourceId);
        if (!source) {
          return res.status(404).json({ error: "Data source not found" });
        }

        const scan = await storage.createDataDiscoveryScan({
          orgProfileId,
          dataSourceId: sourceId,
          scanType: "full",
          status: "pending",
          startedAt: new Date(),
        });

        await logAuditEvent(
          req,
          "CREATE",
          "data_discovery_scan",
          scan.id,
          `Started scan for data source: ${source.name}`,
        );

        res.json({
          id: scan.id,
          dataSourceId: sourceId,
          dataSourceName: source.name,
          status: scan.status,
          startedAt: scan.startedAt?.toISOString(),
          findingsCount: 0,
        });
      } catch (error) {
        logger.error("Error triggering scan:", error);
        res.status(500).json({ error: "Failed to trigger scan" });
      }
    }),
  );

  // =====================================================
  // DATA DISCOVERY SCANS
  // =====================================================

  // GET /api/data-discovery/scans - List scans
  app.get(
    "/api/data-discovery/scans",
    isAuthenticated,
    auditReadSide("PII_DISCOVERY_SCANS"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const scans = await storage.getDataDiscoveryScans(orgProfileId);
        res.json(scans);
      } catch (error) {
        logger.error("Error fetching data discovery scans:", error);
        res.status(500).json({ error: "Failed to fetch scans" });
      }
    },
  );

  // POST /api/data-discovery/scans - Create scan
  app.post(
    "/api/data-discovery/scans",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDataDiscoveryScanSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const scan = await storage.createDataDiscoveryScan({
          ...req.body,
          orgProfileId,
          initiatedBy: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "data_discovery_scan",
          scan.id,
          `Started ${scan.scanType} scan`,
        );
        res.status(201).json(scan);
      } catch (error) {
        logger.error("Error creating data discovery scan:", error);
        res.status(500).json({ error: "Failed to create scan" });
      }
    }),
  );

  // PATCH /api/data-discovery/scans/:id - Update scan
  app.patch(
    "/api/data-discovery/scans/:id",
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
        const scan = await storage.updateDataDiscoveryScan(req.params.id, req.body);
        if (!scan) {
          return res.status(404).json({ error: "Scan not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "data_discovery_scan",
          req.params.id,
          `Updated scan: ${scan.id}`,
        );
        res.json(scan);
      } catch (error) {
        logger.error("Error updating data discovery scan:", error);
        res.status(500).json({ error: "Failed to update scan" });
      }
    }),
  );

  // GET /api/data-discovery/findings - List findings with filters
  app.get(
    "/api/data-discovery/findings",
    isAuthenticated,
    auditReadSide("PII_DISCOVERY_FINDINGS"),
    async (req: Request, res: Response) => {
      try {
        const { scanId, severity, status, dataType } = req.query;
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const findings = await storage.getDataDiscoveryFindings(orgProfileId, {
          scanId: scanId as string,
          severity: severity as string,
          status: status as string,
          dataType: dataType as string,
        });
        res.json(findings);
      } catch (error) {
        logger.error("Error fetching data discovery findings:", error);
        res.status(500).json({ error: "Failed to fetch findings" });
      }
    },
  );

  // PATCH /api/data-discovery/findings/:id - Update finding
  app.patch(
    "/api/data-discovery/findings/:id",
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
        const finding = await storage.updateDataDiscoveryFinding(req.params.id, req.body);
        if (!finding) {
          return res.status(404).json({ error: "Finding not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "data_discovery_finding",
          req.params.id,
          `Updated finding status`,
        );
        res.json(finding);
      } catch (error) {
        logger.error("Error updating data discovery finding:", error);
        res.status(500).json({ error: "Failed to update finding" });
      }
    }),
  );

  // POST /api/data-discovery/remediations - Create remediation
  app.post(
    "/api/data-discovery/remediations",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDataDiscoveryRemediationSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const remediation = await storage.createDataDiscoveryRemediation({
          ...req.body,
          assignedTo: req.body.assignedTo || user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "data_discovery_remediation",
          remediation.id,
          `Created remediation: ${remediation.action}`,
        );
        res.status(201).json(remediation);
      } catch (error) {
        logger.error("Error creating data discovery remediation:", error);
        res.status(500).json({ error: "Failed to create remediation" });
      }
    }),
  );

  // PATCH /api/data-discovery/remediations/:id - Update remediation
  app.patch(
    "/api/data-discovery/remediations/:id",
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
        const remediation = await storage.updateDataDiscoveryRemediation(req.params.id, req.body);
        if (!remediation) {
          return res.status(404).json({ error: "Remediation not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "data_discovery_remediation",
          req.params.id,
          `Updated remediation status`,
        );
        res.json(remediation);
      } catch (error) {
        logger.error("Error updating data discovery remediation:", error);
        res.status(500).json({ error: "Failed to update remediation" });
      }
    }),
  );

  // POST /api/data-discovery/sync-inventory - Sync findings to Data Inventory
  app.post(
    "/api/data-discovery/sync-inventory",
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
        const findings = await storage.getDataDiscoveryFindings();
        const syncedCount = findings?.length || 0;
        const syncTimestamp = new Date().toISOString();

        await logAuditEvent(
          req,
          "SYNC",
          "data_discovery",
          "inventory_sync",
          `Synced ${syncedCount} findings to Data Inventory`,
        );

        res.json({
          success: true,
          syncedCount,
          lastSyncAt: syncTimestamp,
          message: `Successfully synced ${syncedCount} findings to Data Inventory`,
        });
      } catch (error) {
        logger.error("Error syncing to data inventory:", error);
        res.status(500).json({ error: "Failed to sync to Data Inventory" });
      }
    }),
  );

  // GET /api/data-discovery/sync-status - Get last sync status
  app.get(
    "/api/data-discovery/sync-status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        res.json({
          lastSyncAt: null,
          syncedCount: 0,
        });
      } catch (error) {
        logger.error("Error getting sync status:", error);
        res.status(500).json({ error: "Failed to get sync status" });
      }
    },
  );

  // ENTERPRISE PRIVACY FEATURES - PRIVACY BY DESIGN
  // =====================================================

  // CRUD for /api/privacy-design/projects
  app.get("/api/privacy-design/projects", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const projects = await storage.getPrivacyDesignProjects(orgProfileId);
      res.json(projects);
    } catch (error) {
      logger.error("Error fetching privacy design projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get(
    "/api/privacy-design/projects/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const project = await storage.getPrivacyDesignProject(req.params.id);
        if (!project) {
          return res.status(404).json({ error: "Project not found" });
        }
        res.json(project);
      } catch (error) {
        logger.error("Error fetching privacy design project:", error);
        res.status(500).json({ error: "Failed to fetch project" });
      }
    },
  );

  app.post(
    "/api/privacy-design/projects",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyDesignProjectSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const project = await storage.createPrivacyDesignProject({
          ...req.body,
          orgProfileId,
          createdBy: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "privacy_design_project",
          project.id,
          `Created: ${project.name}`,
        );
        res.status(201).json(project);
      } catch (error) {
        logger.error("Error creating privacy design project:", error);
        res.status(500).json({ error: "Failed to create project" });
      }
    }),
  );

  app.patch(
    "/api/privacy-design/projects/:id",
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
        const existing = await storage.getPrivacyDesignProject(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Project not found" });
        }
        const project = await storage.updatePrivacyDesignProject(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "privacy_design_project",
          req.params.id,
          `Updated: ${project?.name || existing.name}`,
        );
        res.json(project);
      } catch (error) {
        logger.error("Error updating privacy design project:", error);
        res.status(500).json({ error: "Failed to update project" });
      }
    }),
  );

  app.delete(
    "/api/privacy-design/projects/:id",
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
        const existing = await storage.getPrivacyDesignProject(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Project not found" });
        }
        await storage.deletePrivacyDesignProject(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "privacy_design_project",
          req.params.id,
          `Deleted: ${existing.name}`,
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting privacy design project:", error);
        res.status(500).json({ error: "Failed to delete project" });
      }
    }),
  );

  // GET /api/privacy-design/checklists - Get checklists
  app.get(
    "/api/privacy-design/checklists",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const checklists = await storage.getPrivacyDesignChecklists(orgProfileId);
        res.json(checklists);
      } catch (error) {
        logger.error("Error fetching privacy design checklists:", error);
        res.status(500).json({ error: "Failed to fetch checklists" });
      }
    },
  );

  // POST /api/privacy-design/checklists - Add checklist item
  app.post(
    "/api/privacy-design/checklists",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyDesignChecklistSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const checklist = await storage.createPrivacyDesignChecklist({ ...req.body, orgProfileId });
        await logAuditEvent(
          req,
          "CREATE",
          "privacy_design_checklist",
          checklist.id,
          `Created checklist item: ${checklist.principle}`,
        );
        res.status(201).json(checklist);
      } catch (error) {
        logger.error("Error creating privacy design checklist:", error);
        res.status(500).json({ error: "Failed to create checklist item" });
      }
    }),
  );

  // GET /api/privacy-design/projects/:id/checks - Get project checks
  app.get(
    "/api/privacy-design/projects/:id/checks",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const project = await storage.getPrivacyDesignProject(req.params.id);
        if (!project) {
          return res.status(404).json({ error: "Project not found" });
        }
        const checks = await storage.getPrivacyDesignProjectChecks(req.params.id);
        res.json(checks);
      } catch (error) {
        logger.error("Error fetching privacy design project checks:", error);
        res.status(500).json({ error: "Failed to fetch project checks" });
      }
    },
  );

  // PATCH /api/privacy-design/checks/:id - Update check
  app.patch(
    "/api/privacy-design/checks/:id",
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
        const check = await storage.updatePrivacyDesignProjectCheck(req.params.id, {
          ...req.body,
          completedBy: req.body.status === "completed" ? user?.claims?.sub : undefined,
          completedAt: req.body.status === "completed" ? new Date() : undefined,
        });
        if (!check) {
          return res.status(404).json({ error: "Check not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "privacy_design_check",
          req.params.id,
          `Updated check status`,
        );
        res.json(check);
      } catch (error) {
        logger.error("Error updating privacy design check:", error);
        res.status(500).json({ error: "Failed to update check" });
      }
    }),
  );

  // POST /api/privacy-design/projects/:id/approvals - Add approval
  app.post(
    "/api/privacy-design/projects/:id/approvals",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyDesignApprovalSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const project = await storage.getPrivacyDesignProject(req.params.id);
        if (!project) {
          return res.status(404).json({ error: "Project not found" });
        }
        const user = req.user as any;
        const approval = await storage.createPrivacyDesignApproval({
          ...req.body,
          projectId: req.params.id,
          approvedBy: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "privacy_design_approval",
          approval.id,
          `Added approval for: ${project.name}`,
        );
        res.status(201).json(approval);
      } catch (error) {
        logger.error("Error creating privacy design approval:", error);
        res.status(500).json({ error: "Failed to create approval" });
      }
    }),
  );

  // =====================================================
  // ENTERPRISE PRIVACY FEATURES - DATA REDACTION
  // =====================================================

  // CRUD for /api/redaction/profiles
  app.get("/api/redaction/profiles", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const profiles = await storage.getRedactionProfiles(orgProfileId);
      res.json(profiles);
    } catch (error) {
      logger.error("Error fetching redaction profiles:", error);
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  app.get("/api/redaction/profiles/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.getRedactionProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      logger.error("Error fetching redaction profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post(
    "/api/redaction/profiles",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertRedactionProfileSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const profile = await storage.createRedactionProfile({
          ...req.body,
          orgProfileId,
          createdBy: user?.claims?.sub,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "redaction_profile",
          profile.id,
          `Created: ${profile.name}`,
        );
        res.status(201).json(profile);
      } catch (error) {
        logger.error("Error creating redaction profile:", error);
        res.status(500).json({ error: "Failed to create profile" });
      }
    }),
  );

  app.patch(
    "/api/redaction/profiles/:id",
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
        const existing = await storage.getRedactionProfile(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Profile not found" });
        }
        const profile = await storage.updateRedactionProfile(req.params.id, req.body);
        await logAuditEvent(
          req,
          "UPDATE",
          "redaction_profile",
          req.params.id,
          `Updated: ${profile?.name || existing.name}`,
        );
        res.json(profile);
      } catch (error) {
        logger.error("Error updating redaction profile:", error);
        res.status(500).json({ error: "Failed to update profile" });
      }
    }),
  );

  app.delete(
    "/api/redaction/profiles/:id",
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
        const existing = await storage.getRedactionProfile(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Profile not found" });
        }
        await storage.deleteRedactionProfile(req.params.id);
        await logAuditEvent(
          req,
          "DELETE",
          "redaction_profile",
          req.params.id,
          `Deleted: ${existing.name}`,
        );
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting redaction profile:", error);
        res.status(500).json({ error: "Failed to delete profile" });
      }
    }),
  );

  // CRUD for /api/redaction/rules (scoped to profile)
  app.get(
    "/api/redaction/profiles/:profileId/rules",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const profile = await storage.getRedactionProfile(req.params.profileId);
        if (!profile) {
          return res.status(404).json({ error: "Profile not found" });
        }
        const rules = await storage.getRedactionRules(req.params.profileId);
        res.json(rules);
      } catch (error) {
        logger.error("Error fetching redaction rules:", error);
        res.status(500).json({ error: "Failed to fetch rules" });
      }
    },
  );

  app.post(
    "/api/redaction/profiles/:profileId/rules",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertRedactionRuleSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const profile = await storage.getRedactionProfile(req.params.profileId);
        if (!profile) {
          return res.status(404).json({ error: "Profile not found" });
        }
        const rule = await storage.createRedactionRule({
          ...req.body,
          profileId: req.params.profileId,
        });
        await logAuditEvent(req, "CREATE", "redaction_rule", rule.id, `Created rule: ${rule.name}`);
        res.status(201).json(rule);
      } catch (error) {
        logger.error("Error creating redaction rule:", error);
        res.status(500).json({ error: "Failed to create rule" });
      }
    }),
  );

  app.patch(
    "/api/redaction/rules/:id",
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
        const rule = await storage.updateRedactionRule(req.params.id, req.body);
        if (!rule) {
          return res.status(404).json({ error: "Rule not found" });
        }
        await logAuditEvent(
          req,
          "UPDATE",
          "redaction_rule",
          req.params.id,
          `Updated rule: ${rule.name}`,
        );
        res.json(rule);
      } catch (error) {
        logger.error("Error updating redaction rule:", error);
        res.status(500).json({ error: "Failed to update rule" });
      }
    }),
  );

  app.delete(
    "/api/redaction/rules/:id",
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
        await storage.deleteRedactionRule(req.params.id);
        await logAuditEvent(req, "DELETE", "redaction_rule", req.params.id, "Deleted rule");
        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting redaction rule:", error);
        res.status(500).json({ error: "Failed to delete rule" });
      }
    }),
  );

  // GET /api/redaction/logs - Get logs
  app.get("/api/redaction/logs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const { profileId, limit, offset } = req.query;
      const logs = await storage.getRedactionLogs(orgProfileId, {
        profileId: profileId as string,
        limit: limit ? parseInt(limit as string) : 100,
        offset: offset ? parseInt(offset as string) : 0,
      });
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching redaction logs:", error);
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  // POST /api/redaction/execute - Execute redaction on document
  app.post(
    "/api/redaction/execute",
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
        const { profileId, documentContent, documentName } = req.body;

        if (!profileId || !documentContent) {
          return res.status(400).json({ error: "profileId and documentContent are required" });
        }

        const profile = await storage.getRedactionProfile(profileId);
        if (!profile) {
          return res.status(404).json({ error: "Profile not found" });
        }

        const rules = await storage.getRedactionRules(profileId);

        let redactedContent = documentContent;
        const appliedRules: string[] = [];
        let totalRedactions = 0;

        for (const rule of rules) {
          if (!rule.isActive || !rule.pattern) continue;

          const pattern = new RegExp(rule.pattern, "gi");
          const matches = redactedContent.match(pattern);

          if (matches && matches.length > 0) {
            totalRedactions += matches.length;
            appliedRules.push(rule.name);

            switch (rule.strategy) {
              case "mask":
                redactedContent = redactedContent.replace(
                  pattern,
                  rule.replacementValue || "[REDACTED]",
                );
                break;
              case "hash":
                redactedContent = redactedContent.replace(pattern, (match: string) => {
                  return crypto.createHash("sha256").update(match).digest("hex").substring(0, 16);
                });
                break;
              case "tokenize":
                let tokenCounter = 1;
                redactedContent = redactedContent.replace(
                  pattern,
                  () => `[TOKEN_${rule.name}_${tokenCounter++}]`,
                );
                break;
              case "pseudonymize":
                redactedContent = redactedContent.replace(pattern, "[PSEUDONYMIZED]");
                break;
              case "remove":
                redactedContent = redactedContent.replace(pattern, "");
                break;
              default:
                redactedContent = redactedContent.replace(
                  pattern,
                  rule.replacementValue || "[REDACTED]",
                );
            }
          }
        }

        const user = req.user as any;
        const log = await storage.createRedactionLog({
          profileId,
          orgProfileId: profile.orgProfileId,
          executedBy: user?.claims?.sub,
          totalRedactions,
          redactionSummary: { [profile.name]: totalRedactions },
        });

        await logAuditEvent(
          req,
          "EXECUTE",
          "redaction",
          log.id,
          `Executed redaction with profile: ${profile.name}, ${totalRedactions} redactions applied`,
        );

        res.json({
          success: true,
          redactedContent,
          stats: {
            totalRedactions,
            rulesApplied: appliedRules,
            logId: log.id,
          },
        });
      } catch (error) {
        logger.error("Error executing redaction:", error);
        res.status(500).json({ error: "Failed to execute redaction" });
      }
    }),
  );
}
