/**
 * Seed SOC 2 Type I TSC control mapping for Halogate Enterprise (org_profile_id = '1')
 *
 * Creates:
 *   1. A new Statement of Applicability with framework = "SOC 2 Type I"
 *   2. 38 SOC 2 TSC control entries (CC1–CC9 + A1 + C1)
 *   3. Two open compliance calendar items:
 *      - External penetration test  (due 2026-06-30, Q2 2026)
 *      - BCDR tabletop/failover drill (due 2026-09-30, Q3 2026)
 *
 * Run: node node_modules/tsx/dist/cli.mjs scripts/seed-soc2-controls.ts
 */

import { db } from "../server/db";
import { sql } from "drizzle-orm";

const ORG_ID = "1"; // Halogate Enterprise

// ── SOC 2 TSC control definitions ─────────────────────────────────────────

interface TscControl {
  annexRef: string;
  controlTitle: string;
  controlDescription: string;
  theme: string;
  implementationStatus: string;
  implementationEvidence: string;
  responsibleParty: string;
  notes: string;
}

const TSC_CONTROLS: TscControl[] = [
  // ── CC1 Control Environment ──────────────────────────────────────────────
  {
    annexRef: "CC1.1",
    controlTitle: "Commitment to Integrity and Ethical Values",
    controlDescription: "The entity demonstrates a commitment to integrity and ethical values (COSO Principle 1).",
    theme: "CC1 — Control Environment",
    implementationStatus: "implemented",
    implementationEvidence: "Code of Conduct (CoC-001) published 2026-01-30. Annual acknowledgment required. HR Security Policy (POL-010) includes integrity and ethical conduct requirements.",
    responsibleParty: "Founder/CEO",
    notes: "Code of Conduct seeded 2026-03-04. Annual acknowledgment workflow to be configured in policy acknowledgments module.",
  },
  {
    annexRef: "CC1.2",
    controlTitle: "Board Oversight and Independence",
    controlDescription: "The board of directors demonstrates independence from management and exercises oversight of internal controls (COSO Principle 2).",
    theme: "CC1 — Control Environment",
    implementationStatus: "partially_implemented",
    implementationEvidence: "Founder/CEO exercises oversight as sole governing authority at current stage. No independent board; compensating control: documented management review cadence and risk register reviewed quarterly.",
    responsibleParty: "Founder/CEO",
    notes: "Compensating control: Q1 2026 risk workshop documented (2026-03-04). Independent board or advisory committee planned as growth milestone.",
  },
  {
    annexRef: "CC1.3",
    controlTitle: "Organisational Structure and Authority",
    controlDescription: "Management establishes, with board oversight, structures, reporting lines, and appropriate authorities and responsibilities (COSO Principle 3).",
    theme: "CC1 — Control Environment",
    implementationStatus: "implemented",
    implementationEvidence: "Privacy Roles and Responsibilities Matrix (published) defines all key roles. ISMS Scope Document defines system boundary. RACI documented for data protection and compliance functions.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC1.4",
    controlTitle: "Competence and Development",
    controlDescription: "The entity demonstrates a commitment to attract, develop, and retain competent individuals (COSO Principle 4).",
    theme: "CC1 — Control Environment",
    implementationStatus: "implemented",
    implementationEvidence: "HR Security Policy (POL-010) requires background checks for roles with system access. Annual security awareness training tracked in LMS. Training completion records maintained.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC1.5",
    controlTitle: "Individual Accountability",
    controlDescription: "The entity holds individuals accountable for internal control responsibilities in pursuit of objectives (COSO Principle 5).",
    theme: "CC1 — Control Environment",
    implementationStatus: "implemented",
    implementationEvidence: "Policy acknowledgment workflow captures signed acceptance of security policies. Performance accountability embedded in Code of Conduct (CoC-001). Violations tracked in audit log.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC2 Communication and Information ───────────────────────────────────
  {
    annexRef: "CC2.1",
    controlTitle: "Quality Information",
    controlDescription: "The entity obtains or generates and uses relevant, quality information to support the functioning of internal control (COSO Principle 13).",
    theme: "CC2 — Communication and Information",
    implementationStatus: "implemented",
    implementationEvidence: "Risk register (60 entries, reviewed 2026-03-04) provides quality risk intelligence. Compliance calendar tracks deadlines. Audit logs provide operational data. Privacy dashboards surface control gaps in real-time.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC2.2",
    controlTitle: "Internal Communication",
    controlDescription: "The entity internally communicates information, including objectives and responsibilities for internal control, necessary to support the functioning of internal control (COSO Principle 14).",
    theme: "CC2 — Communication and Information",
    implementationStatus: "implemented",
    implementationEvidence: "All 15 security and privacy policies published in policy management system. Training modules deployed. Policy acknowledgment workflow confirms receipt. ISMS scope communicated to all team members.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC2.3",
    controlTitle: "External Communication",
    controlDescription: "The entity communicates with external parties regarding matters affecting the functioning of internal control (COSO Principle 15).",
    theme: "CC2 — Communication and Information",
    implementationStatus: "implemented",
    implementationEvidence: "Global Privacy Policy and California Consumer Privacy Notice published externally. Customer-facing Data Processing Agreement template available. Sub-processor register maintained. Status page for service availability communications.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC3 Risk Assessment ──────────────────────────────────────────────────
  {
    annexRef: "CC3.1",
    controlTitle: "Specified Objectives",
    controlDescription: "The entity specifies objectives with sufficient clarity to enable the identification and assessment of risks to the achievement of objectives (COSO Principle 6).",
    theme: "CC3 — Risk Assessment",
    implementationStatus: "implemented",
    implementationEvidence: "Privacy Program Charter defines objectives. ISMS Scope Document establishes system boundaries and service objectives. 60-item risk register maps risks to specific objectives.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC3.2",
    controlTitle: "Risk Identification",
    controlDescription: "The entity identifies risks to the achievement of its objectives across the entity and analyzes risks as a basis for determining how the risks should be managed (COSO Principle 7).",
    theme: "CC3 — Risk Assessment",
    implementationStatus: "implemented",
    implementationEvidence: "60-entry risk register reviewed in Q1 2026 workshop (2026-03-04). Residual scores calibrated. Treatment plans assigned. Next reviews scheduled quarterly/semi-annually based on residual score.",
    responsibleParty: "Founder/CEO",
    notes: "Risk workshop notes documented. Next quarterly review: 2026-06-04 for medium+ risks.",
  },
  {
    annexRef: "CC3.3",
    controlTitle: "Fraud Risk Assessment",
    controlDescription: "The entity considers the potential for fraud in assessing risks to the achievement of its objectives (COSO Principle 8).",
    theme: "CC3 — Risk Assessment",
    implementationStatus: "partially_implemented",
    implementationEvidence: "Anti-Money Laundering and KYC Policy published. Risk register includes fraud-related risk categories. Formal fraud risk assessment not yet separately documented.",
    responsibleParty: "Founder/CEO",
    notes: "Standalone fraud risk assessment to be completed before Type II audit.",
  },
  {
    annexRef: "CC3.4",
    controlTitle: "Change Risk Identification",
    controlDescription: "The entity identifies and assesses changes that could significantly impact the system of internal control (COSO Principle 9).",
    theme: "CC3 — Risk Assessment",
    implementationStatus: "implemented",
    implementationEvidence: "Change Management Policy (POL-007) requires risk assessment for all normal and emergency changes. Change requests documented in CAB system. Database schema and security control changes require CEO approval.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC4 Monitoring of Controls ───────────────────────────────────────────
  {
    annexRef: "CC4.1",
    controlTitle: "Ongoing and Separate Evaluations",
    controlDescription: "The entity selects, develops, and performs ongoing and/or separate evaluations to ascertain whether the components of internal control are present and functioning (COSO Principle 16).",
    theme: "CC4 — Monitoring of Controls",
    implementationStatus: "implemented",
    implementationEvidence: "9 automated compliance cron jobs run daily monitoring (training deadlines, DSAR deadlines, policy review dates, risk review dates). Quarterly risk register reviews. Annual compliance self-assessment.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC4.2",
    controlTitle: "Control Deficiency Evaluation and Communication",
    controlDescription: "The entity evaluates and communicates internal control deficiencies in a timely manner to those parties responsible for taking corrective action (COSO Principle 17).",
    theme: "CC4 — Monitoring of Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Compliance gap automation (Phase 2) surfaces control gaps to responsible parties. Audit findings tracked with severity levels and escalation. Compliance calendar items created for open action items.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC5 Control Activities ────────────────────────────────────────────────
  {
    annexRef: "CC5.1",
    controlTitle: "Risk-Mitigating Control Activities",
    controlDescription: "The entity selects and develops control activities that contribute to the mitigation of risks to the achievement of objectives to acceptable levels (COSO Principle 10).",
    theme: "CC5 — Control Activities",
    implementationStatus: "implemented",
    implementationEvidence: "Access controls (MFA, RBAC), encryption (TLS 1.2+, AES-256), change management, incident response, and vendor assessment controls documented and deployed. Risk register maps each risk to mitigation controls.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC5.2",
    controlTitle: "Technology General Controls",
    controlDescription: "The entity also selects and develops general control activities over technology to support the achievement of objectives (COSO Principle 11).",
    theme: "CC5 — Control Activities",
    implementationStatus: "implemented",
    implementationEvidence: "Multi-Factor Authentication Enforcement Policy deployed. Secure Development Policy (POL-011) enforces secure SDLC. Vulnerability Management Policy (POL-015) tracks patching cadence. Automated CI/CD with security gates.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC5.3",
    controlTitle: "Policy and Procedure Deployment",
    controlDescription: "The entity deploys control activities through policies that establish what is expected and procedures that put policies into action (COSO Principle 12).",
    theme: "CC5 — Control Activities",
    implementationStatus: "implemented",
    implementationEvidence: "15 security and privacy policies published in policy management system. Operational SOPs documented. Policy version history maintained. Annual review cycle enforced.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC6 Logical and Physical Access Controls ─────────────────────────────
  {
    annexRef: "CC6.1",
    controlTitle: "Logical Access Security",
    controlDescription: "The entity implements logical access security software, infrastructure, and architectures over protected information assets to protect them from security events to meet the entity's objectives.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Access Control Policy (POL-003) enforced. RBAC implemented (admin, compliance_officer, viewer roles). Session management with JWT. API rate limiting. Database parameterised queries prevent SQL injection.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC6.2",
    controlTitle: "User Registration and Authorization",
    controlDescription: "Prior to issuing system credentials and granting system access, the entity registers and authorizes new internal and external users whose access is administered by the entity.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "User registration workflow with email verification. Manager approval for sensitive access. MFA enforced before first system access (POL-003). New user onboarding process documented in POL-010.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC6.3",
    controlTitle: "Access Modification and Removal",
    controlDescription: "The entity authorizes, modifies, or removes access to data, software, functions, and other protected information assets based on roles, responsibilities, or the system design and changes.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Role-based access changes tracked in audit log. Offboarding checklist (POL-010 §8.1) requires access revocation within 24 hours. Semi-annual access reviews per POL-010 §6.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC6.4",
    controlTitle: "Physical Access Restrictions",
    controlDescription: "The entity restricts physical access to facilities and protected information assets to authorised personnel to meet the entity's objectives.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Halogate operates fully remote with no customer-managed data centre. Physical security delegated to Neon (database) and Replit (hosting), both with SOC 2 certified facilities. Remote work security requirements in POL-010 §12.",
    responsibleParty: "Founder/CEO",
    notes: "Physical access reliance on provider controls — documented in vendor risk register.",
  },
  {
    annexRef: "CC6.5",
    controlTitle: "Decommissioning of Assets",
    controlDescription: "The entity discontinues logical and physical protections over physical assets only after the ability to read or recover data and software from those assets has been diminished.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Data Retention and Disposal Policy defines media sanitisation procedures. Crypto-shredding capability for customer data deletion (Cryptography Policy POL-013 §10). Asset Management Policy (POL-012) governs device decommissioning.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC6.6",
    controlTitle: "External Threat Logical Access",
    controlDescription: "The entity implements logical access security measures to protect against threats from sources outside its system boundaries.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "TLS 1.2+ for all external communications. Web Application Firewall (provider-level). Rate limiting on all API endpoints. HTTPS-only. External-facing API authentication with JWT. Vulnerability Management Policy (POL-015).",
    responsibleParty: "Founder/CEO",
    notes: "Penetration test scheduled Q2 2026 to validate external boundary controls.",
  },
  {
    annexRef: "CC6.7",
    controlTitle: "Information Transmission Restrictions",
    controlDescription: "The entity restricts the transmission, movement, and removal of information to authorised internal and external users and processes.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Cryptography Policy (POL-013) mandates TLS for all data in transit. Data classification standard defines handling rules. Export controls on sensitive reports. DLP approach documented in Data Protection Policy (POL-004).",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC6.8",
    controlTitle: "Malicious Software Prevention",
    controlDescription: "The entity implements controls to prevent or detect and act upon the introduction of unauthorised or malicious software.",
    theme: "CC6 — Logical and Physical Access Controls",
    implementationStatus: "implemented",
    implementationEvidence: "Secure Development Policy (POL-011) mandates dependency scanning in CI/CD. NPM audit on every build. No execution of unverified third-party code. Acceptable Use Policy (POL-002) prohibits installation of unapproved software.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC7 System Operations ─────────────────────────────────────────────────
  {
    annexRef: "CC7.1",
    controlTitle: "Detection and Monitoring of Anomalies",
    controlDescription: "To meet its objectives, the entity uses detection and monitoring procedures to identify anomalous activity and the activity is monitored and the condition of assets is evaluated on an ongoing basis.",
    theme: "CC7 — System Operations",
    implementationStatus: "implemented",
    implementationEvidence: "Audit log captures all authentication events, data access, and administrative actions. Compliance monitoring crons run daily. Error rate and performance monitoring via application observability stack.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC7.2",
    controlTitle: "System Component Monitoring",
    controlDescription: "The entity monitors system components and the operation of those components for anomalies that are indicative of malicious acts, natural disasters, and errors.",
    theme: "CC7 — System Operations",
    implementationStatus: "partially_implemented",
    implementationEvidence: "Application-level error monitoring in place. Infrastructure monitoring delegated to Neon and Replit status pages. Dedicated SIEM not yet deployed.",
    responsibleParty: "Founder/CEO",
    notes: "Enhanced monitoring (SIEM or equivalent) on roadmap for SOC 2 Type II.",
  },
  {
    annexRef: "CC7.3",
    controlTitle: "Security Event Evaluation",
    controlDescription: "The entity evaluates security events to determine whether they could or have resulted in a failure of the entity to meet its objectives.",
    theme: "CC7 — System Operations",
    implementationStatus: "implemented",
    implementationEvidence: "Security Incident Response Plan defines severity classification and evaluation criteria. Incident records table captures all events with severity, status, and resolution. CEO review required for all P1/P2 incidents.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC7.4",
    controlTitle: "Incident Response",
    controlDescription: "The entity responds to identified security incidents by executing a defined incident management procedure to understand, contain, and remediate the incident.",
    theme: "CC7 — System Operations",
    implementationStatus: "implemented",
    implementationEvidence: "Security Incident Response Plan (POL-005) published 2026-01-10. Incident lifecycle: detection → triage → contain → eradicate → recover → post-mortem. DSAR platform handles privacy incident workflows automatically.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "CC7.5",
    controlTitle: "Incident Recovery Activities",
    controlDescription: "The entity identifies, develops, and implements activities to recover from identified security incidents.",
    theme: "CC7 — System Operations",
    implementationStatus: "implemented",
    implementationEvidence: "Business Continuity Policy (POL-008) defines tiered recovery procedures with RTO/RPO targets. Neon PITR provides < 15 min RPO. Application rollback procedure documented in Change Management Policy (POL-007).",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC8 Change Management ─────────────────────────────────────────────────
  {
    annexRef: "CC8.1",
    controlTitle: "Change Management",
    controlDescription: "The entity authorizes, designs, develops or acquires, configures, documents, tests, approves, and implements changes to infrastructure, data, software, and procedures to meet its objectives.",
    theme: "CC8 — Change Management",
    implementationStatus: "implemented",
    implementationEvidence: "Change Management Policy (POL-007) governs all change categories (standard, normal, emergency). All production changes tracked in Git with PR-based peer review. Database schema changes require CEO approval. Emergency change post-hoc review within 24 hours.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── CC9 Risk Mitigation ───────────────────────────────────────────────────
  {
    annexRef: "CC9.1",
    controlTitle: "Business Disruption Risk Mitigation",
    controlDescription: "The entity identifies, selects, and develops risk mitigation activities for risks arising from potential business disruptions.",
    theme: "CC9 — Risk Mitigation",
    implementationStatus: "partially_implemented",
    implementationEvidence: "Business Continuity Policy (POL-008) defines disruption scenarios and recovery procedures. Risk register identifies operational disruption risks with mitigation plans. BCDR tabletop drill scheduled Q3 2026.",
    responsibleParty: "Founder/CEO",
    notes: "BCDR drill (tabletop + failover) scheduled 2026-09-30 — open compliance calendar item.",
  },
  {
    annexRef: "CC9.2",
    controlTitle: "Vendor and Business Partner Risk",
    controlDescription: "The entity assesses and manages risks associated with vendors and business partners.",
    theme: "CC9 — Risk Mitigation",
    implementationStatus: "implemented",
    implementationEvidence: "Vendor Management Policy (POL-006) and Third-Party Risk Management Policy published. Vendor Security Assessment Standard defines due diligence requirements. Sub-processor register maintained. Annual vendor reviews conducted.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },

  // ── A1 Availability ───────────────────────────────────────────────────────
  {
    annexRef: "A1.1",
    controlTitle: "Availability Capacity Management",
    controlDescription: "The entity maintains, monitors, and evaluates current processing capacity and use of system components (inputs, throughput, and outputs) to manage capacity demand and enable the implementation of additional capacity to help meet its objectives.",
    theme: "A1 — Availability",
    implementationStatus: "implemented",
    implementationEvidence: "Neon serverless database scales automatically. Replit platform provides horizontal scaling. Application performance monitored continuously. Load tested as part of release cycle.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "A1.2",
    controlTitle: "Recovery Infrastructure",
    controlDescription: "The entity authorizes, designs, develops or acquires, implements, operates, approves, maintains, and monitors environmental protections, software, data back-up processes, and recovery infrastructure.",
    theme: "A1 — Availability",
    implementationStatus: "implemented",
    implementationEvidence: "Business Continuity Policy (POL-008) defines backup strategy: Neon PITR (continuous, 7-day retention), application backups every 6 hours (90-day retention), full weekly exports (1-year retention). All backups encrypted.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "A1.3",
    controlTitle: "Recovery Plan Testing",
    controlDescription: "The entity tests recovery plan procedures supporting system recovery to meet its objectives.",
    theme: "A1 — Availability",
    implementationStatus: "not_started",
    implementationEvidence: "Recovery plan documented. Testing not yet performed. BCDR drill and backup restoration test scheduled Q3 2026.",
    responsibleParty: "Founder/CEO",
    notes: "Open compliance calendar item: BCDR drill due 2026-09-30. This is a known gap for Type I; must be completed before Type II.",
  },

  // ── C1 Confidentiality ────────────────────────────────────────────────────
  {
    annexRef: "C1.1",
    controlTitle: "Confidential Information Identification and Maintenance",
    controlDescription: "The entity identifies and maintains confidential information to meet the entity's objectives related to confidentiality.",
    theme: "C1 — Confidentiality",
    implementationStatus: "implemented",
    implementationEvidence: "Data Classification Standard defines confidentiality tiers. Data Protection Policy (POL-004) governs handling of each tier. PII identified and mapped in data flow diagrams. Cryptography Policy (POL-013) mandates encryption of confidential data at rest and in transit.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
  {
    annexRef: "C1.2",
    controlTitle: "Confidential Information Disposal",
    controlDescription: "The entity disposes of confidential information to meet the entity's objectives related to confidentiality.",
    theme: "C1 — Confidentiality",
    implementationStatus: "implemented",
    implementationEvidence: "Data Retention and Disposal Policy defines retention schedules and disposal procedures. Crypto-shredding implemented for customer data deletion (right to erasure). Destruction certificates issued for physical media. DSAR erasure workflow automated in platform.",
    responsibleParty: "Founder/CEO",
    notes: "",
  },
];

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log("=== Halogate — Seed SOC 2 Type I TSC Controls ===\n");

  // ── Step 1: Create SOC 2 Type I SOA ───────────────────────────────────────
  const existing = await db.execute(
    sql`SELECT id FROM statement_of_applicability WHERE org_profile_id = ${ORG_ID} AND framework = 'SOC 2 Type I'`
  );

  let soaId: string;
  if (existing.rows.length > 0) {
    soaId = existing.rows[0].id as string;
    console.log(`  ↷ SKIP  SOA — already present (id=${soaId})`);
  } else {
    const result = await db.execute(sql`
      INSERT INTO statement_of_applicability (
        org_profile_id, name, version, framework, scope, status,
        approved_by, approved_at, effective_date, next_review_date, notes,
        created_at, updated_at
      ) VALUES (
        ${ORG_ID},
        'Halogate SOC 2 Type I Statement of Applicability',
        '1.0',
        'SOC 2 Type I',
        'Halogate SaaS privacy and compliance management platform. Scope includes: production application (web + API), database (Neon PostgreSQL), application hosting (Replit), authentication services, and all customer data processing. Trust Service Criteria in scope: Security (CC1–CC9), Availability (A1), Confidentiality (C1).',
        'approved',
        'Geoffrey Madu Jr.',
        '2026-03-04T10:00:00.000Z'::timestamptz,
        '2026-03-04T00:00:00.000Z'::timestamptz,
        '2027-03-04T00:00:00.000Z'::timestamptz,
        'Approved at Q1 2026 compliance review. Covers SOC 2 Type I readiness assessment. Type II audit planned for H1 2027 pending completion of BCDR drill and penetration test.',
        NOW(), NOW()
      ) RETURNING id
    `);
    soaId = result.rows[0].id as string;
    console.log(`  ✓ CREATE SOA  id=${soaId}`);
  }

  // ── Step 2: Seed TSC control entries ──────────────────────────────────────
  let inserted = 0;
  let skipped = 0;

  for (const ctrl of TSC_CONTROLS) {
    const existingCtrl = await db.execute(
      sql`SELECT id FROM soa_control_entries WHERE soa_id = ${soaId} AND annex_ref = ${ctrl.annexRef}`
    );

    if (existingCtrl.rows.length > 0) {
      skipped++;
      continue;
    }

    await db.execute(sql`
      INSERT INTO soa_control_entries (
        soa_id, org_profile_id, annex_ref, control_title, control_description,
        theme, applicable, implementation_status, implementation_evidence,
        responsible_party, last_assessed_at, notes,
        created_at, updated_at
      ) VALUES (
        ${soaId}, ${ORG_ID},
        ${ctrl.annexRef}, ${ctrl.controlTitle}, ${ctrl.controlDescription},
        ${ctrl.theme}, true,
        ${ctrl.implementationStatus}, ${ctrl.implementationEvidence},
        ${ctrl.responsibleParty},
        '2026-03-04T10:00:00.000Z'::timestamptz,
        ${ctrl.notes},
        NOW(), NOW()
      )
    `);
    inserted++;
  }

  console.log(`  ✓ TSC Controls — ${inserted} inserted, ${skipped} skipped (${TSC_CONTROLS.length} total)`);

  // ── Step 3: Add open compliance calendar items ────────────────────────────
  const calItems = [
    {
      title: "External Penetration Test — Q2 2026",
      description: "Commission and complete an external black-box penetration test against the Halogate production environment. Scope: web application, API endpoints, authentication flows, and external network perimeter. Required for SOC 2 Type II readiness. Findings to be remediated and retested before Type II audit.",
      dueDate: "2026-06-30T23:59:59.000Z",
      status: "upcoming",
      notes: "SOC 2 Type I gap item. Vendor selection to begin Q2 2026. Budget approval required. Results feed into CC6.6 (External Threat Logical Access) evidence package.",
    },
    {
      title: "BCDR Tabletop Exercise and Failover Drill — Q3 2026",
      description: "Conduct a business continuity and disaster recovery exercise covering: (1) tabletop walkthrough of P1 outage scenario with full team, (2) database point-in-time restore test from Neon backup, (3) application failover simulation. Document results per Business Continuity Policy (POL-008) §7. Required for SOC 2 Type II A1.3 evidence.",
      dueDate: "2026-09-30T23:59:59.000Z",
      status: "upcoming",
      notes: "SOC 2 Type I gap item. Known gap: A1.3 (Recovery Plan Testing) currently 'not_started'. Must complete before Type II audit. Assign incident commander and communications lead before exercise.",
    },
  ];

  let calInserted = 0;
  let calSkipped = 0;

  for (const item of calItems) {
    const existingCal = await db.execute(
      sql`SELECT id FROM compliance_calendar WHERE title = ${item.title}`
    );

    if (existingCal.rows.length > 0) {
      console.log(`  ↷ SKIP  Calendar: "${item.title}"`);
      calSkipped++;
      continue;
    }

    await db.execute(sql`
      INSERT INTO compliance_calendar (title, description, due_date, org_id, status, notes, created_at, updated_at)
      VALUES (
        ${item.title}, ${item.description},
        ${item.dueDate}::timestamptz,
        1,
        ${item.status}::compliance_calendar_status,
        ${item.notes},
        NOW(), NOW()
      )
    `);
    console.log(`  ✓ Calendar: "${item.title}"`);
    calInserted++;
  }

  if (calSkipped > 0 && calInserted === 0) {
    console.log(`  ↷ SKIP  Calendar items — already present`);
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log(`\nDone.`);
  console.log(`  SOA id:        ${soaId}`);
  console.log(`  TSC controls:  ${inserted} inserted, ${skipped} skipped`);
  console.log(`  Calendar:      ${calInserted} inserted, ${calSkipped} skipped`);
  process.exit(0);
}

main().catch((e) => {
  console.error("Error:", e.message);
  process.exit(1);
});
