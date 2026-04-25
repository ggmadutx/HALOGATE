import { Router, Request, Response } from "express";
import { db } from "../db";
import {
  ephiSystems,
  ocrAuditFindings,
  coveredEntityOnboarding,
  breachIncidents,
  phiTokenVault,
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { HIPAA_CONTROLS } from "../compliance-controls/us/hipaa";
import { PhiTokenizationService } from "../services/phiTokenizationService";
import { nanoid } from "nanoid";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";

const router = Router();

// Role check for PHI/ePHI sensitive endpoints
const requireHealthcareRole = requireRole(
  "admin",
  "compliance_officer",
  "dpo",
  "owner",
  "privacy_manager",
  "privacy_analyst",
);

function calculateRiskScore(system: {
  encryptionStatus: string;
  accessControlLevel: string;
  dataCategories: string[];
  auditLoggingEnabled: boolean;
  minimumNecessaryPolicy: boolean;
  disasterRecoveryTested: boolean;
  backupFrequency?: string | null;
}): number {
  let score = 100;

  // Encryption penalty
  if (system.encryptionStatus === "unencrypted") score -= 30;
  else if (system.encryptionStatus === "partial") score -= 15;

  // Access control penalty
  if (system.accessControlLevel === "minimal") score -= 25;
  else if (system.accessControlLevel === "moderate") score -= 10;

  // Tiered data sensitivity penalties
  // Tier 1: Specially protected under HIPAA and additional federal/state law
  // Includes: HIV/AIDS (§164.530(c)), Substance Abuse (42 CFR Part 2),
  //           Mental Health records, Genetic Data (GINA)
  const tier1Categories = ["HIV/AIDS", "Substance Abuse", "Mental Health", "Genetic Data"];

  // Tier 2: Core clinical data with high re-identification risk
  const tier2Categories = ["SSN", "Diagnoses", "Lab Results", "Medications"];

  const tier1Count = system.dataCategories.filter((c) => tier1Categories.includes(c)).length;
  const tier2Count = system.dataCategories.filter((c) => tier2Categories.includes(c)).length;

  // Tier 1: -10 per category, capped at -25 (three or more = full cap)
  const tier1Penalty = Math.min(25, tier1Count * 10);
  // Tier 2: -5 per category, capped at -15
  const tier2Penalty = Math.min(15, tier2Count * 5);
  score -= tier1Penalty + tier2Penalty;

  // Compound penalty: tier-1 data present AND unencrypted — double exposure
  if (tier1Count > 0 && system.encryptionStatus === "unencrypted") score -= 10;

  // Operational control penalties
  if (!system.auditLoggingEnabled) score -= 10;
  if (!system.minimumNecessaryPolicy) score -= 10;
  if (!system.disasterRecoveryTested) score -= 5;
  if (!system.backupFrequency || system.backupFrequency === "none") score -= 5;

  return Math.max(0, Math.min(100, score));
}

router.get(
  "/ephi-systems",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const systems = await db
        .select()
        .from(ephiSystems)
        .where(eq(ephiSystems.orgProfileId, orgProfileId))
        .orderBy(desc(ephiSystems.createdAt));

      res.json(systems);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch ePHI systems" });
    }
  }),
);

const ephiSystemBodySchema = z.object({
  name: z.string().min(1, "System name is required"),
  systemType: z.string().min(1, "System type is required"),
  description: z.string().optional(),
  dataCategories: z.array(z.string()).default([]),
  encryptionStatus: z.enum(["encrypted", "partial", "unencrypted"]).default("unencrypted"),
  encryptionMethod: z.string().optional(),
  accessControlLevel: z.enum(["strict", "moderate", "minimal"]).default("minimal"),
  location: z.string().optional(),
  owner: z.string().optional(),
  lastRiskAssessmentDate: z.string().optional(),
  nextRiskAssessmentDate: z.string().optional(),
  userCount: z.number().optional(),
  dataVolume: z.string().optional(),
  backupFrequency: z.string().optional(),
  disasterRecoveryTested: z.boolean().default(false),
  minimumNecessaryPolicy: z.boolean().default(false),
  auditLoggingEnabled: z.boolean().default(false),
  notes: z.string().optional(),
});

router.post(
  "/ephi-systems",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = ephiSystemBodySchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const data = parsed.data;
      const riskScore = calculateRiskScore(data);

      const [created] = await db
        .insert(ephiSystems)
        .values({
          ...data,
          orgProfileId,
          riskScore,
          status: "active",
        })
        .returning();

      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to create ePHI system" });
    }
  }),
);

router.patch(
  "/ephi-systems/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const id = parseInt(req.params.id);
      const existing = await db
        .select()
        .from(ephiSystems)
        .where(and(eq(ephiSystems.id, id), eq(ephiSystems.orgProfileId, orgProfileId)));
      if (existing.length === 0) return res.status(404).json({ error: "System not found" });

      const parsed = ephiSystemBodySchema.partial().safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const data = parsed.data;
      const merged = { ...existing[0], ...data };
      const riskScore = calculateRiskScore(merged as any);

      const [updated] = await db
        .update(ephiSystems)
        .set({ ...data, riskScore, updatedAt: new Date() })
        .where(and(eq(ephiSystems.id, id), eq(ephiSystems.orgProfileId, orgProfileId)))
        .returning();

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update ePHI system" });
    }
  }),
);

router.delete(
  "/ephi-systems/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const id = parseInt(req.params.id);
      const [deleted] = await db
        .delete(ephiSystems)
        .where(and(eq(ephiSystems.id, id), eq(ephiSystems.orgProfileId, orgProfileId)))
        .returning();

      if (!deleted) return res.status(404).json({ error: "System not found" });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete ePHI system" });
    }
  }),
);

