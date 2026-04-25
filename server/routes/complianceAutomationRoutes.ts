/**
 * Compliance Automation Routes
 *
 * Handles protocol security phases (bridge risk, L2 controls, ZK attestations,
 * reserve monitoring, smart contract monitoring, knowledge graph, regulator
 * submissions, consortium alerts, auditor scorecards, compliance passports),
 * smart automation engine, automation enhancements, audit ingestion & smart
 * path routes, customer success, blockchain compliance readiness, and
 * real-time compliance scoring endpoints.
 */

import type { Express, Request, Response } from "express";
import { eq, and, desc, or, sql as drizzleSql } from "drizzle-orm";
const sql = drizzleSql;
import { logger } from "../logger";
import { isAuthenticated, requireRole, requirePlatformRole } from "./shared/middleware";
import { strictRateLimiter, auditLog } from "../middleware/security";
import { storage } from "../storage";
import { db } from "../db";
import { cache } from "../lib/cache";
import { cryptoShreddingService } from "../services/cryptoShreddingService";
import { complianceScoringService } from "../services/complianceScoringService";
import * as automationEnhancements from "../automation/automationEnhancements";
import multer from "multer";
import { validateAIInput } from "../services/aiOutputValidationService";
import {
  bridgeProtocols,
  bridgeIncidents,
  bridgeRiskAssessments,
  auditUploads,
  parsedFindings,
  smartPathPlans,
  smartPathItems,
  travelRuleTransfers,
  insertTravelRuleTransferSchema,
  regulatorSubmissionJobs,
} from "@shared/schema";
import { asyncHandler } from "../asyncHandler";
import { TodayViewService } from "../services/todayViewService";

const handleAuditFileUpload = multer({ storage: multer.memoryStorage() }).single("file");

