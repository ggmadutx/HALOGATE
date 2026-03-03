import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";

interface AuditProgram {
  id: string;
  name: string;
  description: string;
  scope: string;
  year: number;
  status: "active" | "completed" | "planned";
  frequency: "annual" | "semi-annual" | "quarterly";
  orgProfileId: string;
  createdAt: string;
  updatedAt: string;
}

interface AuditPlan {
  id: string;
  programId: string;
  name: string;
  objective: string;
  scope: string;
  auditors: string[];
  auditType: "internal" | "external" | "surveillance";
  scheduledStart: string;
  scheduledEnd: string;
  actualStart: string | null;
  actualEnd: string | null;
  status: "planned" | "in-progress" | "completed" | "cancelled";
  orgProfileId: string;
  findingsCount: number;
  createdAt: string;
}

interface AuditChecklist {
  id: string;
  planId: string;
  controlId: string;
  controlName: string;
  clauseRef: string;
  question: string;
  status: "not-started" | "in-progress" | "conforming" | "non-conforming" | "observation" | "not-applicable";
  evidence: string;
  notes: string;
  auditorNotes: string;
  orgProfileId: string;
}

interface AuditFinding {
  id: string;
  planId: string;
  type: "major-nonconformity" | "minor-nonconformity" | "observation" | "opportunity";
  title: string;
  description: string;
  clauseRef: string;
  controlRef: string;
  severity: "critical" | "high" | "medium" | "low";
  rootCause: string;
  evidence: string;
  status: "open" | "in-progress" | "resolved" | "verified" | "closed";
  assignee: string;
  dueDate: string;
  orgProfileId: string;
  createdAt: string;
}

interface CorrectiveAction {
  id: string;
  findingId: string;
  description: string;
  actionType: "corrective" | "preventive";
  owner: string;
  dueDate: string;
  completionDate: string | null;
  status: "open" | "in-progress" | "completed" | "verified" | "overdue";
  verificationMethod: string;
  verificationNotes: string;
  orgProfileId: string;
  createdAt: string;
}

const auditPrograms: AuditProgram[] = [
  {
    id: "prog-1",
    name: "Annual ISO 27001 Internal Audit Program",
    description: "Comprehensive internal audit program covering all ISO 27001:2022 Annex A controls and ISMS clauses 4-10. Ensures ongoing compliance and continual improvement of the information security management system.",
    scope: "All departments, information assets, and processes within the ISMS scope",
    year: 2026,
    status: "active",
    frequency: "annual",
    orgProfileId: "org-1",
    createdAt: "2026-01-05T09:00:00Z",
    updatedAt: "2026-02-10T14:30:00Z",
  },
  {
    id: "prog-2",
    name: "ISO 27701 Privacy Audit Program",
    description: "Privacy-focused audit program evaluating the Privacy Information Management System (PIMS) extension controls. Covers PII processing, data subject rights, and privacy-specific controls per ISO 27701.",
    scope: "Privacy operations, PII processing activities, data subject rights management, and third-party data processors",
    year: 2026,
    status: "active",
    frequency: "semi-annual",
    orgProfileId: "org-1",
    createdAt: "2026-01-10T10:00:00Z",
    updatedAt: "2026-02-15T11:00:00Z",
  },
];