const OCR_PROTOCOL_AREAS = [
  {
    id: "risk-analysis",
    title: "Risk Analysis",
    cfr: "164.308(a)(1)(ii)(A)",
    description:
      "Conduct an accurate and thorough assessment of the potential risks and vulnerabilities to the confidentiality, integrity, and availability of ePHI",
    questions: [
      "Has the organization conducted a comprehensive, enterprise-wide risk analysis?",
      "Does the risk analysis cover all ePHI — created, received, maintained, or transmitted?",
      "Have all reasonably anticipated threats been identified and documented?",
      "Is the risk analysis updated when significant changes occur to the environment?",
    ],
    evidenceRequired: [
      "Documented risk analysis methodology",
      "ePHI asset inventory with data flow diagrams",
      "Threat and vulnerability assessment results",
      "Risk ratings for each identified threat-vulnerability pair",
    ],
    checkFields: ["ephiSystemCount", "riskAssessmentDate", "dataFlowDiagramExists"],
  },
  {
    id: "risk-management",
    title: "Risk Management",
    cfr: "164.308(a)(1)(ii)(B)",
    description:
      "Implement security measures sufficient to reduce risks and vulnerabilities to a reasonable and appropriate level",
    questions: [
      "Are security measures implemented for each risk identified in the risk analysis?",
      "Is the risk management plan documented and reviewed periodically?",
      "Are corrective actions tracked to completion?",
    ],
    evidenceRequired: [
      "Risk management plan with prioritized actions",
      "Evidence of security measure implementation",
      "Corrective action tracking logs",
    ],
    checkFields: ["controlsImplemented", "remediationTracking"],
  },
  {
    id: "information-system-activity-review",
    title: "Information System Activity Review",
    cfr: "164.308(a)(1)(ii)(D)",
    description:
      "Implement procedures to regularly review records of information system activity — audit logs, access reports, and security incident tracking reports",
    questions: [
      "Are audit logs generated for all ePHI access and modifications?",
      "Are audit logs reviewed on a regular basis?",
      "Are anomalous activities investigated and documented?",
    ],
    evidenceRequired: [
      "Audit log review schedule and results",
      "Sample audit log reports",
      "Anomaly investigation records",
    ],
    checkFields: ["auditLoggingEnabled", "logReviewFrequency"],
  },
  {
    id: "access-management",
    title: "Access Management & Minimum Necessary",
    cfr: "164.308(a)(4) & 164.502(b)",
    description:
      "Implement policies and procedures for authorizing access to ePHI only when such access is appropriate based on user or recipient role",
    questions: [
      "Are access authorization policies based on role-based access controls?",
      "Is the minimum necessary standard applied to all ePHI access?",
      "Are access rights reviewed and updated regularly (at least annually)?",
      "Are terminated workforce members' access revoked promptly?",
    ],
    evidenceRequired: [
      "Access authorization policies",
      "Role-based access control matrix",
      "Periodic access review records",
      "Workforce termination access revocation logs",
    ],
    checkFields: ["accessControlLevel", "minimumNecessaryPolicy", "accessReviewDate"],
  },
  {
    id: "security-awareness-training",
    title: "Security Awareness & Training",
    cfr: "164.308(a)(5)",
    description:
      "Implement a security awareness and training program for all members of its workforce",
    questions: [
      "Do all workforce members receive HIPAA security awareness training?",
      "Is training conducted upon hire and at least annually thereafter?",
      "Does training cover phishing, password management, and ePHI handling?",
      "Are training completion records maintained?",
    ],
    evidenceRequired: [
      "Training program curriculum",
      "Training completion records with dates",
      "Training materials covering required topics",
      "Remedial training records for non-compliant staff",
    ],
    checkFields: ["trainingCompletionRate", "lastTrainingDate"],
  },
  {
    id: "contingency-planning",
    title: "Contingency Planning",
    cfr: "164.308(a)(7)",
    description:
      "Establish policies and procedures for responding to an emergency or other occurrence that damages systems containing ePHI",
    questions: [
      "Has a data backup plan been established and implemented?",
      "Has a disaster recovery plan been established?",
      "Has an emergency mode operation plan been established?",
      "Are contingency plans tested and revised periodically?",
    ],
    evidenceRequired: [
      "Data backup plan documentation",
      "Disaster recovery plan with RTO/RPO objectives",
      "Emergency mode operation procedures",
      "Contingency plan testing records",
    ],
    checkFields: ["backupFrequency", "disasterRecoveryTested", "lastContingencyTest"],
  },
  {
    id: "evaluation",
    title: "Evaluation",
    cfr: "164.308(a)(8)",
    description:
      "Perform a periodic technical and nontechnical evaluation to establish the extent to which security policies and procedures meet HIPAA requirements",
    questions: [
      "Are periodic evaluations performed (technical and non-technical)?",
      "Do evaluations assess compliance with the Security Rule requirements?",
      "Are evaluation findings documented and acted upon?",
      "Are evaluations triggered by environmental or operational changes?",
    ],
    evidenceRequired: [
      "Evaluation reports (internal or third-party)",
      "Gap analysis documentation",
      "Remediation plans resulting from evaluations",
    ],
    checkFields: ["lastEvaluationDate", "evaluationFindings"],
  },
];

router.get(
  "/ocr-protocol",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    res.json(OCR_PROTOCOL_AREAS);
  }),
);

