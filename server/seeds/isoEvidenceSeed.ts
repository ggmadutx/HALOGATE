import { db } from "../db";
import { logger } from "../logger";
import {
  isoInternalAuditEvidence,
  isoRiskTreatmentEvidence,
  isoPerformanceEvaluation,
} from "@shared/schema-iso-evidence";
import { sql, eq } from "drizzle-orm";

export async function seedIsoEvidenceData(orgProfileId: string): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(isoInternalAuditEvidence)
      .where(eq(isoInternalAuditEvidence.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(`[ISO Evidence Seed] Data already exists for org ${orgProfileId}, skipping seed`);
      return;
    }

    const now = new Date();
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const oneHundredTwentyDaysAgo = new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    await db.insert(isoInternalAuditEvidence).values([
      {
        orgProfileId,
        auditReference: "IA-2026-001",
        clauseReference: "A.5.1",
        auditObjective:
          "Verify information security policies are defined, approved by management, and communicated to all employees",
        auditorName: "Sarah Chen",
        auditDate: oneHundredTwentyDaysAgo,
        status: "completed",
        findingsCount: 1,
        nonconformitiesCount: 0,
        observationsCount: 1,
        evidenceCollected:
          "Policy document v3.2 reviewed, management approval records, distribution logs, employee acknowledgment forms (98% completion)",
        conclusionSummary:
          "Information security policies are well-defined and communicated. Minor observation: 2% of new hires pending acknowledgment.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-002",
        clauseReference: "A.5.2",
        auditObjective:
          "Assess information security roles and responsibilities assignment and segregation of duties",
        auditorName: "Sarah Chen",
        auditDate: oneHundredTwentyDaysAgo,
        status: "completed",
        findingsCount: 0,
        nonconformitiesCount: 0,
        observationsCount: 0,
        evidenceCollected:
          "RACI matrix reviewed, role descriptions documented, segregation of duties matrix verified against access logs",
        conclusionSummary:
          "Roles and responsibilities are clearly defined with appropriate segregation of duties. No findings.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-003",
        clauseReference: "A.6.1",
        auditObjective:
          "Evaluate employee screening processes and terms of employment for security obligations",
        auditorName: "Michael Torres",
        auditDate: ninetyDaysAgo,
        status: "completed",
        findingsCount: 2,
        nonconformitiesCount: 1,
        observationsCount: 1,
        evidenceCollected:
          "HR screening procedures, background check records (sample of 25), employment contracts with NDA clauses, termination checklists",
        conclusionSummary:
          "Non-conformity: Background checks not consistently completed for contractor personnel. Observation: Termination checklist missing IT asset return confirmation in 3 cases.",
        followUpRequired: true,
        followUpDueDate: thirtyDaysFromNow,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-004",
        clauseReference: "A.7.1",
        auditObjective:
          "Review physical security perimeters, entry controls, and secure areas protection measures",
        auditorName: "Michael Torres",
        auditDate: ninetyDaysAgo,
        status: "completed",
        findingsCount: 1,
        nonconformitiesCount: 0,
        observationsCount: 1,
        evidenceCollected:
          "Physical access logs, CCTV footage samples, visitor registration system records, secure area access matrices, environmental controls monitoring data",
        conclusionSummary:
          "Physical security controls are effective. Observation: Visitor escort policy not consistently enforced during peak hours.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-005",
        clauseReference: "A.8.1",
        auditObjective:
          "Assess user endpoint device security, privileged access management, and information access restriction controls",
        auditorName: "Dr. Lisa Park",
        auditDate: sixtyDaysAgo,
        status: "completed",
        findingsCount: 3,
        nonconformitiesCount: 1,
        observationsCount: 2,
        evidenceCollected:
          "Endpoint security configurations, PAM tool logs, access review records, MFA enrollment statistics, mobile device management reports",
        conclusionSummary:
          "Non-conformity: 12 privileged accounts without MFA enforcement. Observations: MDM not deployed on 8% of BYOD devices; shared service accounts detected in development environment.",
        followUpRequired: true,
        followUpDueDate: thirtyDaysFromNow,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-006",
        clauseReference: "A.8.9",
        auditObjective:
          "Evaluate configuration management practices and security hardening of IT infrastructure",
        auditorName: "Dr. Lisa Park",
        auditDate: sixtyDaysAgo,
        status: "completed",
        findingsCount: 1,
        nonconformitiesCount: 0,
        observationsCount: 1,
        evidenceCollected:
          "CIS benchmark scan results, configuration management database records, change management tickets, hardening standards documentation",
        conclusionSummary:
          "Configuration management is well-implemented with automated CIS benchmark scanning. Observation: 3 legacy systems pending hardening updates.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-007",
        clauseReference: "9.2",
        auditObjective:
          "Verify the internal audit programme itself meets ISO 27001 requirements for independence, competence, and coverage",
        auditorName: "External - James Wright (BSI)",
        auditDate: thirtyDaysAgo,
        status: "completed",
        findingsCount: 0,
        nonconformitiesCount: 0,
        observationsCount: 0,
        evidenceCollected:
          "Audit programme plan, auditor qualification records, audit schedule coverage matrix, previous audit reports and corrective action tracking",
        conclusionSummary:
          "Internal audit programme meets all ISO 27001 Clause 9.2 requirements. Full ISMS scope coverage achieved within the 3-year cycle.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-008",
        clauseReference: "9.3",
        auditObjective:
          "Assess management review process inputs, outputs, and decision-making effectiveness",
        auditorName: "Sarah Chen",
        auditDate: fourteenDaysAgo,
        status: "in_progress",
        findingsCount: 1,
        nonconformitiesCount: 0,
        observationsCount: 1,
        evidenceCollected:
          "Management review meeting minutes (last 4 quarters), action item tracking, resource allocation decisions, risk register updates post-review",
        conclusionSummary:
          "Assessment in progress. Preliminary observation: Action items from Q2 management review have 85% closure rate.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-009",
        clauseReference: "A.8.24",
        auditObjective:
          "Review cryptographic controls including key management, encryption standards, and certificate lifecycle management",
        auditorName: "Dr. Lisa Park",
        auditDate: fourteenDaysAgo,
        status: "in_progress",
        findingsCount: 0,
        nonconformitiesCount: 0,
        observationsCount: 0,
        evidenceCollected:
          "Cryptographic policy review, key management procedure documentation, TLS certificate inventory, HSM audit logs",
        conclusionSummary:
          "Audit in progress. Initial review of cryptographic controls shows strong key management practices.",
        followUpRequired: false,
      },
      {
        orgProfileId,
        auditReference: "IA-2026-010",
        clauseReference: "A.5.23",
        auditObjective:
          "Evaluate cloud services security including shared responsibility model implementation and cloud-specific controls",
        auditorName: "Michael Torres",
        auditDate: ninetyDaysFromNow,
        status: "planned",
        findingsCount: 0,
        nonconformitiesCount: 0,
        observationsCount: 0,
        evidenceCollected: "",
        conclusionSummary: "",
        followUpRequired: false,
      },
    ]);

    await db.insert(isoRiskTreatmentEvidence).values([
      {
        orgProfileId,
        riskReference: "RISK-001",
        treatmentPlan:
          "Implement multi-factor authentication across all critical systems and privileged accounts to mitigate unauthorized access risk",
        treatmentOwner: "David Kim, CISO",
        treatmentType: "mitigate",
        implementationStatus: "effective",
        implementationDate: oneHundredTwentyDaysAgo,
        verificationDate: sixtyDaysAgo,
        verifiedBy: "External Auditor - BSI",
        residualRiskLevel: "low",
        evidenceRef: "EVD-MFA-001",
        controlMapping: "A.8.5 Secure Authentication, A.8.2 Privileged Access Rights",
        effectivenessRating: "fully_effective",
      },
      {
        orgProfileId,
        riskReference: "RISK-002",
        treatmentPlan:
          "Deploy endpoint detection and response (EDR) solution with 24/7 SOC monitoring to reduce malware and advanced threat risk",
        treatmentOwner: "Maria Santos, Security Operations Lead",
        treatmentType: "mitigate",
        implementationStatus: "verified",
        implementationDate: ninetyDaysAgo,
        verificationDate: thirtyDaysAgo,
        verifiedBy: "Internal Audit Team",
        residualRiskLevel: "low",
        evidenceRef: "EVD-EDR-002",
        controlMapping: "A.8.7 Protection Against Malware, A.8.16 Monitoring Activities",
        effectivenessRating: "fully_effective",
      },
      {
        orgProfileId,
        riskReference: "RISK-003",
        treatmentPlan:
          "Transfer residual cyber risk through comprehensive cyber insurance policy covering data breach, business interruption, and regulatory fines",
        treatmentOwner: "Jennifer Walsh, CFO",
        treatmentType: "transfer",
        implementationStatus: "verified",
        implementationDate: oneHundredTwentyDaysAgo,
        verificationDate: sixtyDaysAgo,
        verifiedBy: "Legal & Compliance Team",
        residualRiskLevel: "medium",
        evidenceRef: "EVD-INS-003",
        controlMapping: "Clause 6.1.3 Risk Treatment Plan",
        effectivenessRating: "fully_effective",
      },
      {
        orgProfileId,
        riskReference: "RISK-004",
        treatmentPlan:
          "Accept residual risk of brief service interruptions during planned maintenance windows with documented business justification",
        treatmentOwner: "Robert Chen, VP Engineering",
        treatmentType: "accept",
        implementationStatus: "verified",
        implementationDate: ninetyDaysAgo,
        verificationDate: sixtyDaysAgo,
        verifiedBy: "Risk Committee",
        residualRiskLevel: "low",
        evidenceRef: "EVD-ACC-004",
        controlMapping: "A.8.14 Redundancy of Information Processing Facilities",
        effectivenessRating: "fully_effective",
      },
      {
        orgProfileId,
        riskReference: "RISK-005",
        treatmentPlan:
          "Implement network segmentation and zero-trust architecture to isolate critical systems and reduce lateral movement risk",
        treatmentOwner: "David Kim, CISO",
        treatmentType: "mitigate",
        implementationStatus: "implemented",
        implementationDate: thirtyDaysAgo,
        verifiedBy: "",
        residualRiskLevel: "medium",
        evidenceRef: "EVD-NET-005",
        controlMapping: "A.8.22 Networks Segmentation, A.8.20 Networks Security",
        effectivenessRating: "not_assessed",
      },
      {
        orgProfileId,
        riskReference: "RISK-006",
        treatmentPlan:
          "Avoid storing sensitive data in legacy on-premises systems by completing cloud migration with encryption at rest and in transit",
        treatmentOwner: "Robert Chen, VP Engineering",
        treatmentType: "avoid",
        implementationStatus: "verified",
        implementationDate: sixtyDaysAgo,
        verificationDate: thirtyDaysAgo,
        verifiedBy: "Internal Audit Team",
        residualRiskLevel: "low",
        evidenceRef: "EVD-MIG-006",
        controlMapping: "A.8.24 Use of Cryptography, A.8.11 Data Masking",
        effectivenessRating: "fully_effective",
      },
      {
        orgProfileId,
        riskReference: "RISK-007",
        treatmentPlan:
          "Implement automated vulnerability scanning and patch management process to reduce exploitation risk within 72-hour SLA",
        treatmentOwner: "Maria Santos, Security Operations Lead",
        treatmentType: "mitigate",
        implementationStatus: "in_progress",
        implementationDate: fourteenDaysAgo,
        residualRiskLevel: "high",
        evidenceRef: "EVD-VUL-007",
        controlMapping:
          "A.8.8 Management of Technical Vulnerabilities, A.8.9 Configuration Management",
        effectivenessRating: "not_assessed",
      },
      {
        orgProfileId,
        riskReference: "RISK-008",
        treatmentPlan:
          "Deploy data loss prevention (DLP) controls across email, endpoint, and cloud channels to mitigate data exfiltration risk",
        treatmentOwner: "David Kim, CISO",
        treatmentType: "mitigate",
        implementationStatus: "planned",
        residualRiskLevel: "high",
        evidenceRef: "EVD-DLP-008",
        controlMapping: "A.8.12 Data Leakage Prevention, A.8.10 Information Deletion",
        effectivenessRating: "not_assessed",
      },
    ]);

    await db.insert(isoPerformanceEvaluation).values([
      {
        orgProfileId,
        metricName: "Information Security Objectives Achievement Rate",
        metricCategory: "security_objective",
        targetValue: "90%",
        actualValue: "94%",
        measurementPeriod: "quarterly",
        measurementDate: thirtyDaysAgo,
        status: "on_target",
        trend: "improving",
        responsiblePerson: "David Kim, CISO",
        notes:
          "14 of 15 security objectives met or exceeded target. Remaining objective (security awareness quiz pass rate) at 88% vs 90% target.",
      },
      {
        orgProfileId,
        metricName: "Critical Control Effectiveness Score",
        metricCategory: "control_effectiveness",
        targetValue: "95%",
        actualValue: "97%",
        measurementPeriod: "quarterly",
        measurementDate: thirtyDaysAgo,
        status: "on_target",
        trend: "stable",
        responsiblePerson: "Maria Santos, Security Operations Lead",
        notes:
          "All critical controls assessed as effective. 2 controls rated partially effective moved to fully effective after remediation.",
      },
      {
        orgProfileId,
        metricName: "Mean Time to Detect (MTTD) Security Incidents",
        metricCategory: "incident_response",
        targetValue: "< 4 hours",
        actualValue: "2.3 hours",
        measurementPeriod: "monthly",
        measurementDate: fourteenDaysAgo,
        status: "on_target",
        trend: "improving",
        responsiblePerson: "SOC Team Lead",
        notes:
          "MTTD improved from 3.1 hours to 2.3 hours after SIEM rule tuning and additional threat intelligence feeds.",
      },
      {
        orgProfileId,
        metricName: "Mean Time to Respond (MTTR) Security Incidents",
        metricCategory: "incident_response",
        targetValue: "< 8 hours",
        actualValue: "5.7 hours",
        measurementPeriod: "monthly",
        measurementDate: fourteenDaysAgo,
        status: "on_target",
        trend: "stable",
        responsiblePerson: "SOC Team Lead",
        notes:
          "Response times consistent with previous quarter. Automated playbooks handling 40% of P3/P4 incidents.",
      },
      {
        orgProfileId,
        metricName: "System Availability - Production Environment",
        metricCategory: "availability",
        targetValue: "99.95%",
        actualValue: "99.98%",
        measurementPeriod: "monthly",
        measurementDate: fourteenDaysAgo,
        status: "on_target",
        trend: "stable",
        responsiblePerson: "Robert Chen, VP Engineering",
        notes:
          "Only 8.6 minutes unplanned downtime in the last 30 days. All within acceptable maintenance windows.",
      },
      {
        orgProfileId,
        metricName: "System Availability - DR Environment",
        metricCategory: "availability",
        targetValue: "99.90%",
        actualValue: "99.92%",
        measurementPeriod: "monthly",
        measurementDate: fourteenDaysAgo,
        status: "on_target",
        trend: "improving",
        responsiblePerson: "Robert Chen, VP Engineering",
        notes:
          "DR failover test completed successfully. RTO achieved: 45 minutes vs 60-minute target.",
      },
      {
        orgProfileId,
        metricName: "Security Awareness Training Completion Rate",
        metricCategory: "training_compliance",
        targetValue: "95%",
        actualValue: "92%",
        measurementPeriod: "quarterly",
        measurementDate: thirtyDaysAgo,
        status: "below_target",
        trend: "declining",
        responsiblePerson: "HR Security Training Coordinator",
        notes:
          "8% of employees have not completed mandatory training. Primarily new hires in onboarding pipeline and remote contractors.",
      },
      {
        orgProfileId,
        metricName: "Phishing Simulation Click Rate",
        metricCategory: "training_compliance",
        targetValue: "< 5%",
        actualValue: "3.2%",
        measurementPeriod: "monthly",
        measurementDate: fourteenDaysAgo,
        status: "on_target",
        trend: "improving",
        responsiblePerson: "Security Awareness Program Manager",
        notes:
          "Click rate decreased from 4.8% to 3.2% over 6 months. Targeted training provided to repeat clickers.",
      },
      {
        orgProfileId,
        metricName: "Risk Register Reduction - High/Critical Risks",
        metricCategory: "risk_reduction",
        targetValue: "20% reduction",
        actualValue: "28% reduction",
        measurementPeriod: "quarterly",
        measurementDate: thirtyDaysAgo,
        status: "on_target",
        trend: "improving",
        responsiblePerson: "Risk Management Committee",
        notes:
          "High/critical risks reduced from 18 to 13. Three risks downgraded after successful control implementations.",
      },
      {
        orgProfileId,
        metricName: "Vulnerability Remediation SLA Compliance",
        metricCategory: "control_effectiveness",
        targetValue: "90%",
        actualValue: "85%",
        measurementPeriod: "monthly",
        measurementDate: fourteenDaysAgo,
        status: "below_target",
        trend: "declining",
        responsiblePerson: "Vulnerability Management Team",
        notes:
          "Critical vulnerabilities patched within 72hr SLA at 95%. High vulnerabilities within 30-day SLA at 78%, pulling overall below target.",
      },
      {
        orgProfileId,
        metricName: "Third-Party Security Assessment Completion",
        metricCategory: "security_objective",
        targetValue: "100%",
        actualValue: "100%",
        measurementPeriod: "annually",
        measurementDate: sixtyDaysAgo,
        status: "on_target",
        trend: "stable",
        responsiblePerson: "Third-Party Risk Manager",
        notes:
          "All 34 critical vendors completed annual security assessments. 2 vendors placed on enhanced monitoring due to findings.",
      },
      {
        orgProfileId,
        metricName: "Data Classification Compliance Rate",
        metricCategory: "risk_reduction",
        targetValue: "85%",
        actualValue: "88%",
        measurementPeriod: "quarterly",
        measurementDate: thirtyDaysAgo,
        status: "on_target",
        trend: "improving",
        responsiblePerson: "Data Governance Officer",
        notes:
          "88% of data assets properly classified and labeled. Automated classification tool deployed for cloud storage, improving coverage from 72% to 88%.",
      },
    ]);

    logger.info(
      `[ISO Evidence Seed] Successfully seeded ISO evidence data: 10 audit records, 8 risk treatments, 12 performance metrics for org ${orgProfileId}`,
    );
  } catch (error) {
    logger.error("[ISO Evidence Seed] Error seeding ISO evidence data:", error);
  }
}