const auditPlans: AuditPlan[] = [
  {
    id: "plan-1",
    programId: "prog-1",
    name: "Q4 2025 ISO 27001 Full Scope Audit",
    objective: "Evaluate the effectiveness of all Annex A controls and ISMS processes implemented during 2025",
    scope: "All Annex A controls (A.5 through A.8), ISMS clauses 4-10, and risk management processes",
    auditors: ["Sarah Chen", "Michael Torres"],
    auditType: "internal",
    scheduledStart: "2025-11-01T09:00:00Z",
    scheduledEnd: "2025-11-30T17:00:00Z",
    actualStart: "2025-11-03T09:00:00Z",
    actualEnd: "2025-12-02T17:00:00Z",
    status: "completed",
    orgProfileId: "org-1",
    findingsCount: 3,
    createdAt: "2025-10-15T08:00:00Z",
  },
  {
    id: "plan-2",
    programId: "prog-1",
    name: "Q1 2026 ISO 27001 Controls Assessment",
    objective: "Assess organizational and technological controls effectiveness with focus on recent infrastructure changes",
    scope: "A.5 Organizational Controls, A.8 Technological Controls, Clause 6 Planning, Clause 8 Operation",
    auditors: ["Sarah Chen", "David Kim", "Lisa Wang"],
    auditType: "internal",
    scheduledStart: "2026-02-01T09:00:00Z",
    scheduledEnd: "2026-02-28T17:00:00Z",
    actualStart: "2026-02-03T09:00:00Z",
    actualEnd: null,
    status: "in-progress",
    orgProfileId: "org-1",
    findingsCount: 2,
    createdAt: "2026-01-15T08:00:00Z",
  },
  {
    id: "plan-3",
    programId: "prog-2",
    name: "H1 2026 ISO 27701 Privacy Controls Audit",
    objective: "Evaluate PIMS extension controls and PII processing compliance ahead of regulatory review",
    scope: "ISO 27701 Clauses 6-8, PII Controller controls, PII Processor controls, Data subject rights processes",
    auditors: ["Lisa Wang", "James Rodriguez"],
    auditType: "internal",
    scheduledStart: "2026-04-01T09:00:00Z",
    scheduledEnd: "2026-04-30T17:00:00Z",
    actualStart: null,
    actualEnd: null,
    status: "planned",
    orgProfileId: "org-1",
    findingsCount: 0,
    createdAt: "2026-02-01T08:00:00Z",
  },
];