router.post(
  "/ocr-audit-simulate",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const systems = await db
        .select()
        .from(ephiSystems)
        .where(eq(ephiSystems.orgProfileId, orgProfileId));

      const simulationRunId = `ocr-sim-${nanoid(10)}`;
      const findings: any[] = [];
      const now = new Date();

      const ephiCount = systems.length;
      const encryptedCount = systems.filter((s) => s.encryptionStatus === "encrypted").length;
      const auditLogCount = systems.filter((s) => s.auditLoggingEnabled).length;
      const minNecCount = systems.filter((s) => s.minimumNecessaryPolicy).length;
      const drTestedCount = systems.filter((s) => s.disasterRecoveryTested).length;
      const strictAccessCount = systems.filter((s) => s.accessControlLevel === "strict").length;
      const avgRiskScore =
        ephiCount > 0
          ? Math.round(systems.reduce((sum, s) => sum + (s.riskScore || 0), 0) / ephiCount)
          : 0;

      if (ephiCount === 0) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "risk-analysis",
          findingTitle: "No ePHI Systems Documented",
          findingDescription:
            "The organization has not documented any systems that create, receive, maintain, or transmit ePHI. An accurate ePHI inventory is the foundation of the HIPAA Security Rule risk analysis.",
          severity: "critical",
          cfrReference: "HIPAA-164.308.2 (Risk Analysis) — §164.308(a)(1)(ii)(A)",
          currentState: "No ePHI systems in inventory",
          requiredAction:
            "Document all systems that handle ePHI including EHR, billing, patient portals, mobile apps, and analytics platforms",
          remediationSteps:
            "1. Identify all departments that handle ePHI\n2. Inventory every system, application, and device\n3. Document data categories and data flows for each\n4. Classify by sensitivity and access requirements",
          evidenceRequired: "Complete ePHI system inventory with data flow diagrams",
          dueDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      if (ephiCount > 0 && encryptedCount < ephiCount) {
        const unencrypted = systems.filter((s) => s.encryptionStatus !== "encrypted");
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "risk-management",
          findingTitle: `${unencrypted.length} ePHI System(s) Not Fully Encrypted`,
          findingDescription: `Systems without encryption at rest and in transit: ${unencrypted.map((s) => s.name).join(", ")}. While encryption is addressable under HIPAA, failure to encrypt without documented justification creates significant exposure.`,
          severity: "high",
          cfrReference:
            "HIPAA-164.312.4 (Encryption and Decryption) — §164.312(a)(2)(iv); HIPAA-164.312.10 (Transmission Security) — §164.312(e)(2)(ii)",
          currentState: `${encryptedCount}/${ephiCount} systems encrypted`,
          requiredAction:
            "Implement encryption or document equivalent alternative measures for all ePHI systems",
          remediationSteps:
            "1. Assess each unencrypted system for encryption feasibility\n2. Implement AES-256 encryption at rest and TLS 1.2+ in transit\n3. If encryption is not reasonable, document alternative safeguards\n4. Update risk analysis to reflect encryption decisions",
          evidenceRequired:
            "Encryption implementation records or documented alternative safeguard analysis",
          dueDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      if (ephiCount > 0 && auditLogCount < ephiCount) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "information-system-activity-review",
          findingTitle: `Audit Logging Not Enabled on ${ephiCount - auditLogCount} System(s)`,
          findingDescription:
            "Systems without audit logging cannot provide records of ePHI access, modification, or deletion. This directly impairs the ability to detect unauthorized access or breaches.",
          severity: ephiCount - auditLogCount > ephiCount / 2 ? "critical" : "high",
          cfrReference:
            "HIPAA-164.312.5 (Audit Controls) — §164.312(b); HIPAA-164.308.5 (Information System Activity Review) — §164.308(a)(1)(ii)(D)",
          currentState: `${auditLogCount}/${ephiCount} systems have audit logging enabled`,
          requiredAction:
            "Enable comprehensive audit logging on all ePHI systems and establish a log review process",
          remediationSteps:
            "1. Enable audit logging on all identified systems\n2. Configure logs to capture: user ID, date/time, action, affected data\n3. Establish a regular log review schedule (weekly minimum)\n4. Implement automated anomaly detection where feasible",
          evidenceRequired:
            "Audit logging configuration documentation, sample log outputs, log review schedule",
          dueDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      if (ephiCount > 0 && minNecCount < ephiCount) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "access-management",
          findingTitle: `Minimum Necessary Policy Not Applied to ${ephiCount - minNecCount} System(s)`,
          findingDescription:
            "The Minimum Necessary standard requires covered entities to make reasonable efforts to limit ePHI access to the minimum amount needed for the intended purpose.",
          severity: "high",
          cfrReference:
            "HIPAA-164.308.14 (Information Access Management) — §164.308(a)(4); HIPAA-164.502.4 (Minimum Necessary Standard) — §164.502(b); §164.514(d)",
          currentState: `${minNecCount}/${ephiCount} systems enforce minimum necessary access`,
          requiredAction:
            "Implement role-based access controls that enforce minimum necessary access for all ePHI systems",
          remediationSteps:
            "1. Define roles and the ePHI access required for each role\n2. Configure system access controls to match role definitions\n3. Document minimum necessary determinations for routine disclosures\n4. Train workforce on minimum necessary requirements",
          evidenceRequired:
            "Role-based access matrix, minimum necessary policy documentation, access configuration screenshots",
          dueDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      if (ephiCount > 0 && strictAccessCount < ephiCount * 0.5) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "access-management",
          findingTitle: "Majority of ePHI Systems Lack Strict Access Controls",
          findingDescription: `Only ${strictAccessCount} of ${ephiCount} systems have strict access controls. Systems containing sensitive health data should implement multi-factor authentication, session timeouts, and automatic logoff.`,
          severity: "medium",
          cfrReference:
            "HIPAA-164.312.1 (Unique User ID) — §164.312(a)(2)(i); HIPAA-164.312.3 (Automatic Logoff) — §164.312(a)(2)(iii)",
          currentState: `${strictAccessCount}/${ephiCount} systems with strict access controls`,
          requiredAction:
            "Upgrade access controls to strict level on high-sensitivity systems at minimum",
          remediationSteps:
            "1. Prioritize systems with sensitive ePHI categories\n2. Implement MFA for ePHI system access\n3. Configure automatic session timeouts (15 min inactivity)\n4. Implement unique user identification for all users",
          evidenceRequired:
            "Access control configurations, MFA enrollment records, session timeout settings",
          dueDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      if (ephiCount > 0 && drTestedCount < ephiCount * 0.5) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "contingency-planning",
          findingTitle: "Disaster Recovery Not Tested for Majority of ePHI Systems",
          findingDescription: `Only ${drTestedCount} of ${ephiCount} systems have documented disaster recovery testing. The Security Rule requires testing and revision of contingency plans.`,
          severity: "medium",
          cfrReference:
            "HIPAA-164.308.25 (Testing and Revision Procedures) — §164.308(a)(7)(ii)(D); HIPAA-164.308.23 (Disaster Recovery Plan) — §164.308(a)(7)(ii)(B)",
          currentState: `${drTestedCount}/${ephiCount} systems with tested DR plans`,
          requiredAction:
            "Test disaster recovery procedures for all ePHI systems and document results",
          remediationSteps:
            "1. Develop DR test scenarios for each ePHI system\n2. Conduct tabletop exercises at minimum, full failover tests where feasible\n3. Document test results including RTO/RPO achievement\n4. Update plans based on test findings",
          evidenceRequired:
            "DR test plans, test execution records, results documentation, plan revision records",
          dueDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      const noRecentAssessment = systems.filter((s) => {
        if (!s.lastRiskAssessmentDate) return true;
        const lastDate = new Date(s.lastRiskAssessmentDate);
        const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        return lastDate < oneYearAgo;
      });
      if (noRecentAssessment.length > 0) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "evaluation",
          findingTitle: `${noRecentAssessment.length} System(s) Missing Current Risk Assessment`,
          findingDescription: `Systems without a risk assessment in the past 12 months: ${noRecentAssessment.map((s) => s.name).join(", ")}. OCR expects risk assessments to be current and comprehensive.`,
          severity: "high",
          cfrReference:
            "HIPAA-164.308.27 (Evaluation) — §164.308(a)(8); HIPAA-164.308.2 (Risk Analysis) — §164.308(a)(1)(ii)(A)",
          currentState: `${noRecentAssessment.length} systems without current risk assessment`,
          requiredAction: "Conduct risk assessments on all systems that lack current assessments",
          remediationSteps:
            "1. Schedule risk assessments for each system\n2. Use a consistent methodology (e.g., NIST SP 800-30)\n3. Document threats, vulnerabilities, likelihood, and impact\n4. Prioritize identified risks for remediation",
          evidenceRequired: "Risk assessment reports for each system, methodology documentation",
          dueDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "open",
        });
      }

      if (findings.length === 0) {
        findings.push({
          orgProfileId,
          simulationRunId,
          protocolArea: "evaluation",
          findingTitle: "No Critical Gaps Identified",
          findingDescription:
            "The OCR audit simulation found no critical or high-severity gaps based on current ePHI system configurations. Continue maintaining your compliance posture and conduct periodic reviews.",
          severity: "info",
          cfrReference: "HIPAA-164.308.27 (Evaluation) — §164.308(a)(8)",
          currentState: "All checked areas passed",
          requiredAction: "Continue periodic evaluations and maintain documentation",
          remediationSteps:
            "1. Schedule next comprehensive evaluation\n2. Continue monitoring controls effectiveness\n3. Update risk analysis when changes occur",
          evidenceRequired: "Ongoing evaluation records",
          dueDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "resolved",
        });
      }

      const inserted = await db.insert(ocrAuditFindings).values(findings).returning();

      const protocolResults = OCR_PROTOCOL_AREAS.map((area) => {
        const areaFindings = inserted.filter((f) => f.protocolArea === area.id);
        const worstSeverity = areaFindings.reduce((worst, f) => {
          const order = ["info", "low", "medium", "high", "critical"];
          return order.indexOf(f.severity) > order.indexOf(worst) ? f.severity : worst;
        }, "info");
        return {
          ...area,
          findings: areaFindings,
          status: areaFindings.length === 0 ? "pass" : worstSeverity === "info" ? "pass" : "fail",
          severity: worstSeverity,
        };
      });

      // Cross-reference findings against HIPAA controls library for coverage analysis
      const implicatedControlIds = new Set<string>();
      inserted.forEach((f) => {
        const matches = (f.cfrReference || "").match(/HIPAA-[\d.]+/g) || [];
        matches.forEach((id) => implicatedControlIds.add(id));
      });

      const domainBreakdown = HIPAA_CONTROLS.reduce(
        (acc, ctrl) => {
          if (!acc[ctrl.domain]) acc[ctrl.domain] = { total: 0, withFindings: 0 };
          acc[ctrl.domain].total++;
          if (implicatedControlIds.has(ctrl.id)) acc[ctrl.domain].withFindings++;
          return acc;
        },
        {} as Record<string, { total: number; withFindings: number }>,
      );

      const controlCoverage = {
        totalControls: HIPAA_CONTROLS.length,
        controlsWithFindings: implicatedControlIds.size,
        implicatedControlIds: Array.from(implicatedControlIds),
        domainBreakdown,
      };

      res.json({
        simulationRunId,
        runDate: now.toISOString(),
        summary: {
          totalFindings: inserted.length,
          critical: inserted.filter((f) => f.severity === "critical").length,
          high: inserted.filter((f) => f.severity === "high").length,
          medium: inserted.filter((f) => f.severity === "medium").length,
          low: inserted.filter((f) => f.severity === "low").length,
          info: inserted.filter((f) => f.severity === "info").length,
          overallScore: avgRiskScore,
          systemsAnalyzed: ephiCount,
        },
        protocolResults,
        controlCoverage,
      });
    } catch (error: any) {
      logger.error(`[OCR Audit Sim] Error: ${error.message}`);
      res.status(500).json({ error: "Failed to run OCR audit simulation" });
    }
  }),
);

