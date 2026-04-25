import { db } from "../db";
import { logger } from "../logger";
import {
  isoSecurityObjectives,
  isoCommunicationRecords,
  isoContinualImprovement,
} from "@shared/schema-iso-completion";
import { sql, eq } from "drizzle-orm";

export async function seedIsoCompletionData(orgProfileId: string): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(isoSecurityObjectives)
      .where(eq(isoSecurityObjectives.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(
        `[ISO Completion Seed] Data already exists for org ${orgProfileId}, skipping seed`,
      );
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const oneHundredTwentyDaysAgo = new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    await db.insert(isoSecurityObjectives).values([
      {
        orgProfileId,
        objectiveTitle: "Implement Zero-Trust Access Control",
        objectiveDescription:
          "Deploy zero-trust architecture with continuous verification for all access requests to critical systems and data assets",
        targetDate: sixtyDaysAgo,
        responsibleRole: "CISO",
        measurableTarget:
          "100% of critical systems behind zero-trust controls with MFA enforcement",
        currentProgress: 100,
        status: "achieved",
        reviewDate: thirtyDaysAgo,
        linkedControls: ["A.8.5", "A.8.2", "A.8.3"],
        evidenceRef: "OBJ-ZTA-001",
      },
      {
        orgProfileId,
        objectiveTitle: "Strengthen Encryption Standards",
        objectiveDescription:
          "Upgrade all encryption to AES-256 for data at rest and TLS 1.3 for data in transit across all production environments",
        targetDate: ninetyDaysAgo,
        responsibleRole: "Security Architect",
        measurableTarget: "100% of production systems using AES-256 and TLS 1.3",
        currentProgress: 100,
        status: "achieved",
        reviewDate: sixtyDaysAgo,
        linkedControls: ["A.8.24", "A.8.11"],
        evidenceRef: "OBJ-ENC-002",
      },
      {
        orgProfileId,
        objectiveTitle: "Enhance Incident Response Capability",
        objectiveDescription:
          "Reduce mean time to detect and respond to security incidents through automated playbooks and 24/7 SOC coverage",
        targetDate: sixtyDaysAgo,
        responsibleRole: "SOC Team Lead",
        measurableTarget: "MTTD < 4 hours, MTTR < 8 hours for all severity levels",
        currentProgress: 100,
        status: "achieved",
        reviewDate: thirtyDaysAgo,
        linkedControls: ["A.5.24", "A.5.25", "A.5.26"],
        evidenceRef: "OBJ-IR-003",
      },
      {
        orgProfileId,
        objectiveTitle: "Business Continuity Resilience",
        objectiveDescription:
          "Achieve tested business continuity with RPO of 1 hour and RTO of 4 hours for all critical business processes",
        targetDate: oneHundredTwentyDaysAgo,
        responsibleRole: "VP Engineering",
        measurableTarget: "RPO <= 1 hour, RTO <= 4 hours verified through quarterly DR tests",
        currentProgress: 100,
        status: "achieved",
        reviewDate: sixtyDaysAgo,
        linkedControls: ["A.5.29", "A.5.30", "A.8.14"],
        evidenceRef: "OBJ-BC-004",
      },
      {
        orgProfileId,
        objectiveTitle: "Cloud Security Posture Management",
        objectiveDescription:
          "Implement continuous cloud security monitoring with automated misconfiguration detection and remediation across all cloud providers",
        targetDate: thirtyDaysAgo,
        responsibleRole: "Cloud Security Engineer",
        measurableTarget:
          "95% compliance score across all cloud environments with automated remediation",
        currentProgress: 95,
        status: "achieved",
        reviewDate: thirtyDaysAgo,
        linkedControls: ["A.5.23", "A.8.9", "A.8.23"],
        evidenceRef: "OBJ-CSPM-005",
      },
      {
        orgProfileId,
        objectiveTitle: "Vendor Security Risk Management",
        objectiveDescription:
          "Complete security assessments for all critical and high-risk vendors with documented risk acceptance or remediation plans",
        targetDate: sixtyDaysAgo,
        responsibleRole: "Third-Party Risk Manager",
        measurableTarget:
          "100% of critical vendors assessed, 90% of high-risk vendors assessed annually",
        currentProgress: 100,
        status: "achieved",
        reviewDate: thirtyDaysAgo,
        linkedControls: ["A.5.19", "A.5.20", "A.5.21"],
        evidenceRef: "OBJ-VRM-006",
      },
      {
        orgProfileId,
        objectiveTitle: "Security Awareness Training Program",
        objectiveDescription:
          "Achieve organization-wide security awareness with role-based training modules and phishing simulation exercises",
        targetDate: thirtyDaysFromNow,
        responsibleRole: "Security Awareness Program Manager",
        measurableTarget: "95% training completion rate, phishing click rate < 5%",
        currentProgress: 78,
        status: "in_progress",
        reviewDate: thirtyDaysAgo,
        linkedControls: ["A.6.3", "A.6.1"],
        evidenceRef: "OBJ-SAT-007",
      },
      {
        orgProfileId,
        objectiveTitle: "Vulnerability Management Excellence",
        objectiveDescription:
          "Establish automated vulnerability scanning with risk-based prioritization and defined SLAs for remediation across all asset types",
        targetDate: sixtyDaysFromNow,
        responsibleRole: "Vulnerability Management Lead",
        measurableTarget:
          "Critical vulns patched within 72hrs, high within 30 days, 90% SLA compliance",
        currentProgress: 65,
        status: "in_progress",
        reviewDate: thirtyDaysAgo,
        linkedControls: ["A.8.8", "A.8.9"],
        evidenceRef: "OBJ-VM-008",
      },
    ]);

    await db.insert(isoCommunicationRecords).values([
      {
        orgProfileId,
        communicationType: "internal",
        subject: "Monthly Security Posture Report",
        audience: "All Department Heads and Senior Management",
        frequency: "monthly",
        responsibleRole: "CISO",
        channel: "report",
        lastCommunicationDate: thirtyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 Clause 7.4, Clause 9.1 - Performance monitoring and measurement communication",
        evidenceRef: "COMM-MSR-001",
      },
      {
        orgProfileId,
        communicationType: "regulatory",
        subject: "Regulatory Compliance Status Notification",
        audience: "Regulatory Bodies and Compliance Officers",
        frequency: "quarterly",
        responsibleRole: "Chief Compliance Officer",
        channel: "report",
        lastCommunicationDate: sixtyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 Clause 7.4 - External communication of ISMS performance to regulators",
        evidenceRef: "COMM-REG-002",
      },
      {
        orgProfileId,
        communicationType: "stakeholder",
        subject: "Board-Level Information Security Briefing",
        audience: "Board of Directors and Executive Committee",
        frequency: "quarterly",
        responsibleRole: "CISO",
        channel: "meeting",
        lastCommunicationDate: thirtyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 Clause 5.1, Clause 9.3 - Top management review and leadership commitment",
        evidenceRef: "COMM-BRD-003",
      },
      {
        orgProfileId,
        communicationType: "internal",
        subject: "Security Incident Communication Protocol",
        audience: "Incident Response Team and Affected Business Units",
        frequency: "ad_hoc",
        responsibleRole: "SOC Team Lead",
        channel: "notification",
        lastCommunicationDate: thirtyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 A.5.24 - Incident management planning and preparation communication",
        evidenceRef: "COMM-INC-004",
      },
      {
        orgProfileId,
        communicationType: "internal",
        subject: "Security Awareness Campaign - Phishing Prevention",
        audience: "All Employees",
        frequency: "monthly",
        responsibleRole: "Security Awareness Program Manager",
        channel: "email",
        lastCommunicationDate: thirtyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 A.6.3 - Information security awareness, education and training",
        evidenceRef: "COMM-AWR-005",
      },
      {
        orgProfileId,
        communicationType: "external",
        subject: "Third-Party Security Requirements Communication",
        audience: "Vendors, Suppliers, and Service Providers",
        frequency: "annually",
        responsibleRole: "Third-Party Risk Manager",
        channel: "portal",
        lastCommunicationDate: ninetyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 A.5.19, A.5.20 - Supplier relationship security communication",
        evidenceRef: "COMM-TPR-006",
      },
      {
        orgProfileId,
        communicationType: "internal",
        subject: "ISMS Policy Change Notification",
        audience: "All Employees and Contractors",
        frequency: "ad_hoc",
        responsibleRole: "Information Security Manager",
        channel: "notification",
        lastCommunicationDate: sixtyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 Clause 7.4 - Communication of ISMS changes to interested parties",
        evidenceRef: "COMM-POL-007",
      },
      {
        orgProfileId,
        communicationType: "stakeholder",
        subject: "Customer Security Assurance Report",
        audience: "Enterprise Customers and Key Accounts",
        frequency: "annually",
        responsibleRole: "Trust & Safety Lead",
        channel: "report",
        lastCommunicationDate: ninetyDaysAgo,
        status: "active",
        complianceRelevance:
          "ISO 27001 Clause 7.4 - External stakeholder communication on security posture",
        evidenceRef: "COMM-CSA-008",
      },
      {
        orgProfileId,
        communicationType: "internal",
        subject: "Risk Register Update Briefing",
        audience: "Risk Committee and Process Owners",
        frequency: "quarterly",
        responsibleRole: "Risk Manager",
        channel: "meeting",
        lastCommunicationDate: thirtyDaysAgo,
        status: "active",
        complianceRelevance: "ISO 27001 Clause 6.1 - Risk assessment and treatment communication",
        evidenceRef: "COMM-RSK-009",
      },
      {
        orgProfileId,
        communicationType: "regulatory",
        subject: "Data Breach Notification Readiness",
        audience: "Data Protection Authority, Affected Data Subjects",
        frequency: "ad_hoc",
        responsibleRole: "Data Protection Officer",
        channel: "notification",
        lastCommunicationDate: oneHundredTwentyDaysAgo,
        status: "active",
        complianceRelevance: "ISO 27001 A.5.24, A.5.26 - Incident notification to authorities",
        evidenceRef: "COMM-DBN-010",
      },
    ]);

    await db.insert(isoContinualImprovement).values([
      {
        orgProfileId,
        improvementTitle: "Automate Access Review Process",
        description:
          "Replace manual quarterly access reviews with automated user access recertification leveraging IAM integration and role-based access control validation",
        sourceType: "audit_finding",
        priority: "high",
        status: "implemented",
        assignedTo: "IAM Team Lead",
        targetCompletionDate: sixtyDaysAgo,
        actualCompletionDate: ninetyDaysAgo,
        effectivenessVerified: true,
        benefitRealized:
          "Reduced access review cycle time from 3 weeks to 2 days, eliminated 95% of manual effort",
        linkedClause: "A.5.18 Access Rights",
      },
      {
        orgProfileId,
        improvementTitle: "Enhance SIEM Detection Rules",
        description:
          "Tune SIEM correlation rules to reduce false positive rate and improve detection coverage for advanced persistent threats and insider threats",
        sourceType: "incident",
        priority: "critical",
        status: "verified",
        assignedTo: "SOC Team Lead",
        targetCompletionDate: ninetyDaysAgo,
        actualCompletionDate: oneHundredTwentyDaysAgo,
        effectivenessVerified: true,
        benefitRealized: "False positive rate reduced from 35% to 8%, MTTD improved by 40%",
        linkedClause: "A.8.16 Monitoring Activities",
      },
      {
        orgProfileId,
        improvementTitle: "Implement Automated Patch Management",
        description:
          "Deploy automated patch management solution with risk-based prioritization for critical, high, medium, and low severity vulnerabilities across all endpoints",
        sourceType: "risk_review",
        priority: "high",
        status: "implemented",
        assignedTo: "Vulnerability Management Lead",
        targetCompletionDate: sixtyDaysAgo,
        actualCompletionDate: thirtyDaysAgo,
        effectivenessVerified: true,
        benefitRealized:
          "Patch compliance rate increased from 72% to 94%, critical patch SLA compliance at 98%",
        linkedClause: "A.8.8 Management of Technical Vulnerabilities",
      },
      {
        orgProfileId,
        improvementTitle: "Strengthen DLP Controls for Cloud Storage",
        description:
          "Extend data loss prevention policies to cover cloud storage services including automated classification and encryption enforcement for sensitive data",
        sourceType: "management_review",
        priority: "high",
        status: "closed",
        assignedTo: "Cloud Security Engineer",
        targetCompletionDate: oneHundredTwentyDaysAgo,
        actualCompletionDate: oneHundredTwentyDaysAgo,
        effectivenessVerified: true,
        benefitRealized:
          "Zero data leakage incidents via cloud storage since implementation, 100% sensitive data encrypted",
        linkedClause: "A.8.12 Data Leakage Prevention",
      },
      {
        orgProfileId,
        improvementTitle: "Improve Business Continuity Testing Frequency",
        description:
          "Increase BC/DR testing from annual to quarterly with tabletop exercises monthly to ensure organizational resilience and faster recovery",
        sourceType: "performance_eval",
        priority: "medium",
        status: "implemented",
        assignedTo: "VP Engineering",
        targetCompletionDate: ninetyDaysAgo,
        actualCompletionDate: ninetyDaysAgo,
        effectivenessVerified: true,
        benefitRealized: "RTO reduced from 4 hours to 45 minutes, RPO maintained at 15 minutes",
        linkedClause: "A.5.30 ICT Readiness for Business Continuity",
      },
      {
        orgProfileId,
        improvementTitle: "Deploy Container Security Scanning",
        description:
          "Implement container image vulnerability scanning in CI/CD pipeline with automated blocking of images with critical vulnerabilities before deployment",
        sourceType: "audit_finding",
        priority: "high",
        status: "verified",
        assignedTo: "DevSecOps Lead",
        targetCompletionDate: sixtyDaysAgo,
        actualCompletionDate: sixtyDaysAgo,
        effectivenessVerified: true,
        benefitRealized:
          "100% of container images scanned before deployment, 23 critical vulnerabilities blocked from production",
        linkedClause: "A.8.25 Secure Development Life Cycle",
      },
      {
        orgProfileId,
        improvementTitle: "Enhance Vendor Security Assessment Process",
        description:
          "Implement continuous vendor monitoring with automated security questionnaire distribution and risk scoring based on real-time threat intelligence",
        sourceType: "management_review",
        priority: "medium",
        status: "closed",
        assignedTo: "Third-Party Risk Manager",
        targetCompletionDate: oneHundredTwentyDaysAgo,
        actualCompletionDate: oneHundredTwentyDaysAgo,
        effectivenessVerified: true,
        benefitRealized:
          "Vendor assessment cycle time reduced by 60%, continuous monitoring detecting 3x more issues",
        linkedClause: "A.5.19 Information Security in Supplier Relationships",
      },
      {
        orgProfileId,
        improvementTitle: "Implement Privileged Access Workstations",
        description:
          "Deploy dedicated privileged access workstations (PAWs) for all administrative operations on critical infrastructure to reduce credential theft risk",
        sourceType: "incident",
        priority: "critical",
        status: "implemented",
        assignedTo: "CISO",
        targetCompletionDate: thirtyDaysAgo,
        actualCompletionDate: thirtyDaysAgo,
        effectivenessVerified: false,
        benefitRealized:
          "All privileged access now through dedicated hardened workstations, pending effectiveness verification",
        linkedClause: "A.8.2 Privileged Access Rights",
      },
      {
        orgProfileId,
        improvementTitle: "Improve Security Metrics Dashboard",
        description:
          "Create real-time security metrics dashboard with automated KPI tracking, trend analysis, and executive reporting capabilities",
        sourceType: "performance_eval",
        priority: "medium",
        status: "in_progress",
        assignedTo: "Security Operations Manager",
        targetCompletionDate: thirtyDaysFromNow,
        effectivenessVerified: false,
        benefitRealized: "",
        linkedClause: "Clause 9.1 Monitoring, Measurement, Analysis and Evaluation",
      },
      {
        orgProfileId,
        improvementTitle: "Enhance Physical Security Controls",
        description:
          "Upgrade physical access control systems to biometric authentication for server rooms and implement tailgating detection at all secure entry points",
        sourceType: "audit_finding",
        priority: "medium",
        status: "closed",
        assignedTo: "Facilities Security Manager",
        targetCompletionDate: ninetyDaysAgo,
        actualCompletionDate: ninetyDaysAgo,
        effectivenessVerified: true,
        benefitRealized:
          "Zero unauthorized physical access incidents since biometric implementation, tailgating reduced by 98%",
        linkedClause: "A.7.1 Physical Security Perimeters",
      },
      {
        orgProfileId,
        improvementTitle: "Standardize Secure Configuration Baselines",
        description:
          "Develop and enforce CIS-benchmarked configuration baselines for all server, network, and endpoint platforms with automated compliance checking",
        sourceType: "risk_review",
        priority: "high",
        status: "verified",
        assignedTo: "Infrastructure Security Lead",
        targetCompletionDate: sixtyDaysAgo,
        actualCompletionDate: sixtyDaysAgo,
        effectivenessVerified: true,
        benefitRealized: "Configuration compliance increased from 68% to 96% across all platforms",
        linkedClause: "A.8.9 Configuration Management",
      },
      {
        orgProfileId,
        improvementTitle: "Implement Employee Security Suggestion Program",
        description:
          "Launch a formal channel for employees to submit security improvement suggestions with structured review, prioritization, and feedback loop",
        sourceType: "employee_suggestion",
        priority: "low",
        status: "planned",
        assignedTo: "Security Awareness Program Manager",
        targetCompletionDate: ninetyDaysFromNow,
        effectivenessVerified: false,
        benefitRealized: "",
        linkedClause: "Clause 10.2 Continual Improvement",
      },
    ]);

    logger.info(
      `[ISO Completion Seed] Successfully seeded ISO completion data: 8 security objectives, 10 communication records, 12 continual improvements for org ${orgProfileId}`,
    );
  } catch (error) {
    logger.error("[ISO Completion Seed] Error seeding ISO completion data:", error);
  }
}