const auditChecklists: AuditChecklist[] = [
  {
    id: "cl-1",
    planId: "plan-2",
    controlId: "A.5.1",
    controlName: "Policies for information security",
    clauseRef: "A.5.1",
    question: "Are information security policies defined, approved by management, published, and communicated to relevant personnel?",
    status: "conforming",
    evidence: "Information Security Policy v3.2 approved by CISO on 2026-01-15. Distribution records confirmed.",
    notes: "Policy updated to reflect ISO 27001:2022 requirements",
    auditorNotes: "Verified policy approval signature and distribution acknowledgments from all department heads.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-2",
    planId: "plan-2",
    controlId: "A.5.2",
    controlName: "Information security roles and responsibilities",
    clauseRef: "A.5.2",
    question: "Are information security roles and responsibilities clearly defined and allocated?",
    status: "conforming",
    evidence: "RACI matrix documented. Role descriptions include security responsibilities.",
    notes: "Updated RACI matrix includes new cloud security role",
    auditorNotes: "RACI matrix is comprehensive. All key roles have documented security responsibilities.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-3",
    planId: "plan-2",
    controlId: "A.5.3",
    controlName: "Segregation of duties",
    clauseRef: "A.5.3",
    question: "Are conflicting duties and areas of responsibility properly segregated?",
    status: "non-conforming",
    evidence: "Access review showed 3 users with conflicting roles in production and development environments.",
    notes: "Segregation gaps identified in DevOps team",
    auditorNotes: "Critical finding: Development leads have production deployment access without change approval workflow.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-4",
    planId: "plan-2",
    controlId: "A.5.9",
    controlName: "Inventory of information and other associated assets",
    clauseRef: "A.5.9",
    question: "Is an inventory of information and associated assets maintained with identified owners?",
    status: "conforming",
    evidence: "Asset inventory maintained in CMDB with 98% coverage. Quarterly reconciliation records available.",
    notes: "CMDB integration with cloud asset discovery tools",
    auditorNotes: "Asset inventory is well-maintained. Cloud assets are auto-discovered and reconciled monthly.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-5",
    planId: "plan-2",
    controlId: "A.5.15",
    controlName: "Access control",
    clauseRef: "A.5.15",
    question: "Are access control rules established and implemented based on business and security requirements?",
    status: "conforming",
    evidence: "Access control policy v2.1. RBAC implemented across all critical systems. Quarterly access reviews completed.",
    notes: "Zero-trust architecture implementation in progress",
    auditorNotes: "Strong access control framework. Quarterly reviews are thorough and well-documented.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-6",
    planId: "plan-2",
    controlId: "A.5.18",
    controlName: "Access rights",
    clauseRef: "A.5.18",
    question: "Are access rights provisioned, reviewed, modified, and removed in accordance with policy?",
    status: "observation",
    evidence: "Access provisioning automated via IAM. Deprovisioning SLA is 48 hours but some accounts show 5-day delays.",
    notes: "Deprovisioning delays noted for contractor accounts",
    auditorNotes: "While provisioning is well-automated, deprovisioning for contractors exceeds the 48-hour SLA in 15% of cases.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-7",
    planId: "plan-2",
    controlId: "A.5.23",
    controlName: "Information security for use of cloud services",
    clauseRef: "A.5.23",
    question: "Are processes for cloud service acquisition, use, management, and exit established?",
    status: "in-progress",
    evidence: "Cloud security policy drafted. Shared responsibility matrices for AWS and Azure documented.",
    notes: "Cloud exit strategy document under review",
    auditorNotes: "Reviewing cloud exit strategy completeness and testing procedures.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-8",
    planId: "plan-2",
    controlId: "A.5.24",
    controlName: "Information security incident management planning",
    clauseRef: "A.5.24",
    question: "Has the organization planned and prepared for managing information security incidents?",
    status: "conforming",
    evidence: "Incident Response Plan v4.0. Tabletop exercises conducted quarterly. RACI for incident roles defined.",
    notes: "Last tabletop exercise conducted January 2026",
    auditorNotes: "Excellent incident management preparation. Tabletop exercises are realistic and well-documented.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-9",
    planId: "plan-2",
    controlId: "A.5.29",
    controlName: "Information security during disruption",
    clauseRef: "A.5.29",
    question: "Does the organization plan how to maintain information security during disruption?",
    status: "non-conforming",
    evidence: "BCP exists but security considerations are minimal. No security-specific continuity procedures.",
    notes: "BCP does not adequately address security controls during failover",
    auditorNotes: "Major gap: Business continuity plan lacks security control requirements during disruption scenarios.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-10",
    planId: "plan-2",
    controlId: "A.8.1",
    controlName: "User endpoint devices",
    clauseRef: "A.8.1",
    question: "Is information on user endpoint devices adequately protected?",
    status: "conforming",
    evidence: "MDM deployed on all corporate devices. Encryption enforced. Remote wipe capability confirmed.",
    notes: "BYOD policy updated to require MDM enrollment",
    auditorNotes: "Endpoint protection is comprehensive. All devices encrypted and MDM-enrolled.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-11",
    planId: "plan-2",
    controlId: "A.8.2",
    controlName: "Privileged access rights",
    clauseRef: "A.8.2",
    question: "Is the allocation and use of privileged access rights restricted and managed?",
    status: "conforming",
    evidence: "PAM solution deployed. Privileged sessions recorded. Just-in-time access implemented.",
    notes: "PAM solution covers 95% of privileged accounts",
    auditorNotes: "Strong privileged access management. JIT access reduces standing privileges effectively.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-12",
    planId: "plan-2",
    controlId: "A.8.5",
    controlName: "Secure authentication",
    clauseRef: "A.8.5",
    question: "Are secure authentication technologies and procedures established and implemented?",
    status: "conforming",
    evidence: "MFA enforced on all systems. Password policy meets NIST 800-63B. SSO implemented for SaaS applications.",
    notes: "Passwordless authentication pilot underway",
    auditorNotes: "Authentication controls exceed requirements. MFA coverage is 100% for all user accounts.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-13",
    planId: "plan-2",
    controlId: "A.8.8",
    controlName: "Management of technical vulnerabilities",
    clauseRef: "A.8.8",
    question: "Is information about technical vulnerabilities obtained, evaluated, and appropriate measures taken?",
    status: "observation",
    evidence: "Weekly vulnerability scans. Patch management policy in place. Critical patches applied within 72 hours.",
    notes: "Medium severity patches sometimes exceed 30-day SLA",
    auditorNotes: "Good vulnerability management overall. Medium severity patching SLA compliance at 82%, below 95% target.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-14",
    planId: "plan-2",
    controlId: "A.8.15",
    controlName: "Logging",
    clauseRef: "A.8.15",
    question: "Are logs that record activities, exceptions, faults, and other relevant events produced, stored, protected, and analyzed?",
    status: "conforming",
    evidence: "Centralized SIEM deployed. Log retention 12 months. Real-time alerting on security events.",
    notes: "SIEM integration covers all critical systems",
    auditorNotes: "Comprehensive logging infrastructure. SIEM correlation rules are well-tuned and regularly updated.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-15",
    planId: "plan-2",
    controlId: "A.8.24",
    controlName: "Use of cryptography",
    clauseRef: "A.8.24",
    question: "Are rules for the effective use of cryptography defined and implemented?",
    status: "in-progress",
    evidence: "Cryptographic policy exists. TLS 1.3 enforced. Key management procedures documented.",
    notes: "Reviewing cryptographic algorithm inventory for post-quantum readiness",
    auditorNotes: "Currently evaluating post-quantum cryptography migration plan. Base controls are solid.",
    orgProfileId: "org-1",
  },
  {
    id: "cl-16",
    planId: "plan-2",
    controlId: "A.8.25",
    controlName: "Secure development life cycle",
    clauseRef: "A.8.25",
    question: "Are rules for the secure development of software and systems established and applied?",
    status: "conforming",
    evidence: "SDLC policy includes security gates. SAST/DAST integrated in CI/CD. Code review mandatory.",
    notes: "DevSecOps practices well-integrated",
    auditorNotes: "Mature secure SDLC. Security is embedded in development workflow with automated tooling.",
    orgProfileId: "org-1",
  },
];