router.get(
  "/ocr-findings",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const findings = await db
        .select()
        .from(ocrAuditFindings)
        .where(eq(ocrAuditFindings.orgProfileId, orgProfileId))
        .orderBy(desc(ocrAuditFindings.createdAt));

      res.json(findings);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch OCR findings" });
    }
  }),
);

const ocrFindingUpdateSchema = z.object({
  status: z.enum(["open", "in_progress", "resolved", "remediated"]).optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().optional(),
});

router.patch(
  "/ocr-findings/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = ocrFindingUpdateSchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const id = parseInt(req.params.id);
      const { status, assignedTo, dueDate } = parsed.data;

      const updates: any = { updatedAt: new Date() };
      if (status) updates.status = status;
      if (assignedTo !== undefined) updates.assignedTo = assignedTo;
      if (dueDate !== undefined) updates.dueDate = dueDate;
      if (status === "resolved" || status === "remediated") updates.completedAt = new Date();

      const [updated] = await db
        .update(ocrAuditFindings)
        .set(updates)
        .where(and(eq(ocrAuditFindings.id, id), eq(ocrAuditFindings.orgProfileId, orgProfileId)))
        .returning();

      if (!updated) return res.status(404).json({ error: "Finding not found" });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update finding" });
    }
  }),
);

router.get(
  "/covered-entity-onboarding",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const records = await db
        .select()
        .from(coveredEntityOnboarding)
        .where(eq(coveredEntityOnboarding.orgProfileId, orgProfileId))
        .orderBy(desc(coveredEntityOnboarding.createdAt));

      res.json(records.length > 0 ? records[0] : null);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch onboarding" });
    }
  }),
);

