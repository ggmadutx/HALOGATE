import type { Express, Request, Response } from "express";
import { sql, SQL } from "drizzle-orm";
import { db } from "../db";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";

function getOrgId(req: Request): string | null {
  const u = (req as any).user;
  return (
    u?.orgProfileId ||
    u?.orgId ||
    u?.claims?.metadata?.orgProfileId ||
    u?.claims?.metadata?.orgId ||
    null
  );
}

let auditTablesBootstrapped = false;

async function bootstrapAuditTables(): Promise<void> {
  if (auditTablesBootstrapped) return;

  await db.execute(`
    CREATE TABLE IF NOT EXISTS internal_audit_programs (
      id VARCHAR(100) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      scope TEXT NOT NULL DEFAULT '',
      year INTEGER NOT NULL DEFAULT 2026,
      status VARCHAR(50) NOT NULL DEFAULT 'planned',
      frequency VARCHAR(50) NOT NULL DEFAULT 'annual',
      org_profile_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS internal_audit_plans (
      id VARCHAR(100) PRIMARY KEY,
      program_id VARCHAR(100) NOT NULL,
      name VARCHAR(255) NOT NULL,
      objective TEXT NOT NULL DEFAULT '',
      scope TEXT NOT NULL DEFAULT '',
      auditors JSONB NOT NULL DEFAULT '[]',
      audit_type VARCHAR(50) NOT NULL DEFAULT 'internal',
      scheduled_start TIMESTAMP,
      scheduled_end TIMESTAMP,
      actual_start TIMESTAMP,
      actual_end TIMESTAMP,
      status VARCHAR(50) NOT NULL DEFAULT 'planned',
      org_profile_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS internal_audit_checklists (
      id VARCHAR(100) PRIMARY KEY,
      plan_id VARCHAR(100) NOT NULL,
      control_id VARCHAR(100) NOT NULL DEFAULT '',
      control_name VARCHAR(255) NOT NULL DEFAULT '',
      clause_ref VARCHAR(100) NOT NULL DEFAULT '',
      question TEXT NOT NULL DEFAULT '',
      status VARCHAR(50) NOT NULL DEFAULT 'not-started',
      evidence TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      auditor_notes TEXT NOT NULL DEFAULT '',
      org_profile_id VARCHAR(100) NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS internal_audit_findings (
      id VARCHAR(100) PRIMARY KEY,
      plan_id VARCHAR(100) NOT NULL,
      type VARCHAR(50) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      clause_ref VARCHAR(100) NOT NULL DEFAULT '',
      control_ref VARCHAR(255) NOT NULL DEFAULT '',
      severity VARCHAR(50) NOT NULL DEFAULT 'medium',
      root_cause TEXT NOT NULL DEFAULT '',
      evidence TEXT NOT NULL DEFAULT '',
      status VARCHAR(50) NOT NULL DEFAULT 'open',
      assignee VARCHAR(255) NOT NULL DEFAULT '',
      due_date VARCHAR(50) NOT NULL DEFAULT '',
      org_profile_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS internal_audit_corrective_actions (
      id VARCHAR(100) PRIMARY KEY,
      finding_id VARCHAR(100) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      action_type VARCHAR(50) NOT NULL DEFAULT 'corrective',
      owner VARCHAR(255) NOT NULL DEFAULT '',
      due_date VARCHAR(50) NOT NULL DEFAULT '',
      completion_date VARCHAR(50),
      status VARCHAR(50) NOT NULL DEFAULT 'open',
      verification_method TEXT NOT NULL DEFAULT '',
      verification_notes TEXT NOT NULL DEFAULT '',
      org_profile_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  const existing = await qrows(sql`SELECT id FROM internal_audit_programs LIMIT 1`);
  if (existing.length === 0) {
    await seedAuditData();
  }

  auditTablesBootstrapped = true;
}

async function qrows<T = any>(q: any): Promise<T[]> {
  const result = await db.execute(q);
  return ((result as any).rows ?? result ?? []) as T[];
}

function where(conds: SQL[]): SQL {
  return conds.length ? sql`WHERE ${sql.join(conds, sql` AND `)}` : sql``;
}

async function seedAuditData(): Promise<void> {
  const programs = [
    {
      id: "prog-1",
      name: "Annual ISO 27001 Internal Audit Program",
      description:
        "Comprehensive internal audit program covering all ISO 27001:2022 Annex A controls and ISMS clauses 4-10. Ensures ongoing compliance and continual improvement of the information security management system.",
      scope: "All departments, information assets, and processes within the ISMS scope",
      year: 2026,
      status: "active",
      frequency: "annual",
    },
    {
      id: "prog-2",
      name: "ISO 27701 Privacy Audit Program",
      description:
        "Privacy-focused audit program evaluating the Privacy Information Management System (PIMS) extension controls. Covers PII processing, data subject rights, and privacy-specific controls per ISO 27701.",
      scope:
        "Privacy operations, PII processing activities, data subject rights management, and third-party data processors",
      year: 2026,
      status: "active",
      frequency: "semi-annual",
    },
  ];
  for (const p of programs) {
    await db.execute(
      sql`INSERT INTO internal_audit_programs (id, name, description, scope, year, status, frequency, org_profile_id) VALUES (${p.id}, ${p.name}, ${p.description}, ${p.scope}, ${p.year}, ${p.status}, ${p.frequency}, '1') ON CONFLICT (id) DO NOTHING`,
    );
  }

  const plans = [
    {
      id: "plan-1",
      programId: "prog-1",
      name: "Q4 2025 ISO 27001 Full Scope Audit",
      objective:
        "Evaluate the effectiveness of all Annex A controls and ISMS processes implemented during 2025",
      scope:
        "All Annex A controls (A.5 through A.8), ISMS clauses 4-10, and risk management processes",
      auditors: ["Sarah Chen", "Michael Torres"],
      auditType: "internal",
      scheduledStart: "2025-11-01T09:00:00Z",
      scheduledEnd: "2025-11-30T17:00:00Z",
      actualStart: "2025-11-03T09:00:00Z",
      actualEnd: "2025-12-02T17:00:00Z",
      status: "completed",
    },
    {
      id: "plan-2",
      programId: "prog-1",
      name: "Q1 2026 ISO 27001 Controls Assessment",
      objective:
        "Assess organizational and technological controls effectiveness with focus on recent infrastructure changes",
      scope:
        "A.5 Organizational Controls, A.8 Technological Controls, Clause 6 Planning, Clause 8 Operation",
      auditors: ["Sarah Chen", "David Kim", "Lisa Wang"],
      auditType: "internal",
      scheduledStart: "2026-02-01T09:00:00Z",
      scheduledEnd: "2026-02-28T17:00:00Z",
      actualStart: "2026-02-03T09:00:00Z",
      actualEnd: null,
      status: "in-progress",
    },
    {
      id: "plan-3",
      programId: "prog-2",
      name: "H1 2026 ISO 27701 Privacy Controls Audit",
      objective:
        "Evaluate PIMS extension controls and PII processing compliance ahead of regulatory review",
      scope:
        "ISO 27701 Clauses 6-8, PII Controller controls, PII Processor controls, Data subject rights processes",
      auditors: ["Lisa Wang", "James Rodriguez"],
      auditType: "internal",
      scheduledStart: "2026-04-01T09:00:00Z",
      scheduledEnd: "2026-04-30T17:00:00Z",
      actualStart: null,
      actualEnd: null,
      status: "planned",
    },
  ];
  for (const p of plans) {
    await db.execute(
      sql`INSERT INTO internal_audit_plans (id, program_id, name, objective, scope, auditors, audit_type, scheduled_start, scheduled_end, actual_start, actual_end, status, org_profile_id) VALUES (${p.id}, ${p.programId}, ${p.name}, ${p.objective}, ${p.scope}, ${JSON.stringify(p.auditors)}::jsonb, ${p.auditType}, ${p.scheduledStart}::timestamp, ${p.scheduledEnd}::timestamp, ${p.actualStart ? `${p.actualStart}::timestamp` : null}, ${p.actualEnd ? `${p.actualEnd}::timestamp` : null}, ${p.status}, '1') ON CONFLICT (id) DO NOTHING`,
    );
  }

  const checklists = [
    {
      id: "cl-1",
      planId: "plan-2",
      controlId: "A.5.1",
      controlName: "Policies for information security",
      clauseRef: "A.5.1",
      question:
        "Are information security policies defined, approved by management, published, and communicated to relevant personnel?",
      status: "conforming",
      evidence:
        "Information Security Policy v3.2 approved by CISO on 2026-01-15. Distribution records confirmed.",
      notes: "Policy updated to reflect ISO 27001:2022 requirements",
      auditorNotes:
        "Verified policy approval signature and distribution acknowledgments from all department heads.",
    },
    {
      id: "cl-2",
      planId: "plan-2",
      controlId: "A.5.2",
      controlName: "Information security roles and responsibilities",
      clauseRef: "A.5.2",
      question:
        "Are information security roles and responsibilities clearly defined and allocated?",
      status: "conforming",
      evidence: "RACI matrix documented. Role descriptions include security responsibilities.",
      notes: "Updated RACI matrix includes new cloud security role",
      auditorNotes:
        "RACI matrix is comprehensive. All key roles have documented security responsibilities.",
    },
    {
      id: "cl-3",
      planId: "plan-2",
      controlId: "A.5.3",
      controlName: "Segregation of duties",
      clauseRef: "A.5.3",
      question: "Are conflicting duties and areas of responsibility properly segregated?",
      status: "non-conforming",
      evidence:
        "Access review showed 3 users with conflicting roles in production and development environments.",
      notes: "Segregation gaps identified in DevOps team",
      auditorNotes:
        "Critical finding: Development leads have production deployment access without change approval workflow.",
    },
    {
      id: "cl-4",
      planId: "plan-2",
      controlId: "A.5.9",
      controlName: "Inventory of information and other associated assets",
      clauseRef: "A.5.9",
      question:
        "Is an inventory of information and associated assets maintained with identified owners?",
      status: "conforming",
      evidence:
        "Asset inventory maintained in CMDB with 98% coverage. Quarterly reconciliation records available.",
      notes: "CMDB integration with cloud asset discovery tools",
      auditorNotes:
        "Asset inventory is well-maintained. Cloud assets are auto-discovered and reconciled monthly.",
    },
    {
      id: "cl-5",
      planId: "plan-2",
      controlId: "A.5.15",
      controlName: "Access control",
      clauseRef: "A.5.15",
      question:
        "Are access control rules established and implemented based on business and security requirements?",
      status: "conforming",
      evidence:
        "Access control policy v2.1. RBAC implemented across all critical systems. Quarterly access reviews completed.",
      notes: "Zero-trust architecture implementation in progress",
      auditorNotes:
        "Strong access control framework. Quarterly reviews are thorough and well-documented.",
    },
    {
      id: "cl-6",
      planId: "plan-2",
      controlId: "A.5.18",
      controlName: "Access rights",
      clauseRef: "A.5.18",
      question:
        "Are access rights provisioned, reviewed, modified, and removed in accordance with policy?",
      status: "observation",
      evidence:
        "Access provisioning automated via IAM. Deprovisioning SLA is 48 hours but some accounts show 5-day delays.",
      notes: "Deprovisioning delays noted for contractor accounts",
      auditorNotes:
        "While provisioning is well-automated, deprovisioning for contractors exceeds the 48-hour SLA in 15% of cases.",
    },
    {
      id: "cl-7",
      planId: "plan-2",
      controlId: "A.5.23",
      controlName: "Information security for use of cloud services",
      clauseRef: "A.5.23",
      question:
        "Are processes for cloud service acquisition, use, management, and exit established?",
      status: "in-progress",
      evidence:
        "Cloud security policy drafted. Shared responsibility matrices for AWS and Azure documented.",
      notes: "Cloud exit strategy document under review",
      auditorNotes: "Reviewing cloud exit strategy completeness and testing procedures.",
    },
    {
      id: "cl-8",
      planId: "plan-2",
      controlId: "A.5.24",
      controlName: "Information security incident management planning",
      clauseRef: "A.5.24",
      question:
        "Has the organization planned and prepared for managing information security incidents?",
      status: "conforming",
      evidence:
        "Incident Response Plan v4.0. Tabletop exercises conducted quarterly. RACI for incident roles defined.",
      notes: "Last tabletop exercise conducted January 2026",
      auditorNotes:
        "Excellent incident management preparation. Tabletop exercises are realistic and well-documented.",
    },
    {
      id: "cl-9",
      planId: "plan-2",
      controlId: "A.5.29",
      controlName: "Information security during disruption",
      clauseRef: "A.5.29",
      question:
        "Does the organization plan how to maintain information security during disruption?",
      status: "non-conforming",
      evidence:
        "BCP exists but security considerations are minimal. No security-specific continuity procedures.",
      notes: "BCP does not adequately address security controls during failover",
      auditorNotes:
        "Major gap: Business continuity plan lacks security control requirements during disruption scenarios.",
    },
    {
      id: "cl-10",
      planId: "plan-2",
      controlId: "A.8.1",
      controlName: "User endpoint devices",
      clauseRef: "A.8.1",
      question: "Is information on user endpoint devices adequately protected?",
      status: "conforming",
      evidence:
        "MDM deployed on all corporate devices. Encryption enforced. Remote wipe capability confirmed.",
      notes: "BYOD policy updated to require MDM enrollment",
      auditorNotes: "Endpoint protection is comprehensive. All devices encrypted and MDM-enrolled.",
    },
    {
      id: "cl-11",
      planId: "plan-2",
      controlId: "A.8.2",
      controlName: "Privileged access rights",
      clauseRef: "A.8.2",
      question: "Is the allocation and use of privileged access rights restricted and managed?",
      status: "conforming",
      evidence:
        "PAM solution deployed. Privileged sessions recorded. Just-in-time access implemented.",
      notes: "PAM solution covers 95% of privileged accounts",
      auditorNotes:
        "Strong privileged access management. JIT access reduces standing privileges effectively.",
    },
    {
      id: "cl-12",
      planId: "plan-2",
      controlId: "A.8.5",
      controlName: "Secure authentication",
      clauseRef: "A.8.5",
      question:
        "Are secure authentication technologies and procedures established and implemented?",
      status: "conforming",
      evidence:
        "MFA enforced on all systems. Password policy meets NIST 800-63B. SSO implemented for SaaS applications.",
      notes: "Passwordless authentication pilot underway",
      auditorNotes:
        "Authentication controls exceed requirements. MFA coverage is 100% for all user accounts.",
    },
    {
      id: "cl-13",
      planId: "plan-2",
      controlId: "A.8.8",
      controlName: "Management of technical vulnerabilities",
      clauseRef: "A.8.8",
      question:
        "Is information about technical vulnerabilities obtained, evaluated, and appropriate measures taken?",
      status: "observation",
      evidence:
        "Weekly vulnerability scans. Patch management policy in place. Critical patches applied within 72 hours.",
      notes: "Medium severity patches sometimes exceed 30-day SLA",
      auditorNotes:
        "Good vulnerability management overall. Medium severity patching SLA compliance at 82%, below 95% target.",
    },
    {
      id: "cl-14",
      planId: "plan-2",
      controlId: "A.8.15",
      controlName: "Logging",
      clauseRef: "A.8.15",
      question:
        "Are logs that record activities, exceptions, faults, and other relevant events produced, stored, protected, and analyzed?",
      status: "conforming",
      evidence:
        "Centralized SIEM deployed. Log retention 12 months. Real-time alerting on security events.",
      notes: "SIEM integration covers all critical systems",
      auditorNotes:
        "Comprehensive logging infrastructure. SIEM correlation rules are well-tuned and regularly updated.",
    },
    {
      id: "cl-15",
      planId: "plan-2",
      controlId: "A.8.24",
      controlName: "Use of cryptography",
      clauseRef: "A.8.24",
      question: "Are rules for the effective use of cryptography defined and implemented?",
      status: "in-progress",
      evidence:
        "Cryptographic policy exists. TLS 1.3 enforced. Key management procedures documented.",
      notes: "Reviewing cryptographic algorithm inventory for post-quantum readiness",
      auditorNotes:
        "Currently evaluating post-quantum cryptography migration plan. Base controls are solid.",
    },
    {
      id: "cl-16",
      planId: "plan-2",
      controlId: "A.8.25",
      controlName: "Secure development life cycle",
      clauseRef: "A.8.25",
      question:
        "Are rules for the secure development of software and systems established and applied?",
      status: "conforming",
      evidence:
        "SDLC policy includes security gates. SAST/DAST integrated in CI/CD. Code review mandatory.",
      notes: "DevSecOps practices well-integrated",
      auditorNotes:
        "Mature secure SDLC. Security is embedded in development workflow with automated tooling.",
    },
  ];
  for (const c of checklists) {
    await db.execute(
      sql`INSERT INTO internal_audit_checklists (id, plan_id, control_id, control_name, clause_ref, question, status, evidence, notes, auditor_notes, org_profile_id) VALUES (${c.id}, ${c.planId}, ${c.controlId}, ${c.controlName}, ${c.clauseRef}, ${c.question}, ${c.status}, ${c.evidence}, ${c.notes}, ${c.auditorNotes}, '1') ON CONFLICT (id) DO NOTHING`,
    );
  }

  const findings = [
    {
      id: "find-1",
      planId: "plan-2",
      type: "major-nonconformity",
      title: "Inadequate Segregation of Duties in DevOps",
      description:
        "Development team leads have direct production deployment access without mandatory change approval workflows. Three users identified with conflicting roles spanning development and production environments, violating the principle of segregation of duties.",
      clauseRef: "A.5.3",
      controlRef: "Segregation of duties",
      severity: "critical",
      rootCause:
        "Rapid team growth without corresponding access control review. Legacy access permissions carried forward from startup phase.",
      evidence:
        "Access review report dated 2026-02-10 showing 3 users with conflicting dev/prod roles.",
      status: "open",
      assignee: "David Kim",
      dueDate: "2026-03-15T17:00:00Z",
    },
    {
      id: "find-2",
      planId: "plan-2",
      type: "major-nonconformity",
      title: "Security Controls Missing from Business Continuity Plan",
      description:
        "The business continuity plan does not adequately address information security controls during disruption scenarios. Failover procedures lack security validation steps, and there are no documented security requirements for alternate processing sites.",
      clauseRef: "A.5.29",
      controlRef: "Information security during disruption",
      severity: "high",
      rootCause:
        "BCP was developed by operations team without ISMS integration. Security team not consulted during last BCP update.",
      evidence: "BCP document v2.3 review showing absence of security controls.",
      status: "in-progress",
      assignee: "Sarah Chen",
      dueDate: "2026-03-30T17:00:00Z",
    },
    {
      id: "find-3",
      planId: "plan-2",
      type: "minor-nonconformity",
      title: "Contractor Account Deprovisioning Delays",
      description:
        "Contractor account deprovisioning exceeds the 48-hour SLA in approximately 15% of cases, with some accounts remaining active for up to 5 business days after contract termination.",
      clauseRef: "A.5.18",
      controlRef: "Access rights",
      severity: "medium",
      rootCause:
        "Manual deprovisioning process for contractor accounts. No automated integration between HR system and IAM for contractor lifecycle.",
      evidence:
        "IAM deprovisioning report showing 12 out of 80 contractor offboardings exceeded 48-hour SLA in Q4 2025.",
      status: "in-progress",
      assignee: "Lisa Wang",
      dueDate: "2026-03-20T17:00:00Z",
    },
    {
      id: "find-4",
      planId: "plan-2",
      type: "observation",
      title: "Medium Severity Patch SLA Compliance Below Target",
      description:
        "Medium severity vulnerability patching SLA compliance is at 82%, below the organizational target of 95%.",
      clauseRef: "A.8.8",
      controlRef: "Management of technical vulnerabilities",
      severity: "low",
      rootCause: "Resource constraints in infrastructure team during peak deployment periods.",
      evidence:
        "Vulnerability management dashboard report for Q4 2025 showing medium severity patch compliance at 82%.",
      status: "open",
      assignee: "Michael Torres",
      dueDate: "2026-04-15T17:00:00Z",
    },
    {
      id: "find-5",
      planId: "plan-1",
      type: "opportunity",
      title: "Post-Quantum Cryptography Readiness Assessment",
      description:
        "While current cryptographic controls meet requirements, the organization should proactively assess readiness for post-quantum cryptography migration.",
      clauseRef: "A.8.24",
      controlRef: "Use of cryptography",
      severity: "low",
      rootCause:
        "Emerging technology area not yet mandated by standards but represents forward-looking best practice.",
      evidence:
        "Cryptographic algorithm inventory showing reliance on RSA-2048 and ECDSA for key operations.",
      status: "verified",
      assignee: "James Rodriguez",
      dueDate: "2026-06-30T17:00:00Z",
    },
  ];
  for (const f of findings) {
    await db.execute(
      sql`INSERT INTO internal_audit_findings (id, plan_id, type, title, description, clause_ref, control_ref, severity, root_cause, evidence, status, assignee, due_date, org_profile_id) VALUES (${f.id}, ${f.planId}, ${f.type}, ${f.title}, ${f.description}, ${f.clauseRef}, ${f.controlRef}, ${f.severity}, ${f.rootCause}, ${f.evidence}, ${f.status}, ${f.assignee}, ${f.dueDate}, '1') ON CONFLICT (id) DO NOTHING`,
    );
  }

  const cas = [
    {
      id: "ca-1",
      findingId: "find-1",
      description:
        "Implement mandatory change approval workflow for all production deployments. Remove direct production access from development team leads and establish separate deployment service accounts with approval gates.",
      actionType: "corrective",
      owner: "David Kim",
      dueDate: "2026-03-10T17:00:00Z",
      status: "in-progress",
      verificationMethod:
        "Access review confirming no users have conflicting dev/prod roles. Deployment logs showing all production changes go through approval workflow.",
    },
    {
      id: "ca-2",
      findingId: "find-2",
      description:
        "Integrate information security requirements into the business continuity plan. Add security validation steps to all failover procedures and document security control requirements for alternate processing sites.",
      actionType: "corrective",
      owner: "Sarah Chen",
      dueDate: "2026-03-25T17:00:00Z",
      status: "in-progress",
      verificationMethod:
        "Updated BCP document review against ISO 27001 A.5.29 requirements. Tabletop exercise including security control verification during simulated disruption.",
    },
    {
      id: "ca-3",
      findingId: "find-3",
      description:
        "Automate contractor account deprovisioning by integrating the contractor management system with the IAM platform. Implement automated triggers for account deactivation upon contract end date.",
      actionType: "corrective",
      owner: "Lisa Wang",
      dueDate: "2026-03-15T17:00:00Z",
      status: "open",
      verificationMethod:
        "Automated deprovisioning test with 10 test contractor accounts. IAM report showing 100% SLA compliance for contractor offboardings over 30-day period.",
    },
    {
      id: "ca-4",
      findingId: "find-1",
      description:
        "Establish quarterly access review process specifically for DevOps and engineering teams to prevent recurrence of segregation of duties violations. Include automated detection of conflicting role assignments.",
      actionType: "preventive",
      owner: "David Kim",
      dueDate: "2026-04-01T17:00:00Z",
      status: "open",
      verificationMethod:
        "Quarterly access review reports showing automated conflict detection. Zero segregation of duties violations for two consecutive review cycles.",
    },
  ];
  for (const ca of cas) {
    await db.execute(
      sql`INSERT INTO internal_audit_corrective_actions (id, finding_id, description, action_type, owner, due_date, status, verification_method, verification_notes, org_profile_id) VALUES (${ca.id}, ${ca.findingId}, ${ca.description}, ${ca.actionType}, ${ca.owner}, ${ca.dueDate}, ${ca.status}, ${ca.verificationMethod}, '', '1') ON CONFLICT (id) DO NOTHING`,
    );
  }
}

function toIso(val: any): string | null {
  if (!val) return null;
  return val instanceof Date ? val.toISOString() : String(val);
}

function mapPlan(row: any) {
  return {
    id: row.id,
    programId: row.program_id,
    name: row.name,
    objective: row.objective,
    scope: row.scope,
    auditors: Array.isArray(row.auditors)
      ? row.auditors
      : row.auditors
        ? JSON.parse(row.auditors)
        : [],
    auditType: row.audit_type,
    scheduledStart: toIso(row.scheduled_start),
    scheduledEnd: toIso(row.scheduled_end),
    actualStart: toIso(row.actual_start),
    actualEnd: toIso(row.actual_end),
    status: row.status,
    orgProfileId: row.org_profile_id,
    findingsCount: Number(row.findings_count ?? 0),
    createdAt: toIso(row.created_at),
  };
}

export function registerInternalAuditManagementRoutes(app: Express): void {
  logger.info("[Routes] Registering internal audit management routes");

  app.get(
    "/api/internal-audits/programs",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const rows = await qrows(
          sql`SELECT * FROM internal_audit_programs WHERE org_profile_id = ${orgId} ORDER BY created_at DESC`,
        );
        res.json(
          rows.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description,
            scope: r.scope,
            year: r.year,
            status: r.status,
            frequency: r.frequency,
            orgProfileId: r.org_profile_id,
            createdAt: toIso(r.created_at),
            updatedAt: toIso(r.updated_at),
          })),
        );
      } catch (error) {
        logger.error("Error fetching audit programs:", error);
        res.status(500).json({ error: "Failed to fetch audit programs" });
      }
    }),
  );

  app.post(
    "/api/internal-audits/programs",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgProfileId = getOrgId(req);
        if (!orgProfileId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const { name, description, scope, year, status, frequency } = req.body;
        if (!name) {
          return res.status(400).json({ error: "name is required" });
        }
        const id = `prog-${Date.now()}`;
        await db.execute(
          sql`INSERT INTO internal_audit_programs (id, name, description, scope, year, status, frequency, org_profile_id) VALUES (${id}, ${name}, ${description ?? ""}, ${scope ?? ""}, ${year ?? new Date().getFullYear()}, ${status ?? "planned"}, ${frequency ?? "annual"}, ${orgProfileId})`,
        );
        const [row] = await qrows(sql`SELECT * FROM internal_audit_programs WHERE id = ${id}`);
        res
          .status(201)
          .json({
            id: row.id,
            name: row.name,
            description: row.description,
            scope: row.scope,
            year: row.year,
            status: row.status,
            frequency: row.frequency,
            orgProfileId: row.org_profile_id,
            createdAt: toIso(row.created_at),
            updatedAt: toIso(row.updated_at),
          });
      } catch (error) {
        logger.error("Error creating audit program:", error);
        res.status(500).json({ error: "Failed to create audit program" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/programs/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [prog] = await qrows(
          sql`SELECT * FROM internal_audit_programs WHERE id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        if (!prog) return res.status(404).json({ error: "Audit program not found" });
        const plans = await qrows(
          sql`SELECT p.*, (SELECT COUNT(*) FROM internal_audit_findings WHERE plan_id = p.id) as findings_count FROM internal_audit_plans p WHERE p.program_id = ${req.params.id} AND p.org_profile_id = ${orgId} ORDER BY p.created_at DESC`,
        );
        res.json({
          id: prog.id,
          name: prog.name,
          description: prog.description,
          scope: prog.scope,
          year: prog.year,
          status: prog.status,
          frequency: prog.frequency,
          orgProfileId: prog.org_profile_id,
          createdAt: toIso(prog.created_at),
          updatedAt: toIso(prog.updated_at),
          plans: plans.map(mapPlan),
        });
      } catch (error) {
        logger.error("Error fetching audit program:", error);
        res.status(500).json({ error: "Failed to fetch audit program" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/plans",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const { programId, status } = req.query;
        const conds: SQL[] = [sql`p.org_profile_id = ${orgId}`];
        if (programId) conds.push(sql`p.program_id = ${programId}`);
        if (status) conds.push(sql`p.status = ${status}`);
        const rows = await qrows(
          sql`SELECT p.*, (SELECT COUNT(*) FROM internal_audit_findings WHERE plan_id = p.id) as findings_count FROM internal_audit_plans p ${where(conds)} ORDER BY p.created_at DESC`,
        );
        res.json(rows.map(mapPlan));
      } catch (error) {
        logger.error("Error fetching audit plans:", error);
        res.status(500).json({ error: "Failed to fetch audit plans" });
      }
    }),
  );

  app.post(
    "/api/internal-audits/plans",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgProfileId = getOrgId(req);
        if (!orgProfileId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const {
          programId,
          name,
          objective,
          scope,
          auditors,
          auditType,
          scheduledStart,
          scheduledEnd,
        } = req.body;
        if (!programId || !name) {
          return res.status(400).json({ error: "programId and name are required" });
        }
        const [prog] = await qrows(
          sql`SELECT id FROM internal_audit_programs WHERE id = ${programId} AND org_profile_id = ${orgProfileId}`,
        );
        if (!prog) return res.status(404).json({ error: "Audit program not found" });
        const id = `plan-${Date.now()}`;
        await db.execute(
          sql`INSERT INTO internal_audit_plans (id, program_id, name, objective, scope, auditors, audit_type, scheduled_start, scheduled_end, status, org_profile_id) VALUES (${id}, ${programId}, ${name}, ${objective ?? ""}, ${scope ?? ""}, ${JSON.stringify(auditors ?? [])}::jsonb, ${auditType ?? "internal"}, ${scheduledStart ?? null}, ${scheduledEnd ?? null}, 'planned', ${orgProfileId})`,
        );
        const [row] = await qrows(
          sql`SELECT p.*, 0 as findings_count FROM internal_audit_plans p WHERE p.id = ${id}`,
        );
        res.status(201).json(mapPlan(row));
      } catch (error) {
        logger.error("Error creating audit plan:", error);
        res.status(500).json({ error: "Failed to create audit plan" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/plans/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [planRow] = await qrows(
          sql`SELECT p.*, (SELECT COUNT(*) FROM internal_audit_findings WHERE plan_id = p.id) as findings_count FROM internal_audit_plans p WHERE p.id = ${req.params.id} AND p.org_profile_id = ${orgId}`,
        );
        if (!planRow) return res.status(404).json({ error: "Audit plan not found" });
        const checklist = await qrows(
          sql`SELECT * FROM internal_audit_checklists WHERE plan_id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        const findings = await qrows(
          sql`SELECT * FROM internal_audit_findings WHERE plan_id = ${req.params.id} AND org_profile_id = ${orgId} ORDER BY created_at DESC`,
        );
        res.json({
          ...mapPlan(planRow),
          checklist: checklist.map(mapChecklist),
          findings: findings.map(mapFinding),
        });
      } catch (error) {
        logger.error("Error fetching audit plan:", error);
        res.status(500).json({ error: "Failed to fetch audit plan" });
      }
    }),
  );

  app.patch(
    "/api/internal-audits/plans/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [existing] = await qrows(
          sql`SELECT id FROM internal_audit_plans WHERE id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        if (!existing) return res.status(404).json({ error: "Audit plan not found" });
        const { status, actualStart, actualEnd } = req.body;
        if (status !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_plans SET status = ${status} WHERE id = ${req.params.id}`,
          );
        if (actualStart !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_plans SET actual_start = ${actualStart} WHERE id = ${req.params.id}`,
          );
        if (actualEnd !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_plans SET actual_end = ${actualEnd} WHERE id = ${req.params.id}`,
          );
        const [row] = await qrows(
          sql`SELECT p.*, (SELECT COUNT(*) FROM internal_audit_findings WHERE plan_id = p.id) as findings_count FROM internal_audit_plans p WHERE p.id = ${req.params.id}`,
        );
        res.json(mapPlan(row));
      } catch (error) {
        logger.error("Error updating audit plan:", error);
        res.status(500).json({ error: "Failed to update audit plan" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/plans/:id/checklist",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [plan] = await qrows(
          sql`SELECT id FROM internal_audit_plans WHERE id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        if (!plan) return res.status(404).json({ error: "Audit plan not found" });
        const rows = await qrows(
          sql`SELECT * FROM internal_audit_checklists WHERE plan_id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        res.json(rows.map(mapChecklist));
      } catch (error) {
        logger.error("Error fetching audit checklist:", error);
        res.status(500).json({ error: "Failed to fetch audit checklist" });
      }
    }),
  );

  app.patch(
    "/api/internal-audits/checklist/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [existing] = await qrows(
          sql`SELECT id FROM internal_audit_checklists WHERE id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        if (!existing) return res.status(404).json({ error: "Checklist item not found" });
        const { status, evidence, notes, auditorNotes } = req.body;
        if (status !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_checklists SET status = ${status} WHERE id = ${req.params.id}`,
          );
        if (evidence !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_checklists SET evidence = ${evidence} WHERE id = ${req.params.id}`,
          );
        if (notes !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_checklists SET notes = ${notes} WHERE id = ${req.params.id}`,
          );
        if (auditorNotes !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_checklists SET auditor_notes = ${auditorNotes} WHERE id = ${req.params.id}`,
          );
        const [row] = await qrows(
          sql`SELECT * FROM internal_audit_checklists WHERE id = ${req.params.id}`,
        );
        res.json(mapChecklist(row));
      } catch (error) {
        logger.error("Error updating checklist item:", error);
        res.status(500).json({ error: "Failed to update checklist item" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/findings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const { planId, status, severity } = req.query;
        const conds: SQL[] = [sql`org_profile_id = ${orgId}`];
        if (planId) conds.push(sql`plan_id = ${planId}`);
        if (status) conds.push(sql`status = ${status}`);
        if (severity) conds.push(sql`severity = ${severity}`);
        const rows = await qrows(
          sql`SELECT * FROM internal_audit_findings ${where(conds)} ORDER BY created_at DESC`,
        );
        res.json(rows.map(mapFinding));
      } catch (error) {
        logger.error("Error fetching audit findings:", error);
        res.status(500).json({ error: "Failed to fetch audit findings" });
      }
    }),
  );

  app.post(
    "/api/internal-audits/findings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgProfileId = getOrgId(req);
        if (!orgProfileId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const {
          planId,
          type,
          title,
          description,
          clauseRef,
          controlRef,
          severity,
          rootCause,
          evidence,
          assignee,
          dueDate,
        } = req.body;
        if (!planId || !title || !type) {
          return res.status(400).json({ error: "planId, title, and type are required" });
        }
        const [plan] = await qrows(
          sql`SELECT id FROM internal_audit_plans WHERE id = ${planId} AND org_profile_id = ${orgProfileId}`,
        );
        if (!plan) return res.status(404).json({ error: "Audit plan not found" });
        const id = `find-${Date.now()}`;
        await db.execute(
          sql`INSERT INTO internal_audit_findings (id, plan_id, type, title, description, clause_ref, control_ref, severity, root_cause, evidence, status, assignee, due_date, org_profile_id) VALUES (${id}, ${planId}, ${type}, ${title}, ${description ?? ""}, ${clauseRef ?? ""}, ${controlRef ?? ""}, ${severity ?? "medium"}, ${rootCause ?? ""}, ${evidence ?? ""}, 'open', ${assignee ?? ""}, ${dueDate ?? ""}, ${orgProfileId})`,
        );
        const [row] = await qrows(sql`SELECT * FROM internal_audit_findings WHERE id = ${id}`);
        res.status(201).json(mapFinding(row));
      } catch (error) {
        logger.error("Error creating audit finding:", error);
        res.status(500).json({ error: "Failed to create audit finding" });
      }
    }),
  );

  app.patch(
    "/api/internal-audits/findings/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [existing] = await qrows(
          sql`SELECT id FROM internal_audit_findings WHERE id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        if (!existing) return res.status(404).json({ error: "Audit finding not found" });
        const { status, severity, rootCause, evidence, assignee, dueDate } = req.body;
        if (status !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_findings SET status = ${status} WHERE id = ${req.params.id}`,
          );
        if (severity !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_findings SET severity = ${severity} WHERE id = ${req.params.id}`,
          );
        if (rootCause !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_findings SET root_cause = ${rootCause} WHERE id = ${req.params.id}`,
          );
        if (evidence !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_findings SET evidence = ${evidence} WHERE id = ${req.params.id}`,
          );
        if (assignee !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_findings SET assignee = ${assignee} WHERE id = ${req.params.id}`,
          );
        if (dueDate !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_findings SET due_date = ${dueDate} WHERE id = ${req.params.id}`,
          );
        const [row] = await qrows(
          sql`SELECT * FROM internal_audit_findings WHERE id = ${req.params.id}`,
        );
        res.json(mapFinding(row));
      } catch (error) {
        logger.error("Error updating audit finding:", error);
        res.status(500).json({ error: "Failed to update audit finding" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/corrective-actions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const { findingId, status } = req.query;
        const conds: SQL[] = [sql`org_profile_id = ${orgId}`];
        if (findingId) conds.push(sql`finding_id = ${findingId}`);
        if (status) conds.push(sql`status = ${status}`);
        const rows = await qrows(
          sql`SELECT * FROM internal_audit_corrective_actions ${where(conds)} ORDER BY created_at DESC`,
        );
        res.json(rows.map(mapCA));
      } catch (error) {
        logger.error("Error fetching corrective actions:", error);
        res.status(500).json({ error: "Failed to fetch corrective actions" });
      }
    }),
  );

  app.post(
    "/api/internal-audits/corrective-actions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgProfileId = getOrgId(req);
        if (!orgProfileId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const { findingId, description, actionType, owner, dueDate, verificationMethod } = req.body;
        if (!findingId || !description) {
          return res.status(400).json({ error: "findingId and description are required" });
        }
        const [finding] = await qrows(
          sql`SELECT id FROM internal_audit_findings WHERE id = ${findingId} AND org_profile_id = ${orgProfileId}`,
        );
        if (!finding) return res.status(404).json({ error: "Audit finding not found" });
        const id = `ca-${Date.now()}`;
        await db.execute(
          sql`INSERT INTO internal_audit_corrective_actions (id, finding_id, description, action_type, owner, due_date, status, verification_method, verification_notes, org_profile_id) VALUES (${id}, ${findingId}, ${description}, ${actionType ?? "corrective"}, ${owner ?? ""}, ${dueDate ?? ""}, 'open', ${verificationMethod ?? ""}, '', ${orgProfileId})`,
        );
        const [row] = await qrows(
          sql`SELECT * FROM internal_audit_corrective_actions WHERE id = ${id}`,
        );
        res.status(201).json(mapCA(row));
      } catch (error) {
        logger.error("Error creating corrective action:", error);
        res.status(500).json({ error: "Failed to create corrective action" });
      }
    }),
  );

  app.patch(
    "/api/internal-audits/corrective-actions/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const [existing] = await qrows(
          sql`SELECT id FROM internal_audit_corrective_actions WHERE id = ${req.params.id} AND org_profile_id = ${orgId}`,
        );
        if (!existing) return res.status(404).json({ error: "Corrective action not found" });
        const { status, completionDate, verificationNotes, owner, dueDate } = req.body;
        if (status !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_corrective_actions SET status = ${status} WHERE id = ${req.params.id}`,
          );
        if (completionDate !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_corrective_actions SET completion_date = ${completionDate} WHERE id = ${req.params.id}`,
          );
        if (verificationNotes !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_corrective_actions SET verification_notes = ${verificationNotes} WHERE id = ${req.params.id}`,
          );
        if (owner !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_corrective_actions SET owner = ${owner} WHERE id = ${req.params.id}`,
          );
        if (dueDate !== undefined)
          await db.execute(
            sql`UPDATE internal_audit_corrective_actions SET due_date = ${dueDate} WHERE id = ${req.params.id}`,
          );
        const [row] = await qrows(
          sql`SELECT * FROM internal_audit_corrective_actions WHERE id = ${req.params.id}`,
        );
        res.json(mapCA(row));
      } catch (error) {
        logger.error("Error updating corrective action:", error);
        res.status(500).json({ error: "Failed to update corrective action" });
      }
    }),
  );

  app.get(
    "/api/internal-audits/dashboard",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapAuditTables();
        const orgId = getOrgId(req);
        if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
        const today = new Date().toISOString();

        const [progCount] = await qrows(
          sql`SELECT COUNT(*) as total FROM internal_audit_programs WHERE org_profile_id = ${orgId}`,
        );
        const planCounts = await qrows(
          sql`SELECT status, COUNT(*) as count FROM internal_audit_plans WHERE org_profile_id = ${orgId} GROUP BY status`,
        );
        const findingCounts = await qrows(
          sql`SELECT type, severity, status, COUNT(*) as count FROM internal_audit_findings WHERE org_profile_id = ${orgId} GROUP BY type, severity, status`,
        );
        const [overdueCA] = await qrows(
          sql`SELECT COUNT(*) as count FROM internal_audit_corrective_actions WHERE org_profile_id = ${orgId} AND status IN ('open', 'in-progress') AND due_date != '' AND due_date < ${today}`,
        );
        const [totalCA] = await qrows(
          sql`SELECT COUNT(*) as count FROM internal_audit_corrective_actions WHERE org_profile_id = ${orgId}`,
        );

        const planCountMap = planCounts.reduce((acc: any, r: any) => {
          acc[r.status] = Number(r.count);
          return acc;
        }, {});
        const totalPlans = Object.values(planCountMap).reduce(
          (a: any, b: any) => a + b,
          0,
        ) as number;
        const completedPlans = planCountMap["completed"] || 0;

        const byType: any = {
          "major-nonconformity": 0,
          "minor-nonconformity": 0,
          observation: 0,
          opportunity: 0,
        };
        const bySeverity: any = { critical: 0, high: 0, medium: 0, low: 0 };
        let openFindings = 0;
        let totalFindings = 0;
        for (const r of findingCounts) {
          const count = Number(r.count);
          totalFindings += count;
          if (r.type in byType) byType[r.type] += count;
          if (r.severity in bySeverity) bySeverity[r.severity] += count;
          if (r.status === "open" || r.status === "in-progress") openFindings += count;
        }

        res.json({
          totalPrograms: Number(progCount.total),
          totalPlans,
          completedPlans,
          inProgressPlans: planCountMap["in-progress"] || 0,
          plannedPlans: planCountMap["planned"] || 0,
          openFindings,
          totalFindings,
          overdueCorrectiveActions: Number(overdueCA.count),
          totalCorrectiveActions: Number(totalCA.count),
          completionRate: totalPlans > 0 ? Math.round((completedPlans / totalPlans) * 100) : 0,
          findingsByType: byType,
          findingsBySeverity: bySeverity,
        });
      } catch (error) {
        logger.error("Error fetching audit dashboard:", error);
        res.status(500).json({ error: "Failed to fetch audit dashboard data" });
      }
    }),
  );
}

function mapChecklist(r: any) {
  return {
    id: r.id,
    planId: r.plan_id,
    controlId: r.control_id,
    controlName: r.control_name,
    clauseRef: r.clause_ref,
    question: r.question,
    status: r.status,
    evidence: r.evidence,
    notes: r.notes,
    auditorNotes: r.auditor_notes,
    orgProfileId: r.org_profile_id,
  };
}

function mapFinding(r: any) {
  return {
    id: r.id,
    planId: r.plan_id,
    type: r.type,
    title: r.title,
    description: r.description,
    clauseRef: r.clause_ref,
    controlRef: r.control_ref,
    severity: r.severity,
    rootCause: r.root_cause,
    evidence: r.evidence,
    status: r.status,
    assignee: r.assignee,
    dueDate: r.due_date,
    orgProfileId: r.org_profile_id,
    createdAt: toIso(r.created_at),
  };
}

function mapCA(r: any) {
  return {
    id: r.id,
    findingId: r.finding_id,
    description: r.description,
    actionType: r.action_type,
    owner: r.owner,
    dueDate: r.due_date,
    completionDate: r.completion_date ?? null,
    status: r.status,
    verificationMethod: r.verification_method,
    verificationNotes: r.verification_notes,
    orgProfileId: r.org_profile_id,
    createdAt: toIso(r.created_at),
  };
}