const auditFindings: AuditFinding[] = [
  {
    id: "find-1",
    planId: "plan-2",
    type: "major-nonconformity",
    title: "Inadequate Segregation of Duties in DevOps",
    description: "Development team leads have direct production deployment access without mandatory change approval workflows. Three users identified with conflicting roles spanning development and production environments, violating the principle of segregation of duties.",
    clauseRef: "A.5.3",
    controlRef: "Segregation of duties",
    severity: "critical",
    rootCause: "Rapid team growth without corresponding access control review. Legacy access permissions carried forward from startup phase.",
    evidence: "Access review report dated 2026-02-10 showing 3 users with conflicting dev/prod roles. Screenshot of deployment logs showing unapproved production changes.",
    status: "open",
    assignee: "David Kim",
    dueDate: "2026-03-15T17:00:00Z",
    orgProfileId: "org-1",
    createdAt: "2026-02-10T14:00:00Z",
  },
  {
    id: "find-2",
    planId: "plan-2",
    type: "major-nonconformity",
    title: "Security Controls Missing from Business Continuity Plan",
    description: "The business continuity plan does not adequately address information security controls during disruption scenarios. Failover procedures lack security validation steps, and there are no documented security requirements for alternate processing sites.",
    clauseRef: "A.5.29",
    controlRef: "Information security during disruption",
    severity: "high",
    rootCause: "BCP was developed by operations team without ISMS integration. Security team not consulted during last BCP update.",
    evidence: "BCP document v2.3 review showing absence of security controls. Gap analysis report comparing BCP against ISO 27001 A.5.29 requirements.",
    status: "in-progress",
    assignee: "Sarah Chen",
    dueDate: "2026-03-30T17:00:00Z",
    orgProfileId: "org-1",
    createdAt: "2026-02-12T10:00:00Z",
  },
  {
    id: "find-3",
    planId: "plan-2",
    type: "minor-nonconformity",
    title: "Contractor Account Deprovisioning Delays",
    description: "Contractor account deprovisioning exceeds the 48-hour SLA in approximately 15% of cases, with some accounts remaining active for up to 5 business days after contract termination.",
    clauseRef: "A.5.18",
    controlRef: "Access rights",
    severity: "medium",
    rootCause: "Manual deprovisioning process for contractor accounts. No automated integration between HR system and IAM for contractor lifecycle.",
    evidence: "IAM deprovisioning report showing 12 out of 80 contractor offboardings exceeded 48-hour SLA in Q4 2025.",
    status: "in-progress",
    assignee: "Lisa Wang",
    dueDate: "2026-03-20T17:00:00Z",
    orgProfileId: "org-1",
    createdAt: "2026-02-11T11:00:00Z",
  },
  {
    id: "find-4",
    planId: "plan-2",
    type: "observation",
    title: "Medium Severity Patch SLA Compliance Below Target",
    description: "Medium severity vulnerability patching SLA compliance is at 82%, below the organizational target of 95%. While critical and high severity patches are addressed within SLA, medium severity patches occasionally exceed the 30-day remediation window.",
    clauseRef: "A.8.8",
    controlRef: "Management of technical vulnerabilities",
    severity: "low",
    rootCause: "Resource constraints in infrastructure team during peak deployment periods. Patch prioritization focuses on critical/high, deferring medium severity.",
    evidence: "Vulnerability management dashboard report for Q4 2025 showing medium severity patch compliance at 82%.",
    status: "open",
    assignee: "Michael Torres",
    dueDate: "2026-04-15T17:00:00Z",
    orgProfileId: "org-1",
    createdAt: "2026-02-13T09:00:00Z",
  },
  {
    id: "find-5",
    planId: "plan-1",
    type: "opportunity",
    title: "Post-Quantum Cryptography Readiness Assessment",
    description: "While current cryptographic controls meet requirements, the organization should proactively assess readiness for post-quantum cryptography migration to stay ahead of emerging threats and regulatory expectations.",
    clauseRef: "A.8.24",
    controlRef: "Use of cryptography",
    severity: "low",
    rootCause: "Emerging technology area not yet mandated by standards but represents forward-looking best practice.",
    evidence: "Cryptographic algorithm inventory showing reliance on RSA-2048 and ECDSA for key operations.",
    status: "verified",
    assignee: "James Rodriguez",
    dueDate: "2026-06-30T17:00:00Z",
    orgProfileId: "org-1",
    createdAt: "2025-11-20T14:00:00Z",
  },
];

