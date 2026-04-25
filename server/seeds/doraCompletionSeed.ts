import { db } from "../db";
import { logger } from "../logger";
import {
  doraIctRiskManagement,
  doraIncidentManagement,
  doraOversightRequirements,
  doraInformationSharing,
} from "@shared/schema-dora-completion";
import { sql, eq } from "drizzle-orm";

export async function seedDoraCompletionData(orgProfileId: string = "1"): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(doraIctRiskManagement)
      .where(eq(doraIctRiskManagement.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(
        `[DORA Completion Seed] Data already exists for org ${orgProfileId}, skipping seed`,
      );
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    await db.insert(doraIctRiskManagement).values([
      {
        orgProfileId,
        frameworkName: "Enterprise ICT Risk Management Framework v3.1",
        governanceStructure:
          "Three Lines of Defence model: 1st Line - Business Units & IT Operations, 2nd Line - Risk & Compliance, 3rd Line - Internal Audit. Board-level ICT Risk Committee meets quarterly.",
        riskAppetiteStatement:
          "The organization maintains a low-to-moderate ICT risk appetite. Zero tolerance for data breaches affecting client assets. Critical systems must maintain 99.95% uptime. Maximum acceptable RTO: 4 hours for critical functions.",
        assetClassification: "critical",
        controlFramework:
          "NIST Cybersecurity Framework v2.0 mapped to DORA requirements with supplementary ISO 27001:2022 controls",
        bcdrIntegration:
          "Fully integrated with enterprise BCDR program. ICT continuity plans tested quarterly. Disaster recovery sites in separate geographic zones with automated failover.",
        testingCadence:
          "Continuous vulnerability scanning, quarterly penetration testing, annual TLPT, semi-annual business continuity exercises",
        status: "active",
        regulatoryReference: "DORA Art. 5-15",
        lastReviewDate: thirtyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        approvedBy: "Chief Risk Officer",
      },
      {
        orgProfileId,
        frameworkName: "ICT Governance & Oversight Structure",
        governanceStructure:
          "Dedicated ICT Risk Committee reporting to the Board. CISO reports directly to CRO with dotted line to CEO. Monthly risk dashboards, quarterly board reporting, annual strategy review.",
        riskAppetiteStatement:
          "ICT risk decisions require documented risk acceptance from authorized personnel. Residual risks above tolerance thresholds escalated to Board within 48 hours.",
        assetClassification: "critical",
        controlFramework: "COBIT 2019 for IT governance aligned with DORA Chapter II requirements",
        bcdrIntegration:
          "ICT governance framework includes mandatory BCDR oversight. All critical function changes require BCDR impact assessment before approval.",
        testingCadence:
          "Monthly governance reviews, quarterly committee meetings, annual framework assessment",
        status: "active",
        regulatoryReference: "DORA Art. 5-15",
        lastReviewDate: sixtyDaysAgo,
        nextReviewDate: oneYearFromNow,
        approvedBy: "Board of Directors",
      },
      {
        orgProfileId,
        frameworkName: "ICT Asset & Control Management Program",
        governanceStructure:
          "Centralized asset management under IT Operations with oversight from Information Security. Automated discovery and classification tools deployed across all environments.",
        riskAppetiteStatement:
          "All ICT assets must be classified, inventoried, and mapped to business functions within 30 days of deployment. Unclassified assets treated as critical until properly assessed.",
        assetClassification: "important",
        controlFramework:
          "CIS Controls v8 with DORA-specific control mapping. 153 technical controls across 18 control families.",
        bcdrIntegration:
          "Asset criticality directly determines BCDR priority and RTO/RPO targets. Critical assets backed up in real-time, important assets every 4 hours.",
        testingCadence:
          "Weekly automated control testing, monthly manual verification, quarterly comprehensive assessment",
        status: "under_review",
        regulatoryReference: "DORA Art. 5-15",
        lastReviewDate: ninetyDaysAgo,
        nextReviewDate: sixMonthsFromNow,
        approvedBy: "Chief Information Security Officer",
      },
    ]);

    await db.insert(doraIncidentManagement).values([
      {
        orgProfileId,
        incidentClassification: "major",
        escalationProcedure:
          "Immediate notification to CISO and CRO within 15 minutes. Incident Commander appointed. Crisis Management Team activated within 30 minutes. Board notification within 1 hour for major incidents.",
        reportingTimeline: "initial: 4hrs, intermediate: 3 days, final: 1 month",
        postIncidentReview:
          "Mandatory post-incident review within 5 business days of resolution. Root cause analysis completed within 10 business days. Lessons learned documented and shared with relevant teams.",
        rootCauseAnalysis:
          "Structured RCA using 5-Whys and Ishikawa methodology. Independent review for major incidents. Findings feed into control improvement program.",
        lessonsLearned:
          "Centralized lessons learned repository. Quarterly trend analysis. Integration with training program for awareness updates.",
        notificationStatus: "submitted",
        competentAuthority: "European Banking Authority (EBA) / National Competent Authority",
        regulatoryReference: "DORA Art. 17-23",
        status: "closed",
      },
      {
        orgProfileId,
        incidentClassification: "significant",
        escalationProcedure:
          "Notification to CISO within 1 hour. Incident response team engaged within 2 hours. Management notification within 4 hours. Escalation to crisis level if impact exceeds thresholds.",
        reportingTimeline: "initial: 24hrs, intermediate: 5 days, final: 1 month",
        postIncidentReview:
          "Post-incident review within 10 business days. Technical findings documented. Process improvements identified and tracked to completion.",
        rootCauseAnalysis:
          "Technical RCA with timeline reconstruction. Control gap analysis. Remediation plan with assigned owners and deadlines.",
        lessonsLearned:
          "Documented in incident management system. Shared with affected teams. Used to update runbooks and playbooks.",
        notificationStatus: "acknowledged",
        competentAuthority: "National Competent Authority",
        regulatoryReference: "DORA Art. 17-23",
        status: "resolved",
      },
      {
        orgProfileId,
        incidentClassification: "minor",
        escalationProcedure:
          "Logged in incident management system. IT Operations team handles resolution. CISO notification within 24 hours via daily incident summary. No external reporting required.",
        reportingTimeline: "internal only: 72hrs summary",
        postIncidentReview:
          "Aggregated monthly review of minor incidents. Pattern analysis for recurring issues. Preventive measures identified.",
        rootCauseAnalysis:
          "Standard troubleshooting and resolution documentation. Pattern analysis across similar minor incidents.",
        lessonsLearned: "Aggregated into monthly operational improvement report.",
        notificationStatus: "not_required",
        competentAuthority: "N/A - Internal handling",
        regulatoryReference: "DORA Art. 17-23",
        status: "closed",
      },
      {
        orgProfileId,
        incidentClassification: "major",
        escalationProcedure:
          "Classification taxonomy: Major - affects critical functions, impacts >10% clients, financial loss >EUR 100K, or data breach. Significant - partial service degradation, limited client impact. Minor - no client impact, resolved within SLA.",
        reportingTimeline: "initial: 4hrs, intermediate: 3 days, final: 1 month",
        postIncidentReview:
          "Classification criteria reviewed annually against regulatory guidance. Threshold values calibrated based on organizational scale and risk profile.",
        rootCauseAnalysis:
          "Incident classification decision tree documented. Automated classification based on impact parameters with manual override capability.",
        lessonsLearned:
          "Classification accuracy tracked as KPI. Annual review ensures alignment with evolving regulatory expectations.",
        notificationStatus: "pending",
        competentAuthority: "European Banking Authority (EBA)",
        regulatoryReference: "DORA Art. 17-23",
        status: "open",
      },
    ]);

    const threeMonthsFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    await db.insert(doraOversightRequirements).values([
      {
        orgProfileId,
        requirementType: "critical_provider_designation",
        description:
          "Assessment and documentation of critical ICT third-party service providers as designated by the European Supervisory Authorities. Includes concentration risk analysis and substitutability assessment.",
        criticalIctProvider: "Amazon Web Services (AWS)",
        oversightStatus: "compliant",
        evidenceReference: "CTPP-2025-001: AWS Critical Provider Assessment Report",
        auditRightsClause:
          "Section 12.3 of Master Services Agreement - Full audit access including on-site inspections with 30-day notice",
        regulatoryReference: "DORA Art. 31-44",
        status: "active",
      },
      {
        orgProfileId,
        requirementType: "audit_rights",
        description:
          "Contractual audit rights verification across all critical and important ICT service providers. Ensures right to access, inspect, and audit provider premises, systems, and documentation.",
        criticalIctProvider: "Microsoft Azure",
        oversightStatus: "compliant",
        evidenceReference: "AUD-2025-003: Audit Rights Clause Verification Report",
        auditRightsClause:
          "Enterprise Agreement Addendum C - Audit rights with annual on-site inspection, SOC 2 Type II reports, and penetration testing results",
        regulatoryReference: "DORA Art. 31-44",
        status: "active",
      },
      {
        orgProfileId,
        requirementType: "oversight_engagement",
        description:
          "Active engagement with Lead Overseer for designated critical ICT third-party service providers. Participation in oversight coordination framework.",
        criticalIctProvider: "Multiple providers under ESA oversight",
        oversightStatus: "in_progress",
        evidenceReference: "OE-2025-002: Oversight Engagement Correspondence Log",
        auditRightsClause: "N/A - Regulatory oversight framework",
        regulatoryReference: "DORA Art. 31-44",
        status: "active",
      },
      {
        orgProfileId,
        requirementType: "remediation_tracking",
        description:
          "Tracking and resolution of findings from oversight activities, regulatory examinations, and audit observations related to ICT third-party risk management.",
        criticalIctProvider: "Bloomberg L.P.",
        oversightStatus: "in_progress",
        evidenceReference: "REM-2025-004: Remediation Tracker - Q1 2025",
        auditRightsClause:
          "Section 8.5 of Service Agreement - Limited audit rights with annual SOC report provision",
        remediationDeadline: threeMonthsFromNow,
        regulatoryReference: "DORA Art. 31-44",
        status: "active",
      },
      {
        orgProfileId,
        requirementType: "critical_provider_designation",
        description:
          "Concentration risk assessment for critical ICT services. Analysis of service provider dependencies, geographic concentration, and substitutability for critical business functions.",
        criticalIctProvider: "Chainalysis Inc.",
        oversightStatus: "gap_identified",
        evidenceReference: "CR-2025-005: Concentration Risk Assessment Draft",
        auditRightsClause:
          "Section 10.2 of SaaS Agreement - Remote audit access with quarterly compliance certifications",
        remediationDeadline: sixMonthsFromNow,
        regulatoryReference: "DORA Art. 31-44",
        status: "active",
      },
    ]);

    await db.insert(doraInformationSharing).values([
      {
        orgProfileId,
        sharingArrangementName: "Financial Sector Cyber Threat Intelligence Sharing Consortium",
        participatingEntities:
          "ECB, EBA, National CERTs, participating financial institutions across EU member states",
        threatIntelTypes: "cyber_threat",
        confidentialityLevel: "tlp_amber",
        sharingFrequency:
          "Real-time for critical alerts, daily digest for threat updates, weekly analysis reports",
        dataProtectionMeasures:
          "End-to-end encryption, anonymization of source data, TLP protocol enforcement, GDPR-compliant data handling, secure sharing platform with MFA",
        regulatoryReference: "DORA Art. 45",
        status: "active",
        agreementDate: ninetyDaysAgo,
      },
      {
        orgProfileId,
        sharingArrangementName: "Coordinated Vulnerability Disclosure Program",
        participatingEntities:
          "ENISA, industry ISACs, responsible security researchers, vendor security teams",
        threatIntelTypes: "vulnerability",
        confidentialityLevel: "tlp_green",
        sharingFrequency:
          "As discovered, with coordinated disclosure timelines (typically 90-day disclosure window)",
        dataProtectionMeasures:
          "Secure submission portal, PGP-encrypted communications, vulnerability embargo until patch availability, responsible disclosure policy",
        regulatoryReference: "DORA Art. 45",
        status: "active",
        agreementDate: sixtyDaysAgo,
      },
      {
        orgProfileId,
        sharingArrangementName: "Cross-Border IoC Exchange Network",
        participatingEntities:
          "MISP community, FS-ISAC, EU financial sector CERTs, law enforcement liaison channels",
        threatIntelTypes: "indicators_of_compromise",
        confidentialityLevel: "tlp_amber",
        sharingFrequency:
          "Automated near-real-time sharing via STIX/TAXII feeds, manual intelligence reports weekly",
        dataProtectionMeasures:
          "MISP platform with access controls, data classification tags, automated IoC expiry, audit logging of all sharing activities, NDA-protected participation",
        regulatoryReference: "DORA Art. 45",
        status: "active",
        agreementDate: thirtyDaysAgo,
      },
    ]);

    logger.info(
      "[DORA Completion Seed] Successfully seeded: 3 ICT risk management, 4 incident management, 5 oversight requirements, 3 information sharing records",
    );
  } catch (error) {
    logger.error("[DORA Completion Seed] Error seeding DORA completion data:", error);
  }
}