const onboardingCreateSchema = z.object({
  entityType: z.enum(["hospital", "health_plan", "clearinghouse", "hybrid", "clinic"]),
  entityName: z.string().min(1, "Entity name is required"),
  npiNumber: z.string().optional(),
});

router.post(
  "/covered-entity-onboarding",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = onboardingCreateSchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });
      const { entityType, entityName, npiNumber } = parsed.data;

      const [created] = await db
        .insert(coveredEntityOnboarding)
        .values({
          orgProfileId,
          entityType,
          entityName,
          npiNumber: npiNumber || null,
          currentStep: 1,
          totalSteps: 7,
          stepData: { steps: {} },
          status: "in_progress",
        })
        .returning();

      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to start onboarding" });
    }
  }),
);

const onboardingUpdateSchema = z.object({
  currentStep: z.number().int().min(1).max(7).optional(),
  stepData: z
    .object({
      steps: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
  riskAssessmentScore: z.number().int().min(0).max(100).optional(),
  gapAnalysisResults: z.record(z.string(), z.unknown()).optional(),
  implementationPlan: z
    .object({
      generatedDate: z.string().optional(),
      entityType: z.string().optional(),
      riskLevel: z.enum(["low", "medium", "high"]).optional(),
      phases: z.array(z.unknown()).optional(),
      totalTasks: z.number().optional(),
      criticalTasks: z.number().optional(),
      estimatedCompletionDate: z.string().optional(),
    })
    .optional(),
  status: z.enum(["in_progress", "completed", "abandoned", "plan_generated"]).optional(),
});

router.patch(
  "/covered-entity-onboarding/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const id = parseInt(req.params.id);
      const parsed = onboardingUpdateSchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });
      const {
        currentStep,
        stepData,
        riskAssessmentScore,
        gapAnalysisResults,
        implementationPlan,
        status,
      } = parsed.data;

      const existing = await db
        .select()
        .from(coveredEntityOnboarding)
        .where(
          and(
            eq(coveredEntityOnboarding.id, id),
            eq(coveredEntityOnboarding.orgProfileId, orgProfileId),
          ),
        );
      if (existing.length === 0) return res.status(404).json({ error: "Onboarding not found" });

      const updates: any = { updatedAt: new Date() };
      if (currentStep !== undefined) updates.currentStep = currentStep;
      if (stepData !== undefined) {
        const existingStepData = (existing[0].stepData as any) || { steps: {} };
        updates.stepData = {
          ...existingStepData,
          steps: { ...existingStepData.steps, ...stepData.steps },
        };
      }
      if (riskAssessmentScore !== undefined) updates.riskAssessmentScore = riskAssessmentScore;
      if (gapAnalysisResults !== undefined) updates.gapAnalysisResults = gapAnalysisResults;
      if (implementationPlan !== undefined) updates.implementationPlan = implementationPlan;
      if (status !== undefined) {
        updates.status = status;
        if (status === "completed") updates.completedAt = new Date();
      }

      const [updated] = await db
        .update(coveredEntityOnboarding)
        .set(updates)
        .where(
          and(
            eq(coveredEntityOnboarding.id, id),
            eq(coveredEntityOnboarding.orgProfileId, orgProfileId),
          ),
        )
        .returning();

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update onboarding" });
    }
  }),
);

router.post(
  "/covered-entity-onboarding/:id/generate-plan",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const id = parseInt(req.params.id);
      const existing = await db
        .select()
        .from(coveredEntityOnboarding)
        .where(
          and(
            eq(coveredEntityOnboarding.id, id),
            eq(coveredEntityOnboarding.orgProfileId, orgProfileId),
          ),
        );
      if (existing.length === 0) return res.status(404).json({ error: "Onboarding not found" });

      const onboarding = existing[0];
      const stepDataObj = (onboarding.stepData as any) || { steps: {} };
      const gaps = (onboarding.gapAnalysisResults as any) || {};

      const entityType = onboarding.entityType;
      const riskScore = onboarding.riskAssessmentScore || 50;

      const plan = {
        generatedDate: new Date().toISOString(),
        entityType,
        riskLevel: riskScore >= 70 ? "low" : riskScore >= 40 ? "medium" : "high",
        phases: [
          {
            phase: 1,
            title: "Immediate Actions (Days 1-30)",
            items: [
              {
                task: "Appoint HIPAA Privacy Officer and Security Officer",
                priority: "critical",
                cfr: "164.308(a)(2)",
                status: "pending",
              },
              {
                task: "Complete ePHI system inventory and data flow mapping",
                priority: "critical",
                cfr: "164.308(a)(1)(ii)(A)",
                status: "pending",
              },
              {
                task: "Conduct initial risk analysis using NIST SP 800-30 methodology",
                priority: "critical",
                cfr: "164.308(a)(1)(ii)(A)",
                status: "pending",
              },
              {
                task: "Implement emergency access procedures",
                priority: "high",
                cfr: "164.312(a)(2)(ii)",
                status: "pending",
              },
              ...(entityType === "hospital"
                ? [
                    {
                      task: "Establish patient rights procedures (access, amendment, accounting)",
                      priority: "critical",
                      cfr: "164.524-528",
                      status: "pending" as const,
                    },
                  ]
                : []),
              ...(entityType === "health_plan"
                ? [
                    {
                      task: "Implement enrollment/disenrollment ePHI procedures",
                      priority: "critical",
                      cfr: "164.530",
                      status: "pending" as const,
                    },
                  ]
                : []),
            ],
          },
          {
            phase: 2,
            title: "Administrative Safeguards (Days 31-60)",
            items: [
              {
                task: "Develop and implement workforce training program",
                priority: "high",
                cfr: "164.308(a)(5)",
                status: "pending",
              },
              {
                task: "Establish workforce sanction policy",
                priority: "high",
                cfr: "164.308(a)(1)(ii)(C)",
                status: "pending",
              },
              {
                task: "Create information access management policies",
                priority: "high",
                cfr: "164.308(a)(4)",
                status: "pending",
              },
              {
                task: "Implement security incident procedures",
                priority: "high",
                cfr: "164.308(a)(6)",
                status: "pending",
              },
              {
                task: "Establish contingency plan (backup, DR, emergency mode)",
                priority: "high",
                cfr: "164.308(a)(7)",
                status: "pending",
              },
              {
                task: "Execute BAAs with all business associates",
                priority: "critical",
                cfr: "164.308(b)(1)",
                status: "pending",
              },
            ],
          },
          {
            phase: 3,
            title: "Technical & Physical Safeguards (Days 61-90)",
            items: [
              {
                task: "Implement unique user identification for all ePHI systems",
                priority: "high",
                cfr: "164.312(a)(2)(i)",
                status: "pending",
              },
              {
                task: "Deploy encryption for ePHI at rest and in transit",
                priority: "high",
                cfr: "164.312(a)(2)(iv)",
                status: "pending",
              },
              {
                task: "Enable audit controls on all ePHI systems",
                priority: "high",
                cfr: "164.312(b)",
                status: "pending",
              },
              {
                task: "Implement automatic logoff and session management",
                priority: "medium",
                cfr: "164.312(a)(2)(iii)",
                status: "pending",
              },
              {
                task: "Establish facility access controls and visitor logs",
                priority: "medium",
                cfr: "164.310(a)",
                status: "pending",
              },
              {
                task: "Implement workstation use and security policies",
                priority: "medium",
                cfr: "164.310(b)-(c)",
                status: "pending",
              },
              {
                task: "Create device and media disposal procedures",
                priority: "medium",
                cfr: "164.310(d)",
                status: "pending",
              },
            ],
          },
        ],
        totalTasks: 0,
        criticalTasks: 0,
        estimatedCompletionDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
      };

      plan.totalTasks = plan.phases.reduce((sum, p) => sum + p.items.length, 0);
      plan.criticalTasks = plan.phases.reduce(
        (sum, p) => sum + p.items.filter((i) => i.priority === "critical").length,
        0,
      );

      const [updated] = await db
        .update(coveredEntityOnboarding)
        .set({ implementationPlan: plan, status: "plan_generated", updatedAt: new Date() })
        .where(
          and(
            eq(coveredEntityOnboarding.id, id),
            eq(coveredEntityOnboarding.orgProfileId, orgProfileId),
          ),
        )
        .returning();

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to generate implementation plan" });
    }
  }),
);

