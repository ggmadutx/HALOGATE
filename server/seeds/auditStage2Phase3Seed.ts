import { db } from "../db";
import { bcdrPlans, bcdrTests, capaRegister, orgProfiles } from "@shared/schema";
import { eq, sql, count } from "drizzle-orm";
import { logger } from "../logger";

export async function seedPhase3Data() {
  try {
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(1);
    if (!orgs.length) {
      logger.info("[Phase3 Seed] No org profiles found, skipping seed");
      return;
    }
    const orgId = orgs[0].id;

    const [existingCapas] = await db
      .select({ cnt: count() })
      .from(capaRegister)
      .where(eq(capaRegister.orgProfileId, orgId));
    const [existingTests] = await db
      .select({ cnt: count() })
      .from(bcdrTests)
      .where(eq(bcdrTests.orgProfileId, orgId));
    const capaExists = existingCapas && existingCapas.cnt > 0;
    const testsExist = existingTests && existingTests.cnt > 0;

    if (capaExists && testsExist) {
      logger.info("[Phase3 Seed] Phase 3 data already exists, skipping seed");
      return;
    }

    logger.info(`[Phase3 Seed] Seeding Phase 3 data for org ${orgId}...`);

    const capaRecords = [
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-001",
        type: "corrective",
        sourceType: "internal_audit",
        sourceDescription: "ISO 27001 Stage 1 audit finding",
        nonconformityType: "major",
        nonconformityDescription:
          "Incomplete access review process for privileged accounts - no periodic recertification of admin-level access rights",
        clauseReference: "A.9.2.5",
        affectedProcess: "Identity & Access Management",
        affectedControls: ["A.9.2.1", "A.9.2.5", "A.9.2.6"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "No automated tooling for access reviews; manual process was ad-hoc and lacked accountability tracking",
        rootCauseCategory: "Process Gap",
        actionPlan:
          "Implement quarterly privileged access reviews with automated workflow and approval tracking",
        actionSteps: JSON.stringify([
          {
            step: "Deploy access review automation tool",
            owner: "IT Security",
            dueDate: "2026-03-15",
          },
          {
            step: "Define review cadence and escalation procedures",
            owner: "CISO",
            dueDate: "2026-03-01",
          },
          { step: "Train IAM team on new process", owner: "Training", dueDate: "2026-03-30" },
        ]),
        expectedOutcome: "100% of privileged accounts reviewed quarterly with documented approvals",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-10"),
        targetCompletionDate: new Date("2026-03-31"),
        status: "in_progress",
        priority: "critical",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-002",
        type: "corrective",
        sourceType: "internal_audit",
        sourceDescription: "Data protection impact assessment finding",
        nonconformityType: "major",
        nonconformityDescription:
          "Missing encryption at rest for PII data stores in secondary backup systems",
        clauseReference: "A.10.1.1",
        affectedProcess: "Data Protection",
        affectedControls: ["A.10.1.1", "A.10.1.2"],
        rootCauseMethod: "Fishbone",
        rootCauseAnalysis:
          "Backup migration to new provider did not include encryption configuration in deployment scripts",
        rootCauseCategory: "Technical Debt",
        actionPlan:
          "Enable AES-256 encryption at rest for all backup storage volumes and verify configuration",
        expectedOutcome: "All PII data stores encrypted at rest with verified key management",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-05"),
        targetCompletionDate: new Date("2026-02-28"),
        actualCompletionDate: new Date("2026-02-15"),
        verificationRequired: true,
        verifiedBy: "CISO",
        verificationDate: new Date("2026-02-18"),
        verificationMethod: "Technical audit of backup encryption settings",
        verificationEvidence: "Encryption verification report EV-2026-042",
        effectivenessConfirmed: true,
        effectivenessNotes:
          "All backup volumes verified encrypted; key rotation schedule confirmed",
        status: "verified_closed",
        priority: "critical",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-003",
        type: "preventive",
        sourceType: "risk_assessment",
        sourceDescription: "Annual risk assessment 2026",
        nonconformityType: "observation",
        nonconformityDescription:
          "Insufficient logging and monitoring for cloud infrastructure changes - CloudTrail gaps identified",
        clauseReference: "A.12.4.1",
        affectedProcess: "Security Monitoring",
        affectedControls: ["A.12.4.1", "A.12.4.3"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "CloudTrail was configured only for management events; data events and S3 access logs were not enabled",
        rootCauseCategory: "Configuration Error",
        actionPlan:
          "Enable comprehensive CloudTrail logging including data events and integrate with SIEM",
        expectedOutcome:
          "Full audit trail coverage for all cloud API calls with real-time alerting",
        ownerId: "1",
        identifiedDate: new Date("2026-01-15"),
        targetCompletionDate: new Date("2026-04-15"),
        status: "open",
        priority: "high",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-004",
        type: "corrective",
        sourceType: "incident",
        sourceDescription: "Security incident SI-2026-003",
        nonconformityType: "major",
        nonconformityDescription:
          "Failure to detect unauthorized VPN access from compromised credentials within 24 hours",
        clauseReference: "A.16.1.4",
        affectedProcess: "Incident Detection",
        affectedControls: ["A.16.1.2", "A.16.1.4", "A.16.1.5"],
        rootCauseMethod: "Fault Tree",
        rootCauseAnalysis:
          "SIEM alert rules did not cover geographic anomaly detection for VPN logins; SOC team had no escalation procedure for after-hours alerts",
        rootCauseCategory: "People & Training",
        actionPlan:
          "Implement geographic anomaly detection, update SOC runbooks, and establish 24/7 alert escalation",
        actionSteps: JSON.stringify([
          {
            step: "Configure geo-anomaly detection rules in SIEM",
            owner: "SOC Lead",
            dueDate: "2026-02-15",
          },
          {
            step: "Update SOC runbook for VPN anomalies",
            owner: "SOC Manager",
            dueDate: "2026-02-28",
          },
          { step: "Establish 24/7 on-call rotation", owner: "CISO", dueDate: "2026-03-15" },
        ]),
        expectedOutcome:
          "Unauthorized VPN access detected within 1 hour with automated containment",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-20"),
        targetCompletionDate: new Date("2026-03-15"),
        status: "in_progress",
        priority: "critical",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-005",
        type: "preventive",
        sourceType: "management_review",
        sourceDescription: "Q4 2025 management review",
        nonconformityType: "observation",
        nonconformityDescription:
          "Business continuity plans not tested within the required annual cycle for two critical processes",
        clauseReference: "A.17.1.3",
        affectedProcess: "Business Continuity",
        affectedControls: ["A.17.1.1", "A.17.1.2", "A.17.1.3"],
        actionPlan: "Schedule and execute BCP tests for all critical processes within Q1 2026",
        expectedOutcome: "All critical process BCPs tested and validated annually",
        ownerId: "1",
        identifiedDate: new Date("2025-12-20"),
        targetCompletionDate: new Date("2026-03-31"),
        status: "in_progress",
        priority: "high",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-006",
        type: "corrective",
        sourceType: "external_audit",
        sourceDescription: "ISO 27701 surveillance audit",
        nonconformityType: "minor",
        nonconformityDescription:
          "Data retention schedule not consistently applied - some PII retained beyond defined retention periods",
        clauseReference: "A.7.4.7",
        affectedProcess: "Data Lifecycle Management",
        affectedControls: ["A.7.4.5", "A.7.4.7"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "Automated data deletion jobs were not configured for legacy database tables; manual deletion process was inconsistent",
        rootCauseCategory: "Process Gap",
        actionPlan: "Implement automated data retention enforcement across all data stores",
        expectedOutcome: "Zero PII retained beyond defined retention periods",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-08"),
        targetCompletionDate: new Date("2026-02-15"),
        actualCompletionDate: new Date("2026-02-10"),
        verificationRequired: true,
        verifiedBy: "DPO",
        verificationDate: new Date("2026-02-12"),
        verificationMethod: "Data store audit and retention schedule verification",
        verificationEvidence: "Retention compliance report RC-2026-011",
        effectivenessConfirmed: true,
        effectivenessNotes:
          "All legacy tables migrated to automated retention; verified zero overdue records",
        status: "verified_closed",
        priority: "medium",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-007",
        type: "preventive",
        sourceType: "risk_assessment",
        sourceDescription: "Vendor risk assessment findings",
        nonconformityType: "observation",
        nonconformityDescription:
          "Third-party vendor security assessments lacking standardized scoring methodology",
        clauseReference: "A.15.1.2",
        affectedProcess: "Vendor Risk Management",
        affectedControls: ["A.15.1.1", "A.15.1.2", "A.15.1.3"],
        actionPlan:
          "Develop and implement standardized vendor security scoring framework aligned with ISO 27001",
        expectedOutcome:
          "All vendors assessed using consistent methodology with risk-based tiering",
        ownerId: "1",
        identifiedDate: new Date("2026-01-25"),
        targetCompletionDate: new Date("2026-05-30"),
        status: "open",
        priority: "medium",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-008",
        type: "corrective",
        sourceType: "internal_audit",
        sourceDescription: "Physical security walk-through audit",
        nonconformityType: "minor",
        nonconformityDescription:
          "Visitor access logs incomplete - missing sign-out times and escort confirmation for 15% of visitor entries",
        clauseReference: "A.11.1.2",
        affectedProcess: "Physical Security",
        affectedControls: ["A.11.1.1", "A.11.1.2"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "Paper-based visitor log system lacks enforcement controls; reception staff not consistently trained on sign-out procedures",
        rootCauseCategory: "People & Training",
        actionPlan:
          "Deploy digital visitor management system with mandatory sign-out and escort tracking",
        expectedOutcome: "100% visitor log completeness with digital enforcement",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-12"),
        targetCompletionDate: new Date("2026-01-30"),
        actualCompletionDate: new Date("2026-02-05"),
        status: "closed",
        priority: "low",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-009",
        type: "corrective",
        sourceType: "incident",
        sourceDescription: "Data breach near-miss incident",
        nonconformityType: "major",
        nonconformityDescription:
          "Unencrypted PII found in development environment database - developer copied production data for testing",
        clauseReference: "A.14.3.1",
        affectedProcess: "Secure Development",
        affectedControls: ["A.14.2.1", "A.14.3.1"],
        rootCauseMethod: "Fishbone",
        rootCauseAnalysis:
          "No data masking policy for non-production environments; developers had unrestricted access to production database snapshots",
        rootCauseCategory: "Policy Gap",
        actionPlan:
          "Implement mandatory data masking for all non-production environments and restrict production data access",
        actionSteps: JSON.stringify([
          {
            step: "Deploy data masking solution for dev/test environments",
            owner: "DevOps",
            dueDate: "2026-03-01",
          },
          {
            step: "Revoke developer direct access to production databases",
            owner: "DBA Team",
            dueDate: "2026-02-15",
          },
          {
            step: "Create synthetic data generation pipeline",
            owner: "Engineering",
            dueDate: "2026-04-01",
          },
        ]),
        expectedOutcome: "Zero production PII in non-production environments",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-02-01"),
        targetCompletionDate: new Date("2026-04-01"),
        status: "in_progress",
        priority: "high",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-010",
        type: "preventive",
        sourceType: "management_review",
        sourceDescription: "ISMS continual improvement initiative",
        nonconformityType: "opportunity",
        nonconformityDescription:
          "Security awareness training completion rates below 90% target for two consecutive quarters",
        clauseReference: "A.7.2.2",
        affectedProcess: "Security Awareness",
        affectedControls: ["A.7.2.1", "A.7.2.2"],
        rootCauseCategory: "People & Training",
        actionPlan:
          "Redesign training program with gamification and department-specific content; implement automated reminders",
        expectedOutcome: "Sustained 95%+ training completion rates across all departments",
        ownerId: "1",
        identifiedDate: new Date("2026-01-28"),
        targetCompletionDate: new Date("2026-06-30"),
        status: "open",
        priority: "medium",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-011",
        type: "corrective",
        sourceType: "external_audit",
        sourceDescription: "SOC 2 Type II audit finding",
        nonconformityType: "minor",
        nonconformityDescription:
          "Change management process missing peer review approval for infrastructure changes in production",
        clauseReference: "A.12.1.2",
        affectedProcess: "Change Management",
        affectedControls: ["A.12.1.2", "A.14.2.2"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "Emergency change process was used for routine changes; no enforcement of peer review requirement in CI/CD pipeline",
        rootCauseCategory: "Process Gap",
        actionPlan:
          "Enforce mandatory peer review in CI/CD pipeline with automated gates for production deployments",
        expectedOutcome: "100% of production changes reviewed and approved before deployment",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-18"),
        targetCompletionDate: new Date("2026-03-01"),
        actualCompletionDate: new Date("2026-02-20"),
        verificationRequired: true,
        verifiedBy: "CTO",
        verificationDate: new Date("2026-02-22"),
        verificationMethod: "CI/CD pipeline audit and deployment log review",
        verificationEvidence: "Pipeline configuration audit report PA-2026-007",
        effectivenessConfirmed: true,
        effectivenessNotes:
          "All production deployments now require minimum 1 peer approval; emergency process restricted to approved list",
        status: "verified_closed",
        priority: "high",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-012",
        type: "preventive",
        sourceType: "risk_assessment",
        sourceDescription: "Supply chain risk assessment",
        nonconformityType: "observation",
        nonconformityDescription:
          "No formal process for monitoring and responding to vulnerabilities in third-party software dependencies",
        clauseReference: "A.12.6.1",
        affectedProcess: "Vulnerability Management",
        affectedControls: ["A.12.6.1", "A.12.6.2"],
        actionPlan:
          "Implement automated software composition analysis (SCA) and dependency vulnerability monitoring",
        expectedOutcome:
          "Critical third-party vulnerabilities identified and remediated within SLA",
        ownerId: "1",
        identifiedDate: new Date("2026-02-05"),
        targetCompletionDate: new Date("2026-05-15"),
        status: "open",
        priority: "high",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-013",
        type: "corrective",
        sourceType: "internal_audit",
        sourceDescription: "Privacy impact assessment review",
        nonconformityType: "minor",
        nonconformityDescription:
          "Privacy notices not updated to reflect new data processing activities introduced in Q4 2025",
        clauseReference: "A.7.3.2",
        affectedProcess: "Privacy Governance",
        affectedControls: ["A.7.3.1", "A.7.3.2"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "No trigger mechanism linking new processing activities to privacy notice update workflow",
        rootCauseCategory: "Process Gap",
        actionPlan:
          "Integrate privacy notice review into new processing activity approval workflow",
        expectedOutcome: "Privacy notices updated within 30 days of any new processing activity",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-01-22"),
        targetCompletionDate: new Date("2026-02-10"),
        actualCompletionDate: new Date("2026-02-08"),
        status: "closed",
        priority: "medium",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-014",
        type: "preventive",
        sourceType: "management_review",
        sourceDescription: "Information security committee recommendation",
        nonconformityType: "opportunity",
        nonconformityDescription:
          "Key management procedures lack automated rotation for service account API keys across cloud platforms",
        clauseReference: "A.10.1.2",
        affectedProcess: "Cryptographic Controls",
        affectedControls: ["A.10.1.1", "A.10.1.2"],
        rootCauseCategory: "Technical Debt",
        actionPlan:
          "Implement automated key rotation using cloud-native KMS with centralized key lifecycle management",
        expectedOutcome: "All service account keys rotated automatically per defined schedule",
        ownerId: "1",
        identifiedDate: new Date("2026-02-10"),
        targetCompletionDate: new Date("2026-06-15"),
        status: "open",
        priority: "medium",
      },
      {
        orgProfileId: orgId,
        capaNumber: "CAPA-2026-015",
        type: "corrective",
        sourceType: "incident",
        sourceDescription: "Compliance monitoring alert",
        nonconformityType: "major",
        nonconformityDescription:
          "Multi-factor authentication not enforced for remote access to critical systems by contractor accounts",
        clauseReference: "A.9.4.2",
        affectedProcess: "Access Control",
        affectedControls: ["A.9.1.2", "A.9.4.2"],
        rootCauseMethod: "5-Why",
        rootCauseAnalysis:
          "Contractor accounts provisioned through legacy process that bypassed MFA enrollment; conditional access policy excluded contractor OU",
        rootCauseCategory: "Configuration Error",
        actionPlan:
          "Enforce MFA for all user accounts including contractors; update conditional access policies",
        actionSteps: JSON.stringify([
          {
            step: "Update conditional access policy to include contractor OU",
            owner: "IAM Team",
            dueDate: "2026-02-20",
          },
          {
            step: "Enroll all existing contractor accounts in MFA",
            owner: "IT Support",
            dueDate: "2026-02-25",
          },
          { step: "Update contractor onboarding checklist", owner: "HR/IT", dueDate: "2026-03-01" },
        ]),
        expectedOutcome: "100% MFA enforcement for all remote access including contractors",
        ownerId: "1",
        assignedTo: "1",
        identifiedDate: new Date("2026-02-12"),
        targetCompletionDate: new Date("2026-03-01"),
        status: "in_progress",
        priority: "critical",
      },
    ];

    if (!capaExists) {
      await db.insert(capaRegister).values(capaRecords);
      logger.info(`[Phase3 Seed] Inserted ${capaRecords.length} CAPA records`);
    }

    const planRecords = [
      {
        orgProfileId: orgId,
        planName: "Primary Data Center Disaster Recovery Plan",
        planType: "drp",
        description:
          "Comprehensive disaster recovery plan for primary data center covering all Tier-1 applications and databases",
        scope: "All production servers, databases, and network infrastructure in primary DC",
        rto: 4,
        rpo: 1,
        version: "3.2",
        testFrequency: "semi_annual",
        lastTestDate: new Date("2025-09-15"),
        nextTestDate: new Date("2026-03-15"),
      },
      {
        orgProfileId: orgId,
        planName: "Cloud Infrastructure Business Continuity Plan",
        planType: "bcp",
        description:
          "Business continuity plan for AWS cloud infrastructure including multi-region failover procedures",
        scope: "AWS production workloads across us-east-1 and us-west-2 regions",
        rto: 2,
        rpo: 0,
        version: "2.1",
        testFrequency: "quarterly",
        lastTestDate: new Date("2025-12-01"),
        nextTestDate: new Date("2026-03-01"),
      },
      {
        orgProfileId: orgId,
        planName: "Ransomware Response & Recovery Plan",
        planType: "drp",
        description:
          "Specialized recovery plan for ransomware incidents including air-gapped backup restoration procedures",
        scope: "All systems and data stores with focus on immutable backup restoration",
        rto: 8,
        rpo: 4,
        version: "1.5",
        testFrequency: "annual",
        lastTestDate: new Date("2025-06-20"),
        nextTestDate: new Date("2026-06-20"),
      },
      {
        orgProfileId: orgId,
        planName: "Customer Data Platform Continuity Plan",
        planType: "bcp",
        description:
          "Business continuity procedures for customer-facing SaaS platform ensuring minimal service disruption",
        scope: "Customer portal, API gateway, authentication services, and customer database",
        rto: 1,
        rpo: 0,
        version: "4.0",
        testFrequency: "quarterly",
        lastTestDate: new Date("2026-01-10"),
        nextTestDate: new Date("2026-04-10"),
      },
      {
        orgProfileId: orgId,
        planName: "Corporate Office Continuity of Operations Plan",
        planType: "coop",
        description:
          "Continuity of operations plan for corporate headquarters covering remote work activation and alternate site procedures",
        scope: "Corporate office operations, communication systems, and administrative functions",
        rto: 24,
        rpo: 8,
        version: "2.0",
        testFrequency: "annual",
        lastTestDate: new Date("2025-10-15"),
        nextTestDate: new Date("2026-10-15"),
      },
      {
        orgProfileId: orgId,
        planName: "Payment Processing DR Plan",
        planType: "drp",
        description:
          "Disaster recovery plan for payment processing systems with PCI DSS compliance requirements",
        scope: "Payment gateway, transaction processing, PCI-scoped network segments",
        rto: 2,
        rpo: 0,
        version: "3.0",
        testFrequency: "semi_annual",
        lastTestDate: new Date("2025-11-01"),
        nextTestDate: new Date("2026-05-01"),
      },
      {
        orgProfileId: orgId,
        planName: "Communications Systems COOP",
        planType: "coop",
        description: "Continuity plan for email, messaging, and telephony systems during outages",
        scope: "Email servers, Teams/Slack, VoIP, and emergency notification systems",
        rto: 4,
        rpo: 2,
        version: "1.8",
        testFrequency: "annual",
        lastTestDate: new Date("2025-08-20"),
        nextTestDate: new Date("2026-08-20"),
      },
      {
        orgProfileId: orgId,
        planName: "Database Cluster Failover Plan",
        planType: "drp",
        description: "Automated failover procedures for PostgreSQL and MongoDB database clusters",
        scope: "Production database clusters including read replicas and connection pooling",
        rto: 1,
        rpo: 0,
        version: "2.5",
        testFrequency: "quarterly",
        lastTestDate: new Date("2025-12-15"),
        nextTestDate: new Date("2026-03-15"),
      },
    ];

    const [existingPlans] = await db
      .select({ cnt: count() })
      .from(bcdrPlans)
      .where(eq(bcdrPlans.orgProfileId, orgId));
    let planIds: string[];

    if (!existingPlans || existingPlans.cnt === 0) {
      const insertedPlans = await db
        .insert(bcdrPlans)
        .values(planRecords)
        .returning({ id: bcdrPlans.id });
      logger.info(`[Phase3 Seed] Inserted ${insertedPlans.length} BCDR plans`);
      planIds = insertedPlans.map((p) => p.id);
    } else {
      const existingPlanRows = await db
        .select({ id: bcdrPlans.id })
        .from(bcdrPlans)
        .where(eq(bcdrPlans.orgProfileId, orgId));
      planIds = existingPlanRows.map((p) => p.id);
      logger.info(`[Phase3 Seed] Using ${planIds.length} existing BCDR plans`);
    }

    const testRecords = [
      {
        planId: planIds[0],
        orgProfileId: orgId,
        testName: "Primary DC Full Failover Test Q3 2025",
        testType: "simulation" as const,
        testDate: new Date("2025-09-15"),
        duration: 240,
        scenario:
          "Simulated complete primary data center outage requiring full failover to DR site",
        objectives: [
          "Validate RTO of 4 hours",
          "Verify data integrity after failover",
          "Test network rerouting procedures",
        ],
        status: "passed" as const,
        rtoAchieved: 3,
        rpoAchieved: 1,
        findings: [
          "DNS propagation delay of 15 minutes exceeded target",
          "Two legacy applications required manual intervention",
        ],
        lessonsLearned: "Need to pre-stage DNS changes and automate legacy app failover procedures",
      },
      {
        planId: planIds[1],
        orgProfileId: orgId,
        testName: "AWS Multi-Region Failover Test Q4 2025",
        testType: "simulation" as const,
        testDate: new Date("2025-12-01"),
        duration: 120,
        scenario: "Simulated us-east-1 region failure with failover to us-west-2",
        objectives: [
          "Validate automated failover",
          "Test cross-region data replication",
          "Verify application health checks",
        ],
        status: "passed_with_findings" as const,
        rtoAchieved: 2,
        rpoAchieved: 0,
        findings: [
          "Auto-scaling group in DR region took 8 minutes to reach target capacity",
          "CloudFront distribution failover was seamless",
        ],
        issuesIdentified: ["DR region capacity limits need pre-provisioning during peak hours"],
        lessonsLearned: "Pre-warm DR region auto-scaling groups during business hours",
      },
      {
        planId: planIds[2],
        orgProfileId: orgId,
        testName: "Ransomware Recovery Tabletop Exercise",
        testType: "tabletop" as const,
        testDate: new Date("2025-06-20"),
        duration: 180,
        scenario: "Simulated ransomware attack encrypting 80% of file servers and database backups",
        objectives: [
          "Validate air-gapped backup access procedures",
          "Test incident communication chain",
          "Verify forensic isolation procedures",
        ],
        status: "passed_with_findings" as const,
        findings: [
          "Air-gapped backup restoration procedure took longer than expected",
          "Communication chain had gaps for after-hours contacts",
        ],
        issuesIdentified: [
          "Need dedicated ransomware recovery team with 24/7 availability",
          "Air-gapped backup restoration needs automation",
        ],
        lessonsLearned:
          "Establish dedicated ransomware response team with pre-authorized restoration access",
      },
      {
        planId: planIds[3],
        orgProfileId: orgId,
        testName: "Customer Platform Failover Test Q1 2026",
        testType: "simulation" as const,
        testDate: new Date("2026-01-10"),
        duration: 90,
        scenario:
          "Simulated API gateway failure with automatic traffic rerouting to standby cluster",
        objectives: [
          "Validate 1-hour RTO for customer platform",
          "Test zero data loss during failover",
          "Verify customer notification procedures",
        ],
        status: "passed" as const,
        rtoAchieved: 1,
        rpoAchieved: 0,
        findings: [
          "Failover completed in 45 minutes",
          "All customer sessions maintained through sticky session migration",
        ],
        lessonsLearned:
          "Current architecture exceeds RTO targets; consider reducing RTO commitment to 30 minutes",
      },
      {
        planId: planIds[0],
        orgProfileId: orgId,
        testName: "Primary DC Walkthrough Review Q1 2026",
        testType: "walkthrough" as const,
        testDate: new Date("2026-03-15"),
        duration: 120,
        scenario: "Step-by-step review of updated DR procedures with operations team",
        objectives: [
          "Review updated runbooks",
          "Validate team readiness",
          "Identify procedure gaps",
        ],
        status: "scheduled" as const,
      },
      {
        planId: planIds[1],
        orgProfileId: orgId,
        testName: "AWS Cross-Region DR Test Q1 2026",
        testType: "simulation" as const,
        testDate: new Date("2026-03-01"),
        duration: 180,
        scenario: "Full failover test with live traffic migration to DR region",
        objectives: [
          "Execute full failover with production traffic",
          "Measure actual RTO/RPO",
          "Validate monitoring during failover",
        ],
        status: "scheduled" as const,
      },
      {
        planId: planIds[5],
        orgProfileId: orgId,
        testName: "Payment Processing DR Test H2 2025",
        testType: "simulation" as const,
        testDate: new Date("2025-11-01"),
        duration: 150,
        scenario: "Simulated payment gateway outage with failover to standby payment processor",
        objectives: [
          "Validate PCI-compliant failover procedures",
          "Test transaction replay after recovery",
          "Verify no duplicate charges",
        ],
        status: "passed" as const,
        rtoAchieved: 2,
        rpoAchieved: 0,
        findings: [
          "Failover to standby processor completed successfully",
          "Transaction reconciliation process worked correctly",
        ],
        lessonsLearned: "Maintain warm standby connection to backup payment processor at all times",
      },
      {
        planId: planIds[7],
        orgProfileId: orgId,
        testName: "Database Cluster Failover Test Q4 2025",
        testType: "simulation" as const,
        testDate: new Date("2025-12-15"),
        duration: 60,
        scenario:
          "Forced PostgreSQL primary node failure with automatic promotion of standby replica",
        objectives: [
          "Validate automated failover",
          "Measure replication lag",
          "Test connection pool reconfiguration",
        ],
        status: "passed" as const,
        rtoAchieved: 0,
        rpoAchieved: 0,
        findings: [
          "Patroni-managed failover completed in 12 seconds",
          "PgBouncer reconnection took additional 5 seconds",
        ],
        lessonsLearned:
          "Automated database failover exceeds all targets; focus optimization on application-level retry logic",
      },
      {
        planId: planIds[2],
        orgProfileId: orgId,
        testName: "Ransomware Full Recovery Test 2026",
        testType: "walkthrough" as const,
        testDate: new Date("2026-04-15"),
        duration: 480,
        scenario:
          "Full system restoration from air-gapped backups simulating complete ransomware compromise",
        objectives: [
          "Restore all critical systems from air-gapped backups",
          "Validate data integrity post-restore",
          "Measure total recovery time",
        ],
        status: "scheduled" as const,
      },
      {
        planId: planIds[4],
        orgProfileId: orgId,
        testName: "Remote Work Activation Drill 2025",
        testType: "simulation" as const,
        testDate: new Date("2025-10-15"),
        duration: 240,
        scenario:
          "Simulated office evacuation requiring full remote work activation for all departments",
        objectives: [
          "Validate VPN capacity for 100% remote workforce",
          "Test collaboration tools under full load",
          "Verify access to critical systems",
        ],
        status: "passed_with_findings" as const,
        rtoAchieved: 20,
        rpoAchieved: 4,
        findings: [
          "VPN capacity reached 85% with all users connected",
          "Video conferencing quality degraded under full load",
        ],
        issuesIdentified: [
          "Need to upgrade VPN concentrator capacity",
          "Evaluate SD-WAN solution for better remote connectivity",
        ],
        lessonsLearned:
          "Current infrastructure supports 80% remote workforce; need expansion for 100% scenario",
      },
      {
        planId: planIds[6],
        orgProfileId: orgId,
        testName: "Email System Failover Test 2025",
        testType: "walkthrough" as const,
        testDate: new Date("2025-08-20"),
        duration: 90,
        scenario: "Review of email system failover procedures including backup MX routing",
        objectives: [
          "Review MX record failover procedures",
          "Validate backup email relay configuration",
          "Test emergency notification system",
        ],
        status: "passed" as const,
        findings: [
          "Backup MX relay configuration verified",
          "Emergency notification system tested successfully",
        ],
        lessonsLearned:
          "Email failover procedures are well-documented; consider adding automated MX failover",
      },
      {
        planId: planIds[3],
        orgProfileId: orgId,
        testName: "Customer Platform Load & Failover Test Q2 2026",
        testType: "simulation" as const,
        testDate: new Date("2026-04-10"),
        duration: 180,
        scenario: "Combined load test and failover exercise under peak traffic conditions",
        objectives: [
          "Validate failover under 2x normal load",
          "Measure customer impact during transition",
          "Test auto-scaling in DR environment",
        ],
        status: "scheduled" as const,
      },
    ];

    if (!testsExist) {
      await db.insert(bcdrTests).values(testRecords);
      logger.info(`[Phase3 Seed] Inserted ${testRecords.length} BCDR test records`);
    }

    logger.info("[Phase3 Seed] Phase 3 seed data completed successfully");
  } catch (error) {
    logger.error("[Phase3 Seed] Error seeding Phase 3 data:", error);
    throw error;
  }
}