const correctiveActions: CorrectiveAction[] = [
  {
    id: "ca-1",
    findingId: "find-1",
    description: "Implement mandatory change approval workflow for all production deployments. Remove direct production access from development team leads and establish separate deployment service accounts with approval gates.",
    actionType: "corrective",
    owner: "David Kim",
    dueDate: "2026-03-10T17:00:00Z",
    completionDate: null,
    status: "in-progress",
    verificationMethod: "Access review confirming no users have conflicting dev/prod roles. Deployment logs showing all production changes go through approval workflow.",
    verificationNotes: "",
    orgProfileId: "org-1",
    createdAt: "2026-02-11T09:00:00Z",
  },
  {
    id: "ca-2",
    findingId: "find-2",
    description: "Integrate information security requirements into the business continuity plan. Add security validation steps to all failover procedures and document security control requirements for alternate processing sites.",
    actionType: "corrective",
    owner: "Sarah Chen",
    dueDate: "2026-03-25T17:00:00Z",
    completionDate: null,
    status: "in-progress",
    verificationMethod: "Updated BCP document review against ISO 27001 A.5.29 requirements. Tabletop exercise including security control verification during simulated disruption.",
    verificationNotes: "",
    orgProfileId: "org-1",
    createdAt: "2026-02-13T10:00:00Z",
  },
  {
    id: "ca-3",
    findingId: "find-3",
    description: "Automate contractor account deprovisioning by integrating the contractor management system with the IAM platform. Implement automated triggers for account deactivation upon contract end date.",
    actionType: "corrective",
    owner: "Lisa Wang",
    dueDate: "2026-03-15T17:00:00Z",
    completionDate: null,
    status: "open",
    verificationMethod: "Automated deprovisioning test with 10 test contractor accounts. IAM report showing 100% SLA compliance for contractor offboardings over 30-day period.",
    verificationNotes: "",
    orgProfileId: "org-1",
    createdAt: "2026-02-12T14:00:00Z",
  },
  {
    id: "ca-4",
    findingId: "find-1",
    description: "Establish quarterly access review process specifically for DevOps and engineering teams to prevent recurrence of segregation of duties violations. Include automated detection of conflicting role assignments.",
    actionType: "preventive",
    owner: "David Kim",
    dueDate: "2026-04-01T17:00:00Z",
    completionDate: null,
    status: "open",
    verificationMethod: "Quarterly access review reports showing automated conflict detection. Zero segregation of duties violations for two consecutive review cycles.",
    verificationNotes: "",
    orgProfileId: "org-1",
    createdAt: "2026-02-14T09:00:00Z",
  },
];

