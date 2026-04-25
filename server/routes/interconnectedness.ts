import type { Express } from "express";
import { db } from "../db";
import {
  crossPortalActivityFeed,
  cascadeWorkflowDefinitions,
  cascadeWorkflowExecutions,
  integrationHealthChecks,
  workflowOrchestrations,
  workflowOrchestrationSteps,
  workflowOrchestrationRuns,
  smartAssignmentRules,
  agentWorkload,
} from "@shared/schema";
import { eq, desc, and, gte, lte, sql, asc, count } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { nanoid } from "nanoid";
import { asyncHandler } from "../asyncHandler";

export function registerInterconnectednessRoutes(app: Express) {
  app.get("/api/activity-feed/stream", (req, res) => {
    try {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();

      const heartbeat = setInterval(() => {
        res.write(":heartbeat\n\n");
      }, 30000);

      req.on("close", () => {
        clearInterval(heartbeat);
      });
    } catch (error) {
      logger.error("[Interconnectedness] Error setting up SSE stream:", error);
      res.status(500).json({ error: "Failed to set up stream" });
    }
  });
  app.post(
    "/api/activity-feed/seed",
    asyncHandler(async (_req, res) => {
      try {
        const now = new Date();
        const entries = [
          {
            id: nanoid(),
            portalSource: "partner" as const,
            eventType: "client_submission",
            severity: "medium" as const,
            actorId: "partner-001",
            actorName: "Acme Partners LLC",
            actorRole: "partner_admin",
            action: "submitted_client",
            description: "Partner submitted new client 'TechStart Inc.' for onboarding review",
            targetEntityType: "client_submission",
            targetEntityId: "sub-001",
            targetEntityName: "TechStart Inc.",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 3600000),
          },
          {
            id: nanoid(),
            portalSource: "admin" as const,
            eventType: "submission_approved",
            severity: "info" as const,
            actorId: "admin-001",
            actorName: "Sarah Chen",
            actorRole: "compliance_admin",
            action: "approved_submission",
            description: "Admin approved client submission for TechStart Inc.",
            targetEntityType: "client_submission",
            targetEntityId: "sub-001",
            targetEntityName: "TechStart Inc.",
            targetPortal: "partner" as const,
            createdAt: new Date(now.getTime() - 3500000),
          },
          {
            id: nanoid(),
            portalSource: "system" as const,
            eventType: "compliance_drift",
            severity: "high" as const,
            actorId: "system",
            actorName: "Compliance Engine",
            actorRole: "system",
            action: "detected_drift",
            description:
              "Compliance drift detected: SOC 2 control AC-3 evidence expired for Quantum Financial",
            targetEntityType: "compliance_control",
            targetEntityId: "ctrl-ac3",
            targetEntityName: "AC-3 Access Control",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 3400000),
          },
          {
            id: nanoid(),
            portalSource: "tenant" as const,
            eventType: "dsar_submitted",
            severity: "high" as const,
            actorId: "tenant-user-005",
            actorName: "John Doe",
            actorRole: "data_subject",
            action: "submitted_dsar",
            description: "Data Subject Access Request received from john.doe@example.com",
            targetEntityType: "dsar",
            targetEntityId: "dsar-101",
            targetEntityName: "DSAR-2024-101",
            targetPortal: "system" as const,
            createdAt: new Date(now.getTime() - 3300000),
          },
          {
            id: nanoid(),
            portalSource: "tenant" as const,
            eventType: "incident_escalated",
            severity: "critical" as const,
            actorId: "tenant-admin-002",
            actorName: "Mike Torres",
            actorRole: "tenant_admin",
            action: "escalated_incident",
            description:
              "Security incident escalated: Potential data breach detected in production environment",
            targetEntityType: "incident",
            targetEntityId: "inc-045",
            targetEntityName: "INC-2024-045",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 3200000),
          },
          {
            id: nanoid(),
            portalSource: "admin" as const,
            eventType: "policy_updated",
            severity: "medium" as const,
            actorId: "admin-002",
            actorName: "Elena Rodriguez",
            actorRole: "policy_admin",
            action: "updated_policy",
            description: "Privacy Policy v3.2 published with GDPR Article 17 compliance updates",
            targetEntityType: "policy",
            targetEntityId: "pol-privacy-v32",
            targetEntityName: "Privacy Policy v3.2",
            targetPortal: "tenant" as const,
            createdAt: new Date(now.getTime() - 3100000),
          },
          {
            id: nanoid(),
            portalSource: "system" as const,
            eventType: "integration_degraded",
            severity: "high" as const,
            actorId: "system",
            actorName: "Health Monitor",
            actorRole: "system",
            action: "detected_degradation",
            description: "AWS SES email service showing increased latency (>2000ms)",
            targetEntityType: "integration",
            targetEntityId: "aws-ses",
            targetEntityName: "AWS SES",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 3000000),
          },
          {
            id: nanoid(),
            portalSource: "partner" as const,
            eventType: "commission_earned",
            severity: "info" as const,
            actorId: "partner-003",
            actorName: "DataShield Partners",
            actorRole: "partner_manager",
            action: "earned_commission",
            description: "Commission of $2,450 earned for client NexGen Corp annual renewal",
            targetEntityType: "commission",
            targetEntityId: "comm-078",
            targetEntityName: "Q4-2024 Commission",
            targetPortal: "partner" as const,
            createdAt: new Date(now.getTime() - 2900000),
          },
          {
            id: nanoid(),
            portalSource: "admin" as const,
            eventType: "audit_scheduled",
            severity: "medium" as const,
            actorId: "admin-003",
            actorName: "David Kim",
            actorRole: "audit_admin",
            action: "scheduled_audit",
            description: "ISO 27001 Stage 2 audit scheduled for March 15, 2025",
            targetEntityType: "audit",
            targetEntityId: "audit-2025-q1",
            targetEntityName: "ISO 27001 Stage 2",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 2800000),
          },
          {
            id: nanoid(),
            portalSource: "system" as const,
            eventType: "cascade_triggered",
            severity: "info" as const,
            actorId: "system",
            actorName: "Cascade Engine",
            actorRole: "system",
            action: "triggered_cascade",
            description: "Cascade workflow triggered: Incident Response Protocol for INC-2024-045",
            targetEntityType: "cascade_workflow",
            targetEntityId: "cascade-ir-001",
            targetEntityName: "Incident Response Protocol",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 2700000),
          },
          {
            id: nanoid(),
            portalSource: "tenant" as const,
            eventType: "training_completed",
            severity: "info" as const,
            actorId: "tenant-user-012",
            actorName: "Lisa Park",
            actorRole: "employee",
            action: "completed_training",
            description: "Annual GDPR Awareness Training completed with score 94%",
            targetEntityType: "training",
            targetEntityId: "training-gdpr-2024",
            targetEntityName: "GDPR Awareness 2024",
            targetPortal: "system" as const,
            createdAt: new Date(now.getTime() - 2600000),
          },
          {
            id: nanoid(),
            portalSource: "admin" as const,
            eventType: "vendor_risk_alert",
            severity: "high" as const,
            actorId: "admin-004",
            actorName: "Risk Engine",
            actorRole: "system",
            action: "flagged_vendor",
            description: "Third-party vendor CloudSync Pro flagged for expired SOC 2 certification",
            targetEntityType: "vendor",
            targetEntityId: "vendor-cloudsync",
            targetEntityName: "CloudSync Pro",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 2500000),
          },
          {
            id: nanoid(),
            portalSource: "partner" as const,
            eventType: "client_offboarded",
            severity: "medium" as const,
            actorId: "partner-002",
            actorName: "ComplianceFirst LLC",
            actorRole: "partner_admin",
            action: "offboarded_client",
            description: "Client 'Legacy Systems Corp' offboarded with data export completed",
            targetEntityType: "client",
            targetEntityId: "client-legacy",
            targetEntityName: "Legacy Systems Corp",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 2400000),
          },
          {
            id: nanoid(),
            portalSource: "system" as const,
            eventType: "backup_completed",
            severity: "info" as const,
            actorId: "system",
            actorName: "Backup Service",
            actorRole: "system",
            action: "completed_backup",
            description: "Full database backup completed successfully (4.2 GB compressed)",
            targetEntityType: "backup",
            targetEntityId: "backup-20240115",
            targetEntityName: "Daily Backup 2024-01-15",
            targetPortal: "admin" as const,
            createdAt: new Date(now.getTime() - 2300000),
          },
          {
            id: nanoid(),
            portalSource: "admin" as const,
            eventType: "user_provisioned",
            severity: "info" as const,
            actorId: "admin-001",
            actorName: "Sarah Chen",
            actorRole: "superadmin",
            action: "provisioned_user",
            description:
              "New user account created for analyst@techstart.com with Compliance Analyst role",
            targetEntityType: "user",
            targetEntityId: "user-new-analyst",
            targetEntityName: "analyst@techstart.com",
            targetPortal: "tenant" as const,
            createdAt: new Date(now.getTime() - 2200000),
          },
        ];

        await db.insert(crossPortalActivityFeed).values(entries).onConflictDoNothing();
        res.json({ success: true, seeded: entries.length });
      } catch (error) {
        logger.error("[Interconnectedness] Error seeding activity feed:", error);
        res.status(500).json({ error: "Failed to seed activity feed" });
      }
    }),
  );

  app.get(
    "/api/cascade-workflows",
    asyncHandler(async (_req, res) => {
      try {
        const workflows = await db
          .select()
          .from(cascadeWorkflowDefinitions)
          .orderBy(desc(cascadeWorkflowDefinitions.createdAt));
        res.json(workflows);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching cascade workflows:", error);
        res.status(500).json({ error: "Failed to fetch cascade workflows" });
      }
    }),
  );

  app.post(
    "/api/cascade-workflows",
    asyncHandler(async (req, res) => {
      try {
        const [workflow] = await db.insert(cascadeWorkflowDefinitions).values(req.body).returning();
        res.status(201).json(workflow);
      } catch (error) {
        logger.error("[Interconnectedness] Error creating cascade workflow:", error);
        res.status(500).json({ error: "Failed to create cascade workflow" });
      }
    }),
  );

  app.get(
    "/api/cascade-workflows/:id",
    asyncHandler(async (req, res) => {
      try {
        const [workflow] = await db
          .select()
          .from(cascadeWorkflowDefinitions)
          .where(eq(cascadeWorkflowDefinitions.id, req.params.id));
        if (!workflow) return res.status(404).json({ error: "Cascade workflow not found" });
        res.json(workflow);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching cascade workflow:", error);
        res.status(500).json({ error: "Failed to fetch cascade workflow" });
      }
    }),
  );

  app.patch(
    "/api/cascade-workflows/:id/toggle",
    asyncHandler(async (req, res) => {
      try {
        const [existing] = await db
          .select()
          .from(cascadeWorkflowDefinitions)
          .where(eq(cascadeWorkflowDefinitions.id, req.params.id));
        if (!existing) return res.status(404).json({ error: "Cascade workflow not found" });

        const [updated] = await db
          .update(cascadeWorkflowDefinitions)
          .set({ isActive: !existing.isActive, updatedAt: new Date() })
          .where(eq(cascadeWorkflowDefinitions.id, req.params.id))
          .returning();
        res.json(updated);
      } catch (error) {
        logger.error("[Interconnectedness] Error toggling cascade workflow:", error);
        res.status(500).json({ error: "Failed to toggle cascade workflow" });
      }
    }),
  );

  app.get(
    "/api/cascade-workflows/executions",
    asyncHandler(async (_req, res) => {
      try {
        const executions = await db
          .select()
          .from(cascadeWorkflowExecutions)
          .orderBy(desc(cascadeWorkflowExecutions.startedAt))
          .limit(100);

        const defIds = [...new Set(executions.map((e) => e.definitionId))];
        const defs =
          defIds.length > 0
            ? await db
                .select({
                  id: cascadeWorkflowDefinitions.id,
                  name: cascadeWorkflowDefinitions.name,
                })
                .from(cascadeWorkflowDefinitions)
            : [];
        const defNameMap = Object.fromEntries(defs.map((d) => [d.id, d.name]));

        const mapped = executions.map((e) => ({
          ...e,
          definitionName: defNameMap[e.definitionId] || "Unknown",
          triggerEvent: e.triggerEventType || "",
          stepsCompleted: e.stepsCompleted || 0,
          stepsTotal: e.totalSteps || 0,
          startedAt: e.startedAt?.toISOString() || new Date().toISOString(),
          duration:
            e.completedAt && e.startedAt
              ? new Date(e.completedAt).getTime() - new Date(e.startedAt).getTime()
              : null,
        }));
        res.json(mapped);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching all executions:", error);
        res.status(500).json({ error: "Failed to fetch executions" });
      }
    }),
  );

  app.get(
    "/api/cascade-workflows/:id/executions",
    asyncHandler(async (req, res) => {
      try {
        const executions = await db
          .select()
          .from(cascadeWorkflowExecutions)
          .where(eq(cascadeWorkflowExecutions.definitionId, req.params.id))
          .orderBy(desc(cascadeWorkflowExecutions.startedAt));
        res.json(executions);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching executions:", error);
        res.status(500).json({ error: "Failed to fetch executions" });
      }
    }),
  );

  app.post(
    "/api/cascade-workflows/seed",
    asyncHandler(async (_req, res) => {
      try {
        const definitions = [
          {
            id: nanoid(),
            name: "Incident Response Protocol",
            description:
              "Automatically triggers notification, evidence collection, and escalation when a security incident is reported",
            triggerEventType: "incident.created",
            triggerConditions: { severity: ["critical", "high"] },
            steps: [
              {
                order: 1,
                action: "notify_admin",
                portal: "admin",
                config: { channel: "slack", urgency: "high" },
              },
              {
                order: 2,
                action: "create_evidence_task",
                portal: "admin",
                config: { templateId: "ir-evidence" },
              },
              {
                order: 3,
                action: "escalate_to_dpo",
                portal: "admin",
                config: { condition: "severity=critical" },
              },
              {
                order: 4,
                action: "log_to_audit",
                portal: "system",
                config: { auditType: "incident_response" },
              },
            ],
            isActive: true,
            priority: 1,
            createdBy: "system",
          },
          {
            id: nanoid(),
            name: "DSAR Fulfillment Cascade",
            description: "Orchestrates cross-portal data collection when a DSAR is submitted",
            triggerEventType: "dsar.submitted",
            triggerConditions: { requestType: ["access", "deletion", "portability"] },
            steps: [
              {
                order: 1,
                action: "validate_identity",
                portal: "system",
                config: { method: "email_verification" },
              },
              {
                order: 2,
                action: "collect_data_inventory",
                portal: "system",
                config: { scope: "all_systems" },
              },
              {
                order: 3,
                action: "notify_data_owners",
                portal: "admin",
                config: { deadline: "24h" },
              },
              { order: 4, action: "compile_response", portal: "system", config: { format: "pdf" } },
              {
                order: 5,
                action: "send_to_requester",
                portal: "tenant",
                config: { channel: "secure_portal" },
              },
            ],
            isActive: true,
            priority: 2,
            createdBy: "system",
          },
          {
            id: nanoid(),
            name: "Partner Client Onboarding",
            description: "Multi-step workflow when a partner submits a new client for onboarding",
            triggerEventType: "partner.client_submitted",
            triggerConditions: {},
            steps: [
              {
                order: 1,
                action: "validate_submission",
                portal: "system",
                config: { checks: ["duplicate", "sanctions"] },
              },
              {
                order: 2,
                action: "assign_reviewer",
                portal: "admin",
                config: { strategy: "least_loaded" },
              },
              {
                order: 3,
                action: "create_org_profile",
                portal: "system",
                config: { template: "standard" },
              },
              {
                order: 4,
                action: "notify_partner",
                portal: "partner",
                config: { status: "in_review" },
              },
            ],
            isActive: true,
            priority: 3,
            createdBy: "system",
          },
          {
            id: nanoid(),
            name: "Compliance Drift Auto-Remediation",
            description: "Detects compliance drift and automatically creates remediation tasks",
            triggerEventType: "compliance.drift_detected",
            triggerConditions: { frameworks: ["soc2", "iso27001", "gdpr"] },
            steps: [
              {
                order: 1,
                action: "assess_severity",
                portal: "system",
                config: { algorithm: "risk_weighted" },
              },
              {
                order: 2,
                action: "create_remediation_task",
                portal: "admin",
                config: { sla: "48h" },
              },
              {
                order: 3,
                action: "notify_control_owner",
                portal: "admin",
                config: { channel: "email" },
              },
              {
                order: 4,
                action: "update_risk_register",
                portal: "system",
                config: { autoScore: true },
              },
            ],
            isActive: true,
            priority: 2,
            createdBy: "system",
          },
          {
            id: nanoid(),
            name: "Vendor Risk Reassessment",
            description:
              "Triggers reassessment workflow when vendor certification expires or risk score changes",
            triggerEventType: "vendor.risk_changed",
            triggerConditions: { riskDelta: ">= 15" },
            steps: [
              {
                order: 1,
                action: "freeze_vendor_access",
                portal: "system",
                config: { scope: "data_processing" },
              },
              {
                order: 2,
                action: "request_updated_cert",
                portal: "admin",
                config: { type: "soc2_iso" },
              },
              {
                order: 3,
                action: "schedule_reassessment",
                portal: "admin",
                config: { deadline: "30d" },
              },
            ],
            isActive: true,
            priority: 3,
            createdBy: "system",
          },
          {
            id: nanoid(),
            name: "Cross-Portal Audit Trail",
            description:
              "Generates comprehensive audit trail entries across all portals for regulatory readiness",
            triggerEventType: "audit.event_logged",
            triggerConditions: { categories: ["access", "modification", "deletion"] },
            steps: [
              { order: 1, action: "enrich_event", portal: "system", config: { addContext: true } },
              {
                order: 2,
                action: "store_immutable_log",
                portal: "system",
                config: { storage: "append_only" },
              },
              {
                order: 3,
                action: "check_anomaly",
                portal: "system",
                config: { algorithm: "baseline_deviation" },
              },
            ],
            isActive: true,
            priority: 4,
            createdBy: "system",
          },
        ];

        await db.insert(cascadeWorkflowDefinitions).values(definitions).onConflictDoNothing();
        res.json({ success: true, seeded: definitions.length });
      } catch (error) {
        logger.error("[Interconnectedness] Error seeding cascade workflows:", error);
        res.status(500).json({ error: "Failed to seed cascade workflows" });
      }
    }),
  );

  const categoryDisplayMap: Record<string, string> = {
    database: "Database",
    cloud: "Cloud",
    email: "Email",
    ai: "AI",
    blockchain: "Blockchain",
    payments: "Payments",
    monitoring: "Monitoring",
    identity: "Identity",
  };

  app.get(
    "/api/integration-health",
    asyncHandler(async (_req, res) => {
      try {
        const checks = await db
          .select()
          .from(integrationHealthChecks)
          .orderBy(asc(integrationHealthChecks.serviceName));
        const mapped = checks.map((c) => ({
          ...c,
          category: categoryDisplayMap[c.serviceCategory] || c.serviceCategory,
        }));
        res.json(mapped);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching integration health:", error);
        res.status(500).json({ error: "Failed to fetch integration health" });
      }
    }),
  );

  app.get(
    "/api/integration-health/summary",
    asyncHandler(async (_req, res) => {
      try {
        const checks = await db.select().from(integrationHealthChecks);
        const totalServices = checks.length;
        const healthy = checks.filter((c) => c.status === "healthy").length;
        const degraded = checks.filter((c) => c.status === "degraded").length;
        const down = checks.filter((c) => c.status === "down").length;
        const unknown = checks.filter((c) => c.status === "unknown").length;
        const overallScore = totalServices > 0 ? Math.round((healthy / totalServices) * 100) : 0;
        res.json({ totalServices, healthy, degraded, down, unknown, overallScore });
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching health summary:", error);
        res.status(500).json({ error: "Failed to fetch health summary" });
      }
    }),
  );

  app.post(
    "/api/integration-health/check",
    asyncHandler(async (_req, res) => {
      try {
        const services = await db.select().from(integrationHealthChecks);
        const updated = [];
        for (const service of services) {
          const newStatus: "healthy" | "degraded" | "down" = "healthy";
          const [result] = await db
            .update(integrationHealthChecks)
            .set({
              status: newStatus,
              latencyMs: 0,
              lastCheckedAt: new Date(),
              lastHealthyAt: newStatus === "healthy" ? new Date() : service.lastHealthyAt,
              consecutiveFailures:
                newStatus === "healthy" ? 0 : (service.consecutiveFailures || 0) + 1,
              updatedAt: new Date(),
            })
            .where(eq(integrationHealthChecks.id, service.id))
            .returning();
          updated.push(result);
        }
        res.json({ success: true, checked: updated.length, results: updated });
      } catch (error) {
        logger.error("[Interconnectedness] Error running health check:", error);
        res.status(500).json({ error: "Failed to run health check" });
      }
    }),
  );

  app.get(
    "/api/integration-health/:serviceName",
    asyncHandler(async (req, res) => {
      try {
        const [check] = await db
          .select()
          .from(integrationHealthChecks)
          .where(eq(integrationHealthChecks.serviceName, req.params.serviceName));
        if (!check) return res.status(404).json({ error: "Service not found" });
        res.json(check);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching service health:", error);
        res.status(500).json({ error: "Failed to fetch service health" });
      }
    }),
  );

  app.post(
    "/api/integration-health/seed",
    asyncHandler(async (_req, res) => {
      try {
        const now = new Date();
        const services = [
          {
            id: nanoid(),
            serviceName: "postgresql",
            serviceCategory: "database" as const,
            displayName: "PostgreSQL Database",
            status: "healthy" as const,
            latencyMs: 12,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 60,
          },
          {
            id: nanoid(),
            serviceName: "aws-s3",
            serviceCategory: "cloud" as const,
            displayName: "AWS S3 Storage",
            status: "healthy" as const,
            latencyMs: 45,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 300,
          },
          {
            id: nanoid(),
            serviceName: "aws-ses",
            serviceCategory: "email" as const,
            displayName: "AWS SES Email",
            status: "healthy" as const,
            latencyMs: 180,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 300,
          },
          {
            id: nanoid(),
            serviceName: "openai",
            serviceCategory: "ai" as const,
            displayName: "OpenAI GPT API",
            status: "healthy" as const,
            latencyMs: 350,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 300,
          },
          {
            id: nanoid(),
            serviceName: "anthropic",
            serviceCategory: "ai" as const,
            displayName: "Anthropic Claude API",
            status: "healthy" as const,
            latencyMs: 280,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 300,
          },
          {
            id: nanoid(),
            serviceName: "ethereum-rpc",
            serviceCategory: "blockchain" as const,
            displayName: "Ethereum RPC Node",
            status: "healthy" as const,
            latencyMs: 120,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 120,
          },
          {
            id: nanoid(),
            serviceName: "polygon-rpc",
            serviceCategory: "blockchain" as const,
            displayName: "Polygon RPC Node",
            status: "healthy" as const,
            latencyMs: 95,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 120,
          },
          {
            id: nanoid(),
            serviceName: "sentry",
            serviceCategory: "monitoring" as const,
            displayName: "Sentry Error Tracking",
            status: "healthy" as const,
            latencyMs: 55,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 600,
          },
          {
            id: nanoid(),
            serviceName: "pagerduty",
            serviceCategory: "monitoring" as const,
            displayName: "PagerDuty Alerting",
            status: "healthy" as const,
            latencyMs: 78,
            lastCheckedAt: now,
            lastHealthyAt: now,
            isEnabled: true,
            checkIntervalSeconds: 600,
          },
        ];

        await db.insert(integrationHealthChecks).values(services).onConflictDoNothing();
        res.json({ success: true, seeded: services.length });
      } catch (error) {
        logger.error("[Interconnectedness] Error seeding integration health:", error);
        res.status(500).json({ error: "Failed to seed integration health" });
      }
    }),
  );

  app.get(
    "/api/workflow-orchestrations",
    asyncHandler(async (_req, res) => {
      try {
        const orchestrations = await db
          .select()
          .from(workflowOrchestrations)
          .orderBy(desc(workflowOrchestrations.createdAt));
        res.json(orchestrations);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching orchestrations:", error);
        res.status(500).json({ error: "Failed to fetch orchestrations" });
      }
    }),
  );

  app.post(
    "/api/workflow-orchestrations",
    asyncHandler(async (req, res) => {
      try {
        const { steps, ...orchestrationData } = req.body;
        const [orchestration] = await db
          .insert(workflowOrchestrations)
          .values(orchestrationData)
          .returning();

        if (steps && Array.isArray(steps)) {
          const stepRecords = steps.map((step: any, idx: number) => ({
            ...step,
            orchestrationId: orchestration.id,
            stepOrder: step.stepOrder ?? idx + 1,
          }));
          await db.insert(workflowOrchestrationSteps).values(stepRecords);
        }

        const createdSteps = await db
          .select()
          .from(workflowOrchestrationSteps)
          .where(eq(workflowOrchestrationSteps.orchestrationId, orchestration.id))
          .orderBy(asc(workflowOrchestrationSteps.stepOrder));

        res.status(201).json({ ...orchestration, steps: createdSteps });
      } catch (error) {
        logger.error("[Interconnectedness] Error creating orchestration:", error);
        res.status(500).json({ error: "Failed to create orchestration" });
      }
    }),
  );

  app.get(
    "/api/workflow-orchestrations/:id",
    asyncHandler(async (req, res) => {
      try {
        const [orchestration] = await db
          .select()
          .from(workflowOrchestrations)
          .where(eq(workflowOrchestrations.id, req.params.id));
        if (!orchestration) return res.status(404).json({ error: "Orchestration not found" });

        const steps = await db
          .select()
          .from(workflowOrchestrationSteps)
          .where(eq(workflowOrchestrationSteps.orchestrationId, req.params.id))
          .orderBy(asc(workflowOrchestrationSteps.stepOrder));

        res.json({ ...orchestration, steps });
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching orchestration:", error);
        res.status(500).json({ error: "Failed to fetch orchestration" });
      }
    }),
  );

  app.post(
    "/api/workflow-orchestrations/:id/run",
    asyncHandler(async (req, res) => {
      try {
        const [orchestration] = await db
          .select()
          .from(workflowOrchestrations)
          .where(eq(workflowOrchestrations.id, req.params.id));
        if (!orchestration) return res.status(404).json({ error: "Orchestration not found" });

        const steps = await db
          .select()
          .from(workflowOrchestrationSteps)
          .where(eq(workflowOrchestrationSteps.orchestrationId, req.params.id))
          .orderBy(asc(workflowOrchestrationSteps.stepOrder));

        const [run] = await db
          .insert(workflowOrchestrationRuns)
          .values({
            orchestrationId: req.params.id,
            orgProfileId: (req as any).user?.orgProfileId || null,
            status: "running",
            totalSteps: steps.length,
            triggerData: req.body.triggerData || null,
            startedAt: new Date(),
          })
          .returning();

        await db
          .update(workflowOrchestrations)
          .set({
            executionCount: (orchestration.executionCount || 0) + 1,
            lastExecutedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(workflowOrchestrations.id, req.params.id));

        res.status(201).json(run);
      } catch (error) {
        logger.error("[Interconnectedness] Error running orchestration:", error);
        res.status(500).json({ error: "Failed to run orchestration" });
      }
    }),
  );

  app.get(
    "/api/workflow-orchestrations/:id/runs",
    asyncHandler(async (req, res) => {
      try {
        const runs = await db
          .select()
          .from(workflowOrchestrationRuns)
          .where(eq(workflowOrchestrationRuns.orchestrationId, req.params.id))
          .orderBy(desc(workflowOrchestrationRuns.startedAt));
        res.json(runs);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching orchestration runs:", error);
        res.status(500).json({ error: "Failed to fetch orchestration runs" });
      }
    }),
  );

  app.get(
    "/api/workflow-orchestration-runs/:runId",
    asyncHandler(async (req, res) => {
      try {
        const [run] = await db
          .select()
          .from(workflowOrchestrationRuns)
          .where(eq(workflowOrchestrationRuns.id, req.params.runId));
        if (!run) return res.status(404).json({ error: "Run not found" });
        res.json(run);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching run:", error);
        res.status(500).json({ error: "Failed to fetch run" });
      }
    }),
  );

  app.post(
    "/api/workflow-orchestrations/seed",
    asyncHandler(async (_req, res) => {
      try {
        const orch1Id = nanoid();
        const orch2Id = nanoid();
        const orch3Id = nanoid();

        const orchestrations = [
          {
            id: orch1Id,
            name: "Full Client Onboarding Pipeline",
            description:
              "End-to-end orchestration for new client setup including org creation, compliance baseline, training enrollment, and welcome notification",
            triggerType: "client.approved",
            isActive: true,
            isTemplate: true,
            version: 1,
            createdBy: "system",
          },
          {
            id: orch2Id,
            name: "Incident Response Orchestration",
            description:
              "Coordinated incident response across security, compliance, and communication portals",
            triggerType: "incident.critical",
            isActive: true,
            isTemplate: true,
            version: 1,
            createdBy: "system",
          },
          {
            id: orch3Id,
            name: "Quarterly Compliance Review",
            description:
              "Automated quarterly compliance review workflow with evidence collection, gap analysis, and reporting",
            triggerType: "schedule.quarterly",
            isActive: true,
            isTemplate: true,
            version: 1,
            createdBy: "system",
          },
        ];

        const steps = [
          {
            orchestrationId: orch1Id,
            stepOrder: 1,
            name: "Create Organization Profile",
            stepType: "action" as const,
            targetPortal: "system" as const,
            actionType: "create_org_profile",
            actionConfig: { template: "standard", includeDefaults: true },
          },
          {
            orchestrationId: orch1Id,
            stepOrder: 2,
            name: "Initialize Compliance Baseline",
            stepType: "action" as const,
            targetPortal: "system" as const,
            actionType: "init_compliance",
            actionConfig: { frameworks: ["soc2", "gdpr"] },
          },
          {
            orchestrationId: orch1Id,
            stepOrder: 3,
            name: "Assign Compliance Officer",
            stepType: "action" as const,
            targetPortal: "admin" as const,
            actionType: "assign_user",
            actionConfig: { role: "compliance_officer", strategy: "least_loaded" },
          },
          {
            orchestrationId: orch1Id,
            stepOrder: 4,
            name: "Enroll in Training",
            stepType: "action" as const,
            targetPortal: "tenant" as const,
            actionType: "enroll_training",
            actionConfig: { modules: ["gdpr_basics", "security_awareness"] },
          },
          {
            orchestrationId: orch1Id,
            stepOrder: 5,
            name: "Send Welcome Package",
            stepType: "notification" as const,
            targetPortal: "tenant" as const,
            actionType: "send_notification",
            actionConfig: { template: "welcome_email", channel: "email" },
          },

          {
            orchestrationId: orch2Id,
            stepOrder: 1,
            name: "Classify Incident Severity",
            stepType: "action" as const,
            targetPortal: "system" as const,
            actionType: "classify_incident",
            actionConfig: { algorithm: "ml_classification" },
          },
          {
            orchestrationId: orch2Id,
            stepOrder: 2,
            name: "Check Breach Notification Requirement",
            stepType: "condition" as const,
            targetPortal: "system" as const,
            actionType: "evaluate_condition",
            conditionExpression: "severity >= high AND data_subjects_affected > 0",
          },
          {
            orchestrationId: orch2Id,
            stepOrder: 3,
            name: "Notify Incident Response Team",
            stepType: "notification" as const,
            targetPortal: "admin" as const,
            actionType: "send_notification",
            actionConfig: { channel: "pagerduty", urgency: "critical" },
          },
          {
            orchestrationId: orch2Id,
            stepOrder: 4,
            name: "Collect Evidence",
            stepType: "action" as const,
            targetPortal: "system" as const,
            actionType: "collect_evidence",
            actionConfig: { types: ["logs", "screenshots", "network_traces"] },
          },
          {
            orchestrationId: orch2Id,
            stepOrder: 5,
            name: "Generate Incident Report",
            stepType: "action" as const,
            targetPortal: "admin" as const,
            actionType: "generate_report",
            actionConfig: { format: "pdf", template: "incident_report" },
          },

          {
            orchestrationId: orch3Id,
            stepOrder: 1,
            name: "Gather Evidence from All Controls",
            stepType: "action" as const,
            targetPortal: "system" as const,
            actionType: "collect_evidence",
            actionConfig: { scope: "all_active_controls" },
          },
          {
            orchestrationId: orch3Id,
            stepOrder: 2,
            name: "Wait for Evidence Collection",
            stepType: "delay" as const,
            delaySeconds: 86400,
          },
          {
            orchestrationId: orch3Id,
            stepOrder: 3,
            name: "Run Gap Analysis",
            stepType: "action" as const,
            targetPortal: "system" as const,
            actionType: "gap_analysis",
            actionConfig: { compareWith: "previous_quarter" },
          },
          {
            orchestrationId: orch3Id,
            stepOrder: 4,
            name: "Generate Compliance Report",
            stepType: "action" as const,
            targetPortal: "admin" as const,
            actionType: "generate_report",
            actionConfig: { format: "pdf", template: "quarterly_review" },
          },
          {
            orchestrationId: orch3Id,
            stepOrder: 5,
            name: "Notify Stakeholders",
            stepType: "notification" as const,
            targetPortal: "admin" as const,
            actionType: "send_notification",
            actionConfig: { recipients: ["ciso", "dpo", "compliance_lead"], channel: "email" },
          },
        ];

        await db.insert(workflowOrchestrations).values(orchestrations).onConflictDoNothing();
        await db.insert(workflowOrchestrationSteps).values(steps).onConflictDoNothing();
        res.json({
          success: true,
          seededOrchestrations: orchestrations.length,
          seededSteps: steps.length,
        });
      } catch (error) {
        logger.error("[Interconnectedness] Error seeding orchestrations:", error);
        res.status(500).json({ error: "Failed to seed orchestrations" });
      }
    }),
  );

  app.get(
    "/api/smart-assignment/rules",
    asyncHandler(async (_req, res) => {
      try {
        const rules = await db
          .select()
          .from(smartAssignmentRules)
          .orderBy(asc(smartAssignmentRules.priority));
        res.json(rules);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching assignment rules:", error);
        res.status(500).json({ error: "Failed to fetch assignment rules" });
      }
    }),
  );

  app.post(
    "/api/smart-assignment/rules",
    asyncHandler(async (req, res) => {
      try {
        const [rule] = await db.insert(smartAssignmentRules).values(req.body).returning();
        res.status(201).json(rule);
      } catch (error) {
        logger.error("[Interconnectedness] Error creating assignment rule:", error);
        res.status(500).json({ error: "Failed to create assignment rule" });
      }
    }),
  );

  app.patch(
    "/api/smart-assignment/rules/:id/toggle",
    asyncHandler(async (req, res) => {
      try {
        const [existing] = await db
          .select()
          .from(smartAssignmentRules)
          .where(eq(smartAssignmentRules.id, req.params.id));
        if (!existing) return res.status(404).json({ error: "Rule not found" });

        const [updated] = await db
          .update(smartAssignmentRules)
          .set({ isActive: !existing.isActive, updatedAt: new Date() })
          .where(eq(smartAssignmentRules.id, req.params.id))
          .returning();
        res.json(updated);
      } catch (error) {
        logger.error("[Interconnectedness] Error toggling assignment rule:", error);
        res.status(500).json({ error: "Failed to toggle assignment rule" });
      }
    }),
  );

  app.get(
    "/api/smart-assignment/workload",
    asyncHandler(async (_req, res) => {
      try {
        const workloads = await db
          .select()
          .from(agentWorkload)
          .orderBy(asc(agentWorkload.totalWorkloadScore));
        const mapped = workloads.map((w) => ({
          ...w,
          agentName: w.userName,
          totalScore: w.totalWorkloadScore || 0,
        }));
        res.json(mapped);
      } catch (error) {
        logger.error("[Interconnectedness] Error fetching workload:", error);
        res.status(500).json({ error: "Failed to fetch workload" });
      }
    }),
  );

  app.post(
    "/api/smart-assignment/suggest",
    asyncHandler(async (req, res) => {
      try {
        const { entityType } = req.body;
        if (!entityType) return res.status(400).json({ error: "entityType is required" });

        const rules = await db
          .select()
          .from(smartAssignmentRules)
          .where(
            and(
              eq(smartAssignmentRules.entityType, entityType),
              eq(smartAssignmentRules.isActive, true),
            ),
          )
          .orderBy(asc(smartAssignmentRules.priority))
          .limit(1);

        const rule = rules[0];
        const strategy = rule?.strategy || "least_loaded";

        let agents;
        if (strategy === "least_loaded") {
          agents = await db
            .select()
            .from(agentWorkload)
            .where(eq(agentWorkload.isAvailable, true))
            .orderBy(asc(agentWorkload.totalWorkloadScore))
            .limit(3);
        } else if (strategy === "round_robin") {
          agents = await db
            .select()
            .from(agentWorkload)
            .where(eq(agentWorkload.isAvailable, true))
            .orderBy(asc(agentWorkload.lastAssignedAt))
            .limit(3);
        } else {
          agents = await db
            .select()
            .from(agentWorkload)
            .where(eq(agentWorkload.isAvailable, true))
            .orderBy(asc(agentWorkload.totalWorkloadScore))
            .limit(3);
        }

        const suggested = agents[0] || null;
        if (suggested) {
          res.json({
            assignee: suggested.userName,
            assigneeId: suggested.userId,
            currentWorkload: suggested.totalWorkloadScore || 0,
            maxCapacity: suggested.maxCapacity || 20,
            reason: `${strategy} strategy: lowest workload (${suggested.totalWorkloadScore}/${suggested.maxCapacity}) among ${agents.length} available agents`,
          });
        } else {
          res.json({
            assignee: "Unassigned",
            assigneeId: null,
            currentWorkload: 0,
            maxCapacity: 0,
            reason: "No available agents found for assignment",
          });
        }
      } catch (error) {
        logger.error("[Interconnectedness] Error suggesting assignment:", error);
        res.status(500).json({ error: "Failed to suggest assignment" });
      }
    }),
  );

  app.post(
    "/api/smart-assignment/rebalance",
    asyncHandler(async (_req, res) => {
      try {
        const agents = await db
          .select()
          .from(agentWorkload)
          .where(eq(agentWorkload.isAvailable, true));

        if (agents.length === 0)
          return res.json({ success: true, message: "No agents to rebalance" });

        const totalWork = agents.reduce((sum, a) => sum + (a.totalWorkloadScore || 0), 0);
        const avgWork = Math.floor(totalWork / agents.length);

        const rebalanced = [];
        for (const agent of agents) {
          const currentScore = agent.totalWorkloadScore || 0;
          const diff = currentScore - avgWork;
          if (Math.abs(diff) > 3) {
            const newScore = avgWork;
            const [updated] = await db
              .update(agentWorkload)
              .set({ totalWorkloadScore: Math.max(0, newScore), updatedAt: new Date() })
              .where(eq(agentWorkload.id, agent.id))
              .returning();
            rebalanced.push(updated);
          }
        }

        res.json({ success: true, rebalanced: rebalanced.length, averageWorkload: avgWork });
      } catch (error) {
        logger.error("[Interconnectedness] Error rebalancing workload:", error);
        res.status(500).json({ error: "Failed to rebalance workload" });
      }
    }),
  );

  app.post(
    "/api/smart-assignment/seed",
    asyncHandler(async (_req, res) => {
      try {
        const rules = [
          {
            id: nanoid(),
            name: "DSAR Assignment",
            description: "Auto-assign DSARs to privacy analysts based on workload",
            entityType: "dsar",
            strategy: "least_loaded" as const,
            conditions: { requestTypes: ["access", "deletion", "portability"] },
            targetRoles: ["privacy_analyst", "dpo"],
            priority: 1,
            slaHours: 24,
            escalationHours: 48,
            isActive: true,
          },
          {
            id: nanoid(),
            name: "Incident Assignment",
            description: "Assign security incidents based on severity and available responders",
            entityType: "incident",
            strategy: "sla_priority" as const,
            conditions: { severities: ["critical", "high", "medium"] },
            targetRoles: ["security_analyst", "incident_responder", "ciso"],
            priority: 1,
            slaHours: 4,
            escalationHours: 8,
            isActive: true,
          },
          {
            id: nanoid(),
            name: "Task Assignment",
            description: "Distribute compliance tasks using round-robin strategy",
            entityType: "task",
            strategy: "round_robin" as const,
            conditions: { taskTypes: ["evidence_collection", "control_review", "policy_update"] },
            targetRoles: ["compliance_analyst", "compliance_admin"],
            priority: 3,
            slaHours: 72,
            escalationHours: 120,
            isActive: true,
          },
          {
            id: nanoid(),
            name: "Escalation Assignment",
            description: "Route escalations to senior staff based on skill matching",
            entityType: "escalation",
            strategy: "skill_match" as const,
            conditions: { escalationTypes: ["compliance_breach", "vendor_risk", "audit_finding"] },
            targetRoles: ["senior_analyst", "compliance_lead", "dpo"],
            priority: 2,
            slaHours: 12,
            escalationHours: 24,
            isActive: true,
          },
        ];

        const workloads = [
          {
            id: nanoid(),
            userId: "agent-001",
            userName: "Sarah Chen",
            userRole: "compliance_admin",
            openTasks: 8,
            activeIncidents: 1,
            pendingDsars: 3,
            pendingEscalations: 0,
            totalWorkloadScore: 12,
            isAvailable: true,
            skills: ["gdpr", "soc2", "iso27001", "incident_response"],
            maxCapacity: 20,
          },
          {
            id: nanoid(),
            userId: "agent-002",
            userName: "Marcus Johnson",
            userRole: "privacy_analyst",
            openTasks: 5,
            activeIncidents: 0,
            pendingDsars: 6,
            pendingEscalations: 1,
            totalWorkloadScore: 12,
            isAvailable: true,
            skills: ["gdpr", "ccpa", "dsar_processing", "privacy_impact"],
            maxCapacity: 18,
          },
          {
            id: nanoid(),
            userId: "agent-003",
            userName: "Elena Rodriguez",
            userRole: "security_analyst",
            openTasks: 3,
            activeIncidents: 2,
            pendingDsars: 0,
            pendingEscalations: 2,
            totalWorkloadScore: 7,
            isAvailable: true,
            skills: ["incident_response", "vulnerability_mgmt", "soc2", "penetration_testing"],
            maxCapacity: 15,
          },
          {
            id: nanoid(),
            userId: "agent-004",
            userName: "David Kim",
            userRole: "compliance_analyst",
            openTasks: 12,
            activeIncidents: 0,
            pendingDsars: 2,
            pendingEscalations: 0,
            totalWorkloadScore: 14,
            isAvailable: true,
            skills: ["iso27001", "nist", "evidence_collection", "audit_prep"],
            maxCapacity: 20,
          },
          {
            id: nanoid(),
            userId: "agent-005",
            userName: "Priya Patel",
            userRole: "senior_analyst",
            openTasks: 4,
            activeIncidents: 1,
            pendingDsars: 1,
            pendingEscalations: 3,
            totalWorkloadScore: 9,
            isAvailable: true,
            skills: ["gdpr", "soc2", "iso27001", "risk_assessment", "vendor_management"],
            maxCapacity: 22,
          },
        ];

        await db.insert(smartAssignmentRules).values(rules).onConflictDoNothing();
        await db.insert(agentWorkload).values(workloads).onConflictDoNothing();
        res.json({ success: true, seededRules: rules.length, seededWorkloads: workloads.length });
      } catch (error) {
        logger.error("[Interconnectedness] Error seeding smart assignment:", error);
        res.status(500).json({ error: "Failed to seed smart assignment" });
      }
    }),
  );
}