const breachCreateSchema = z.object({
  incidentTitle: z.string().min(1, "Incident title is required"),
  incidentDescription: z.string().optional(),
  discoveryDate: z.string().min(1, "Discovery date is required"),
  occurrenceDate: z.string().optional(),
  incidentType: z.enum([
    "unauthorized_access",
    "accidental_disclosure",
    "ransomware",
    "lost_device",
    "improper_disposal",
    "hacking",
    "insider_threat",
    "other",
  ]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  dataCategories: z.array(z.string()).default([]),
  dataSubjectsAffected: z.number().int().min(0).optional(),
  containmentActions: z.string().optional(),
  riskFactorNature: z.enum(["low", "medium", "high"]).optional(),
  riskFactorUnauthorizedPerson: z.enum(["low", "medium", "high"]).optional(),
  riskFactorAcquired: z.enum(["yes", "no", "unknown"]).optional(),
  riskFactorMitigated: z.enum(["low", "medium", "high"]).optional(),
});

function calculateBreachRiskLevel(factors: {
  riskFactorNature?: string;
  riskFactorUnauthorizedPerson?: string;
  riskFactorAcquired?: string;
  riskFactorMitigated?: string;
}): { riskLevel: string; notificationRequired: boolean; reasoning: string } {
  const scores: Record<string, number> = { low: 1, medium: 2, high: 3 };
  let total = 0;
  let count = 0;
  const reasons: string[] = [];

  if (factors.riskFactorNature) {
    const s = scores[factors.riskFactorNature] || 2;
    total += s;
    count++;
    if (s >= 3) reasons.push("PHI includes sensitive data types (diagnoses, SSN, financial)");
  }
  if (factors.riskFactorUnauthorizedPerson) {
    const s = scores[factors.riskFactorUnauthorizedPerson] || 2;
    total += s;
    count++;
    if (s >= 3) reasons.push("Unauthorized recipient has ability/motivation to misuse data");
  }
  if (factors.riskFactorAcquired === "yes") {
    total += 3;
    count++;
    reasons.push("PHI was actually acquired or viewed by unauthorized person");
  } else if (factors.riskFactorAcquired === "no") {
    total += 1;
    count++;
  } else if (factors.riskFactorAcquired === "unknown") {
    total += 2;
    count++;
  }
  if (factors.riskFactorMitigated) {
    const s = 4 - (scores[factors.riskFactorMitigated] || 2);
    total += s;
    count++;
    if (scores[factors.riskFactorMitigated]! >= 3)
      reasons.push("Strong mitigation measures applied (data returned/destroyed)");
  }

  if (count === 0)
    return {
      riskLevel: "unknown",
      notificationRequired: true,
      reasoning: "Risk assessment incomplete - notification required by default per 45 CFR 164.402",
    };

  if (count < 4) {
    const avg = total / count;
    if (avg <= 1.5)
      return {
        riskLevel: "low",
        notificationRequired: true,
        reasoning:
          "Assessment incomplete (" +
          count +
          "/4 factors evaluated) - notification required until all factors assessed. " +
          (reasons.length ? reasons.join(". ") : ""),
      };
    return {
      riskLevel: avg <= 2.2 ? "medium" : "high",
      notificationRequired: true,
      reasoning: "Assessment incomplete (" + count + "/4 factors evaluated). " + reasons.join(". "),
    };
  }

  const avg = total / count;
  if (avg <= 1.5)
    return {
      riskLevel: "low",
      notificationRequired: false,
      reasoning:
        "Low probability PHI was compromised based on all 4 factors. " +
        (reasons.length ? reasons.join(". ") : "All risk factors indicate low risk."),
    };
  if (avg <= 2.2)
    return {
      riskLevel: "medium",
      notificationRequired: true,
      reasoning:
        "Moderate risk of PHI compromise - notification recommended. " + reasons.join(". "),
    };
  return {
    riskLevel: "high",
    notificationRequired: true,
    reasoning: "High probability of PHI compromise - notification required. " + reasons.join(". "),
  };
}

router.get(
  "/breach-incidents",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const incidents = await db
        .select()
        .from(breachIncidents)
        .where(eq(breachIncidents.orgProfileId, orgProfileId))
        .orderBy(desc(breachIncidents.createdAt));

      res.json(incidents);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch breach incidents" });
    }
  }),
);

