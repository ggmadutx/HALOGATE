import type { Express, Request, Response } from "express";
import { db } from "../db";
import {
  isAuthenticated,
  requireRole,
  requirePlatformRole,
  validateBody,
} from "./shared/middleware";
import { requirePermission } from "../middleware/rbacMiddleware";
import {
  aiAgents,
  aiAgentControlMappings,
  aiAgentAuditEvents,
  insertAiAgentSchema,
  insertAiAgentControlMappingSchema,
  insertAiAgentAuditEventSchema,
  incidents,
  aiOutputValidations,
} from "@shared/schema";
import { eq, and, desc, count, sql, gte } from "drizzle-orm";
import { logger } from "../logger";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { asyncHandler } from "../asyncHandler";
import { GOVERNANCE_ROLES } from "../middleware/aiGovernanceGuard";

export function registerAiAgentGovernanceRoutes(app: Express): void {
  logger.info("[Routes] Registering AI Agent Governance routes");

  // =====================================================
  // AI Agents Registry Routes
  // =====================================================

  app.get(
    "/api/ai-agent-governance/agents",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const agents = await db
          .select()
          .from(aiAgents)
          .where(eq(aiAgents.orgProfileId, orgProfileId));

        const user = req.user as any;
        const role = user?.role || "viewer";

        // Filter list for non-governance roles
        if (!GOVERNANCE_ROLES.includes(role)) {
          const filteredAgents = agents.filter((agent) => {
            const isHighRisk = agent.riskLevel === "high" || agent.riskLevel === "critical";
            const isPrivileged = agent.accessScope === "full_system";
            const isBaseline = !isHighRisk && !isPrivileged;

            // Baseline agents are visible by default; high-risk/privileged require active status
            return isBaseline || agent.status === "active";
          });
          return res.json(filteredAgents);
        }

        res.json(agents);
      } catch (error) {
        logger.error("Error fetching AI agents:", error);
        res.status(500).json({ error: "Failed to fetch AI agents" });
      }
    },
  );

  app.get(
    "/api/ai-agent-governance/agents/:id",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const [agent] = await db
          .select()
          .from(aiAgents)
          .where(and(eq(aiAgents.id, id), eq(aiAgents.orgProfileId, orgProfileId)));
        if (!agent) {
          return res.status(404).json({ error: "AI agent not found" });
        }

        const user = req.user as any;
        const role = user?.role || "viewer";

        // Enforce Hard Block for high-risk/privileged agents
        if (!GOVERNANCE_ROLES.includes(role)) {
          const isHighRisk = agent.riskLevel === "high" || agent.riskLevel === "critical";
          const isPrivileged = agent.accessScope === "full_system";

          if ((isHighRisk || isPrivileged) && agent.status !== "active") {
            logger.warn(
              `[AgentGovernance] Hard Block - User: ${user.id} Role: ${role} Agent: ${id} Status: ${agent.status}`,
            );
            return res.status(403).json({
              error: "AI_AGENT_UNAPPROVED",
              message:
                "This high-risk or privileged AI agent is currently under review or inactive. Access is restricted to compliance administrators.",
              status: agent.status,
            });
          }
        }

        res.json(agent);
      } catch (error) {
        logger.error("Error fetching AI agent:", error);
        res.status(500).json({ error: "Failed to fetch AI agent" });
      }
    },
  );

  app.post(
    "/api/ai-agent-governance/agents",
    isAuthenticated,
    requirePermission("logic_traces"),
    validateBody(insertAiAgentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { orgProfileId: _discard, ...safeBody } = req.body;
        const [agent] = await db
          .insert(aiAgents)
          .values({ ...safeBody, orgProfileId })
          .returning();
        res.status(201).json(agent);
      } catch (error) {
        logger.error("Error creating AI agent:", error);
        res.status(500).json({ error: "Failed to create AI agent" });
      }
    }),
  );

  app.patch(
    "/api/ai-agent-governance/agents/:id",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { orgProfileId: _discard, id: _discardId, ...safeBody } = req.body;
        const [updated] = await db
          .update(aiAgents)
          .set({ ...safeBody, updatedAt: new Date() })
          .where(and(eq(aiAgents.id, id), eq(aiAgents.orgProfileId, orgProfileId)))
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "AI agent not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating AI agent:", error);
        res.status(500).json({ error: "Failed to update AI agent" });
      }
    },
  );

  app.delete(
    "/api/ai-agent-governance/agents/:id",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const [deleted] = await db
          .delete(aiAgents)
          .where(and(eq(aiAgents.id, id), eq(aiAgents.orgProfileId, orgProfileId)))
          .returning();
        if (!deleted) {
          return res.status(404).json({ error: "AI agent not found" });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting AI agent:", error);
        res.status(500).json({ error: "Failed to delete AI agent" });
      }
    },
  );

  // =====================================================
  // Control Mappings Routes
  // =====================================================

  app.get(
    "/api/ai-agent-governance/control-mappings",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const agentId = req.query.agentId as string;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const conditions = [eq(aiAgentControlMappings.orgProfileId, orgProfileId)];
        if (agentId) {
          conditions.push(eq(aiAgentControlMappings.agentId, agentId));
        }
        const mappings = await db
          .select()
          .from(aiAgentControlMappings)
          .where(and(...conditions));
        res.json(mappings);
      } catch (error) {
        logger.error("Error fetching control mappings:", error);
        res.status(500).json({ error: "Failed to fetch control mappings" });
      }
    },
  );

  app.post(
    "/api/ai-agent-governance/control-mappings",
    isAuthenticated,
    requirePermission("logic_traces"),
    validateBody(insertAiAgentControlMappingSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { orgProfileId: _discard, ...safeBody } = req.body;
        const [mapping] = await db
          .insert(aiAgentControlMappings)
          .values({ ...safeBody, orgProfileId })
          .returning();
        res.status(201).json(mapping);
      } catch (error) {
        logger.error("Error creating control mapping:", error);
        res.status(500).json({ error: "Failed to create control mapping" });
      }
    }),
  );

  app.patch(
    "/api/ai-agent-governance/control-mappings/:id",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { orgProfileId: _discard, id: _discardId, ...safeBody } = req.body;
        const [updated] = await db
          .update(aiAgentControlMappings)
          .set(safeBody)
          .where(
            and(
              eq(aiAgentControlMappings.id, id),
              eq(aiAgentControlMappings.orgProfileId, orgProfileId),
            ),
          )
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "Control mapping not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating control mapping:", error);
        res.status(500).json({ error: "Failed to update control mapping" });
      }
    },
  );

  // =====================================================
  // Audit Events Routes
  // =====================================================

  app.get(
    "/api/ai-agent-governance/audit-events",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const agentId = req.query.agentId as string;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const conditions = [eq(aiAgentAuditEvents.orgProfileId, orgProfileId)];
        if (agentId) {
          conditions.push(eq(aiAgentAuditEvents.agentId, agentId));
        }
        const events = await db
          .select()
          .from(aiAgentAuditEvents)
          .where(and(...conditions))
          .orderBy(desc(aiAgentAuditEvents.timestamp));
        res.json(events);
      } catch (error) {
        logger.error("Error fetching audit events:", error);
        res.status(500).json({ error: "Failed to fetch audit events" });
      }
    },
  );

  app.post(
    "/api/ai-agent-governance/audit-events",
    isAuthenticated,
    requirePermission("logic_traces"),
    validateBody(insertAiAgentAuditEventSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const { orgProfileId: _discard, ...safeBody } = req.body;
        const [event] = await db
          .insert(aiAgentAuditEvents)
          .values({ ...safeBody, orgProfileId })
          .returning();
        res.status(201).json(event);
      } catch (error) {
        logger.error("Error creating audit event:", error);
        res.status(500).json({ error: "Failed to create audit event" });
      }
    }),
  );

  app.patch(
    "/api/ai-agent-governance/audit-events/:id",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        const ALLOWED_REVIEW_STATUSES = ["pending", "reviewed", "flagged", "escalated"] as const;
        const { reviewStatus } = req.body;
        if (!reviewStatus || !ALLOWED_REVIEW_STATUSES.includes(reviewStatus)) {
          return res
            .status(400)
            .json({
              error: "Invalid reviewStatus. Must be: pending, reviewed, flagged, or escalated",
            });
        }
        const [updated] = await db
          .update(aiAgentAuditEvents)
          .set({ reviewStatus })
          .where(
            and(eq(aiAgentAuditEvents.id, id), eq(aiAgentAuditEvents.orgProfileId, orgProfileId)),
          )
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "Audit event not found" });
        }

        // Auto-create an incident when an audit event is escalated
        if (reviewStatus === "escalated") {
          const agentName = updated.agentId
            ? ((
                await db
                  .select({ name: aiAgents.name })
                  .from(aiAgents)
                  .where(eq(aiAgents.id, updated.agentId))
                  .limit(1)
              )[0]?.name ?? "Unknown Agent")
            : "Unknown Agent";
          const riskScore = updated.riskScore ?? 0;
          const severity =
            riskScore >= 80
              ? "critical"
              : riskScore >= 60
                ? "high"
                : riskScore >= 40
                  ? "medium"
                  : "low";
          await db.insert(incidents).values({
            orgProfileId,
            title: `AI Agent Escalation: ${agentName} — ${updated.eventType.replace(/_/g, " ")}`,
            description: `Escalated from AI Trust Dashboard.\n\nEvent: ${updated.description}\nRisk Score: ${riskScore}\nAgent: ${agentName}\nEvent ID: ${updated.id}`,
            severity,
            status: "open",
            affectedSystems: agentName,
          });
          logger.info(
            `[AIGovernance] Created incident for escalated audit event ${updated.id} (agent: ${agentName})`,
          );
        }

        res.json(updated);
      } catch (error) {
        logger.error("Error updating audit event:", error);
        res.status(500).json({ error: "Failed to update audit event" });
      }
    },
  );

  // =====================================================
  // Seed Data Route
  // =====================================================

  app.get(
    "/api/ai-agent-governance/seed",
    isAuthenticated,
    requirePermission("logic_traces"),
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const existingAgents = await db
          .select()
          .from(aiAgents)
          .where(eq(aiAgents.orgProfileId, orgProfileId));
        if (existingAgents.length > 0) {
          return res.json({ message: "Seed data already exists", agents: existingAgents.length });
        }

        const agentSeeds = [
          {
            orgProfileId,
            name: "Halo",
            description:
              "AI-powered assistant that helps compliance teams navigate control requirements, generate evidence, and map policies to frameworks. Provides real-time guidance during audits.",
            agentType: "copilot" as const,
            status: "active" as const,
            riskLevel: "medium" as const,
            accessScope: "department" as const,
            vendor: "OpenAI",
            version: "4.0",
            owner: "Compliance Team Lead",
            department: "Compliance",
            dataAccessDescription:
              "Accesses compliance documents, control libraries, policy templates, and audit evidence repositories",
            dataClassification: "confidential",
            capabilities: [
              "Policy analysis",
              "Control mapping",
              "Evidence generation",
              "Gap assessment",
              "Audit preparation",
            ],
            frameworksMapped: ["SOC 2", "ISO 27001", "GDPR", "ISO 42001", "EU AI Act"],
            controlsImplemented: 22,
            controlsTotal: 30,
            hostedRegion: "us-east-1",
            prohibitedJurisdictions: ["NG", "ZA"],
            sovereigntyComplianceStatus: "compliant" as const,
          },
          {
            orgProfileId,
            name: "DSAR Automation Agent",
            description:
              "Autonomous agent that processes Data Subject Access Requests end-to-end. Identifies, collects, and redacts personal data across systems while maintaining chain of custody.",
            agentType: "autonomous" as const,
            status: "active" as const,
            riskLevel: "high" as const,
            accessScope: "department" as const,
            vendor: "Internal",
            version: "2.1",
            owner: "Privacy Operations Manager",
            department: "Privacy",
            dataAccessDescription:
              "Accesses PII, customer records, HR data, marketing databases, and support ticket systems for data subject request fulfillment",
            dataClassification: "secret",
            capabilities: [
              "PII discovery",
              "Data collection",
              "Automated redaction",
              "Response generation",
              "Deadline tracking",
            ],
            frameworksMapped: ["GDPR", "CCPA", "HIPAA", "EU AI Act"],
            controlsImplemented: 24,
            controlsTotal: 32,
            hostedRegion: "eu-central-1",
            prohibitedJurisdictions: [],
            sovereigntyComplianceStatus: "compliant" as const,
          },
          {
            orgProfileId,
            name: "Document Classification Agent",
            description:
              "Rule-based agent that automatically classifies uploaded documents by sensitivity level, regulatory relevance, and retention requirements.",
            agentType: "rule_based" as const,
            status: "active" as const,
            riskLevel: "low" as const,
            accessScope: "function_specific" as const,
            vendor: "Anthropic Claude (Bedrock)",
            version: "3.2",
            owner: "Information Security Team",
            department: "Security",
            dataAccessDescription:
              "Accesses uploaded documents for classification. Read-only access to document metadata and content for labeling purposes",
            dataClassification: "internal",
            capabilities: [
              "Document scanning",
              "Sensitivity labeling",
              "Retention tagging",
              "Regulatory categorization",
            ],
            frameworksMapped: ["SOC 2", "ISO 27001", "ISO 42001"],
            controlsImplemented: 14,
            controlsTotal: 18,
            hostedRegion: "us-west-2",
            prohibitedJurisdictions: ["EU"],
            sovereigntyComplianceStatus: "warning" as const,
          },
          {
            orgProfileId,
            name: "Regulatory Intelligence Monitor",
            description:
              "Autonomous agent that continuously monitors regulatory feeds, government publications, and industry advisories to identify compliance-relevant changes and emerging requirements.",
            agentType: "autonomous" as const,
            status: "active" as const,
            riskLevel: "medium" as const,
            accessScope: "read_only" as const,
            vendor: "Anthropic",
            version: "1.5",
            owner: "Regulatory Affairs Director",
            department: "Legal",
            dataAccessDescription:
              "Accesses regulatory feeds, government publications, public enforcement actions, and industry advisory databases",
            dataClassification: "public",
            capabilities: [
              "Regulatory monitoring",
              "Impact analysis",
              "Change alerts",
              "Jurisdiction tracking",
              "Timeline forecasting",
            ],
            frameworksMapped: ["MiCA", "DORA", "GDPR", "EU AI Act"],
            controlsImplemented: 12,
            controlsTotal: 20,
            hostedRegion: "us-east-1",
            prohibitedJurisdictions: [],
            sovereigntyComplianceStatus: "compliant" as const,
          },
          {
            orgProfileId,
            name: "Smart Contract Security Scanner",
            description:
              "Autonomous security agent that analyzes smart contract code for vulnerabilities, compliance issues, and privacy risks. Performs static analysis and simulated execution testing.",
            agentType: "autonomous" as const,
            status: "active" as const,
            riskLevel: "critical" as const,
            accessScope: "function_specific" as const,
            vendor: "Internal",
            version: "1.0",
            owner: "Blockchain Security Lead",
            department: "Engineering",
            dataAccessDescription:
              "Accesses smart contract source code, bytecode, on-chain transaction data, and deployment configurations",
            dataClassification: "confidential",
            capabilities: [
              "Static analysis",
              "Vulnerability detection",
              "Gas optimization",
              "Compliance checking",
              "Reentrancy detection",
              "Access control validation",
            ],
            frameworksMapped: ["SOC 2", "NIST CSF", "ISO 42001", "EU AI Act"],
            controlsImplemented: 19,
            controlsTotal: 26,
            hostedRegion: "eu-west-1",
            prohibitedJurisdictions: ["NG"],
            sovereigntyComplianceStatus: "prohibited" as const,
          },
        ];

        const createdAgents = await db.insert(aiAgents).values(agentSeeds).returning();

        const controlMappingSeeds: Array<{
          orgProfileId: string;
          agentId: string;
          framework: string;
          controlId: string;
          controlTitle: string;
          traditionalRequirement: string;
          agentImplementation: string;
          implementationStatus: string;
          evidenceDescription: string;
          gap: string | null;
          priority: string;
        }> = [];

        const agentControlMappingData: Record<
          string,
          Array<{
            framework: string;
            controlId: string;
            controlTitle: string;
            traditionalRequirement: string;
            agentImplementation: string;
            implementationStatus: string;
            evidenceDescription: string;
            gap: string | null;
            priority: string;
          }>
        > = {
          Halo: [
            {
              framework: "ISO 42001",
              controlId: "A.4.2",
              controlTitle: "AI Policy",
              traditionalRequirement:
                "The organization shall establish an AI policy appropriate to its purpose that provides a framework for setting AI objectives",
              agentImplementation:
                "Agent operates under a documented AI policy defining scope, permitted use cases, and decision boundaries. Policy version-controlled and reviewed quarterly by compliance committee.",
              implementationStatus: "implemented",
              evidenceDescription:
                "AI policy document, version control history, quarterly review minutes",
              gap: null,
              priority: "high",
            },
            {
              framework: "ISO 42001",
              controlId: "A.6.2.6",
              controlTitle: "AI System Transparency & Explainability",
              traditionalRequirement:
                "Processes shall ensure that AI system outputs are explainable and that stakeholders are informed about AI involvement",
              agentImplementation:
                "All compliance recommendations include reasoning chain showing which controls, policies, and evidence sources drove the output. Human-readable explanations generated for each recommendation.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Recommendation logs with reasoning chains, explainability audit samples",
              gap: null,
              priority: "high",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 9",
              controlTitle: "Risk Management System",
              traditionalRequirement:
                "High-risk AI systems shall have a risk management system established, documented, and maintained as a continuous iterative process",
              agentImplementation:
                "Agent has documented risk assessment covering bias in recommendations, hallucination risks, and data quality dependencies. Risk register updated after each quarterly review.",
              implementationStatus: "implemented",
              evidenceDescription:
                "AI risk register, quarterly assessment reports, mitigation action tracker",
              gap: null,
              priority: "critical",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 13",
              controlTitle: "Transparency & Information to Deployers",
              traditionalRequirement:
                "High-risk AI systems shall be designed and developed to ensure their operation is sufficiently transparent to enable deployers to interpret and use the system's output appropriately",
              agentImplementation:
                "Dashboard displays trust score methodology, data sources accessed, and confidence levels for each recommendation. Users can drill into reasoning for any output.",
              implementationStatus: "partially_implemented",
              evidenceDescription:
                "Transparency documentation, user guide, UI screenshots showing explainability features",
              gap: "Confidence interval display not yet integrated into all recommendation types",
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.1",
              controlTitle: "Logical Access Controls",
              traditionalRequirement:
                "Logical access security measures to protect against unauthorized access",
              agentImplementation:
                "Agent uses scoped API tokens with 90-day rotation. Access limited to compliance document repositories only. OAuth 2.0 with least-privilege scopes.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Token rotation logs, OAuth scope configuration, access audit trail",
              gap: null,
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.3",
              controlTitle: "Role-Based Access and Segregation",
              traditionalRequirement:
                "Segregation of duties to prevent unauthorized or inappropriate access",
              agentImplementation:
                "Agent cannot approve its own recommendations. All generated outputs require human review before implementation. Dual-control gates for policy changes.",
              implementationStatus: "implemented",
              evidenceDescription: "Approval workflow logs, human-in-the-loop confirmation records",
              gap: null,
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC7.2",
              controlTitle: "System Monitoring",
              traditionalRequirement: "Monitoring of system components for anomalies",
              agentImplementation:
                "All agent decisions logged with reasoning chain. Anomaly detection on output patterns. Alert thresholds for unusual query volumes or data access patterns.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Decision logs with timestamps, anomaly detection dashboard, alert history",
              gap: null,
              priority: "medium",
            },
            {
              framework: "SOC 2",
              controlId: "CC8.1",
              controlTitle: "Change Management",
              traditionalRequirement:
                "Changes to infrastructure and software are authorized and managed",
              agentImplementation:
                "Model version pinned and tracked. Prompt templates version-controlled in Git. All updates go through change advisory board review.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Git commit history for prompt changes, model version registry, CAB meeting minutes",
              gap: null,
              priority: "medium",
            },
            {
              framework: "ISO 27001",
              controlId: "A.9.2.3",
              controlTitle: "Management of Privileged Access Rights",
              traditionalRequirement:
                "Allocation and use of privileged access rights shall be restricted and controlled",
              agentImplementation:
                "Agent operates with standard-level permissions. Elevated access for sensitive document retrieval requires just-in-time approval from compliance officer.",
              implementationStatus: "partially_implemented",
              evidenceDescription: "JIT access request logs, permission elevation audit trail",
              gap: "Need to implement automated JIT approval workflow for after-hours requests",
              priority: "high",
            },
          ],
          "DSAR Automation Agent": [
            {
              framework: "EU AI Act",
              controlId: "Art. 14",
              controlTitle: "Human Oversight",
              traditionalRequirement:
                "High-risk AI systems shall be designed and developed so they can be effectively overseen by natural persons during the period they are in use",
              agentImplementation:
                "All DSAR processing pauses at key decision points for privacy officer review. Erasure requests require explicit human approval before execution. Agent cannot override human decisions.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Human review gate logs, approval workflow records, override prevention audit trail",
              gap: null,
              priority: "critical",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 12",
              controlTitle: "Record-Keeping / Logging",
              traditionalRequirement:
                "High-risk AI systems shall technically allow for automatic recording of events (logs) over the lifetime of the system",
              agentImplementation:
                "Every DSAR processing step logged with full context: data sources queried, records found, redactions applied, decisions made, and human approvals received. Logs retained for 7 years.",
              implementationStatus: "implemented",
              evidenceDescription:
                "DSAR processing audit trail, log retention verification, compliance review records",
              gap: null,
              priority: "critical",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 10",
              controlTitle: "Data & Data Governance",
              traditionalRequirement:
                "High-risk AI systems using data for training shall be developed using training, validation and testing data sets that meet quality criteria",
              agentImplementation:
                "DSAR processing rules validated against test datasets covering all PII categories. Quarterly accuracy testing with synthetic data. Redaction patterns tested against known PII format libraries.",
              implementationStatus: "partially_implemented",
              evidenceDescription:
                "Test dataset documentation, accuracy metrics, quarterly validation reports",
              gap: "Automated regression testing for redaction accuracy still manual for edge cases",
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.1",
              controlTitle: "Logical Access Controls",
              traditionalRequirement:
                "Logical access security measures to protect against unauthorized access",
              agentImplementation:
                "Agent uses per-system service accounts with narrowly scoped permissions. Credential vault integration with automatic rotation every 30 days. All database access via read-only replicas where possible.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Service account inventory, credential rotation logs, database access audit trail",
              gap: null,
              priority: "critical",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.3",
              controlTitle: "Role-Based Access and Segregation",
              traditionalRequirement:
                "Segregation of duties to prevent unauthorized or inappropriate access",
              agentImplementation:
                "Agent can collect and compile data but cannot delete or modify source records. Final DSAR response package requires privacy officer approval before delivery.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Action boundary configuration, approval gate logs, response delivery confirmation",
              gap: null,
              priority: "critical",
            },
            {
              framework: "SOC 2",
              controlId: "CC7.2",
              controlTitle: "System Monitoring",
              traditionalRequirement: "Monitoring of system components for anomalies",
              agentImplementation:
                "Complete audit trail of every data access operation. Real-time monitoring for unusual data volume extraction. Automated alerts for access to high-sensitivity data categories.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Data access logs, volume threshold alerts, sensitivity-based alerting rules",
              gap: null,
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC8.1",
              controlTitle: "Change Management",
              traditionalRequirement:
                "Changes to infrastructure and software are authorized and managed",
              agentImplementation:
                "DSAR processing rules version-controlled. Redaction patterns reviewed quarterly. All logic changes require dual approval and regression testing.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Version control history, redaction pattern review records, test results",
              gap: null,
              priority: "high",
            },
            {
              framework: "ISO 27001",
              controlId: "A.9.2.3",
              controlTitle: "Management of Privileged Access Rights",
              traditionalRequirement:
                "Allocation and use of privileged access rights shall be restricted and controlled",
              agentImplementation:
                "PII access requires elevated privilege with time-bound session (max 4 hours). All privileged sessions recorded and reviewed weekly by privacy team.",
              implementationStatus: "implemented",
              evidenceDescription: "Privileged session logs, weekly review sign-off records",
              gap: null,
              priority: "critical",
            },
            {
              framework: "ISO 27001",
              controlId: "A.12.4.1",
              controlTitle: "Event Logging",
              traditionalRequirement:
                "Event logs recording user activities, exceptions, faults and information security events shall be produced and kept",
              agentImplementation:
                "Every DSAR processing step logged with full context: data sources queried, records found, redactions applied, and response generated. Logs retained for 7 years per regulatory requirements.",
              implementationStatus: "implemented",
              evidenceDescription:
                "DSAR processing audit trail, log retention policy, sample audit reports",
              gap: null,
              priority: "high",
            },
          ],
          "Document Classification Agent": [
            {
              framework: "ISO 42001",
              controlId: "A.6.2.4",
              controlTitle: "AI System Impact Assessment",
              traditionalRequirement:
                "The organization shall assess the impacts of the AI system on individuals, groups, and society",
              agentImplementation:
                "Impact assessment completed documenting classification accuracy rates, false positive/negative impact on document handling workflows, and potential bias in sensitivity labeling across document types.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Impact assessment document, bias analysis report, accuracy metrics by document category",
              gap: null,
              priority: "medium",
            },
            {
              framework: "ISO 42001",
              controlId: "A.7.3",
              controlTitle: "Data for AI Systems",
              traditionalRequirement:
                "The organization shall manage the data used in AI systems including data quality, provenance, and appropriate use",
              agentImplementation:
                "Classification training data sourced from verified document repositories with provenance tracking. Data quality checks run before retraining. Training data includes diverse document formats and languages.",
              implementationStatus: "partially_implemented",
              evidenceDescription:
                "Data provenance records, quality check logs, training data diversity report",
              gap: "Multi-language document support limited to English, German, and French",
              priority: "medium",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.1",
              controlTitle: "Logical Access Controls",
              traditionalRequirement:
                "Logical access security measures to protect against unauthorized access",
              agentImplementation:
                "Read-only access to document storage. Agent cannot modify, copy, or exfiltrate document content. Classification labels written to metadata only.",
              implementationStatus: "implemented",
              evidenceDescription:
                "IAM policy configuration, read-only permission verification, access logs",
              gap: null,
              priority: "medium",
            },
            {
              framework: "SOC 2",
              controlId: "CC7.2",
              controlTitle: "System Monitoring",
              traditionalRequirement: "Monitoring of system components for anomalies",
              agentImplementation:
                "Classification decisions logged with confidence scores. Low-confidence classifications flagged for human review. Processing volume monitored for anomalies.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Classification decision logs, confidence score reports, human review queue metrics",
              gap: null,
              priority: "medium",
            },
            {
              framework: "SOC 2",
              controlId: "CC8.1",
              controlTitle: "Change Management",
              traditionalRequirement:
                "Changes to infrastructure and software are authorized and managed",
              agentImplementation:
                "Classification rules maintained in version-controlled configuration. Rule updates require security team approval. Model retraining follows documented change procedure.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Rule version history, approval records, retraining documentation",
              gap: null,
              priority: "low",
            },
            {
              framework: "ISO 27001",
              controlId: "A.12.4.1",
              controlTitle: "Event Logging",
              traditionalRequirement:
                "Event logs recording user activities, exceptions, faults and information security events shall be produced and kept",
              agentImplementation:
                "Complete audit trail of all classification decisions including document hash, assigned label, confidence score, and processing timestamp.",
              implementationStatus: "implemented",
              evidenceDescription: "Classification audit log, daily processing summary reports",
              gap: null,
              priority: "medium",
            },
          ],
          "Regulatory Intelligence Monitor": [
            {
              framework: "EU AI Act",
              controlId: "Art. 9",
              controlTitle: "Risk Management System",
              traditionalRequirement:
                "High-risk AI systems shall have a risk management system established, documented, and maintained as a continuous iterative process",
              agentImplementation:
                "Agent risk assessment covers false positive/negative alert rates, missed regulatory changes, and data source reliability. Risk mitigations include multi-source verification and human review for high-impact alerts.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Risk assessment document, false positive rate tracking, multi-source verification logs",
              gap: null,
              priority: "high",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 13",
              controlTitle: "Transparency & Information to Deployers",
              traditionalRequirement:
                "High-risk AI systems shall be designed and developed to ensure their operation is sufficiently transparent to enable deployers to interpret and use the system's output appropriately",
              agentImplementation:
                "Every regulatory alert includes source attribution, relevance scoring methodology, and confidence level. Users can trace any alert back to its original regulatory source document.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Alert format documentation showing source links, relevance scores, confidence levels",
              gap: null,
              priority: "medium",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.1",
              controlTitle: "Logical Access Controls",
              traditionalRequirement:
                "Logical access security measures to protect against unauthorized access",
              agentImplementation:
                "Read-only API access to public regulatory data sources. No access to internal systems or proprietary data. API keys scoped to public data endpoints only.",
              implementationStatus: "implemented",
              evidenceDescription: "API scope configuration, data source inventory, access logs",
              gap: null,
              priority: "low",
            },
            {
              framework: "SOC 2",
              controlId: "CC7.2",
              controlTitle: "System Monitoring",
              traditionalRequirement: "Monitoring of system components for anomalies",
              agentImplementation:
                "Alert generation logged with source attribution and relevance scoring. False positive rates tracked monthly. Alert fatigue monitoring with automatic threshold adjustment.",
              implementationStatus: "partially_implemented",
              evidenceDescription: "Alert generation logs, monthly false positive reports",
              gap: "Automated threshold adjustment not yet implemented - currently manual quarterly review",
              priority: "medium",
            },
            {
              framework: "SOC 2",
              controlId: "CC8.1",
              controlTitle: "Change Management",
              traditionalRequirement:
                "Changes to infrastructure and software are authorized and managed",
              agentImplementation:
                "Monitoring rules and data source configurations version-controlled. New regulatory feed additions require legal team sign-off. Model updates follow standard change management.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Configuration version history, legal approval records, change tickets",
              gap: null,
              priority: "medium",
            },
            {
              framework: "ISO 27001",
              controlId: "A.9.2.3",
              controlTitle: "Management of Privileged Access Rights",
              traditionalRequirement:
                "Allocation and use of privileged access rights shall be restricted and controlled",
              agentImplementation:
                "Agent operates with minimal read-only privileges. No elevated access required for public data monitoring. Service account reviewed quarterly.",
              implementationStatus: "implemented",
              evidenceDescription: "Service account privilege audit, quarterly review records",
              gap: null,
              priority: "low",
            },
            {
              framework: "ISO 27001",
              controlId: "A.12.4.1",
              controlTitle: "Event Logging",
              traditionalRequirement:
                "Event logs recording user activities, exceptions, faults and information security events shall be produced and kept",
              agentImplementation:
                "All regulatory change detections logged with source URL, detection timestamp, relevance score, and assigned jurisdiction. Alert delivery and acknowledgment tracked.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Detection event logs, alert delivery confirmations, acknowledgment records",
              gap: null,
              priority: "medium",
            },
          ],
          "Smart Contract Security Scanner": [
            {
              framework: "ISO 42001",
              controlId: "A.6.2.4",
              controlTitle: "AI System Impact Assessment",
              traditionalRequirement:
                "The organization shall assess the impacts of the AI system on individuals, groups, and society",
              agentImplementation:
                "Impact assessment documents scanner's role in smart contract security lifecycle. False negative analysis quantifies financial risk of missed vulnerabilities. Assessment updated after each major vulnerability class addition.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Impact assessment document, false negative rate analysis, vulnerability class coverage report",
              gap: null,
              priority: "critical",
            },
            {
              framework: "ISO 42001",
              controlId: "A.8.4",
              controlTitle: "AI System Testing",
              traditionalRequirement:
                "The organization shall test AI systems to verify they meet requirements and perform as intended",
              agentImplementation:
                "Scanner validated against curated test suite of 500+ known vulnerable contracts. Detection rates benchmarked against manual audit findings. Regression tests run on every rule update.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Test suite results, detection rate benchmarks, regression test reports",
              gap: null,
              priority: "high",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 15",
              controlTitle: "Accuracy, Robustness & Cybersecurity",
              traditionalRequirement:
                "High-risk AI systems shall be designed and developed to achieve an appropriate level of accuracy, robustness and cybersecurity throughout their lifecycle",
              agentImplementation:
                "Scanner accuracy tracked against known vulnerability benchmarks. Adversarial testing performed quarterly with obfuscated contract patterns. Scanner itself secured with dependency scanning and sandboxed execution.",
              implementationStatus: "partially_implemented",
              evidenceDescription:
                "Accuracy benchmarks, adversarial test results, dependency scan reports",
              gap: "Adversarial robustness testing for novel obfuscation patterns needs expansion",
              priority: "critical",
            },
            {
              framework: "EU AI Act",
              controlId: "Art. 12",
              controlTitle: "Record-Keeping / Logging",
              traditionalRequirement:
                "High-risk AI systems shall technically allow for automatic recording of events (logs) over the lifetime of the system",
              agentImplementation:
                "Complete scan history with contract addresses, vulnerability findings, severity ratings, remediation status, and false positive resolutions. All logs cryptographically hashed for tamper evidence.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Scan history database, cryptographic hash verification, log integrity audit reports",
              gap: null,
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.1",
              controlTitle: "Logical Access Controls",
              traditionalRequirement:
                "Logical access security measures to protect against unauthorized access",
              agentImplementation:
                "Agent accesses code repositories via deploy keys with read-only scope. On-chain data accessed via public RPC endpoints. No private key access or transaction signing capability.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Deploy key configuration, RPC endpoint access logs, permission boundary documentation",
              gap: null,
              priority: "critical",
            },
            {
              framework: "SOC 2",
              controlId: "CC6.3",
              controlTitle: "Role-Based Access and Segregation",
              traditionalRequirement:
                "Segregation of duties to prevent unauthorized or inappropriate access",
              agentImplementation:
                "Scanner can identify vulnerabilities but cannot deploy fixes or modify contracts. All findings require security team review and developer remediation through standard PR process.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Finding-to-fix workflow documentation, PR review records, separation of duties matrix",
              gap: null,
              priority: "critical",
            },
            {
              framework: "SOC 2",
              controlId: "CC7.2",
              controlTitle: "System Monitoring",
              traditionalRequirement: "Monitoring of system components for anomalies",
              agentImplementation:
                "Scan results logged with vulnerability severity, affected code locations, and recommended remediations. Critical findings trigger immediate Slack alerts. Scan frequency and coverage metrics tracked.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Scan result database, alert notification logs, coverage metrics dashboard",
              gap: null,
              priority: "high",
            },
            {
              framework: "SOC 2",
              controlId: "CC8.1",
              controlTitle: "Change Management",
              traditionalRequirement:
                "Changes to infrastructure and software are authorized and managed",
              agentImplementation:
                "Scanner rule definitions version-controlled. Vulnerability signature database updates reviewed before deployment. Detection engine updates follow release management process.",
              implementationStatus: "partially_implemented",
              evidenceDescription: "Rule version history, signature update review records",
              gap: "Automated regression testing for scanner rule updates still in development",
              priority: "high",
            },
            {
              framework: "ISO 27001",
              controlId: "A.9.2.3",
              controlTitle: "Management of Privileged Access Rights",
              traditionalRequirement:
                "Allocation and use of privileged access rights shall be restricted and controlled",
              agentImplementation:
                "No privileged access required - operates on read-only code and public chain data. Service account permissions audited monthly. No ability to execute or deploy contracts.",
              implementationStatus: "implemented",
              evidenceDescription: "Monthly permission audit logs, service account inventory",
              gap: null,
              priority: "high",
            },
            {
              framework: "ISO 27001",
              controlId: "A.12.4.1",
              controlTitle: "Event Logging",
              traditionalRequirement:
                "Event logs recording user activities, exceptions, faults and information security events shall be produced and kept",
              agentImplementation:
                "Full scan history with contract addresses, vulnerability findings, severity ratings, and remediation status. Audit trail meets SOC 2 evidence requirements for security testing.",
              implementationStatus: "implemented",
              evidenceDescription:
                "Scan history database, vulnerability tracking reports, remediation timeline records",
              gap: null,
              priority: "high",
            },
          ],
        };

        for (const agent of createdAgents) {
          const mappings = agentControlMappingData[agent.name];
          if (mappings) {
            for (const mapping of mappings) {
              controlMappingSeeds.push({
                orgProfileId,
                agentId: agent.id,
                ...mapping,
              });
            }
          }
        }

        if (controlMappingSeeds.length > 0) {
          await db.insert(aiAgentControlMappings).values(controlMappingSeeds);
        }

        const auditEventSeeds: Array<{
          orgProfileId: string;
          agentId: string;
          eventType: string;
          description: string;
          inputData: Record<string, unknown> | null;
          outputData: Record<string, unknown> | null;
          dataAccessed: string[];
          riskScore: number;
          accountableUser: string;
          reviewStatus: string;
        }> = [];

        const agentAuditData: Record<
          string,
          Array<{
            eventType: string;
            description: string;
            inputData: Record<string, unknown> | null;
            outputData: Record<string, unknown> | null;
            dataAccessed: string[];
            riskScore: number;
            accountableUser: string;
            reviewStatus: string;
          }>
        > = {
          Halo: [
            {
              eventType: "policy_analysis",
              description:
                "Analyzed Data Retention Policy v3.2 against SOC 2 CC6.5 requirements. Identified 3 gaps in data disposal procedures.",
              inputData: { policyId: "POL-2026-042", framework: "SOC 2", controlId: "CC6.5" },
              outputData: {
                gapsFound: 3,
                recommendations: [
                  "Add disposal verification step",
                  "Document retention exceptions",
                  "Update disposal timeline",
                ],
              },
              dataAccessed: ["Policy repository", "Control library", "Prior audit findings"],
              riskScore: 25,
              accountableUser: "Compliance Team Lead",
              reviewStatus: "approved",
            },
            {
              eventType: "evidence_generation",
              description:
                "Generated evidence package for SOC 2 Type II audit covering CC7.1-CC7.5 monitoring controls. Compiled 47 evidence artifacts.",
              inputData: {
                auditPeriod: "2025-Q4",
                controls: ["CC7.1", "CC7.2", "CC7.3", "CC7.4", "CC7.5"],
              },
              outputData: {
                artifactsGenerated: 47,
                coveragePercentage: 94,
                missingEvidence: ["CC7.4 - penetration test report"],
              },
              dataAccessed: [
                "Monitoring dashboards",
                "Alert configurations",
                "Incident response logs",
              ],
              riskScore: 15,
              accountableUser: "Compliance Team Lead",
              reviewStatus: "approved",
            },
            {
              eventType: "gap_assessment",
              description:
                "Performed gap assessment between current ISO 27001 controls and Annex A 2022 requirements. Identified 8 controls requiring updates.",
              inputData: { currentVersion: "ISO 27001:2013", targetVersion: "ISO 27001:2022" },
              outputData: { controlsReviewed: 93, gapsIdentified: 8, criticalGaps: 2 },
              dataAccessed: ["Control library", "Implementation records", "Risk register"],
              riskScore: 30,
              accountableUser: "Information Security Manager",
              reviewStatus: "pending",
            },
          ],
          "DSAR Automation Agent": [
            {
              eventType: "dsar_processing",
              description:
                "Processed DSAR-2026-0142 (access request). Collected personal data from 6 systems, applied 12 redactions for third-party PII, generated response package.",
              inputData: {
                dsarId: "DSAR-2026-0142",
                requestType: "access",
                dataSubject: "john.doe@example.com",
              },
              outputData: {
                systemsQueried: 6,
                recordsFound: 234,
                redactionsApplied: 12,
                responseSize: "4.2MB",
              },
              dataAccessed: [
                "CRM database",
                "HR system",
                "Marketing platform",
                "Support tickets",
                "Payment records",
                "Email archives",
              ],
              riskScore: 75,
              accountableUser: "Privacy Operations Manager",
              reviewStatus: "approved",
            },
            {
              eventType: "data_discovery",
              description:
                "Discovered unregistered PII storage in legacy analytics database during DSAR processing. Escalated to privacy team for data inventory update.",
              inputData: { discoveryContext: "DSAR-2026-0138", system: "Legacy Analytics DB" },
              outputData: {
                piiFieldsFound: 8,
                recordCount: 15420,
                recommendation: "Add to data inventory and assess retention requirements",
              },
              dataAccessed: ["Legacy analytics database", "Data inventory registry"],
              riskScore: 85,
              accountableUser: "Privacy Operations Manager",
              reviewStatus: "escalated",
            },
            {
              eventType: "dsar_processing",
              description:
                "Processed DSAR-2026-0155 (erasure request). Verified identity, confirmed no legal hold, executed deletion across 4 systems with cryptographic proof.",
              inputData: {
                dsarId: "DSAR-2026-0155",
                requestType: "erasure",
                dataSubject: "jane.smith@example.com",
              },
              outputData: {
                systemsProcessed: 4,
                recordsDeleted: 89,
                deletionCertificateId: "DEL-CERT-2026-0155",
                legalHoldCheck: "clear",
              },
              dataAccessed: ["CRM database", "Marketing platform", "Support tickets", "Analytics"],
              riskScore: 90,
              accountableUser: "Privacy Operations Manager",
              reviewStatus: "approved",
            },
            {
              eventType: "anomaly_detected",
              description:
                "Detected unusual data access volume during DSAR processing - 5x normal record retrieval rate. Paused processing and flagged for manual review.",
              inputData: {
                dsarId: "DSAR-2026-0160",
                anomalyType: "volume_spike",
                threshold: "500 records/minute",
                actual: "2,500 records/minute",
              },
              outputData: {
                action: "processing_paused",
                alertSent: true,
                resumeRequiresApproval: true,
              },
              dataAccessed: ["CRM database"],
              riskScore: 95,
              accountableUser: "Privacy Operations Manager",
              reviewStatus: "under_review",
            },
          ],
          "Document Classification Agent": [
            {
              eventType: "batch_classification",
              description:
                "Classified 342 documents uploaded during Q4 board meeting preparation. Assigned sensitivity labels: 12 Secret, 45 Confidential, 180 Internal, 105 Public.",
              inputData: {
                batchId: "BATCH-2026-Q4-BOARD",
                documentCount: 342,
                source: "Board preparation upload",
              },
              outputData: {
                secret: 12,
                confidential: 45,
                internal: 180,
                public: 105,
                lowConfidence: 8,
              },
              dataAccessed: ["Document storage", "Classification rules engine"],
              riskScore: 20,
              accountableUser: "Information Security Team",
              reviewStatus: "approved",
            },
            {
              eventType: "misclassification_alert",
              description:
                "Flagged potential misclassification: financial report containing employee SSNs was initially classified as 'Internal'. Reclassified to 'Secret' after PII detection pass.",
              inputData: {
                documentId: "DOC-2026-8834",
                originalLabel: "internal",
                detectedPii: ["SSN", "salary_data"],
              },
              outputData: {
                newLabel: "secret",
                confidence: 0.97,
                piiFieldsFound: 23,
                escalated: true,
              },
              dataAccessed: ["Document storage", "PII detection engine"],
              riskScore: 65,
              accountableUser: "Information Security Team",
              reviewStatus: "approved",
            },
            {
              eventType: "rule_update",
              description:
                "Updated classification rules to include new regulatory document category for MiCA compliance documents. Added 15 new classification patterns.",
              inputData: { ruleSetVersion: "3.2.1", newPatterns: 15, category: "MiCA regulatory" },
              outputData: { rulesTested: 15, testDocumentsProcessed: 200, accuracy: 0.96 },
              dataAccessed: ["Classification rules engine", "Test document repository"],
              riskScore: 10,
              accountableUser: "Information Security Team",
              reviewStatus: "approved",
            },
          ],
          "Regulatory Intelligence Monitor": [
            {
              eventType: "regulatory_change_detected",
              description:
                "Detected new GDPR enforcement guidance from EDPB on AI-powered processing. Impact assessment triggered for 3 AI systems.",
              inputData: {
                source: "EDPB Guidelines 02/2026",
                jurisdiction: "EU",
                regulation: "GDPR",
                relevanceScore: 0.92,
              },
              outputData: {
                impactedSystems: 3,
                actionItems: [
                  "Update DPIA for AI systems",
                  "Review consent mechanisms",
                  "Update privacy notices",
                ],
                deadline: "2026-06-01",
              },
              dataAccessed: ["EDPB RSS feed", "Regulatory database", "AI system inventory"],
              riskScore: 45,
              accountableUser: "Regulatory Affairs Director",
              reviewStatus: "acknowledged",
            },
            {
              eventType: "regulatory_change_detected",
              description:
                "Identified upcoming MiCA technical standards publication (RTS 2026/04). Mapped 12 new requirements to existing control framework.",
              inputData: {
                source: "EU Official Journal",
                jurisdiction: "EU",
                regulation: "MiCA",
                documentRef: "RTS 2026/04",
              },
              outputData: {
                newRequirements: 12,
                mappedToExisting: 8,
                gapRequirements: 4,
                complianceDeadline: "2026-09-30",
              },
              dataAccessed: ["EU Official Journal feed", "Control mapping database"],
              riskScore: 35,
              accountableUser: "Regulatory Affairs Director",
              reviewStatus: "pending",
            },
            {
              eventType: "enforcement_alert",
              description:
                "CNIL issued 2.1M EUR fine to financial services company for inadequate AI transparency. Relevance flagged due to similar AI deployment patterns.",
              inputData: {
                enforcer: "CNIL",
                fineAmount: "2,100,000 EUR",
                industry: "Financial Services",
                violation: "AI transparency",
              },
              outputData: {
                relevanceScore: 0.88,
                similarityFactors: [
                  "Autonomous AI agents",
                  "Financial data processing",
                  "Insufficient disclosure",
                ],
                recommendedActions: [
                  "Review AI disclosure notices",
                  "Audit decision explainability",
                ],
              },
              dataAccessed: ["CNIL enforcement database", "Industry alert feeds"],
              riskScore: 55,
              accountableUser: "Regulatory Affairs Director",
              reviewStatus: "acknowledged",
            },
          ],
          "Smart Contract Security Scanner": [
            {
              eventType: "security_scan",
              description:
                "Completed security scan of TokenVault.sol (v2.4). Found 1 critical reentrancy vulnerability, 2 high-severity gas optimization issues, and 4 informational findings.",
              inputData: {
                contractName: "TokenVault.sol",
                version: "2.4",
                linesOfCode: 847,
                scanType: "full",
              },
              outputData: {
                critical: 1,
                high: 2,
                medium: 0,
                low: 4,
                scanDuration: "12 seconds",
                finding: "Reentrancy in withdraw() function",
              },
              dataAccessed: ["Code repository", "Vulnerability signature database"],
              riskScore: 95,
              accountableUser: "Blockchain Security Lead",
              reviewStatus: "escalated",
            },
            {
              eventType: "compliance_check",
              description:
                "Verified PrivacyBridge.sol compliance with GDPR data minimization requirements. Contract stores only hashed identifiers on-chain, PII stored off-chain with encrypted references.",
              inputData: {
                contractName: "PrivacyBridge.sol",
                framework: "GDPR",
                checkType: "data_minimization",
              },
              outputData: {
                compliant: true,
                onChainDataTypes: ["keccak256 hashes", "timestamps", "transaction amounts"],
                piiExposure: "none",
                recommendation: "Maintain current architecture",
              },
              dataAccessed: ["Code repository", "GDPR compliance rules"],
              riskScore: 20,
              accountableUser: "Blockchain Security Lead",
              reviewStatus: "approved",
            },
            {
              eventType: "security_scan",
              description:
                "Continuous monitoring detected suspicious access pattern in GovernanceDAO.sol - unusual proxy upgrade call sequence. Flagged for immediate security review.",
              inputData: {
                contractAddress: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                anomalyType: "proxy_upgrade_pattern",
                detectionMethod: "behavioral_analysis",
              },
              outputData: {
                riskLevel: "critical",
                action: "immediate_alert",
                notified: ["Security team", "Smart contract devs"],
                blockExplorerLink: "https://etherscan.io/address/0x7a25...",
              },
              dataAccessed: [
                "On-chain transaction data",
                "Contract bytecode",
                "Historical call patterns",
              ],
              riskScore: 98,
              accountableUser: "Blockchain Security Lead",
              reviewStatus: "under_review",
            },
            {
              eventType: "access_review",
              description:
                "Quarterly access review completed for scanner service account. Confirmed read-only repository access, no deployment capabilities, RPC endpoint access within normal parameters.",
              inputData: {
                reviewPeriod: "2026-Q1",
                serviceAccount: "scanner-svc@internal",
                reviewType: "quarterly",
              },
              outputData: {
                permissionsVerified: true,
                excessPermissions: 0,
                lastUsed: "2026-02-09T14:30:00Z",
                recommendation: "No changes needed",
              },
              dataAccessed: ["IAM system", "Access logs"],
              riskScore: 5,
              accountableUser: "Blockchain Security Lead",
              reviewStatus: "approved",
            },
          ],
        };

        for (const agent of createdAgents) {
          const events = agentAuditData[agent.name];
          if (events) {
            for (const event of events) {
              auditEventSeeds.push({
                orgProfileId,
                agentId: agent.id,
                ...event,
              });
            }
          }
        }

        if (auditEventSeeds.length > 0) {
          await db.insert(aiAgentAuditEvents).values(auditEventSeeds);
        }

        res.json({
          message: "Seed data created successfully",
          agents: createdAgents.length,
          controlMappings: controlMappingSeeds.length,
          auditEvents: auditEventSeeds.length,
        });
      } catch (error) {
        logger.error("Error seeding AI agent governance data:", error);
        res.status(500).json({ error: "Failed to seed AI agent governance data" });
      }
    },
  );

  // =====================================================
  // Trust Dashboard Routes
  // =====================================================

  app.get(
    "/api/ai-agent-governance/trust-dashboard",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const agents = await db
          .select()
          .from(aiAgents)
          .where(eq(aiAgents.orgProfileId, orgProfileId));
        const controlMappings = await db
          .select()
          .from(aiAgentControlMappings)
          .where(eq(aiAgentControlMappings.orgProfileId, orgProfileId));
        const auditEvents = await db
          .select()
          .from(aiAgentAuditEvents)
          .where(eq(aiAgentAuditEvents.orgProfileId, orgProfileId))
          .orderBy(desc(aiAgentAuditEvents.timestamp))
          .limit(20);

        const statusCounts: Record<string, number> = {};
        const riskCounts: Record<string, number> = {};
        let totalControlsImplemented = 0;
        let totalControlsTotal = 0;
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        let agentsWithRecentAssessment = 0;
        let lowRiskCount = 0;

        for (const agent of agents) {
          const s = agent.status || "active";
          statusCounts[s] = (statusCounts[s] || 0) + 1;
          const r = agent.riskLevel || "medium";
          riskCounts[r] = (riskCounts[r] || 0) + 1;
          totalControlsImplemented += agent.controlsImplemented || 0;
          totalControlsTotal += agent.controlsTotal || 0;
          if (agent.lastAssessmentDate && new Date(agent.lastAssessmentDate) >= thirtyDaysAgo) {
            agentsWithRecentAssessment++;
          }
          if (r === "low") {
            lowRiskCount++;
          }
        }

        const frameworkCoverage: Record<string, { implemented: number; total: number }> = {};
        for (const mapping of controlMappings) {
          const fw = mapping.framework;
          if (!frameworkCoverage[fw]) {
            frameworkCoverage[fw] = { implemented: 0, total: 0 };
          }
          frameworkCoverage[fw].total++;
          if (mapping.implementationStatus === "implemented") {
            frameworkCoverage[fw].implemented++;
          }
        }

        const agentMap = new Map(agents.map((a) => [a.id, a]));

        const guardrailStatus = agents.map((agent) => {
          const agentMappings = controlMappings.filter((m) => m.agentId === agent.id);
          const implemented = agentMappings.filter(
            (m) => m.implementationStatus === "implemented",
          ).length;
          const hasGaps = agentMappings.some(
            (m) =>
              m.implementationStatus !== "implemented" &&
              m.implementationStatus !== "not_applicable",
          );
          return {
            agentId: agent.id,
            agentName: agent.name,
            status: agent.status || "active",
            riskLevel: agent.riskLevel || "medium",
            controlsImplemented: implemented,
            controlsTotal: agentMappings.length,
            hasGaps,
          };
        });

        const recentAuditEventsWithNames = auditEvents.map((e) => ({
          ...e,
          agentName: e.agentId ? agentMap.get(e.agentId)?.name || "Unknown" : "System",
        }));

        const totalAgents = agents.length;
        const controlCoverageScore =
          totalControlsTotal > 0 ? totalControlsImplemented / totalControlsTotal : 0;
        const recentAssessmentScore =
          totalAgents > 0 ? agentsWithRecentAssessment / totalAgents : 0;
        const lowRiskRatio = totalAgents > 0 ? lowRiskCount / totalAgents : 0;
        const trustScore = Math.round(
          (controlCoverageScore * 0.5 + recentAssessmentScore * 0.3 + lowRiskRatio * 0.2) * 100,
        );

        const pendingReviewCount = auditEvents.filter((e) => e.reviewStatus === "pending").length;
        const highRiskEventCount = auditEvents.filter((e) => (e.riskScore ?? 0) >= 70).length;

        // Validation summary — from existing aiOutputValidations table
        const thirtyDaysAgoTs = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const validationRows = await db
          .select({
            total: count(),
            passed: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'passed')`,
            warnings: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'warning')`,
            failed: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'failed')`,
            avgScore: sql<number>`coalesce(avg(${aiOutputValidations.overallScore}), 0)`,
            highHallucinationRisk: sql<number>`count(*) filter (where ${aiOutputValidations.hallucinationRisk} in ('high', 'medium'))`,
          })
          .from(aiOutputValidations)
          .where(
            and(
              eq(aiOutputValidations.orgProfileId, orgProfileId),
              gte(aiOutputValidations.createdAt, thirtyDaysAgoTs),
            ),
          );
        const vr = validationRows[0];
        const validationSummary = {
          total: Number(vr?.total ?? 0),
          passed: Number(vr?.passed ?? 0),
          warnings: Number(vr?.warnings ?? 0),
          failed: Number(vr?.failed ?? 0),
          avgScore: Math.round(Number(vr?.avgScore ?? 0)),
          highHallucinationRisk: Number(vr?.highHallucinationRisk ?? 0),
        };

        // Provider breakdown — derived from aiAgents.vendor (no extra query)
        const providerBreakdown: Array<{
          vendor: string;
          agentCount: number;
          riskLevels: Record<string, number>;
        }> = [];
        const vendorMap = new Map<
          string,
          { agentCount: number; riskLevels: Record<string, number> }
        >();
        for (const agent of agents) {
          const vendor = agent.vendor || "Unknown";
          if (!vendorMap.has(vendor)) vendorMap.set(vendor, { agentCount: 0, riskLevels: {} });
          const entry = vendorMap.get(vendor)!;
          entry.agentCount++;
          const risk = agent.riskLevel || "medium";
          entry.riskLevels[risk] = (entry.riskLevels[risk] || 0) + 1;
        }
        vendorMap.forEach((val, vendor) => providerBreakdown.push({ vendor, ...val }));
        providerBreakdown.sort((a, b) => b.agentCount - a.agentCount);

        res.json({
          trustScore,
          agentCount: totalAgents,
          statusCounts,
          riskCounts,
          controlCoverage: {
            implemented: totalControlsImplemented,
            total: totalControlsTotal,
            percentage:
              totalControlsTotal > 0
                ? Math.round((totalControlsImplemented / totalControlsTotal) * 100)
                : 0,
          },
          frameworkCoverage,
          recentAuditEvents: recentAuditEventsWithNames,
          guardrailStatus,
          pendingReviewCount,
          highRiskEventCount,
          validationSummary,
          providerBreakdown,
        });
      } catch (error) {
        logger.error("Error fetching trust dashboard:", error);
        res.status(500).json({ error: "Failed to fetch trust dashboard data" });
      }
    },
  );

  app.get(
    "/api/ai-agent-governance/trust-dashboard/global",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const allAgents = await db.select().from(aiAgents);
        const allMappings = await db.select().from(aiAgentControlMappings);
        const allEvents = await db
          .select()
          .from(aiAgentAuditEvents)
          .orderBy(desc(aiAgentAuditEvents.timestamp))
          .limit(20);

        const statusCounts: Record<string, number> = {};
        const riskCounts: Record<string, number> = {};
        let totalControlsImplemented = 0;
        let totalControlsTotal = 0;
        const orgSet = new Set<string>();
        const agentMap = new Map(allAgents.map((a) => [a.id, a]));

        for (const agent of allAgents) {
          orgSet.add(agent.orgProfileId);
          const s = agent.status || "active";
          statusCounts[s] = (statusCounts[s] || 0) + 1;
          const r = agent.riskLevel || "medium";
          riskCounts[r] = (riskCounts[r] || 0) + 1;
          totalControlsImplemented += agent.controlsImplemented || 0;
          totalControlsTotal += agent.controlsTotal || 0;
        }

        const frameworkCoverage: Record<string, { implemented: number; total: number }> = {};
        for (const mapping of allMappings) {
          const fw = mapping.framework;
          if (!frameworkCoverage[fw]) {
            frameworkCoverage[fw] = { implemented: 0, total: 0 };
          }
          frameworkCoverage[fw].total++;
          if (mapping.implementationStatus === "implemented") {
            frameworkCoverage[fw].implemented++;
          }
        }

        const guardrailStatus = allAgents.map((agent) => {
          const agentMappings = allMappings.filter((m) => m.agentId === agent.id);
          const implemented = agentMappings.filter(
            (m) => m.implementationStatus === "implemented",
          ).length;
          const hasGaps = agentMappings.some(
            (m) =>
              m.implementationStatus !== "implemented" &&
              m.implementationStatus !== "not_applicable",
          );
          return {
            agentId: agent.id,
            agentName: agent.name,
            status: agent.status || "active",
            riskLevel: agent.riskLevel || "medium",
            controlsImplemented: implemented,
            controlsTotal: agentMappings.length,
            hasGaps,
          };
        });

        const recentAuditEvents = allEvents.map((e) => ({
          ...e,
          agentName: e.agentId ? agentMap.get(e.agentId)?.name || "Unknown" : "System",
        }));

        const controlCoverageScore =
          totalControlsTotal > 0 ? totalControlsImplemented / totalControlsTotal : 0;
        const platformTrustScore = Math.round(controlCoverageScore * 100);

        res.json({
          platformTrustScore,
          trustScore: platformTrustScore,
          totalAgents: allAgents.length,
          agentCount: allAgents.length,
          totalOrganizations: orgSet.size,
          statusCounts,
          riskCounts,
          controlCoverage: {
            implemented: totalControlsImplemented,
            total: totalControlsTotal,
            percentage:
              totalControlsTotal > 0
                ? Math.round((totalControlsImplemented / totalControlsTotal) * 100)
                : 0,
          },
          frameworkCoverage,
          recentAuditEvents,
          guardrailStatus,
        });
      } catch (error) {
        logger.error("Error fetching global trust dashboard:", error);
        res.status(500).json({ error: "Failed to fetch global trust dashboard data" });
      }
    }),
  );

  app.get(
    "/api/ai-agent-governance/trust-dashboard/partner",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const agents = await db
          .select()
          .from(aiAgents)
          .where(eq(aiAgents.orgProfileId, orgProfileId));
        const controlMappings = await db
          .select()
          .from(aiAgentControlMappings)
          .where(eq(aiAgentControlMappings.orgProfileId, orgProfileId));
        const auditEvents = await db
          .select()
          .from(aiAgentAuditEvents)
          .where(eq(aiAgentAuditEvents.orgProfileId, orgProfileId))
          .orderBy(desc(aiAgentAuditEvents.timestamp))
          .limit(20);

        const agentMap = new Map(agents.map((a) => [a.id, a]));

        const statusCounts: Record<string, number> = {};
        const riskCounts: Record<string, number> = {};
        let totalControlsImplemented = 0;
        let totalControlsTotal = 0;
        let lowRiskCount = 0;

        for (const agent of agents) {
          const s = agent.status || "active";
          statusCounts[s] = (statusCounts[s] || 0) + 1;
          const r = agent.riskLevel || "medium";
          riskCounts[r] = (riskCounts[r] || 0) + 1;
          totalControlsImplemented += agent.controlsImplemented || 0;
          totalControlsTotal += agent.controlsTotal || 0;
          if (r === "low") lowRiskCount++;
        }

        const frameworkCoverage: Record<string, { implemented: number; total: number }> = {};
        for (const mapping of controlMappings) {
          const fw = mapping.framework;
          if (!frameworkCoverage[fw]) {
            frameworkCoverage[fw] = { implemented: 0, total: 0 };
          }
          frameworkCoverage[fw].total++;
          if (mapping.implementationStatus === "implemented") {
            frameworkCoverage[fw].implemented++;
          }
        }

        const guardrailStatus = agents.map((agent) => {
          const agentMappings = controlMappings.filter((m) => m.agentId === agent.id);
          const implemented = agentMappings.filter(
            (m) => m.implementationStatus === "implemented",
          ).length;
          const hasGaps = agentMappings.some(
            (m) =>
              m.implementationStatus !== "implemented" &&
              m.implementationStatus !== "not_applicable",
          );
          return {
            agentId: agent.id,
            agentName: agent.name,
            status: agent.status || "active",
            riskLevel: agent.riskLevel || "medium",
            controlsImplemented: implemented,
            controlsTotal: agentMappings.length,
            hasGaps,
          };
        });

        const recentAuditEvents = auditEvents.map((e) => ({
          ...e,
          agentName: e.agentId ? agentMap.get(e.agentId)?.name || "Unknown" : "System",
        }));

        const controlCoverageScore =
          totalControlsTotal > 0 ? totalControlsImplemented / totalControlsTotal : 0;
        const lowRiskRatio = agents.length > 0 ? lowRiskCount / agents.length : 0;
        const partnerTrustScore = Math.round(
          (controlCoverageScore * 0.6 + lowRiskRatio * 0.4) * 100,
        );

        res.json({
          partnerTrustScore,
          trustScore: partnerTrustScore,
          totalAgents: agents.length,
          agentCount: agents.length,
          clientOrganizations: 1,
          statusCounts,
          riskCounts,
          controlCoverage: {
            implemented: totalControlsImplemented,
            total: totalControlsTotal,
            percentage:
              totalControlsTotal > 0
                ? Math.round((totalControlsImplemented / totalControlsTotal) * 100)
                : 0,
          },
          frameworkCoverage,
          recentAuditEvents,
          guardrailStatus,
        });
      } catch (error) {
        logger.error("Error fetching partner trust dashboard:", error);
        res.status(500).json({ error: "Failed to fetch partner trust dashboard data" });
      }
    }),
  );
}