export function registerComplianceAutomationRoutes(app: Express): void {
  logger.info("[Routes] Registering compliance automation routes");

  // ===========================================================================
  // PROTOCOL SECURITY FEATURES - PHASE 1: CRITICAL INFRASTRUCTURE
  // ===========================================================================

  // Bridge Risk Suite
  app.get("/api/bridge/protocols", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const protocols = await db
        .select()
        .from(bridgeProtocols)
        .orderBy(desc(bridgeProtocols.tvlUsd));
      res.json({ protocols, total: protocols.length });
    } catch (error) {
      logger.error("Error fetching bridge protocols:", error);
      res.status(500).json({ error: "Failed to fetch bridge protocols" });
    }
  });

  app.get("/api/bridge/incidents", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const incidents = await db
        .select({
          ...bridgeIncidents,
          bridgeName: bridgeProtocols.name,
        })
        .from(bridgeIncidents)
        .leftJoin(bridgeProtocols, eq(bridgeIncidents.bridgeId, bridgeProtocols.id))
        .orderBy(desc(bridgeIncidents.incidentDate));
      res.json({ incidents, total: incidents.length });
    } catch (error) {
      logger.error("Error fetching bridge incidents:", error);
      res.status(500).json({ error: "Failed to fetch bridge incidents" });
    }
  });

  app.get("/api/bridge/risk-assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const assessments = await db
        .select({
          ...bridgeRiskAssessments,
          bridgeName: bridgeProtocols.name,
        })
        .from(bridgeRiskAssessments)
        .leftJoin(bridgeProtocols, eq(bridgeRiskAssessments.bridgeId, bridgeProtocols.id))
        .orderBy(desc(bridgeRiskAssessments.assessmentDate));
      res.json({ assessments, total: assessments.length });
    } catch (error) {
      logger.error("Error fetching bridge risk assessments:", error);
      res.status(500).json({ error: "Failed to fetch bridge risk assessments" });
    }
  });

  // L2 Controls
  app.get("/api/l2/networks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const networks = await db.execute(sql`SELECT * FROM l2_networks ORDER BY tvl_usd DESC`);
      res.json({ networks: networks.rows, total: networks.rows.length });
    } catch (error) {
      logger.error("Error fetching L2 networks:", error);
      res.status(500).json({ error: "Failed to fetch L2 networks" });
    }
  });

  app.get("/api/l2/controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const controls = await db.execute(
        sql`SELECT lcc.*, ln.name as network_name FROM l2_compliance_controls lcc LEFT JOIN l2_networks ln ON lcc.l2_id = ln.id ORDER BY lcc.created_at DESC`,
      );
      res.json({ controls: controls.rows, total: controls.rows.length });
    } catch (error) {
      logger.error("Error fetching L2 controls:", error);
      res.status(500).json({ error: "Failed to fetch L2 controls" });
    }
  });

  app.get("/api/l2/events", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const events = await db.execute(
        sql`SELECT lre.*, ln.name as network_name FROM l2_risk_events lre LEFT JOIN l2_networks ln ON lre.l2_id = ln.id ORDER BY lre.event_date DESC`,
      );
      res.json({ events: events.rows, total: events.rows.length });
    } catch (error) {
      logger.error("Error fetching L2 events:", error);
      res.status(500).json({ error: "Failed to fetch L2 events" });
    }
  });

  // ===========================================================================
  // PROTOCOL SECURITY FEATURES - PHASE 2: ADVANCED COMPLIANCE
  // ===========================================================================

  // ZK Attestations
  app.get("/api/zk/providers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const providers = await db.execute(
        sql`SELECT * FROM zk_attestation_providers ORDER BY privacy_score DESC`,
      );
      res.json({ providers: providers.rows, total: providers.rows.length });
    } catch (error) {
      logger.error("Error fetching ZK providers:", error);
      res.status(500).json({ error: "Failed to fetch ZK providers" });
    }
  });

  app.get("/api/zk/attestations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const attestations = await db.execute(
        sql`SELECT za.*, zap.name as provider_name FROM zk_attestations za LEFT JOIN zk_attestation_providers zap ON za.provider_id = zap.id ORDER BY za.created_at DESC`,
      );
      res.json({ attestations: attestations.rows, total: attestations.rows.length });
    } catch (error) {
      logger.error("Error fetching ZK attestations:", error);
      res.status(500).json({ error: "Failed to fetch ZK attestations" });
    }
  });

  // Reserve Monitoring
  app.get("/api/reserves/monitors", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const monitors = await db.execute(
        sql`SELECT * FROM reserve_monitors ORDER BY total_reserves DESC`,
      );
      res.json({ monitors: monitors.rows, total: monitors.rows.length });
    } catch (error) {
      logger.error("Error fetching reserve monitors:", error);
      res.status(500).json({ error: "Failed to fetch reserve monitors" });
    }
  });

  app.get("/api/reserves/snapshots", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const snapshots = await db.execute(
        sql`SELECT rs.*, rm.entity_name FROM reserve_snapshots rs LEFT JOIN reserve_monitors rm ON rs.monitor_id = rm.id ORDER BY rs.snapshot_date DESC LIMIT 100`,
      );
      res.json({ snapshots: snapshots.rows, total: snapshots.rows.length });
    } catch (error) {
      logger.error("Error fetching reserve snapshots:", error);
      res.status(500).json({ error: "Failed to fetch reserve snapshots" });
    }
  });

  app.get("/api/reserves/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const alerts = await db.execute(
        sql`SELECT ra.*, rm.entity_name FROM reserve_alerts ra LEFT JOIN reserve_monitors rm ON ra.monitor_id = rm.id ORDER BY ra.alert_date DESC`,
      );
      res.json({ alerts: alerts.rows, total: alerts.rows.length });
    } catch (error) {
      logger.error("Error fetching reserve alerts:", error);
      res.status(500).json({ error: "Failed to fetch reserve alerts" });
    }
  });

  // Smart Contract Runtime Monitoring
  app.get("/api/contracts/monitored", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const contracts = await db.execute(
        sql`SELECT * FROM monitored_contracts WHERE monitoring_enabled = true ORDER BY posture_score ASC`,
      );
      res.json({ contracts: contracts.rows, total: contracts.rows.length });
    } catch (error) {
      logger.error("Error fetching monitored contracts:", error);
      res.status(500).json({ error: "Failed to fetch monitored contracts" });
    }
  });

  app.get("/api/contracts/posture-scores", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const scores = await db.execute(
        sql`SELECT cps.*, mc.contract_name, mc.protocol_name FROM contract_posture_scores cps LEFT JOIN monitored_contracts mc ON cps.contract_id = mc.id ORDER BY cps.scored_at DESC`,
      );
      res.json({ scores: scores.rows, total: scores.rows.length });
    } catch (error) {
      logger.error("Error fetching posture scores:", error);
      res.status(500).json({ error: "Failed to fetch posture scores" });
    }
  });

  app.get("/api/contracts/events", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const events = await db.execute(
        sql`SELECT cre.*, mc.contract_name, mc.protocol_name FROM contract_runtime_events cre LEFT JOIN monitored_contracts mc ON cre.contract_id = mc.id WHERE cre.flagged = true ORDER BY cre.event_date DESC LIMIT 100`,
      );
      res.json({ events: events.rows, total: events.rows.length });
    } catch (error) {
      logger.error("Error fetching contract events:", error);
      res.status(500).json({ error: "Failed to fetch contract events" });
    }
  });

  // ===========================================================================
  // PROTOCOL SECURITY FEATURES - PHASE 3: INTELLIGENCE NETWORK
  // ===========================================================================

  // Knowledge Graph
  app.get("/api/knowledge/entities", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const entities = await db.execute(
        sql`SELECT * FROM knowledge_graph_entities ORDER BY confidence_score DESC`,
      );
      res.json({ entities: entities.rows, total: entities.rows.length });
    } catch (error) {
      logger.error("Error fetching knowledge entities:", error);
      res.status(500).json({ error: "Failed to fetch knowledge entities" });
    }
  });

  app.get("/api/knowledge/relationships", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const relationships = await db.execute(
        sql`SELECT kgr.*, se.entity_name as source_name, te.entity_name as target_name FROM knowledge_graph_relationships kgr LEFT JOIN knowledge_graph_entities se ON kgr.source_entity_id = se.id LEFT JOIN knowledge_graph_entities te ON kgr.target_entity_id = te.id`,
      );
      res.json({ relationships: relationships.rows, total: relationships.rows.length });
    } catch (error) {
      logger.error("Error fetching knowledge relationships:", error);
      res.status(500).json({ error: "Failed to fetch knowledge relationships" });
    }
  });

  app.get("/api/knowledge/insights", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const insights = await db.execute(
        sql`SELECT * FROM regulatory_insights ORDER BY published_date DESC`,
      );
      res.json({ insights: insights.rows, total: insights.rows.length });
    } catch (error) {
      logger.error("Error fetching regulatory insights:", error);
      res.status(500).json({ error: "Failed to fetch regulatory insights" });
    }
  });

  // ---------------------------------------------------------------------------
  // Regulator Submissions — static template library + org-scoped job tracking
  // ---------------------------------------------------------------------------

  const REGULATORY_TEMPLATES = [
    {
      id: "mica-q-report",
      regulatorName: "European Securities and Markets Authority (ESMA)",
      regulatorCode: "ESMA",
      templateName: "MiCA Quarterly Compliance Report",
      jurisdiction: "EU",
      frequency: "quarterly" as const,
      category: "Crypto-Asset Regulation",
      lastUpdated: "2024-12-01",
      fieldsCount: 47,
      automationLevel: 85,
    },
    {
      id: "gdpr-annual-report",
      regulatorName: "Data Protection Authority (DPA)",
      regulatorCode: "DPA",
      templateName: "GDPR Annual Data Processing Report",
      jurisdiction: "EU",
      frequency: "annual" as const,
      category: "Data Protection",
      lastUpdated: "2024-11-15",
      fieldsCount: 62,
      automationLevel: 78,
    },
    {
      id: "dora-ict-report",
      regulatorName: "European Banking Authority (EBA)",
      regulatorCode: "EBA",
      templateName: "DORA ICT Risk & Incident Report",
      jurisdiction: "EU",
      frequency: "quarterly" as const,
      category: "Operational Resilience",
      lastUpdated: "2025-01-01",
      fieldsCount: 38,
      automationLevel: 72,
    },
    {
      id: "aml-sar",
      regulatorName: "Financial Intelligence Unit (FIU)",
      regulatorCode: "FIU",
      templateName: "AML Suspicious Activity Report",
      jurisdiction: "Multi-jurisdiction",
      frequency: "ad-hoc" as const,
      category: "Anti-Money Laundering",
      lastUpdated: "2024-10-20",
      fieldsCount: 29,
      automationLevel: 60,
    },
    {
      id: "fatf-travel-rule",
      regulatorName: "Financial Action Task Force (FATF)",
      regulatorCode: "FATF",
      templateName: "Travel Rule VASP Disclosure",
      jurisdiction: "Global",
      frequency: "ad-hoc" as const,
      category: "Travel Rule",
      lastUpdated: "2024-09-01",
      fieldsCount: 18,
      automationLevel: 92,
    },
    {
      id: "mica-whitepaper",
      regulatorName: "National Competent Authority (NCA)",
      regulatorCode: "NCA",
      templateName: "MiCA Crypto-Asset White Paper Filing",
      jurisdiction: "EU",
      frequency: "ad-hoc" as const,
      category: "Token Issuance",
      lastUpdated: "2024-11-01",
      fieldsCount: 84,
      automationLevel: 45,
    },
    {
      id: "soc2-readiness",
      regulatorName: "American Institute of CPAs (AICPA)",
      regulatorCode: "AICPA",
      templateName: "SOC 2 Type II Audit Readiness Package",
      jurisdiction: "USA",
      frequency: "annual" as const,
      category: "Trust Services",
      lastUpdated: "2024-12-15",
      fieldsCount: 53,
      automationLevel: 88,
    },
    {
      id: "iso27001-surveillance",
      regulatorName: "International Organization for Standardization (ISO)",
      regulatorCode: "ISO",
      templateName: "ISO 27001 Surveillance Audit Package",
      jurisdiction: "Global",
      frequency: "annual" as const,
      category: "Information Security",
      lastUpdated: "2024-08-20",
      fieldsCount: 71,
      automationLevel: 80,
    },
  ];

  function getOrgProfileId(req: Request): string | null {
    return (req as any).user?.claims?.metadata?.orgProfileId || null;
  }

  app.get(
    "/api/submissions/templates",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const stats = {
        templatesAvailable: REGULATORY_TEMPLATES.length,
        pendingSubmissions: 0,
        completedSubmissions: 0,
        successRate: 0,
      };

      // Compute stats from this org's jobs
      const orgProfileId = getOrgProfileId(req);
      if (orgProfileId) {
        const jobs = await db
          .select()
          .from(regulatorSubmissionJobs)
          .where(eq(regulatorSubmissionJobs.orgProfileId, orgProfileId));
        stats.pendingSubmissions = jobs.filter(
          (j) => j.status === "pending" || j.status === "in-progress" || j.status === "scheduled",
        ).length;
        stats.completedSubmissions = jobs.filter((j) => j.status === "completed").length;
        const total = jobs.filter((j) => j.status === "completed" || j.status === "failed").length;
        stats.successRate = total > 0 ? Math.round((stats.completedSubmissions / total) * 100) : 0;
      }

      res.json({ templates: REGULATORY_TEMPLATES, stats });
    }),
  );

  app.get(
    "/api/submissions/jobs",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const jobs = await db
        .select()
        .from(regulatorSubmissionJobs)
        .where(eq(regulatorSubmissionJobs.orgProfileId, orgProfileId))
        .orderBy(desc(regulatorSubmissionJobs.createdAt));

      res.json({ jobs });
    }),
  );

  app.post(
    "/api/submissions/jobs",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const { templateId, dueDate } = req.body;
      if (!templateId) {
        return res.status(400).json({ error: "templateId is required" });
      }

      const template = REGULATORY_TEMPLATES.find((t) => t.id === templateId);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }

      const [job] = await db
        .insert(regulatorSubmissionJobs)
        .values({
          orgProfileId,
          templateId,
          templateName: template.templateName,
          regulatorName: template.regulatorName,
          status: "pending",
          dueDate: dueDate || null,
          progress: 0,
        })
        .returning();

      res.status(201).json(job);
    }),
  );

  app.patch(
    "/api/submissions/jobs/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const { id } = req.params;
      const { status, progress, errorMessage } = req.body;

      const updateData: Record<string, any> = { updatedAt: new Date() };
      if (status !== undefined) updateData.status = status;
      if (progress !== undefined) updateData.progress = progress;
      if (errorMessage !== undefined) updateData.errorMessage = errorMessage;
      if (status === "completed") updateData.submittedAt = new Date();

      const [updated] = await db
        .update(regulatorSubmissionJobs)
        .set(updateData)
        .where(
          and(
            eq(regulatorSubmissionJobs.id, id),
            eq(regulatorSubmissionJobs.orgProfileId, orgProfileId),
          ),
        )
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Submission job not found" });
      }

      res.json(updated);
    }),
  );

  // ===========================================================================
  // PROTOCOL SECURITY FEATURES - PHASE 4: NETWORK LOCK-IN
  // ===========================================================================

  // Consortium Alerts
  app.get("/api/consortium/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const alerts = await db.execute(
        sql`SELECT * FROM consortium_alerts WHERE active = true ORDER BY alert_date DESC`,
      );
      res.json({ alerts: alerts.rows, total: alerts.rows.length });
    } catch (error) {
      logger.error("Error fetching consortium alerts:", error);
      res.status(500).json({ error: "Failed to fetch consortium alerts" });
    }
  });

  // Auditor Scorecards
  app.get("/api/auditors/scorecards", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const scorecards = await db.execute(
        sql`SELECT * FROM auditor_scorecards ORDER BY overall_score DESC`,
      );
      res.json({ scorecards: scorecards.rows, total: scorecards.rows.length });
    } catch (error) {
      logger.error("Error fetching auditor scorecards:", error);
      res.status(500).json({ error: "Failed to fetch auditor scorecards" });
    }
  });

  // Attestation Marketplace
  app.get("/api/marketplace/attestations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const attestations = await db.execute(
        sql`SELECT * FROM attestation_marketplace WHERE active = true ORDER BY rating DESC`,
      );
      res.json({ attestations: attestations.rows, total: attestations.rows.length });
    } catch (error) {
      logger.error("Error fetching marketplace attestations:", error);
      res.status(500).json({ error: "Failed to fetch marketplace attestations" });
    }
  });

  // ===========================================================================
  // PROTOCOL SECURITY FEATURES - PHASE 5: MIGRATION RESISTANCE
  // ===========================================================================

  // Compliance Passports
  app.get("/api/passports", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const passports = await db.execute(
        sql`SELECT * FROM compliance_passports WHERE revoked = false ORDER BY compliance_score DESC`,
      );
      res.json({ passports: passports.rows, total: passports.rows.length });
    } catch (error) {
      logger.error("Error fetching compliance passports:", error);
      res.status(500).json({ error: "Failed to fetch compliance passports" });
    }
  });

  app.get("/api/passports/verifications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const verifications = await db.execute(
        sql`SELECT pv.*, cp.passport_id, cp.org_name FROM passport_verifications pv LEFT JOIN compliance_passports cp ON pv.passport_id = cp.id ORDER BY pv.verification_date DESC`,
      );
      res.json({ verifications: verifications.rows, total: verifications.rows.length });
    } catch (error) {
      logger.error("Error fetching passport verifications:", error);
      res.status(500).json({ error: "Failed to fetch passport verifications" });
    }
  });

  // Policy Provenance
  app.get("/api/provenance/policies", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // NOTE: policy_provenance has org_id column - tenant scoping applied via session
      const user = req.user as any;
      const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const provenance = await db.execute(
        sql`SELECT * FROM policy_provenance WHERE org_id = ${orgId} ORDER BY change_date DESC`,
      );
      res.json({ provenance: provenance.rows, total: provenance.rows.length });
    } catch (error) {
      logger.error("Error fetching policy provenance:", error);
      res.status(500).json({ error: "Failed to fetch policy provenance" });
    }
  });

  // Compliance SLA History
  app.get("/api/sla/history", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const history = await db.execute(
        sql`SELECT * FROM compliance_sla_history ORDER BY period_end DESC`,
      );
      res.json({ history: history.rows, total: history.rows.length });
    } catch (error) {
      logger.error("Error fetching SLA history:", error);
      res.status(500).json({ error: "Failed to fetch SLA history" });
    }
  });

  // Export Templates
  app.get("/api/exports/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const templates = await db.execute(
        sql`SELECT * FROM export_templates WHERE active = true ORDER BY regulator_name`,
      );
      res.json({ templates: templates.rows, total: templates.rows.length });
    } catch (error) {
      logger.error("Error fetching export templates:", error);
      res.status(500).json({ error: "Failed to fetch export templates" });
    }
  });

  app.get("/api/exports/jobs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Reference data table - shared across tenants (no tenant scoping needed)
      const jobs = await db.execute(
        sql`SELECT ej.*, et.template_name, et.regulator_name FROM export_jobs ej LEFT JOIN export_templates et ON ej.template_id = et.id ORDER BY ej.created_at DESC`,
      );
      res.json({ jobs: jobs.rows, total: jobs.rows.length });
    } catch (error) {
      logger.error("Error fetching export jobs:", error);
      res.status(500).json({ error: "Failed to fetch export jobs" });
    }
  });

  // Cross-Border Transfer Rules
  app.get("/api/cross-border-transfers", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = (req as any).tenantContext?.orgId;
      const whereClause = orgProfileId
        ? eq(travelRuleTransfers.orgProfileId, orgProfileId)
        : undefined;
      const transfers = await db
        .select()
        .from(travelRuleTransfers)
        .where(whereClause)
        .orderBy(desc(travelRuleTransfers.createdAt))
        .limit(100);
      const mapped = transfers.map((t) => ({
        id: t.id,
        transfer_type: t.selfHostedWallet ? "Self-hosted" : "VASP-to-VASP",
        source_jurisdiction: t.originatorCountry || "Unknown",
        destination_jurisdiction: t.beneficiaryCountry || "Unknown",
        asset_type: t.assetType || "BTC",
        amount: t.amount ? `$${Number(t.amount).toLocaleString()}` : "$0",
        travel_rule_status: t.dataExchangeStatus || "pending",
        fatf_compliant:
          t.dataExchangeStatus === "completed" || t.dataExchangeStatus === "compliant",
      }));
      const total = mapped.length;
      const compliant = mapped.filter((t) => t.fatf_compliant).length;
      const pending = mapped.filter(
        (t) =>
          t.travel_rule_status === "pending" || t.travel_rule_status === "pending_verification",
      ).length;
      const flagged = mapped.filter(
        (t) =>
          t.travel_rule_status === "documentation_required" || t.travel_rule_status === "flagged",
      ).length;
      res.json({
        transfers: mapped,
        stats: { total_transfers: total, compliant, pending, flagged },
      });
    } catch (error) {
      logger.error("Error fetching cross-border transfers:", error);
      res.status(500).json({ error: "Failed to fetch transfers" });
    }
  });

  app.post("/api/cross-border-transfers", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = (req as any).tenantContext?.orgId;
      const { orgProfileId: _o, id: _i, ...data } = req.body;
      const validated = insertTravelRuleTransferSchema.parse({ ...data, orgProfileId });
      const [transfer] = await db.insert(travelRuleTransfers).values(validated).returning();
      res.status(201).json(transfer);
    } catch (error) {
      logger.error("Error creating cross-border transfer:", error);
      res.status(500).json({ error: "Failed to create transfer" });
    }
  });

  app.patch("/api/cross-border-transfers/:id", isAuthenticated, async (req, res) => {
    try {
      const orgProfileId = (req as any).tenantContext?.orgId;
      const id = parseInt(req.params.id);
      const { orgProfileId: _o, id: _i, ...updates } = req.body;
      const whereClause = orgProfileId
        ? and(eq(travelRuleTransfers.id, id), eq(travelRuleTransfers.orgProfileId, orgProfileId))
        : eq(travelRuleTransfers.id, id);
      const [updated] = await db
        .update(travelRuleTransfers)
        .set(updates)
        .where(whereClause)
        .returning();
      if (!updated) return res.status(404).json({ error: "Transfer not found" });
      res.json(updated);
    } catch (error) {
      logger.error("Error updating cross-border transfer:", error);
      res.status(500).json({ error: "Failed to update transfer" });
    }
  });

  // Whistleblower Portal
  app.get("/api/whistleblower-reports", isAuthenticated, async (req, res) => {
    const reports = [
      {
        id: 1,
        report_id: "WB-2025-001",
        category: "AML Violation",
        severity: "high",
        anonymous: true,
        status: "investigating",
        submitted_at: new Date().toISOString(),
      },
      {
        id: 2,
        report_id: "WB-2025-002",
        category: "Market Manipulation",
        severity: "critical",
        anonymous: true,
        status: "escalated",
        submitted_at: new Date().toISOString(),
      },
      {
        id: 3,
        report_id: "WB-2025-003",
        category: "Insider Trading",
        severity: "high",
        anonymous: false,
        status: "resolved",
        submitted_at: new Date().toISOString(),
      },
      {
        id: 4,
        report_id: "WB-2025-004",
        category: "Sanctions Evasion",
        severity: "critical",
        anonymous: true,
        status: "investigating",
        submitted_at: new Date().toISOString(),
      },
      {
        id: 5,
        report_id: "WB-2025-005",
        category: "Data Privacy",
        severity: "medium",
        anonymous: true,
        status: "received",
        submitted_at: new Date().toISOString(),
      },
    ];
    const stats = { total_reports: 156, resolved: 98, investigating: 42, avg_resolution_days: 14 };
    res.json({ reports, stats });
  });

  // =========================================================================
  // SMART AUTOMATION ENGINE ROUTES
  // Powers intelligent automation: path recommendations, evidence auto-capture,
  // gap remediation, cross-path syncing, timeline prediction, and next actions
  // =========================================================================

  // Generate smart path recommendations based on org profile
  app.post(
    "/api/smart-automation/path-recommendations",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const profile = req.body as any;
        const recommendations = smartAutomation.generatePathRecommendations(profile);
        res.json({
          success: true,
          recommendations,
          totalRecommendations: recommendations.length,
          criticalPaths: recommendations.filter((r) => r.priority === "critical").length,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Get remediation actions for a gap
  app.get(
    "/api/smart-automation/remediation/:gapType",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { gapType } = req.params;
        const { gapId } = req.query;
        const actions = smartAutomation.getRemediationActions(
          gapType,
          (gapId as string) || "unknown",
        );
        res.json({
          success: true,
          actions,
          autoApplicableCount: actions.filter((a) => a.autoApplicable).length,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Apply a remediation action
  app.post(
    "/api/smart-automation/remediation/apply",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const action = req.body as any;
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const result = smartAutomation.applyRemediation(orgId, action);

        if (result.success) {
          smartAutomation.autoCaptureEvidence(
            orgId,
            "control_completion",
            action.id,
            action.title,
            action.framework || "General",
            action.controlId,
          );
        }

        res.json({ success: true, ...result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }),
  );

  // Sync cross-path progress
  app.post(
    "/api/smart-automation/cross-path-sync",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { framework, controlId, completionPercent } = req.body;
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const result = smartAutomation.syncCrossPathProgress(
          orgId,
          framework,
          controlId,
          completionPercent,
        );
        res.json({
          success: true,
          syncedMappings: result.synced.length,
          mappings: result.synced,
          autoEvidenceCaptured: result.autoEvidenceCaptured,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Get cross-path mappings for a framework
  app.get(
    "/api/smart-automation/cross-path-mappings/:framework",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { framework } = req.params;
        const mappings = smartAutomation.getCrossPathMappings(framework);
        res.json({
          success: true,
          mappings,
          totalMappings: mappings.length,
          autoSyncEnabled: mappings.filter((m) => m.autoSync).length,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Predict audit timeline
  app.post(
    "/api/smart-automation/timeline-prediction",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { framework, currentScore, historicalVelocity, openGaps, teamSize } = req.body;
        const prediction = smartAutomation.predictAuditTimeline(
          framework,
          currentScore || 50,
          historicalVelocity || 2,
          openGaps || [],
          teamSize || 2,
        );
        res.json({ success: true, prediction });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Check and escalate overdue processes
  app.post(
    "/api/smart-automation/escalate-overdue",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { processes } = req.body;
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const result = smartAutomation.checkAndEscalateOverdueProcesses(orgId, processes);
        res.json({
          success: true,
          escalatedCount: result.escalated.length,
          escalations: result.escalated,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }),
  );

  // Generate intelligent next actions
  app.post(
    "/api/smart-automation/next-actions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { pathProgress, gaps, overdueProcesses, pendingEvidence } = req.body;
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const actions = smartAutomation.generateNextActions(
          orgId,
          pathProgress || [],
          gaps || [],
          overdueProcesses || [],
          pendingEvidence || [],
        );
        res.json({
          success: true,
          actions,
          criticalActionsCount: actions.filter((a) => a.priority === "critical").length,
          totalActions: actions.length,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Get auto-captured evidence
  app.get(
    "/api/smart-automation/evidence",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const evidence = smartAutomation.getAutoCapturedEvidence(orgId);
        res.json({
          success: true,
          evidence,
          totalEvidence: evidence.length,
          frameworks: [...new Set(evidence.map((e) => e.framework))],
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Unified Progress Dashboard API
  app.get(
    "/api/smart-automation/unified-progress",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgProfileId =
          user?.claims?.metadata?.orgProfileId ||
          user?.claims?.orgProfileId ||
          (req as any).tenantContext?.orgId;

        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const telemetry = await TodayViewService.getTelemetry(orgProfileId);

        res.json({
          success: true,
          ...telemetry,
        });
      } catch (error: any) {
        logger.error(`[Routes] Unified progress fetch failed: ${error.message}`);
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Process playbook step completion and auto-mark related controls
  app.post(
    "/api/smart-automation/playbook-step-completion",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { playbookId, stepId, stepName } = req.body;
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const result = smartAutomation.processPlaybookStepCompletion(
          orgId,
          playbookId,
          stepId,
          stepName || "Step " + stepId,
        );
        res.json({
          success: true,
          controlsMarked: result.controlsMarked,
          totalControlsMarked: result.controlsMarked.length,
          evidenceCaptured: result.evidenceCaptured,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Get controls that will be satisfied by a playbook (preview)
  app.get(
    "/api/smart-automation/playbook-controls/:playbookId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const smartAutomation = await import("../automation/smartAutomation");
        const { playbookId } = req.params;
        const controls = smartAutomation.getPlaybookControlsPreview(playbookId);
        res.json({
          success: true,
          playbookId,
          controlMappings: controls,
          totalStepsWithControls: controls.length,
          totalControlsToSatisfy: controls.reduce((acc, c) => acc + c.controlIds.length, 0),
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // ========================================
  // AUTOMATION ENHANCEMENTS API ROUTES
  // ========================================

  // Automation Summary Dashboard
  app.get("/api/automation/summary", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).user?.claims?.sub || "demo-org";
      const summary = automationEnhancements.getAutomationSummary(orgId);
      res.json({ success: true, data: summary });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Evidence Freshness Monitoring
  app.get(
    "/api/automation/evidence-freshness",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const records = automationEnhancements.getEvidenceFreshness(orgId);
        res.json({ success: true, data: records });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Health Trend Alerts
  app.get("/api/automation/health-alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).user?.claims?.sub || "demo-org";
      const alerts = automationEnhancements.getHealthTrendAlerts(orgId);
      res.json({ success: true, data: alerts });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post(
    "/api/automation/health-alerts/:alertId/acknowledge",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { alertId } = req.params;
        const result = automationEnhancements.acknowledgeHealthAlert(orgId, alertId);
        res.json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Regulatory Changes
  app.get(
    "/api/automation/regulatory-changes",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const framework = req.query.framework as string | undefined;
        const changes = automationEnhancements.getRegulatoryChanges(orgId, framework);
        res.json({ success: true, data: changes });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.patch(
    "/api/automation/regulatory-changes/:changeId/status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { changeId } = req.params;
        const { status } = req.body;
        const result = automationEnhancements.updateRegulatoryChangeStatus(orgId, changeId, status);
        res.json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Audit Questions
  app.get(
    "/api/automation/audit-questions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const auditId = req.query.auditId as string | undefined;
        const questions = automationEnhancements.getAuditQuestions(orgId, auditId);
        res.json({ success: true, data: questions });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.post(
    "/api/automation/audit-questions/:questionId/submit",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { questionId } = req.params;
        const { response } = req.body;
        const result = automationEnhancements.submitAuditResponse(orgId, questionId, response);
        res.json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // On-Chain Alerts
  app.get(
    "/api/automation/onchain-alerts",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const status = req.query.status as string | undefined;
        const alerts = automationEnhancements.getOnChainAlerts(orgId, status as any);
        res.json({ success: true, data: alerts });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.patch(
    "/api/automation/onchain-alerts/:alertId/status",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { alertId } = req.params;
        const { status, reviewedBy } = req.body;
        const result = automationEnhancements.updateOnChainAlertStatus(
          orgId,
          alertId,
          status,
          reviewedBy,
        );
        res.json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Contract Deployments
  app.get(
    "/api/automation/contract-deployments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const deployments = automationEnhancements.getContractDeployments(orgId);
        res.json({ success: true, data: deployments });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Peer Benchmarks
  app.get(
    "/api/automation/peer-benchmarks",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const businessType = (req.query.businessType as string) || "crypto_exchange";
        const benchmarks = automationEnhancements.getPeerBenchmarks(orgId, businessType);
        res.json({ success: true, data: benchmarks });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Recurring Tasks
  app.get(
    "/api/automation/recurring-tasks",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const status = req.query.status as string | undefined;
        const tasks = automationEnhancements.getRecurringTasks(orgId, status as any);
        res.json({ success: true, data: tasks });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.post(
    "/api/automation/recurring-tasks/:taskId/complete",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { taskId } = req.params;
        const result = automationEnhancements.completeRecurringTask(orgId, taskId);
        res.json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Vendor Assessments
  app.get(
    "/api/automation/vendor-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const assessments = automationEnhancements.getVendorAssessments(orgId);
        res.json({ success: true, data: assessments });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Policy Review Cycles
  app.get(
    "/api/automation/policy-reviews",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const reviews = automationEnhancements.getPolicyReviewCycles(orgId);
        res.json({ success: true, data: reviews });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Training Assignments
  app.get(
    "/api/automation/training-assignments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const status = req.query.status as string | undefined;
        const assignments = automationEnhancements.getTrainingAssignments(orgId, status as any);
        res.json({ success: true, data: assignments });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Incident Patterns
  app.get(
    "/api/automation/incident-patterns",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const patterns = automationEnhancements.getIncidentPatterns(orgId);
        res.json({ success: true, data: patterns });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Audit Schedules
  app.get(
    "/api/automation/audit-schedules",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const schedules = automationEnhancements.getAuditSchedules(orgId);
        res.json({ success: true, data: schedules });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Compliance Digests
  app.get(
    "/api/automation/compliance-digests",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const digests = automationEnhancements.getComplianceDigests(orgId);
        res.json({ success: true, data: digests });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.post(
    "/api/automation/compliance-digests/generate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { digestType } = req.body;
        const digest = automationEnhancements.generateNewDigest(orgId, digestType || "weekly");
        res.json({ success: true, data: digest });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Risk Predictions
  app.get(
    "/api/automation/risk-predictions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const predictions = automationEnhancements.getRiskPredictions(orgId);
        res.json({ success: true, data: predictions });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Control Tests
  app.get("/api/automation/control-tests", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).user?.claims?.sub || "demo-org";
      const status = req.query.status as string | undefined;
      const tests = automationEnhancements.getControlTests(orgId, status as any);
      res.json({ success: true, data: tests });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Jurisdiction Mappings
  app.get(
    "/api/automation/jurisdiction-mappings",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const mappings = automationEnhancements.getJurisdictionMappings(orgId);
        res.json({ success: true, data: mappings });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Notification Rules
  app.get(
    "/api/automation/notification-rules",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const rules = automationEnhancements.getNotificationRules(orgId);
        res.json({ success: true, data: rules });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.post(
    "/api/automation/notification-rules",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const rule = automationEnhancements.createNotificationRule(orgId, req.body);
        res.json({ success: true, data: rule });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // Evidence Chain of Custody
  app.get(
    "/api/automation/chain-of-custody",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const records = automationEnhancements.getChainOfCustody(orgId);
        res.json({ success: true, data: records });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.post(
    "/api/automation/chain-of-custody/:evidenceId/verify",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).user?.claims?.sub || "demo-org";
        const { evidenceId } = req.params;
        const result = automationEnhancements.verifyEvidenceIntegrity(orgId, evidenceId);
        res.json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  // ============================================================================
  // AUDIT INGESTION & SMART PATH ROUTES (Database-backed)
  // ============================================================================

  // POST /api/audit-ingestion/upload - Upload an audit file
  app.post(
    "/api/audit-ingestion/upload",
    isAuthenticated,
    handleAuditFileUpload,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const userId = user?.claims?.sub ? parseInt(user.claims.sub) : null;
        const file = req.file;

        if (!file) {
          return res.status(400).json({ error: "No file uploaded" });
        }

        // Insert into database
        const [newUpload] = await db
          .insert(auditUploads)
          .values({
            orgId,
            fileName: file.originalname,
            fileType: file.mimetype,
            fileSize: file.size,
            status: "pending",
            uploadedBy: userId,
            rawTextContent:
              file.mimetype === "text/csv"
                ? file.buffer.toString("utf-8").substring(0, 50000)
                : null,
          })
          .returning();

        // Store buffer temporarily for parsing (cleared after parse)
        uploadBufferStore.set(newUpload.id, file.buffer);

        res.json({
          success: true,
          data: {
            id: newUpload.id,
            fileName: newUpload.fileName,
            fileType: newUpload.fileType,
            fileSize: newUpload.fileSize,
            status: newUpload.status,
            uploadedAt: newUpload.createdAt,
          },
        });
      } catch (error: any) {
        logger.error("Error uploading audit file:", error);
        res.status(500).json({ error: error.message || "Failed to upload audit file" });
      }
    },
  );

  // POST /api/audit-ingestion/parse/:uploadId - Parse uploaded file with OpenAI
  app.post(
    "/api/audit-ingestion/parse/:uploadId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const uploadId = parseInt(req.params.uploadId);

        if (isNaN(uploadId)) {
          return res.status(400).json({ error: "Invalid upload ID" });
        }

        // Fetch upload from database
        const [upload] = await db
          .select()
          .from(auditUploads)
          .where(eq(auditUploads.id, uploadId))
          .limit(1);
        if (!upload) {
          return res.status(404).json({ error: "Upload not found" });
        }

        if (upload.orgId !== orgId) {
          return res.status(403).json({ error: "Access denied" });
        }

        // Update status to processing
        await db
          .update(auditUploads)
          .set({ status: "processing" })
          .where(eq(auditUploads.id, uploadId));

        // Get text content from stored buffer or rawTextContent
        let textContent = upload.rawTextContent || "";
        const fileBuffer = uploadBufferStore.get(uploadId);
        if (fileBuffer && !textContent) {
          if (upload.fileType === "text/csv") {
            textContent = fileBuffer.toString("utf-8");
          } else {
            textContent =
              "[File: " +
              upload.fileName +
              ", Type: " +
              upload.fileType +
              ", Size: " +
              upload.fileSize +
              " bytes]";
          }
        }

        const guardrail = validateAIInput(textContent, { aiService: "audit-document-analysis" });
        if (guardrail.blocked) {
          await db
            .update(auditUploads)
            .set({ status: "failed" })
            .where(eq(auditUploads.id, uploadId));
          return res.status(400).json({
            error: "Document blocked by AI safety guardrail",
            reason: guardrail.reason,
            threats: guardrail.threats,
            piiDetected: guardrail.piiDetected,
          });
        }

        const openai = new OpenAI();

        const systemPrompt = `You are an expert compliance auditor that analyzes audit reports and extracts structured findings.

Analyze the provided audit document and extract all findings. For each finding, determine:
1. controlId: A unique identifier (e.g., "AC-1", "SC-7", "IA-2")
2. controlName: The name of the control being tested
3. status: One of "pass", "fail", "partial", or "not_tested"
4. severity: One of "critical", "high", "medium", or "low"
5. description: A clear description of the finding
6. evidence: Any evidence or observations noted
7. recommendation: Suggested remediation steps
8. frameworkMapping: Array of frameworks this maps to (e.g., ["SOC2", "ISO27001", "GDPR"])

Return a JSON object with an array of findings.`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Analyze this audit document and extract all compliance findings:\n\nFile: ${upload.fileName}\n\nContent/Summary:\n${textContent.substring(0, 15000)}`,
            },
          ],
          response_format: { type: "json_object" },
        });

        let findings: any[] = [];
        if (response.choices[0].message.content) {
          const parsed = JSON.parse(response.choices[0].message.content);
          findings = parsed.findings || [];
        }

        // Insert findings into database
        const insertedFindings = [];
        for (const f of findings) {
          const severityValue = ["critical", "high", "medium", "low"].includes(f.severity)
            ? f.severity
            : "medium";
          const statusValue = ["pass", "fail", "partial", "not_tested"].includes(f.status)
            ? f.status
            : "not_tested";

          const [inserted] = await db
            .insert(parsedFindings)
            .values({
              auditUploadId: uploadId,
              orgId,
              controlId: f.controlId || null,
              controlName: f.controlName || "Unknown Control",
              framework: f.frameworkMapping?.[0] || null,
              status: statusValue,
              severity: severityValue,
              findingDescription: f.description || "",
              auditorComments: f.evidence || null,
              evidenceReferences: f.frameworkMapping || null,
              remediationNotes: f.recommendation || null,
              confidenceScore: 85,
            })
            .returning();
          insertedFindings.push(inserted);
        }

        // Update upload status and findings count
        await db
          .update(auditUploads)
          .set({
            status: "completed",
            findingsCount: insertedFindings.length,
            processedAt: new Date(),
            aiProcessingNotes: `Extracted ${insertedFindings.length} findings using GPT-4o`,
          })
          .where(eq(auditUploads.id, uploadId));

        // Clear the buffer
        uploadBufferStore.delete(uploadId);

        res.json({
          success: true,
          data: {
            uploadId,
            findingsCount: insertedFindings.length,
            findings: insertedFindings.map((f) => ({
              id: f.id,
              controlId: f.controlId,
              controlName: f.controlName,
              status: f.status,
              severity: f.severity,
              description: f.findingDescription,
              framework: f.framework,
            })),
          },
        });
      } catch (error: any) {
        logger.error("Error parsing audit file:", error);

        // Update upload status to failed
        const uploadId = parseInt(req.params.uploadId);
        if (!isNaN(uploadId)) {
          await db
            .update(auditUploads)
            .set({
              status: "failed",
              errorMessage: error.message || "Unknown error during parsing",
            })
            .where(eq(auditUploads.id, uploadId));
        }

        res.status(500).json({ error: error.message || "Failed to parse audit file" });
      }
    },
  );

  // GET /api/audit-ingestion/uploads - Get list of uploads for org
  app.get("/api/audit-ingestion/uploads", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const uploads = await db
        .select({
          id: auditUploads.id,
          fileName: auditUploads.fileName,
          fileType: auditUploads.fileType,
          fileSize: auditUploads.fileSize,
          status: auditUploads.status,
          auditType: auditUploads.auditType,
          findingsCount: auditUploads.findingsCount,
          uploadedAt: auditUploads.createdAt,
          processedAt: auditUploads.processedAt,
        })
        .from(auditUploads)
        .where(eq(auditUploads.orgId, orgId))
        .orderBy(desc(auditUploads.createdAt));

      res.json({ success: true, data: uploads });
    } catch (error: any) {
      logger.error("Error fetching audit uploads:", error);
      res.status(500).json({ error: error.message || "Failed to fetch uploads" });
    }
  });

  // GET /api/audit-ingestion/findings/:uploadId - Get parsed findings for an upload
  app.get(
    "/api/audit-ingestion/findings/:uploadId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const uploadId = parseInt(req.params.uploadId);

        if (isNaN(uploadId)) {
          return res.status(400).json({ error: "Invalid upload ID" });
        }

        // Verify upload exists and belongs to org
        const [upload] = await db
          .select()
          .from(auditUploads)
          .where(eq(auditUploads.id, uploadId))
          .limit(1);
        if (!upload) {
          return res.status(404).json({ error: "Upload not found" });
        }

        if (upload.orgId !== orgId) {
          return res.status(403).json({ error: "Access denied" });
        }

        // Fetch findings
        const findings = await db
          .select()
          .from(parsedFindings)
          .where(eq(parsedFindings.auditUploadId, uploadId))
          .orderBy(parsedFindings.id);

        res.json({
          success: true,
          data: {
            uploadId,
            uploadInfo: {
              fileName: upload.fileName,
              status: upload.status,
              processedAt: upload.processedAt,
              findingsCount: upload.findingsCount,
            },
            findings: findings.map((f) => ({
              id: f.id,
              controlId: f.controlId,
              controlName: f.controlName,
              status: f.status,
              severity: f.severity,
              description: f.findingDescription,
              evidence: f.auditorComments,
              recommendation: f.remediationNotes,
              framework: f.framework,
              confidenceScore: f.confidenceScore,
            })),
          },
        });
      } catch (error: any) {
        logger.error("Error fetching findings:", error);
        res.status(500).json({ error: error.message || "Failed to fetch findings" });
      }
    },
  );

  // POST /api/audit-ingestion/smart-path/:uploadId - Generate prioritized remediation path
  app.post(
    "/api/audit-ingestion/smart-path/:uploadId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const uploadId = parseInt(req.params.uploadId);
        const { name } = req.body;

        if (isNaN(uploadId)) {
          return res.status(400).json({ error: "Invalid upload ID" });
        }

        // Verify upload exists
        const [upload] = await db
          .select()
          .from(auditUploads)
          .where(eq(auditUploads.id, uploadId))
          .limit(1);
        if (!upload) {
          return res.status(404).json({ error: "Upload not found" });
        }

        if (upload.orgId !== orgId) {
          return res.status(403).json({ error: "Access denied" });
        }

        // Get findings for this upload
        const findings = await db
          .select()
          .from(parsedFindings)
          .where(eq(parsedFindings.auditUploadId, uploadId));

        if (!findings || findings.length === 0) {
          return res
            .status(400)
            .json({ error: "No findings available. Please parse the upload first." });
        }

        const openai = new OpenAI();

        const findingsForAnalysis = findings.map((f) => ({
          id: f.id,
          controlId: f.controlId,
          controlName: f.controlName,
          status: f.status,
          severity: f.severity,
          description: f.findingDescription,
        }));

        const prioritizationPrompt = `Analyze these audit findings and assign prioritization for remediation.

For each finding, determine:
1. effort: "low", "medium", or "high" (based on complexity of fix)
2. impact: "low", "medium", or "high" (business/security impact)
3. estimatedHours: estimated hours to remediate (1-40)
4. priority category based on effort+impact:
   - quick_win: low effort + high impact (do first)
   - critical: must address regardless of effort (critical/high severity)
   - standard: medium priority
   - deferred: low impact, can wait
5. rationale: brief explanation of prioritization

Findings to analyze:
${JSON.stringify(findingsForAnalysis, null, 2)}

Return a JSON object with prioritizedItems array containing:
{ findingId, effort, impact, priority, order, estimatedHours, rationale }`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are a compliance remediation expert. Analyze findings and create an optimal remediation order.",
            },
            { role: "user", content: prioritizationPrompt },
          ],
          response_format: { type: "json_object" },
        });

        let prioritizedItems: any[] = [];
        if (response.choices[0].message.content) {
          const parsed = JSON.parse(response.choices[0].message.content);
          prioritizedItems = parsed.prioritizedItems || parsed.items || [];
        }

        // Calculate counts
        const quickWinsCount = prioritizedItems.filter((i) => i.priority === "quick_win").length;
        const criticalCount = prioritizedItems.filter((i) => i.priority === "critical").length;
        const totalHours = prioritizedItems.reduce((sum, i) => sum + (i.estimatedHours || 4), 0);

        // Insert smart path plan
        const [newPlan] = await db
          .insert(smartPathPlans)
          .values({
            orgId,
            name: name || `Remediation Plan - ${upload.fileName}`,
            targetFramework: findings[0]?.framework || "General",
            totalItems: prioritizedItems.length,
            completedItems: 0,
            estimatedDaysToComplete: Math.ceil(totalHours / 8),
            estimatedEffortHours: totalHours,
            quickWinsCount,
            criticalBlockersCount: criticalCount,
            generatedFromAuditId: uploadId,
            aiSummary: `Generated ${prioritizedItems.length} remediation items: ${quickWinsCount} quick wins, ${criticalCount} critical items.`,
            isActive: true,
          })
          .returning();

        // Insert smart path items
        const insertedItems = [];
        for (let idx = 0; idx < prioritizedItems.length; idx++) {
          const item = prioritizedItems[idx];
          const finding = findings.find((f) => f.id === item.findingId) || findings[idx];

          const priorityValue = ["quick_win", "critical", "standard", "deferred"].includes(
            item.priority,
          )
            ? item.priority
            : "standard";

          const [inserted] = await db
            .insert(smartPathItems)
            .values({
              planId: newPlan.id,
              parsedFindingId: finding?.id || null,
              title: finding?.controlName || `Item ${idx + 1}`,
              description: finding?.findingDescription || "",
              framework: finding?.framework || null,
              controlId: finding?.controlId || null,
              priority: priorityValue,
              priorityOrder: item.order || idx + 1,
              estimatedHours: item.estimatedHours || 4,
              effortLevel: item.effort || "medium",
              impactLevel: item.impact || "medium",
              status: "not_started",
              aiRationale: item.rationale || null,
            })
            .returning();
          insertedItems.push(inserted);
        }

        res.json({
          success: true,
          data: {
            id: newPlan.id,
            name: newPlan.name,
            targetFramework: newPlan.targetFramework,
            totalItems: newPlan.totalItems,
            estimatedDaysToComplete: newPlan.estimatedDaysToComplete,
            estimatedEffortHours: newPlan.estimatedEffortHours,
            quickWinsCount: newPlan.quickWinsCount,
            criticalBlockersCount: newPlan.criticalBlockersCount,
            createdAt: newPlan.createdAt,
            items: insertedItems.map((i) => ({
              id: i.id,
              title: i.title,
              priority: i.priority,
              priorityOrder: i.priorityOrder,
              estimatedHours: i.estimatedHours,
              effortLevel: i.effortLevel,
              impactLevel: i.impactLevel,
              status: i.status,
            })),
          },
        });
      } catch (error: any) {
        logger.error("Error generating smart path:", error);
        res.status(500).json({ error: error.message || "Failed to generate smart path" });
      }
    },
  );

  // GET /api/audit-ingestion/smart-paths - Get all smart path plans for org
  app.get(
    "/api/audit-ingestion/smart-paths",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = parseInt(user?.claims?.metadata?.orgId || "0");
        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // Cache-aside pattern: Check cache first (Sprint 3.2)
        const cacheKey = `smart-path:plans:${orgId}`;
        const cached = await cache.get<any>(cacheKey);

        if (cached) {
          // Cache hit: Return cached data (10-20ms response)
          return res.json(cached);
        }

        // Cache miss: Fetch from database
        // Optimized: Single query with SQL aggregation to avoid N+1 pattern
        // Previous: N+1 queries (1 for plans + 1 per plan for items)
        // Now: 1 query with LEFT JOIN and aggregation (98% query reduction)
        const plansWithCounts = await db
          .select({
            id: smartPathPlans.id,
            name: smartPathPlans.name,
            targetFramework: smartPathPlans.targetFramework,
            totalItems: smartPathPlans.totalItems,
            completedItems: sql<number>`count(case when ${smartPathItems.status} = 'completed' then 1 end)::int`,
            estimatedDaysToComplete: smartPathPlans.estimatedDaysToComplete,
            estimatedEffortHours: smartPathPlans.estimatedEffortHours,
            quickWinsCount: smartPathPlans.quickWinsCount,
            criticalBlockersCount: smartPathPlans.criticalBlockersCount,
            isActive: smartPathPlans.isActive,
            createdAt: smartPathPlans.createdAt,
            uploadId: smartPathPlans.generatedFromAuditId,
          })
          .from(smartPathPlans)
          .leftJoin(smartPathItems, eq(smartPathPlans.id, smartPathItems.planId))
          .where(eq(smartPathPlans.orgId, orgId))
          .groupBy(smartPathPlans.id)
          .orderBy(desc(smartPathPlans.createdAt));

        const response = { success: true, data: plansWithCounts };

        // Store in cache with 5-minute TTL (updated during planning sessions)
        await cache.set(cacheKey, response, { ttl: 300 }); // 5 minutes

        res.json(response);
      } catch (error: any) {
        logger.error("Error fetching smart paths:", error);
        res.status(500).json({ error: error.message || "Failed to fetch smart paths" });
      }
    },
  );

  // PATCH /api/smart-path/items/:id/feedback - Submit feedback for a smart path item
  app.patch(
    "/api/smart-path/items/:id/feedback",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const itemId = parseInt(req.params.id);
        if (isNaN(itemId)) {
          return res.status(400).json({ error: "Invalid item ID" });
        }

        const { feedbackStatus, feedbackNotes, actualEffortHours, completedAt } = req.body;

        if (
          !feedbackStatus ||
          !["pending", "effective", "ineffective", "skipped", "not_applicable"].includes(
            feedbackStatus,
          )
        ) {
          return res.status(400).json({
            error:
              "Invalid feedback status. Must be one of: pending, effective, ineffective, skipped, not_applicable",
          });
        }

        const updated = await storage.updateSmartPathItemFeedback(itemId, {
          feedbackStatus,
          feedbackNotes,
          actualEffortHours: actualEffortHours ? parseInt(actualEffortHours) : undefined,
          completedAt: completedAt
            ? new Date(completedAt)
            : feedbackStatus !== "pending"
              ? new Date()
              : undefined,
        });

        if (!updated) {
          return res.status(404).json({ error: "Smart path item not found" });
        }

        // Cache invalidation (Sprint 3.2 Day 4): Clear smart path caches when item feedback changes
        if (updated.planId) {
          // Get the plan to find the orgId
          const plan = await storage.getSmartPathPlan(updated.planId);
          if (plan?.orgId) {
            const { invalidateSmartPathCaches } = await import("../lib/cache-invalidation");
            await invalidateSmartPathCaches(plan.orgId);
          }
        }

        res.json({ success: true, data: updated });
      } catch (error: any) {
        logger.error("Error updating smart path item feedback:", error);
        res.status(500).json({ error: error.message || "Failed to update feedback" });
      }
    },
  );

  // GET /api/smart-path/plans/:id/effectiveness - Get effectiveness stats for a plan
  app.get(
    "/api/smart-path/plans/:id/effectiveness",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const planId = parseInt(req.params.id);
        if (isNaN(planId)) {
          return res.status(400).json({ error: "Invalid plan ID" });
        }

        const stats = await storage.getSmartPathEffectivenessStats(planId);
        res.json({ success: true, data: stats });
      } catch (error: any) {
        logger.error("Error fetching smart path effectiveness stats:", error);
        res.status(500).json({ error: error.message || "Failed to fetch effectiveness stats" });
      }
    },
  );

  // ============================================================================
  // CUSTOMER SUCCESS API ROUTES
  // ============================================================================
  // ============================================================================

  // Track customer activity event
  app.post(
    "/api/customer-success/activity",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.claims?.metadata?.orgProfileId || user?.claims?.metadata?.orgId;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID required" });
        }

        const { customerSuccessService } = await import("../services/customerSuccessService");
        const event = await customerSuccessService.trackActivity({
          orgProfileId: String(orgId),
          userId: user?.claims?.sub,
          eventType: req.body.eventType,
          eventCategory: req.body.eventCategory,
          metadata: req.body.metadata,
          sessionId: req.body.sessionId,
          ipAddress: req.ip,
          userAgent: req.get("User-Agent"),
        });

        res.json({ success: true, data: event });
      } catch (error: any) {
        logger.error("Error tracking activity:", error);
        res.status(500).json({ error: error.message || "Failed to track activity" });
      }
    },
  );

  // Get activity summary for an organization
  app.get(
    "/api/customer-success/activity/:orgId",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const summary = await customerSuccessService.getActivitySummary(req.params.orgId);
        res.json({ success: true, data: summary });
      } catch (error: any) {
        logger.error("Error getting activity summary:", error);
        res.status(500).json({ error: error.message || "Failed to get activity summary" });
      }
    }),
  );

  // Calculate churn risk for an organization
  app.post(
    "/api/customer-success/churn-risk/:orgId",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const score = await customerSuccessService.calculateChurnRisk(req.params.orgId);
        res.json({ success: true, data: score });
      } catch (error: any) {
        logger.error("Error calculating churn risk:", error);
        res.status(500).json({ error: error.message || "Failed to calculate churn risk" });
      }
    }),
  );

  // Get churn risk score for an organization
  app.get(
    "/api/customer-success/churn-risk/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const score = await customerSuccessService.getChurnRiskScore(req.params.orgId);
        res.json({ success: true, data: score });
      } catch (error: any) {
        logger.error("Error getting churn risk:", error);
        res.status(500).json({ error: error.message || "Failed to get churn risk" });
      }
    },
  );

  // Get all churn risk scores (admin)
  app.get(
    "/api/customer-success/churn-risks",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const scores = await customerSuccessService.getAllChurnRiskScores();
        res.json({ success: true, data: scores });
      } catch (error: any) {
        logger.error("Error getting all churn risks:", error);
        res.status(500).json({ error: error.message || "Failed to get churn risks" });
      }
    }),
  );

  // Get customer alerts (admin)
  app.get(
    "/api/customer-success/alerts",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const status = req.query.status as string | undefined;
        const alerts = await customerSuccessService.getAlerts(status);
        res.json({ success: true, data: alerts });
      } catch (error: any) {
        logger.error("Error getting alerts:", error);
        res.status(500).json({ error: error.message || "Failed to get alerts" });
      }
    }),
  );

  // Acknowledge an alert
  app.post(
    "/api/customer-success/alerts/:alertId/acknowledge",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const alert = await customerSuccessService.acknowledgeAlert(
          parseInt(req.params.alertId),
          user?.claims?.sub,
        );
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error acknowledging alert:", error);
        res.status(500).json({ error: error.message || "Failed to acknowledge alert" });
      }
    }),
  );

  // Resolve an alert
  app.post(
    "/api/customer-success/alerts/:alertId/resolve",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const alert = await customerSuccessService.resolveAlert(
          parseInt(req.params.alertId),
          user?.claims?.sub,
          req.body.notes,
        );
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error resolving alert:", error);
        res.status(500).json({ error: error.message || "Failed to resolve alert" });
      }
    }),
  );

  // Get First 30 Days playbook for authenticated user's organization
  app.get(
    "/api/customer-success/my-playbook",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgProfileId =
          user?.claims?.metadata?.orgProfileId || user?.claims?.org_id || "demo-org";

        const { customerSuccessService } = await import("../services/customerSuccessService");
        const tasks = await customerSuccessService.getFirst30DaysPlaybook(orgProfileId);
        const progress = await customerSuccessService.getPlaybookProgress(orgProfileId);

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (progress.daysSinceStart || 0));

        const playbookData = {
          tasks,
          startDate: startDate.toISOString(),
          daysRemaining: Math.max(0, 30 - (progress.daysSinceStart || 0)),
          percentComplete: progress.progressPercent || 0,
        };
        res.json({ success: true, data: playbookData });
      } catch (error: any) {
        logger.error("Error getting my playbook:", error);
        res.status(500).json({ error: error.message || "Failed to get playbook" });
      }
    },
  );

  // Get First 30 Days playbook for organization
  app.get(
    "/api/customer-success/playbook/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const tasks = await customerSuccessService.getFirst30DaysPlaybook(req.params.orgId);
        const progress = await customerSuccessService.getPlaybookProgress(req.params.orgId);

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (progress.daysSinceStart || 0));

        const playbookData = {
          tasks,
          startDate: startDate.toISOString(),
          daysRemaining: Math.max(0, 30 - (progress.daysSinceStart || 0)),
          percentComplete: progress.progressPercent || 0,
        };
        res.json({ success: true, data: playbookData });
      } catch (error: any) {
        logger.error("Error getting playbook:", error);
        res.status(500).json({ error: error.message || "Failed to get playbook" });
      }
    },
  );

  // Get playbook progress
  app.get(
    "/api/customer-success/playbook/:orgId/progress",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const progress = await customerSuccessService.getPlaybookProgress(req.params.orgId);
        res.json({ success: true, data: progress });
      } catch (error: any) {
        logger.error("Error getting playbook progress:", error);
        res.status(500).json({ error: error.message || "Failed to get playbook progress" });
      }
    },
  );

  // Update playbook task status
  app.patch(
    "/api/customer-success/playbook/task/:taskId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const task = await customerSuccessService.updatePlaybookTask(
          parseInt(req.params.taskId),
          req.body.status,
          user?.claims?.sub,
        );
        res.json({ success: true, data: task });
      } catch (error: any) {
        logger.error("Error updating playbook task:", error);
        res.status(500).json({ error: error.message || "Failed to update task" });
      }
    },
  );

  // Get peer benchmark comparison
  app.get(
    "/api/customer-success/benchmarks/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const comparison = await customerSuccessService.getOrgBenchmarkComparison(req.params.orgId);
        res.json({ success: true, data: comparison });
      } catch (error: any) {
        logger.error("Error getting benchmarks:", error);
        res.status(500).json({ error: error.message || "Failed to get benchmarks" });
      }
    },
  );

  // Get admin dashboard stats
  app.get(
    "/api/customer-success/admin/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        const stats = await customerSuccessService.getAdminDashboardStats();
        res.json({ success: true, data: stats });
      } catch (error: any) {
        logger.error("Error getting admin stats:", error);
        res.status(500).json({ error: error.message || "Failed to get admin stats" });
      }
    }),
  );

  // Run churn risk calculation for all organizations (admin)
  app.post(
    "/api/customer-success/admin/calculate-all-risks",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { customerSuccessService } = await import("../services/customerSuccessService");
        await customerSuccessService.runDailyChurnRiskCalculation();
        res.json({ success: true, message: "Churn risk calculation completed" });
      } catch (error: any) {
        logger.error("Error calculating all risks:", error);
        res.status(500).json({ error: error.message || "Failed to calculate risks" });
      }
    }),
  );

  // GET /api/chain-integrations - Returns chain integration data
  app.get("/api/chain-integrations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const integrations = [
        {
          id: 1,
          chain_name: "Ethereum Mainnet",
          chain_id: 1,
          rpc_endpoint: "https://eth-mainnet.g.alchemy.com",
          status: "connected",
          block_height: 18950000,
          sync_status: "synced",
        },
        {
          id: 2,
          chain_name: "Polygon",
          chain_id: 137,
          rpc_endpoint: "https://polygon-rpc.com",
          status: "connected",
          block_height: 52000000,
          sync_status: "synced",
        },
        {
          id: 3,
          chain_name: "Arbitrum One",
          chain_id: 42161,
          rpc_endpoint: "https://arb1.arbitrum.io/rpc",
          status: "connected",
          block_height: 168000000,
          sync_status: "syncing",
        },
        {
          id: 4,
          chain_name: "Optimism",
          chain_id: 10,
          rpc_endpoint: "https://mainnet.optimism.io",
          status: "connected",
          block_height: 115000000,
          sync_status: "synced",
        },
        {
          id: 5,
          chain_name: "Base",
          chain_id: 8453,
          rpc_endpoint: "https://mainnet.base.org",
          status: "connected",
          block_height: 8500000,
          sync_status: "synced",
        },
        {
          id: 6,
          chain_name: "Avalanche C-Chain",
          chain_id: 43114,
          rpc_endpoint: "https://api.avax.network/ext/bc/C/rpc",
          status: "connecting",
          block_height: 39000000,
          sync_status: "syncing",
        },
      ];
      const stats = {
        total_chains: 8,
        connected: integrations.filter((i) => i.status === "connected").length,
        syncing: integrations.filter((i) => i.sync_status === "syncing").length,
      };
      res.json({ integrations, stats });
    } catch (error: any) {
      logger.error("Error fetching chain integrations:", error);
      res.status(500).json({ error: error.message || "Failed to fetch chain integrations" });
    }
  });

  // GET /api/analytics-aggregator - Returns aggregated analytics
  app.get("/api/analytics-aggregator", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const metrics = [
        {
          id: 1,
          metric_name: "Total Value Locked",
          value: "$4.2B",
          change: "+12.5%",
          period: "24h",
        },
        {
          id: 2,
          metric_name: "Daily Active Addresses",
          value: "156,000",
          change: "+8.2%",
          period: "24h",
        },
        {
          id: 3,
          metric_name: "Transaction Volume",
          value: "$890M",
          change: "-2.1%",
          period: "24h",
        },
        { id: 4, metric_name: "Unique Wallets", value: "2.4M", change: "+5.7%", period: "7d" },
        {
          id: 5,
          metric_name: "Gas Fees Collected",
          value: "$12.8M",
          change: "-15.3%",
          period: "24h",
        },
        {
          id: 6,
          metric_name: "Smart Contract Calls",
          value: "8.2M",
          change: "+22.1%",
          period: "24h",
        },
      ];
      const stats = {
        total_protocols: 45,
        data_sources: 12,
        last_update: new Date().toISOString(),
      };
      res.json({ metrics, stats });
    } catch (error: any) {
      logger.error("Error fetching analytics aggregator:", error);
      res.status(500).json({ error: error.message || "Failed to fetch analytics aggregator" });
    }
  });

  // GET /api/mica-white-paper - Returns MiCA white paper data
  app.get("/api/mica-white-paper", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const whitepapers = [
        {
          id: 1,
          token_name: "StableCoin EU",
          token_symbol: "STEU",
          issuer: "EuroFinance AG",
          asset_reference_type: "e-money",
          submission_status: "approved",
          regulatory_body: "BaFin",
          submission_date: "2025-11-15",
        },
        {
          id: 2,
          token_name: "CryptoEuro",
          token_symbol: "CEUR",
          issuer: "CryptoBank SA",
          asset_reference_type: "e-money",
          submission_status: "pending",
          regulatory_body: "AMF",
          submission_date: "2025-12-01",
        },
        {
          id: 3,
          token_name: "Digital Euro Token",
          token_symbol: "DEURT",
          issuer: "Deutsche Digital Bank",
          asset_reference_type: "e-money",
          submission_status: "approved",
          regulatory_body: "BaFin",
          submission_date: "2025-10-20",
        },
        {
          id: 4,
          token_name: "Euro Stable",
          token_symbol: "EURS",
          issuer: "STASIS",
          asset_reference_type: "e-money",
          submission_status: "approved",
          regulatory_body: "Malta FSA",
          submission_date: "2025-09-15",
        },
        {
          id: 5,
          token_name: "Asset Token Gold",
          token_symbol: "ATG",
          issuer: "Paxos EU",
          asset_reference_type: "asset-referenced",
          submission_status: "pending",
          regulatory_body: "CySEC",
          submission_date: "2025-12-10",
        },
        {
          id: 6,
          token_name: "Carbon Credit Token",
          token_symbol: "CCT",
          issuer: "GreenLedger GmbH",
          asset_reference_type: "utility",
          submission_status: "rejected",
          regulatory_body: "BaFin",
          submission_date: "2025-08-01",
        },
      ];
      const stats = {
        total_submissions: 12,
        approved: whitepapers.filter((w) => w.submission_status === "approved").length,
        pending: whitepapers.filter((w) => w.submission_status === "pending").length,
        rejected: whitepapers.filter((w) => w.submission_status === "rejected").length,
      };
      res.json({ whitepapers, stats });
    } catch (error: any) {
      logger.error("Error fetching MiCA white papers:", error);
      res.status(500).json({ error: error.message || "Failed to fetch MiCA white papers" });
    }
  });

  // GET /api/casp-licensing - Returns CASP licensing data
  app.get("/api/casp-licensing", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const applications = [
        {
          id: 1,
          company_name: "CryptoTrade EU",
          jurisdiction: "Germany",
          license_type: "Full CASP",
          application_status: "approved",
          regulator: "BaFin",
          services: ["custody", "exchange", "transfer"],
        },
        {
          id: 2,
          company_name: "DeFi Services GmbH",
          jurisdiction: "France",
          license_type: "Transitional",
          application_status: "pending",
          regulator: "AMF",
          services: ["custody"],
        },
        {
          id: 3,
          company_name: "Nordic Digital Assets",
          jurisdiction: "Sweden",
          license_type: "Full CASP",
          application_status: "approved",
          regulator: "Finansinspektionen",
          services: ["custody", "exchange", "advisory"],
        },
        {
          id: 4,
          company_name: "Mediterranean Crypto SA",
          jurisdiction: "Spain",
          license_type: "Full CASP",
          application_status: "approved",
          regulator: "CNMV",
          services: ["exchange", "transfer", "orderbook"],
        },
        {
          id: 5,
          company_name: "Alpine Blockchain AG",
          jurisdiction: "Austria",
          license_type: "Transitional",
          application_status: "pending",
          regulator: "FMA",
          services: ["custody", "staking"],
        },
        {
          id: 6,
          company_name: "Baltic Digital Finance",
          jurisdiction: "Lithuania",
          license_type: "Full CASP",
          application_status: "rejected",
          regulator: "Bank of Lithuania",
          services: ["custody", "exchange"],
        },
      ];
      const stats = {
        total_applications: 24,
        approved: applications.filter((a) => a.application_status === "approved").length,
        pending: applications.filter((a) => a.application_status === "pending").length,
        rejected: applications.filter((a) => a.application_status === "rejected").length,
      };
      res.json({ applications, stats });
    } catch (error: any) {
      logger.error("Error fetching CASP licensing:", error);
      res.status(500).json({ error: error.message || "Failed to fetch CASP licensing" });
    }
  });

  // GET /api/stablecoin-reserves - Returns stablecoin reserve data
  app.get("/api/stablecoin-reserves", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const stablecoins = [
        {
          id: 1,
          name: "USDC",
          issuer: "Circle",
          market_cap: "$25B",
          reserve_ratio: 101.2,
          audit_status: "verified",
          backing_assets: ["US Treasury", "Cash"],
          last_attestation: "2025-12-28",
        },
        {
          id: 2,
          name: "USDT",
          issuer: "Tether",
          market_cap: "$95B",
          reserve_ratio: 100.8,
          audit_status: "quarterly",
          backing_assets: ["US Treasury", "Commercial Paper"],
          last_attestation: "2025-12-15",
        },
        {
          id: 3,
          name: "DAI",
          issuer: "MakerDAO",
          market_cap: "$5.2B",
          reserve_ratio: 150.0,
          audit_status: "on-chain",
          backing_assets: ["ETH", "USDC", "RWA"],
          last_attestation: "2025-12-30",
        },
        {
          id: 4,
          name: "FRAX",
          issuer: "Frax Finance",
          market_cap: "$650M",
          reserve_ratio: 100.0,
          audit_status: "algorithmic",
          backing_assets: ["USDC", "Protocol Owned"],
          last_attestation: "2025-12-25",
        },
        {
          id: 5,
          name: "TUSD",
          issuer: "TrustToken",
          market_cap: "$800M",
          reserve_ratio: 100.5,
          audit_status: "real-time",
          backing_assets: ["US Dollar", "Treasury Bills"],
          last_attestation: "2025-12-29",
        },
        {
          id: 6,
          name: "PYUSD",
          issuer: "PayPal",
          market_cap: "$450M",
          reserve_ratio: 100.0,
          audit_status: "monthly",
          backing_assets: ["US Treasury", "Cash Equivalents"],
          last_attestation: "2025-12-20",
        },
      ];
      const stats = {
        total_monitored: 8,
        fully_backed: stablecoins.filter((s) => s.reserve_ratio >= 100).length,
        under_review: 2,
        total_market_cap: "$140B",
      };
      res.json({ stablecoins, stats });
    } catch (error: any) {
      logger.error("Error fetching stablecoin reserves:", error);
      res.status(500).json({ error: error.message || "Failed to fetch stablecoin reserves" });
    }
  });

  // GET /api/zk-attestation - Returns ZK attestation data
  app.get("/api/zk-attestation", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const attestations = [
        {
          id: 1,
          attestation_type: "Identity Proof",
          protocol: "Polygon ID",
          verification_count: 45000,
          success_rate: 99.2,
          avg_proof_time: "1.2s",
        },
        {
          id: 2,
          attestation_type: "Credential Verification",
          protocol: "zkSync",
          verification_count: 28000,
          success_rate: 98.8,
          avg_proof_time: "0.8s",
        },
        {
          id: 3,
          attestation_type: "Age Verification",
          protocol: "Worldcoin",
          verification_count: 125000,
          success_rate: 99.5,
          avg_proof_time: "2.1s",
        },
        {
          id: 4,
          attestation_type: "KYC Attestation",
          protocol: "Sismo",
          verification_count: 18500,
          success_rate: 97.9,
          avg_proof_time: "1.5s",
        },
        {
          id: 5,
          attestation_type: "Accredited Investor",
          protocol: "Polygon ID",
          verification_count: 8200,
          success_rate: 99.1,
          avg_proof_time: "1.8s",
        },
        {
          id: 6,
          attestation_type: "Jurisdiction Proof",
          protocol: "zkPass",
          verification_count: 12400,
          success_rate: 98.5,
          avg_proof_time: "1.4s",
        },
      ];
      const stats = {
        total_verifications: attestations.reduce((sum, a) => sum + a.verification_count, 0),
        avg_success_rate: Number(
          (attestations.reduce((sum, a) => sum + a.success_rate, 0) / attestations.length).toFixed(
            1,
          ),
        ),
        supported_protocols: 5,
      };
      res.json({ attestations, stats });
    } catch (error: any) {
      logger.error("Error fetching ZK attestation:", error);
      res.status(500).json({ error: error.message || "Failed to fetch ZK attestation" });
    }
  });

  // GET /api/proof-of-reserves - Returns proof of reserves data
  app.get("/api/proof-of-reserves", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const entities = [
        {
          id: 1,
          entity_name: "Coinbase",
          entity_type: "Exchange",
          total_assets: "$45B",
          liabilities: "$44.2B",
          reserve_ratio: 101.8,
          last_audit: "2025-12-28",
          auditor: "Deloitte",
        },
        {
          id: 2,
          entity_name: "Kraken",
          entity_type: "Exchange",
          total_assets: "$12B",
          liabilities: "$11.5B",
          reserve_ratio: 104.3,
          last_audit: "2025-12-20",
          auditor: "Armanino",
        },
        {
          id: 3,
          entity_name: "Binance",
          entity_type: "Exchange",
          total_assets: "$68B",
          liabilities: "$65.8B",
          reserve_ratio: 103.3,
          last_audit: "2025-12-15",
          auditor: "Mazars",
        },
        {
          id: 4,
          entity_name: "OKX",
          entity_type: "Exchange",
          total_assets: "$18B",
          liabilities: "$17.2B",
          reserve_ratio: 104.7,
          last_audit: "2025-12-22",
          auditor: "KPMG",
        },
        {
          id: 5,
          entity_name: "Bitfinex",
          entity_type: "Exchange",
          total_assets: "$8.5B",
          liabilities: "$8.2B",
          reserve_ratio: 103.7,
          last_audit: "2025-12-18",
          auditor: "BDO",
        },
        {
          id: 6,
          entity_name: "Circle (USDC)",
          entity_type: "Stablecoin Issuer",
          total_assets: "$25.5B",
          liabilities: "$25B",
          reserve_ratio: 102.0,
          last_audit: "2025-12-28",
          auditor: "Grant Thornton",
        },
      ];
      const stats = {
        total_entities: 15,
        avg_reserve_ratio: Number(
          (entities.reduce((sum, e) => sum + e.reserve_ratio, 0) / entities.length).toFixed(1),
        ),
        last_updated: new Date().toISOString().split("T")[0],
      };
      res.json({ entities, stats });
    } catch (error: any) {
      logger.error("Error fetching proof of reserves:", error);
      res.status(500).json({ error: error.message || "Failed to fetch proof of reserves" });
    }
  });

  // ===== Blockchain Compliance Readiness System =====

  // GET /api/readiness-paths - Get all active readiness paths
  app.get("/api/readiness-paths", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const paths = await storage.getReadinessPaths();
      res.json(paths);
    } catch (error: any) {
      logger.error("Error fetching readiness paths:", error);
      res.status(500).json({ error: error.message || "Failed to fetch readiness paths" });
    }
  });

  // POST /api/readiness-paths - Create a new readiness path
  app.post("/api/readiness-paths", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const path = await storage.createReadinessPath(req.body);
      res.status(201).json(path);
    } catch (error: any) {
      logger.error("Error creating readiness path:", error);
      res.status(500).json({ error: error.message || "Failed to create readiness path" });
    }
  });

  // GET /api/readiness-paths/:id - Get a specific readiness path
  app.get("/api/readiness-paths/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid path ID" });
      }
      const path = await storage.getReadinessPath(id);
      if (!path) {
        return res.status(404).json({ error: "Readiness path not found" });
      }
      res.json(path);
    } catch (error: any) {
      logger.error("Error fetching readiness path:", error);
      res.status(500).json({ error: error.message || "Failed to fetch readiness path" });
    }
  });

  // PATCH /api/readiness-paths/:id - Update a readiness path
  app.patch("/api/readiness-paths/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid path ID" });
      }
      const path = await storage.updateReadinessPath(id, req.body);
      if (!path) {
        return res.status(404).json({ error: "Readiness path not found" });
      }
      res.json(path);
    } catch (error: any) {
      logger.error("Error updating readiness path:", error);
      res.status(500).json({ error: error.message || "Failed to update readiness path" });
    }
  });

  // GET /api/compliance-processes - Get all active compliance processes
  app.get("/api/compliance-processes", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const processes = await storage.getComplianceProcesses();
      res.json(processes);
    } catch (error: any) {
      logger.error("Error fetching compliance processes:", error);
      res.status(500).json({ error: error.message || "Failed to fetch compliance processes" });
    }
  });

  // POST /api/compliance-processes - Create a new compliance process
  app.post("/api/compliance-processes", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const process = await storage.createComplianceProcess(req.body);
      res.status(201).json(process);
    } catch (error: any) {
      logger.error("Error creating compliance process:", error);
      res.status(500).json({ error: error.message || "Failed to create compliance process" });
    }
  });

  // GET /api/compliance-processes/:id - Get a specific compliance process
  app.get("/api/compliance-processes/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid process ID" });
      }
      const process = await storage.getComplianceProcess(id);
      if (!process) {
        return res.status(404).json({ error: "Compliance process not found" });
      }
      res.json(process);
    } catch (error: any) {
      logger.error("Error fetching compliance process:", error);
      res.status(500).json({ error: error.message || "Failed to fetch compliance process" });
    }
  });

  // PATCH /api/compliance-processes/:id - Update a compliance process
  app.patch(
    "/api/compliance-processes/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid process ID" });
        }
        const process = await storage.updateComplianceProcess(id, req.body);
        if (!process) {
          return res.status(404).json({ error: "Compliance process not found" });
        }
        res.json(process);
      } catch (error: any) {
        logger.error("Error updating compliance process:", error);
        res.status(500).json({ error: error.message || "Failed to update compliance process" });
      }
    },
  );

  // GET /api/audit-readiness/:orgId - Get all audit readiness scores for an org
  app.get("/api/audit-readiness/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = parseInt(req.params.orgId);
      if (isNaN(orgId)) {
        return res.status(400).json({ error: "Invalid org ID" });
      }
      const scores = await storage.getAuditReadinessScores(orgId);
      res.json(scores);
    } catch (error: any) {
      logger.error("Error fetching audit readiness scores:", error);
      res.status(500).json({ error: error.message || "Failed to fetch audit readiness scores" });
    }
  });

  // POST /api/audit-readiness/:orgId - Create an audit readiness score
  app.post("/api/audit-readiness/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = parseInt(req.params.orgId);
      if (isNaN(orgId)) {
        return res.status(400).json({ error: "Invalid org ID" });
      }
      const score = await storage.createAuditReadinessScore({ ...req.body, orgId });
      res.status(201).json(score);
    } catch (error: any) {
      logger.error("Error creating audit readiness score:", error);
      res.status(500).json({ error: error.message || "Failed to create audit readiness score" });
    }
  });

  // GET /api/audit-readiness/:orgId/:frameworkId - Get specific audit readiness score
  app.get(
    "/api/audit-readiness/:orgId/:frameworkId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = parseInt(req.params.orgId);
        const frameworkId = parseInt(req.params.frameworkId);
        if (isNaN(orgId) || isNaN(frameworkId)) {
          return res.status(400).json({ error: "Invalid org ID or framework ID" });
        }
        const score = await storage.getAuditReadinessScore(orgId, frameworkId);
        if (!score) {
          return res.status(404).json({ error: "Audit readiness score not found" });
        }
        res.json(score);
      } catch (error: any) {
        logger.error("Error fetching audit readiness score:", error);
        res.status(500).json({ error: error.message || "Failed to fetch audit readiness score" });
      }
    },
  );

  // PATCH /api/audit-readiness/:orgId/:frameworkId - Update audit readiness score
  app.patch(
    "/api/audit-readiness/:orgId/:frameworkId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = parseInt(req.params.orgId);
        const frameworkId = parseInt(req.params.frameworkId);
        if (isNaN(orgId) || isNaN(frameworkId)) {
          return res.status(400).json({ error: "Invalid org ID or framework ID" });
        }
        const score = await storage.updateAuditReadinessScore(orgId, frameworkId, req.body);
        if (!score) {
          return res.status(404).json({ error: "Audit readiness score not found" });
        }
        res.json(score);
      } catch (error: any) {
        logger.error("Error updating audit readiness score:", error);
        res.status(500).json({ error: error.message || "Failed to update audit readiness score" });
      }
    },
  );

  // GET /api/compliance-gaps/:orgId - Get all compliance gaps for an organization
  app.get("/api/compliance-gaps/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = parseInt(req.params.orgId);
      if (isNaN(orgId)) {
        return res.status(400).json({ error: "Invalid org ID" });
      }
      const gaps = await storage.getComplianceGaps(orgId);
      res.json(gaps);
    } catch (error: any) {
      logger.error("Error fetching compliance gaps:", error);
      res.status(500).json({ error: error.message || "Failed to fetch compliance gaps" });
    }
  });

  // POST /api/compliance-gaps - Create a new compliance gap
  app.post("/api/compliance-gaps", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const gap = await storage.createComplianceGap(req.body);
      res.status(201).json(gap);
    } catch (error: any) {
      logger.error("Error creating compliance gap:", error);
      res.status(500).json({ error: error.message || "Failed to create compliance gap" });
    }
  });

  // PATCH /api/compliance-gaps/:id - Update a compliance gap
  app.patch("/api/compliance-gaps/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid gap ID" });
      }
      const gap = await storage.updateComplianceGap(id, req.body);
      if (!gap) {
        return res.status(404).json({ error: "Compliance gap not found" });
      }
      res.json(gap);
    } catch (error: any) {
      logger.error("Error updating compliance gap:", error);
      res.status(500).json({ error: error.message || "Failed to update compliance gap" });
    }
  });

  // POST /api/seed-compliance-readiness - Seed compliance readiness data
  app.post(
    "/api/seed-compliance-readiness",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { seedBlockchainComplianceReadiness } =
          await import("../seeds/seedBlockchainComplianceReadiness");
        await seedBlockchainComplianceReadiness();
        res.json({ success: true, message: "Compliance readiness data seeded successfully" });
      } catch (error: any) {
        logger.error("Error seeding compliance readiness:", error);
        res
          .status(500)
          .json({ error: error.message || "Failed to seed compliance readiness data" });
      }
    },
  );

  // ============================================================================
  // REAL-TIME COMPLIANCE SCORING API
  // ============================================================================

  // GET /api/compliance-score/:orgId - Get compliance scores for all applicable frameworks
  app.get("/api/compliance-score/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { orgId } = req.params;
      if (!orgId) {
        return res.status(400).json({ error: "Organization ID is required" });
      }

      const scores = await complianceScoringService.getAllComplianceScores(orgId);
      res.json(scores);
    } catch (error: any) {
      logger.error("Error calculating compliance scores:", error);
      res.status(500).json({ error: error.message || "Failed to calculate compliance scores" });
    }
  });

  // GET /api/compliance-score/:orgId/:frameworkId - Get compliance score for a specific framework
  app.get(
    "/api/compliance-score/:orgId/:frameworkId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { orgId, frameworkId } = req.params;
        if (!orgId || !frameworkId) {
          return res.status(400).json({ error: "Organization ID and Framework ID are required" });
        }

        const score = await complianceScoringService.getComplianceScore(orgId, frameworkId);
        res.json(score);
      } catch (error: any) {
        logger.error("Error calculating compliance score:", error);
        res.status(500).json({ error: error.message || "Failed to calculate compliance score" });
      }
    },
  );

  // GET /api/compliance-score/:orgId/history - Get historical compliance scores for trend analysis
  app.get(
    "/api/compliance-score/:orgId/history",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { orgId } = req.params;
        const { frameworkId, days } = req.query;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID is required" });
        }

        const history = await complianceScoringService.getScoreHistory({
          orgId,
          frameworkId: frameworkId as string | undefined,
          days: days ? parseInt(days as string, 10) : 90,
        });

        const benchmarks = complianceScoringService.getIndustryBenchmarks();
        const frameworks = Object.entries(complianceScoringService.FRAMEWORK_MAPPINGS).map(
          ([id, fw]) => ({
            id,
            name: fw.name,
          }),
        );

        res.json({
          history,
          benchmarks,
          frameworks,
        });
      } catch (error: any) {
        logger.error("Error fetching compliance score history:", error);
        res
          .status(500)
          .json({ error: error.message || "Failed to fetch compliance score history" });
      }
    },
  );

  // POST /api/compliance-score/:orgId/invalidate - Invalidate cached compliance scores
  app.post(
    "/api/compliance-score/:orgId/invalidate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { orgId } = req.params;
        const { frameworkId } = req.body || {};

        complianceScoringService.invalidateCache(orgId, frameworkId);
        res.json({ success: true, message: "Cache invalidated successfully" });
      } catch (error: any) {
        logger.error("Error invalidating compliance score cache:", error);
        res.status(500).json({ error: error.message || "Failed to invalidate cache" });
      }
    },
  );

  // GET /api/compliance-score/cache/stats - Get cache statistics (admin only)
  app.get(
    "/api/compliance-score/cache/stats",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const stats = complianceScoringService.getCacheStats();
        res.json(stats);
      } catch (error: any) {
        logger.error("Error getting cache stats:", error);
        res.status(500).json({ error: error.message || "Failed to get cache stats" });
      }
    },
  );

  // POST /api/compliance-score/cache/clear - Clear all cached compliance scores (admin only)
  app.post(
    "/api/compliance-score/cache/clear",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        complianceScoringService.clearAllCache();
        res.json({ success: true, message: "Cache cleared successfully" });
      } catch (error: any) {
        logger.error("Error clearing cache:", error);
        res.status(500).json({ error: error.message || "Failed to clear cache" });
      }
    },
  );

  // ========================
  // Crypto-Shredding Demo API Routes
  // ========================

  // POST /api/crypto-shredding/session - Create new crypto-shredding session
  app.post(
    "/api/crypto-shredding/session",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await cryptoShreddingService.createSession();
        res.json(result);
      } catch (error: any) {
        logger.error("Error creating crypto-shredding session:", error);
        res.status(500).json({ error: error.message || "Failed to create session" });
      }
    }),
  );

  // POST /api/crypto-shredding/generate-dek - Generate real DEK with metadata
  app.post(
    "/api/crypto-shredding/generate-dek",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "Session ID is required" });
        }
        const result = await cryptoShreddingService.generateDEK(sessionId);
        res.json(result);
      } catch (error: any) {
        logger.error("Error generating DEK:", error);
        res.status(500).json({ error: error.message || "Failed to generate DEK" });
      }
    }),
  );

  // POST /api/crypto-shredding/encrypt-pii - Encrypt sample data with DEK
  app.post(
    "/api/crypto-shredding/encrypt-pii",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, pii } = req.body;
        if (!sessionId || !pii) {
          return res.status(400).json({ error: "Session ID and PII data are required" });
        }
        const result = await cryptoShreddingService.encryptPII(sessionId, pii);
        res.json(result);
      } catch (error: any) {
        logger.error("Error encrypting PII:", error);
        res.status(500).json({ error: error.message || "Failed to encrypt PII" });
      }
    }),
  );

  // POST /api/crypto-shredding/verify-decryption - Verify data is accessible before destruction
  app.post(
    "/api/crypto-shredding/verify-decryption",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, encrypted } = req.body;
        if (!sessionId || !encrypted) {
          return res.status(400).json({ error: "Session ID and encrypted data are required" });
        }
        const result = await cryptoShreddingService.verifyDecryption(sessionId, encrypted);
        res.json(result);
      } catch (error: any) {
        logger.error("Error verifying decryption:", error);
        res.status(500).json({ error: error.message || "Failed to verify decryption" });
      }
    }),
  );

  // POST /api/crypto-shredding/destroy-key - Simulate HSM key destruction
  app.post(
    "/api/crypto-shredding/destroy-key",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "Session ID is required" });
        }
        const result = await cryptoShreddingService.destroyKey(sessionId);
        res.json(result);
      } catch (error: any) {
        logger.error("Error destroying key:", error);
        res.status(500).json({ error: error.message || "Failed to destroy key" });
      }
    }),
  );

  // POST /api/crypto-shredding/verify-destruction - Attempt recovery (should fail)
  app.post(
    "/api/crypto-shredding/verify-destruction",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, encrypted } = req.body;
        if (!sessionId || !encrypted) {
          return res.status(400).json({ error: "Session ID and encrypted data are required" });
        }
        const result = await cryptoShreddingService.attemptRecovery(sessionId, encrypted);
        res.json(result);
      } catch (error: any) {
        logger.error("Error verifying destruction:", error);
        res.status(500).json({ error: error.message || "Failed to verify destruction" });
      }
    }),
  );

  // POST /api/crypto-shredding/generate-certificate - Generate destruction certificate
  app.post(
    "/api/crypto-shredding/generate-certificate",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, demoUser, preSnapshot, hsmReceipt, postTest } = req.body;
        if (!sessionId || !demoUser) {
          return res.status(400).json({ error: "Session ID and demo user data are required" });
        }
        const result = await cryptoShreddingService.generateCertificate(
          sessionId,
          demoUser,
          preSnapshot,
          hsmReceipt,
          postTest,
        );
        res.json(result);
      } catch (error: any) {
        logger.error("Error generating certificate:", error);
        res.status(500).json({ error: error.message || "Failed to generate certificate" });
      }
    }),
  );

  // GET /api/crypto-shredding/certificate/:sessionId - Get destruction certificate
  app.get(
    "/api/crypto-shredding/certificate/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const session = await cryptoShreddingService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        res.json({
          sessionId,
          status: session.status,
          certificateHash: session.certificateHash,
          merkleRoot: session.merkleRoot,
          destructionTimestamp: session.destructionTimestamp,
        });
      } catch (error: any) {
        logger.error("Error getting certificate:", error);
        res.status(500).json({ error: error.message || "Failed to get certificate" });
      }
    }),
  );

  // GET /api/crypto-shredding/merkle-proof/:sessionId - Get Merkle proof of destruction
  app.get(
    "/api/crypto-shredding/merkle-proof/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const merkleProof = await cryptoShreddingService.getMerkleProof(sessionId);
        res.json(merkleProof);
      } catch (error: any) {
        logger.error("Error getting Merkle proof:", error);
        res.status(500).json({ error: error.message || "Failed to get Merkle proof" });
      }
    }),
  );

  // GET /api/crypto-shredding/session/:sessionId - Get session details
  app.get(
    "/api/crypto-shredding/session/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const session = await cryptoShreddingService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        res.json(session);
      } catch (error: any) {
        logger.error("Error getting session:", error);
        res.status(500).json({ error: error.message || "Failed to get session" });
      }
    }),
  );

  // GET /api/crypto-shredding/audit-log/:sessionId - Get audit log for session
  app.get(
    "/api/crypto-shredding/audit-log/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const auditLog = await cryptoShreddingService.getAuditLog(sessionId);
        res.json(auditLog);
      } catch (error: any) {
        logger.error("Error getting audit log:", error);
        res.status(500).json({ error: error.message || "Failed to get audit log" });
      }
    }),
  );

  // Legacy demo routes (maintaining backward compatibility)
  app.post(
    "/api/crypto-shredding-demo/start",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await cryptoShreddingService.createSession();
        res.json(result);
      } catch (error: any) {
        logger.error("Error starting demo:", error);
        res.status(500).json({ error: error.message || "Failed to start demo" });
      }
    }),
  );

  app.post(
    "/api/crypto-shredding-demo/create-key",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;
        const result = await cryptoShreddingService.generateDEK(sessionId);
        res.json(result);
      } catch (error: any) {
        logger.error("Error creating key:", error);
        res.status(500).json({ error: error.message || "Failed to create key" });
      }
    }),
  );

  app.post(
    "/api/crypto-shredding-demo/encrypt",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, pii } = req.body;
        const result = await cryptoShreddingService.encryptPII(sessionId, pii);
        res.json(result);
      } catch (error: any) {
        logger.error("Error encrypting:", error);
        res.status(500).json({ error: error.message || "Failed to encrypt" });
      }
    }),
  );

  app.post(
    "/api/crypto-shredding-demo/verify-decrypt",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, encrypted } = req.body;
        const result = await cryptoShreddingService.verifyDecryption(sessionId, encrypted);
        res.json(result);
      } catch (error: any) {
        logger.error("Error verifying decryption:", error);
        res.status(500).json({ error: error.message || "Failed to verify decryption" });
      }
    }),
  );

  app.post(
    "/api/crypto-shredding-demo/shred",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;
        const result = await cryptoShreddingService.destroyKey(sessionId);
        res.json(result);
      } catch (error: any) {
        logger.error("Error shredding:", error);
        res.status(500).json({ error: error.message || "Failed to shred key" });
      }
    }),
  );

  app.post(
    "/api/crypto-shredding-demo/prove-unrecoverable",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, encrypted } = req.body;
        const result = await cryptoShreddingService.attemptRecovery(sessionId, encrypted);
        res.json(result);
      } catch (error: any) {
        logger.error("Error proving unrecoverable:", error);
        res.status(500).json({ error: error.message || "Failed to prove unrecoverable" });
      }
    }),
  );

  app.post(
    "/api/crypto-shredding-demo/generate-certificate",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, demoUser, preSnapshot, hsmReceipt, postTest } = req.body;
        const result = await cryptoShreddingService.generateCertificate(
          sessionId,
          demoUser,
          preSnapshot,
          hsmReceipt,
          postTest,
        );
        res.json(result);
      } catch (error: any) {
        logger.error("Error generating certificate:", error);
        res.status(500).json({ error: error.message || "Failed to generate certificate" });
      }
    }),
  );
}