export function registerInternalAuditManagementRoutes(app: Express): void {
  logger.info("[Routes] Registering internal audit management routes");

  app.get("/api/internal-audits/programs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.query.orgProfileId as string;
      let results = auditPrograms;
      if (orgProfileId) {
        results = results.filter((p) => p.orgProfileId === orgProfileId);
      }
      res.json(results);
    } catch (error) {
      logger.error("Error fetching audit programs:", error);
      res.status(500).json({ error: "Failed to fetch audit programs" });
    }
  });

  app.post("/api/internal-audits/programs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { name, description, scope, year, status, frequency, orgProfileId } = req.body;
      if (!name || !orgProfileId) {
        return res.status(400).json({ error: "name and orgProfileId are required" });
      }
      const newProgram: AuditProgram = {
        id: "prog-" + Date.now(),
        name,
        description: description || "",
        scope: scope || "",
        year: year || new Date().getFullYear(),
        status: status || "planned",
        frequency: frequency || "annual",
        orgProfileId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      auditPrograms.push(newProgram);
      res.status(201).json(newProgram);
    } catch (error) {
      logger.error("Error creating audit program:", error);
      res.status(500).json({ error: "Failed to create audit program" });
    }
  });

  app.get("/api/internal-audits/programs/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const program = auditPrograms.find((p) => p.id === req.params.id);
      if (!program) {
        return res.status(404).json({ error: "Audit program not found" });
      }
      const plans = auditPlans.filter((p) => p.programId === program.id);
      res.json({ ...program, plans });
    } catch (error) {
      logger.error("Error fetching audit program:", error);
      res.status(500).json({ error: "Failed to fetch audit program" });
    }
  });

  app.get("/api/internal-audits/plans", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const programId = req.query.programId as string;
      const status = req.query.status as string;
      let results = auditPlans;
      if (programId) {
        results = results.filter((p) => p.programId === programId);
      }
      if (status) {
        results = results.filter((p) => p.status === status);
      }
      res.json(results);
    } catch (error) {
      logger.error("Error fetching audit plans:", error);
      res.status(500).json({ error: "Failed to fetch audit plans" });
    }
  });

  app.post("/api/internal-audits/plans", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { programId, name, objective, scope, auditors, auditType, scheduledStart, scheduledEnd, orgProfileId } = req.body;
      if (!programId || !name || !orgProfileId) {
        return res.status(400).json({ error: "programId, name, and orgProfileId are required" });
      }
      const program = auditPrograms.find((p) => p.id === programId);
      if (!program) {
        return res.status(404).json({ error: "Audit program not found" });
      }
      const newPlan: AuditPlan = {
        id: "plan-" + Date.now(),
        programId,
        name,
        objective: objective || "",
        scope: scope || "",
        auditors: auditors || [],
        auditType: auditType || "internal",
        scheduledStart: scheduledStart || new Date().toISOString(),
        scheduledEnd: scheduledEnd || new Date().toISOString(),
        actualStart: null,
        actualEnd: null,
        status: "planned",
        orgProfileId,
        findingsCount: 0,
        createdAt: new Date().toISOString(),
      };
      auditPlans.push(newPlan);
      res.status(201).json(newPlan);
    } catch (error) {
      logger.error("Error creating audit plan:", error);
      res.status(500).json({ error: "Failed to create audit plan" });
    }
  });

  app.get("/api/internal-audits/plans/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const plan = auditPlans.find((p) => p.id === req.params.id);
      if (!plan) {
        return res.status(404).json({ error: "Audit plan not found" });
      }
      const checklist = auditChecklists.filter((c) => c.planId === plan.id);
      const findings = auditFindings.filter((f) => f.planId === plan.id);
      res.json({ ...plan, checklist, findings });
    } catch (error) {
      logger.error("Error fetching audit plan:", error);
      res.status(500).json({ error: "Failed to fetch audit plan" });
    }
  });

  app.patch("/api/internal-audits/plans/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const plan = auditPlans.find((p) => p.id === req.params.id);
      if (!plan) {
        return res.status(404).json({ error: "Audit plan not found" });
      }
      const { status, actualStart, actualEnd } = req.body;
      if (status) plan.status = status;
      if (actualStart !== undefined) plan.actualStart = actualStart;
      if (actualEnd !== undefined) plan.actualEnd = actualEnd;
      res.json(plan);
    } catch (error) {
      logger.error("Error updating audit plan:", error);
      res.status(500).json({ error: "Failed to update audit plan" });
    }
  });

  app.get("/api/internal-audits/plans/:id/checklist", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const plan = auditPlans.find((p) => p.id === req.params.id);
      if (!plan) {
        return res.status(404).json({ error: "Audit plan not found" });
      }
      const checklist = auditChecklists.filter((c) => c.planId === plan.id);
      res.json(checklist);
    } catch (error) {
      logger.error("Error fetching audit checklist:", error);
      res.status(500).json({ error: "Failed to fetch audit checklist" });
    }
  });

  app.patch("/api/internal-audits/checklist/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const item = auditChecklists.find((c) => c.id === req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Checklist item not found" });
      }
      const { status, evidence, notes, auditorNotes } = req.body;
      if (status) item.status = status;
      if (evidence !== undefined) item.evidence = evidence;
      if (notes !== undefined) item.notes = notes;
      if (auditorNotes !== undefined) item.auditorNotes = auditorNotes;
      res.json(item);
    } catch (error) {
      logger.error("Error updating checklist item:", error);
      res.status(500).json({ error: "Failed to update checklist item" });
    }
  });

  app.get("/api/internal-audits/findings", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const planId = req.query.planId as string;
      const status = req.query.status as string;
      const severity = req.query.severity as string;
      let results = auditFindings;
      if (planId) {
        results = results.filter((f) => f.planId === planId);
      }
      if (status) {
        results = results.filter((f) => f.status === status);
      }
      if (severity) {
        results = results.filter((f) => f.severity === severity);
      }
      res.json(results);
    } catch (error) {
      logger.error("Error fetching audit findings:", error);
      res.status(500).json({ error: "Failed to fetch audit findings" });
    }
  });

  app.post("/api/internal-audits/findings", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { planId, type, title, description, clauseRef, controlRef, severity, rootCause, evidence, assignee, dueDate, orgProfileId } = req.body;
      if (!planId || !title || !type || !orgProfileId) {
        return res.status(400).json({ error: "planId, title, type, and orgProfileId are required" });
      }
      const plan = auditPlans.find((p) => p.id === planId);
      if (!plan) {
        return res.status(404).json({ error: "Audit plan not found" });
      }
      const newFinding: AuditFinding = {
        id: "find-" + Date.now(),
        planId,
        type,
        title,
        description: description || "",
        clauseRef: clauseRef || "",
        controlRef: controlRef || "",
        severity: severity || "medium",
        rootCause: rootCause || "",
        evidence: evidence || "",
        status: "open",
        assignee: assignee || "",
        dueDate: dueDate || "",
        orgProfileId,
        createdAt: new Date().toISOString(),
      };
      auditFindings.push(newFinding);
      plan.findingsCount = auditFindings.filter((f) => f.planId === planId).length;
      res.status(201).json(newFinding);
    } catch (error) {
      logger.error("Error creating audit finding:", error);
      res.status(500).json({ error: "Failed to create audit finding" });
    }
  });

  app.patch("/api/internal-audits/findings/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const finding = auditFindings.find((f) => f.id === req.params.id);
      if (!finding) {
        return res.status(404).json({ error: "Audit finding not found" });
      }
      const { status, severity, rootCause, evidence, assignee, dueDate } = req.body;
      if (status) finding.status = status;
      if (severity) finding.severity = severity;
      if (rootCause !== undefined) finding.rootCause = rootCause;
      if (evidence !== undefined) finding.evidence = evidence;
      if (assignee !== undefined) finding.assignee = assignee;
      if (dueDate !== undefined) finding.dueDate = dueDate;
      res.json(finding);
    } catch (error) {
      logger.error("Error updating audit finding:", error);
      res.status(500).json({ error: "Failed to update audit finding" });
    }
  });

  app.get("/api/internal-audits/corrective-actions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const findingId = req.query.findingId as string;
      const status = req.query.status as string;
      let results = correctiveActions;
      if (findingId) {
        results = results.filter((ca) => ca.findingId === findingId);
      }
      if (status) {
        results = results.filter((ca) => ca.status === status);
      }
      res.json(results);
    } catch (error) {
      logger.error("Error fetching corrective actions:", error);
      res.status(500).json({ error: "Failed to fetch corrective actions" });
    }
  });

  app.post("/api/internal-audits/corrective-actions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { findingId, description, actionType, owner, dueDate, verificationMethod, orgProfileId } = req.body;
      if (!findingId || !description || !orgProfileId) {
        return res.status(400).json({ error: "findingId, description, and orgProfileId are required" });
      }
      const finding = auditFindings.find((f) => f.id === findingId);
      if (!finding) {
        return res.status(404).json({ error: "Audit finding not found" });
      }
      const newCA: CorrectiveAction = {
        id: "ca-" + Date.now(),
        findingId,
        description,
        actionType: actionType || "corrective",
        owner: owner || "",
        dueDate: dueDate || "",
        completionDate: null,
        status: "open",
        verificationMethod: verificationMethod || "",
        verificationNotes: "",
        orgProfileId,
        createdAt: new Date().toISOString(),
      };
      correctiveActions.push(newCA);
      res.status(201).json(newCA);
    } catch (error) {
      logger.error("Error creating corrective action:", error);
      res.status(500).json({ error: "Failed to create corrective action" });
    }
  });

  app.patch("/api/internal-audits/corrective-actions/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const ca = correctiveActions.find((c) => c.id === req.params.id);
      if (!ca) {
        return res.status(404).json({ error: "Corrective action not found" });
      }
      const { status, completionDate, verificationNotes, owner, dueDate } = req.body;
      if (status) ca.status = status;
      if (completionDate !== undefined) ca.completionDate = completionDate;
      if (verificationNotes !== undefined) ca.verificationNotes = verificationNotes;
      if (owner !== undefined) ca.owner = owner;
      if (dueDate !== undefined) ca.dueDate = dueDate;
      res.json(ca);
    } catch (error) {
      logger.error("Error updating corrective action:", error);
      res.status(500).json({ error: "Failed to update corrective action" });
    }
  });

  app.get("/api/internal-audits/dashboard", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const totalPrograms = auditPrograms.length;
      const totalPlans = auditPlans.length;
      const openFindings = auditFindings.filter((f) => f.status === "open" || f.status === "in-progress").length;
      const today = new Date().toISOString();
      const overdueCorrectiveActions = correctiveActions.filter(
        (ca) => (ca.status === "open" || ca.status === "in-progress") && ca.dueDate && ca.dueDate < today
      ).length;
      const completedPlans = auditPlans.filter((p) => p.status === "completed").length;
      const completionRate = totalPlans > 0 ? Math.round((completedPlans / totalPlans) * 100) : 0;

      const findingsByType = {
        "major-nonconformity": auditFindings.filter((f) => f.type === "major-nonconformity").length,
        "minor-nonconformity": auditFindings.filter((f) => f.type === "minor-nonconformity").length,
        observation: auditFindings.filter((f) => f.type === "observation").length,
        opportunity: auditFindings.filter((f) => f.type === "opportunity").length,
      };

      const findingsBySeverity = {
        critical: auditFindings.filter((f) => f.severity === "critical").length,
        high: auditFindings.filter((f) => f.severity === "high").length,
        medium: auditFindings.filter((f) => f.severity === "medium").length,
        low: auditFindings.filter((f) => f.severity === "low").length,
      };

      res.json({
        totalPrograms,
        totalPlans,
        completedPlans,
        inProgressPlans: auditPlans.filter((p) => p.status === "in-progress").length,
        plannedPlans: auditPlans.filter((p) => p.status === "planned").length,
        openFindings,
        totalFindings: auditFindings.length,
        overdueCorrectiveActions,
        totalCorrectiveActions: correctiveActions.length,
        completionRate,
        findingsByType,
        findingsBySeverity,
      });
    } catch (error) {
      logger.error("Error fetching audit dashboard:", error);
      res.status(500).json({ error: "Failed to fetch audit dashboard data" });
    }
  });
}