router.post(
  "/breach-incidents",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = breachCreateSchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const data = parsed.data;
      const riskAssessment = calculateBreachRiskLevel({
        riskFactorNature: data.riskFactorNature,
        riskFactorUnauthorizedPerson: data.riskFactorUnauthorizedPerson,
        riskFactorAcquired: data.riskFactorAcquired,
        riskFactorMitigated: data.riskFactorMitigated,
      });

      const discovery = new Date(data.discoveryDate);
      const deadlines = [
        {
          jurisdiction: "Federal (HIPAA)",
          authorityDeadline: new Date(discovery.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          individualDeadline: new Date(
            discovery.getTime() + 60 * 24 * 60 * 60 * 1000,
          ).toISOString(),
          status: "pending",
        },
      ];

      if ((data.dataSubjectsAffected || 0) >= 500) {
        deadlines.push({
          jurisdiction: "Federal (HIPAA) - Media",
          authorityDeadline: new Date(discovery.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          individualDeadline: new Date(
            discovery.getTime() + 60 * 24 * 60 * 60 * 1000,
          ).toISOString(),
          status: "pending",
        });
      }

      const incidentNumber = `BRN-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`;

      const [created] = await db
        .insert(breachIncidents)
        .values({
          orgProfileId,
          incidentNumber,
          incidentTitle: data.incidentTitle,
          incidentDescription: data.incidentDescription || null,
          discoveryDate: discovery,
          occurrenceDate: data.occurrenceDate ? new Date(data.occurrenceDate) : null,
          incidentType: data.incidentType,
          severity: data.severity,
          dataCategories: data.dataCategories,
          dataSubjectsAffected: data.dataSubjectsAffected || 0,
          riskToRights: riskAssessment.riskLevel,
          riskAssessmentNotes:
            riskAssessment.reasoning +
            ` [Factors] Nature: ${data.riskFactorNature || "unset"}, Person: ${data.riskFactorUnauthorizedPerson || "unset"}, Acquired: ${data.riskFactorAcquired || "unset"}, Mitigation: ${data.riskFactorMitigated || "unset"}`,
          authorityNotificationRequired: riskAssessment.notificationRequired,
          individualNotificationRequired: riskAssessment.notificationRequired,
          containmentActions: data.containmentActions || null,
          deadlines,
          status: "open",
        })
        .returning();

      res.json(created);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to create breach incident" });
    }
  }),
);

const breachUpdateSchema = z.object({
  status: z.enum(["open", "investigating", "contained", "resolved", "closed"]).optional(),
  containmentActions: z.string().optional(),
  remediationActions: z.string().optional(),
  preventionMeasures: z.string().optional(),
  authorityNotifiedAt: z.string().optional(),
  individualsNotifiedAt: z.string().optional(),
  notificationMethod: z.string().optional(),
  riskFactorNature: z.enum(["low", "medium", "high"]).optional(),
  riskFactorUnauthorizedPerson: z.enum(["low", "medium", "high"]).optional(),
  riskFactorAcquired: z.enum(["yes", "no", "unknown"]).optional(),
  riskFactorMitigated: z.enum(["low", "medium", "high"]).optional(),
});

router.patch(
  "/breach-incidents/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = breachUpdateSchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const id = req.params.id;
      const data = parsed.data;
      const updates: any = { updatedAt: new Date() };

      if (data.status) {
        updates.status = data.status;
        if (data.status === "resolved" || data.status === "closed") updates.resolvedAt = new Date();
      }
      if (data.containmentActions !== undefined)
        updates.containmentActions = data.containmentActions;
      if (data.remediationActions !== undefined)
        updates.remediationActions = data.remediationActions;
      if (data.preventionMeasures !== undefined)
        updates.preventionMeasures = data.preventionMeasures;
      if (data.authorityNotifiedAt)
        updates.authorityNotifiedAt = new Date(data.authorityNotifiedAt);
      if (data.individualsNotifiedAt)
        updates.individualsNotifiedAt = new Date(data.individualsNotifiedAt);
      if (data.notificationMethod) updates.notificationMethod = data.notificationMethod;

      if (
        data.riskFactorNature ||
        data.riskFactorUnauthorizedPerson ||
        data.riskFactorAcquired ||
        data.riskFactorMitigated
      ) {
        const [existing] = await db
          .select()
          .from(breachIncidents)
          .where(and(eq(breachIncidents.id, id), eq(breachIncidents.orgProfileId, orgProfileId)));
        if (!existing) return res.status(404).json({ error: "Incident not found" });

        const storedNotes = existing.riskAssessmentNotes || "";
        const storedFactors = {
          riskFactorNature: storedNotes.match(/Nature:\s*(\w+)/)?.[1],
          riskFactorUnauthorizedPerson: storedNotes.match(/Person:\s*(\w+)/)?.[1],
          riskFactorAcquired: storedNotes.match(/Acquired:\s*(\w+)/)?.[1],
          riskFactorMitigated: storedNotes.match(/Mitigation:\s*(\w+)/)?.[1],
        };

        const mergedFactors = {
          riskFactorNature: data.riskFactorNature || storedFactors.riskFactorNature,
          riskFactorUnauthorizedPerson:
            data.riskFactorUnauthorizedPerson || storedFactors.riskFactorUnauthorizedPerson,
          riskFactorAcquired: data.riskFactorAcquired || storedFactors.riskFactorAcquired,
          riskFactorMitigated: data.riskFactorMitigated || storedFactors.riskFactorMitigated,
        };

        const riskAssessment = calculateBreachRiskLevel(mergedFactors);
        const factorLog = `[Factors] Nature: ${mergedFactors.riskFactorNature || "unset"}, Person: ${mergedFactors.riskFactorUnauthorizedPerson || "unset"}, Acquired: ${mergedFactors.riskFactorAcquired || "unset"}, Mitigation: ${mergedFactors.riskFactorMitigated || "unset"}`;
        updates.riskToRights = riskAssessment.riskLevel;
        updates.riskAssessmentNotes = riskAssessment.reasoning + " " + factorLog;
        updates.authorityNotificationRequired = riskAssessment.notificationRequired;
        updates.individualNotificationRequired = riskAssessment.notificationRequired;
      }

      const [updated] = await db
        .update(breachIncidents)
        .set(updates)
        .where(and(eq(breachIncidents.id, id), eq(breachIncidents.orgProfileId, orgProfileId)))
        .returning();

      if (!updated) return res.status(404).json({ error: "Incident not found" });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update breach incident" });
    }
  }),
);

router.delete(
  "/breach-incidents/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const [deleted] = await db
        .delete(breachIncidents)
        .where(
          and(
            eq(breachIncidents.id, req.params.id),
            eq(breachIncidents.orgProfileId, orgProfileId),
          ),
        )
        .returning();

      if (!deleted) return res.status(404).json({ error: "Incident not found" });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete breach incident" });
    }
  }),
);

// ─── PHI Tokenization ───────────────────────────────────────────────────────
// Implements de-identification tracking under HIPAA §164.514(b)
// Safe Harbor (remove all 18 identifiers) and Expert Determination methods.
// No actual PHI values are transmitted or stored through these routes.

const phiTokenizeSchema = z.object({
  ephiSystemId: z.number().int().positive("ePHI system ID is required"),
  originalDataType: z.enum([
    "name",
    "geographic_subdivision",
    "dates_except_year",
    "phone",
    "fax",
    "email",
    "ssn",
    "mrn",
    "health_plan_id",
    "account_number",
    "certificate_license",
    "device_id",
    "url",
    "ip_address",
    "biometric",
    "full_face_photo",
    "date_of_birth",
    "unique_identifier",
    "custom",
  ]),
  deidentificationMethod: z.enum(["safe_harbor", "expert_determination"]),
  safeHarborIdentifiersRemoved: z.array(z.string()).optional(),
  expertDeterminationBasis: z.string().optional(),
  count: z.number().int().min(1).max(100).default(1),
});

router.post(
  "/phi-tokenize",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = phiTokenizeSchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const {
        ephiSystemId,
        originalDataType,
        deidentificationMethod,
        safeHarborIdentifiersRemoved,
        expertDeterminationBasis,
        count,
      } = parsed.data;

      if (
        deidentificationMethod === "safe_harbor" &&
        (!safeHarborIdentifiersRemoved || safeHarborIdentifiersRemoved.length === 0)
      ) {
        return res
          .status(400)
          .json({ error: "Safe Harbor requires specifying which identifiers were removed" });
      }
      if (deidentificationMethod === "expert_determination" && !expertDeterminationBasis) {
        return res
          .status(400)
          .json({
            error:
              "Expert Determination requires a statistical basis / expert certification statement",
          });
      }

      const createdBy = (req as any).user?.id || (req as any).user?.email || "system";

      const tokens = await PhiTokenizationService.generateTokenBatch({
        orgProfileId,
        ephiSystemId,
        originalDataType,
        deidentificationMethod,
        safeHarborIdentifiersRemoved,
        expertDeterminationBasis,
        createdBy,
        count,
      });

      res.status(201).json({ tokens, count: tokens.length });
    } catch (error: any) {
      if (error.message === "ePHI system not found or access denied") {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to generate PHI token" });
    }
  }),
);

router.get(
  "/phi-tokens",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const ephiSystemId = req.query.ephiSystemId
        ? parseInt(req.query.ephiSystemId as string)
        : undefined;
      const dataType = req.query.dataType as string | undefined;
      const isActive = req.query.isActive !== undefined ? req.query.isActive !== "false" : true;

      const tokens = await PhiTokenizationService.listTokens(orgProfileId, {
        ephiSystemId,
        dataType,
        isActive,
      });
      res.json(tokens);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch PHI tokens" });
    }
  }),
);

router.get(
  "/phi-tokenization/coverage",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const stats = await PhiTokenizationService.getCoverageStats(orgProfileId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch tokenization coverage" });
    }
  }),
);

const reidentifySchema = z.object({
  justification: z
    .string()
    .min(10, "Please provide a meaningful justification (min 10 characters)"),
});

router.post(
  "/phi-tokens/:id/reidentify",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const parsed = reidentifySchema.safeParse(req.body);
      if (!parsed.success)
        return res
          .status(400)
          .json({ error: "Validation failed", details: parsed.error.flatten() });

      const tokenId = parseInt(req.params.id);
      const requestedBy = (req as any).user?.id || (req as any).user?.email || "unknown";

      const result = await PhiTokenizationService.requestReidentification({
        tokenId,
        orgProfileId,
        requestedBy,
        justification: parsed.data.justification,
      });

      res.json(result);
    } catch (error: any) {
      if (error.message === "Token not found or access denied")
        return res.status(404).json({ error: error.message });
      if (error.message === "Token is inactive and no longer valid")
        return res.status(400).json({ error: error.message });
      res.status(500).json({ error: "Failed to process re-identification request" });
    }
  }),
);

router.get(
  "/phi-tokens/:id/audit-log",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const tokenId = parseInt(req.params.id);
      const log = await PhiTokenizationService.getTokenAuditLog(tokenId, orgProfileId);
      res.json(log);
    } catch (error: any) {
      if (error.message === "Token not found or access denied")
        return res.status(404).json({ error: error.message });
      res.status(500).json({ error: "Failed to fetch audit log" });
    }
  }),
);

router.delete(
  "/phi-tokens/:id",
  isAuthenticated,
  requireHealthcareRole,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Unauthorized" });

      const tokenId = parseInt(req.params.id);
      const requestedBy = (req as any).user?.id || (req as any).user?.email || "unknown";

      await PhiTokenizationService.deactivateToken(tokenId, orgProfileId, requestedBy);
      res.json({ success: true });
    } catch (error: any) {
      if (error.message === "Token not found or access denied")
        return res.status(404).json({ error: error.message });
      res.status(500).json({ error: "Failed to deactivate token" });
    }
  }),
);

export default router;
