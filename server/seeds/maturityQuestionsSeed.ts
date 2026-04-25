import { db } from "../db";
import { maturityQuestions } from "@shared/schema";
import { logger } from "../logger";

export async function seedMaturityQuestions() {
  logger.info("=== Maturity Questions Seed ===");

  const existing = await db.select().from(maturityQuestions).limit(1);
  if (existing.length > 0) {
    logger.info("  -> Maturity questions already seeded, skipping");
    return;
  }

  const questions = [
    // Governance
    {
      domain: "governance" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Does your organization have a documented privacy governance framework with defined roles and responsibilities?",
      helpText: "Includes DPO/CPO appointment, governance committee, and reporting lines.",
      level1Description: "No formal governance structure exists",
      level2Description: "Basic roles assigned but undocumented",
      level3Description: "Documented framework with defined roles and accountability",
      level4Description: "Integrated governance with board-level oversight and metrics",
      level5Description:
        "Governance continuously optimized with benchmarking and industry leadership",
      weight: 2,
    },
    {
      domain: "governance" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are privacy responsibilities formally assigned across the organization with documented authority?",
      helpText: "Role ownership, delegation of authority, and escalation paths.",
      level1Description: "No assignment of privacy responsibilities",
      level2Description: "Informal assignments without documentation",
      level3Description: "Formal RACI with written authority delegations",
      level4Description: "RACI integrated into HR processes and performance reviews",
      level5Description: "Continuous review cycle tied to risk posture changes",
      weight: 1,
    },
    {
      domain: "governance" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Does executive leadership receive regular privacy program status reports and KPIs?",
      helpText: "Board or C-suite reporting cadence on compliance status.",
      level1Description: "No executive reporting on privacy",
      level2Description: "Ad-hoc updates when incidents occur",
      level3Description: "Quarterly dashboard reports to senior management",
      level4Description: "Monthly executive briefings with risk-adjusted KPIs",
      level5Description: "Real-time executive dashboard with predictive risk indicators",
      weight: 1,
    },

    // Risk Management
    {
      domain: "risk_management" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Does your organization conduct regular privacy risk assessments covering all data processing activities?",
      helpText: "Frequency, scope, and methodology of risk assessments.",
      level1Description: "No formal risk assessments performed",
      level2Description: "Risk assessed reactively after incidents",
      level3Description: "Annual structured risk assessments with documented methodology",
      level4Description: "Bi-annual risk assessments tied to control effectiveness measures",
      level5Description: "Continuous automated risk monitoring with real-time scoring",
      weight: 2,
    },
    {
      domain: "risk_management" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are Privacy Impact Assessments (PIAs/DPIAs) conducted before launching new data processing activities?",
      helpText: "DPIA thresholds, templates, and approval workflows.",
      level1Description: "No PIA/DPIA process exists",
      level2Description: "PIAs conducted informally on high-profile projects only",
      level3Description: "Formal PIA/DPIA program with triggers and approval gates",
      level4Description: "Automated DPIA triggers integrated into project lifecycle",
      level5Description: "AI-assisted DPIA with continuous post-deployment monitoring",
      weight: 2,
    },
    {
      domain: "risk_management" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Does your organization maintain a risk register for privacy risks with remediation tracking?",
      helpText: "Risk register currency, ownership, and treatment plans.",
      level1Description: "No risk register maintained",
      level2Description: "Informal risk list without ownership or timelines",
      level3Description: "Formal risk register with owners and target remediation dates",
      level4Description: "Risk register integrated with control frameworks and evidence",
      level5Description: "Dynamic risk register with automated re-scoring on control changes",
      weight: 1,
    },

    // Data Inventory
    {
      domain: "data_inventory" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Does your organization maintain a comprehensive inventory of all personal data assets and processing activities?",
      helpText: "Record of Processing Activities (RoPA) completeness and currency.",
      level1Description: "No data inventory exists",
      level2Description: "Partial inventory covering only major systems",
      level3Description: "Complete RoPA covering all systems with annual review",
      level4Description: "Automated data discovery feeding real-time RoPA",
      level5Description: "ML-assisted classification with continuous lineage tracking",
      weight: 2,
    },
    {
      domain: "data_inventory" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are data flows mapped between systems, including transfers to third parties and cross-border transfers?",
      helpText: "Data flow diagrams, transfer mechanisms, and adequacy assessments.",
      level1Description: "No data flow documentation",
      level2Description: "High-level flows documented for major systems",
      level3Description: "Detailed data flow maps with transfer mechanisms documented",
      level4Description: "Automated flow discovery integrated with asset management",
      level5Description: "Real-time flow monitoring with automated transfer impact analysis",
      weight: 2,
    },
    {
      domain: "data_inventory" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Are retention schedules defined and enforced for all personal data categories?",
      helpText: "Retention schedule completeness, automation, and exception handling.",
      level1Description: "No defined retention schedules",
      level2Description: "Retention rules defined but manually enforced",
      level3Description: "Documented retention schedules with automated deletion workflows",
      level4Description: "Retention integrated with data classification and legal holds",
      level5Description: "AI-driven retention optimization with regulatory change tracking",
      weight: 1,
    },

    // Policies & Procedures
    {
      domain: "policies_procedures" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Are privacy policies and procedures documented, approved, and accessible to all relevant staff?",
      helpText: "Policy completeness, approval status, version control, and distribution.",
      level1Description: "No formal privacy policies exist",
      level2Description: "Basic policy exists but not distributed or enforced",
      level3Description: "Comprehensive policy library with version control and distribution",
      level4Description: "Policies integrated into onboarding and annual acknowledgment workflows",
      level5Description: "Policy effectiveness continuously measured with gap auto-detection",
      weight: 2,
    },
    {
      domain: "policies_procedures" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are policies reviewed and updated at least annually or when regulatory requirements change?",
      helpText: "Review cycle, change triggers, and update notification process.",
      level1Description: "Policies never formally reviewed after initial creation",
      level2Description: "Ad-hoc reviews triggered only by major incidents",
      level3Description: "Annual scheduled reviews with regulatory change monitoring",
      level4Description: "Automated regulatory change alerts trigger policy review workflows",
      level5Description: "Continuous policy alignment with real-time regulatory intelligence",
      weight: 1,
    },
    {
      domain: "policies_procedures" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Are privacy procedures documented at the operational level with step-by-step guidance for staff?",
      helpText: "SOPs, work instructions, and process documentation for privacy operations.",
      level1Description: "No operational procedures documented",
      level2Description: "Procedures exist informally in team knowledge",
      level3Description: "SOPs documented for all key privacy processes",
      level4Description: "SOPs integrated into ticketing and workflow systems",
      level5Description: "Digital workflows enforce procedures with embedded compliance checks",
      weight: 1,
    },

    // Training & Awareness
    {
      domain: "training_awareness" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Do all staff receive annual privacy awareness training with completion tracking?",
      helpText: "Training frequency, content currency, completion rates, and records.",
      level1Description: "No privacy training provided",
      level2Description: "Occasional training without tracking",
      level3Description: "Annual mandatory training with completion records",
      level4Description: "Role-based training with competency testing and remediation",
      level5Description: "Adaptive training driven by incident patterns and risk profiling",
      weight: 2,
    },
    {
      domain: "training_awareness" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Do high-risk roles (IT, HR, Legal, Finance) receive enhanced privacy training?",
      helpText: "Role-specific training differentiation and specialized content.",
      level1Description: "No differentiation in training across roles",
      level2Description: "Some awareness of role-specific risks without formal training",
      level3Description: "Documented role-based training curriculum",
      level4Description: "Automated training assignments based on role and risk level",
      level5Description: "Continuous learning paths with scenario-based simulations",
      weight: 1,
    },
    {
      domain: "training_awareness" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText: "Is the effectiveness of privacy training measured and reported?",
      helpText: "Testing, assessment scores, and program improvement processes.",
      level1Description: "No measurement of training effectiveness",
      level2Description: "Basic pass/fail testing without analysis",
      level3Description: "Pre/post testing with scores tracked and reported",
      level4Description: "Training outcomes correlated with incident patterns",
      level5Description: "Predictive model identifies training gaps before incidents occur",
      weight: 1,
    },

    // Subject Rights
    {
      domain: "subject_rights" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Are processes in place to handle all types of data subject requests within regulatory timeframes?",
      helpText: "DSAR, erasure, restriction, portability, and objection workflows.",
      level1Description: "No formal DSAR process exists",
      level2Description: "Requests handled ad-hoc without documented process",
      level3Description: "Documented workflows for all request types with SLA tracking",
      level4Description: "Automated intake and workflow with deadline monitoring",
      level5Description: "AI-assisted data discovery enabling same-day DSAR fulfillment",
      weight: 2,
    },
    {
      domain: "subject_rights" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are consent management processes documented with auditable records of consent?",
      helpText: "Consent capture, storage, withdrawal, and audit trail.",
      level1Description: "No consent management in place",
      level2Description: "Consent captured but without systematic records",
      level3Description: "Consent management platform with full audit trail",
      level4Description: "Granular consent with automated preference propagation",
      level5Description:
        "Real-time consent dashboards for data subjects with universal preference center",
      weight: 2,
    },
    {
      domain: "subject_rights" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText: "Are data subject request completion rates and timelines tracked and reported?",
      helpText: "Metrics, KPIs, and escalation for overdue requests.",
      level1Description: "No tracking of request status or timelines",
      level2Description: "Basic log maintained manually",
      level3Description: "Automated tracking with overdue alerts",
      level4Description: "Dashboard reporting with regulatory SLA benchmarking",
      level5Description: "Predictive capacity planning for request volume spikes",
      weight: 1,
    },

    // Incident Response
    {
      domain: "incident_response" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Does your organization have a documented privacy incident response plan that is tested at least annually?",
      helpText: "Incident classification, escalation paths, notification timelines.",
      level1Description: "No incident response plan exists",
      level2Description: "Informal process known to limited staff",
      level3Description: "Documented IRP with annual tabletop exercises",
      level4Description: "Automated incident detection triggering IRP workflows",
      level5Description: "Continuous simulation testing with AI-assisted impact prediction",
      weight: 2,
    },
    {
      domain: "incident_response" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are breach notification obligations tracked and met within required timeframes (e.g., 72-hour GDPR requirement)?",
      helpText: "Notification thresholds, templates, and regulatory reporting.",
      level1Description: "No awareness of notification obligations",
      level2Description: "Notifications made on a case-by-case basis without process",
      level3Description: "Documented notification thresholds and templates per jurisdiction",
      level4Description: "Automated notification workflow triggered at detection",
      level5Description:
        "Integrated multi-jurisdiction notification with regulatory portal connections",
      weight: 2,
    },
    {
      domain: "incident_response" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Are post-incident reviews conducted with lessons learned documented and control improvements tracked?",
      helpText: "Root cause analysis, corrective actions, and recurrence prevention.",
      level1Description: "No post-incident review process",
      level2Description: "Informal debrief without documentation",
      level3Description: "Formal PIR with documented corrective action plans",
      level4Description: "Corrective actions tracked in risk register with effectiveness reviews",
      level5Description:
        "ML-driven incident pattern analysis drives proactive control improvements",
      weight: 1,
    },

    // Vendor Management
    {
      domain: "vendor_management" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Are all third-party data processors identified, assessed for privacy risk, and covered by data processing agreements?",
      helpText: "Vendor inventory, DPA coverage, and sub-processor management.",
      level1Description: "No vendor data processing inventory or DPAs",
      level2Description: "Major vendors have DPAs but coverage is incomplete",
      level3Description: "Complete vendor inventory with DPA coverage and annual reviews",
      level4Description: "Risk-tiered assessments with automated DPA renewal tracking",
      level5Description: "Continuous vendor risk monitoring integrated with threat intelligence",
      weight: 2,
    },
    {
      domain: "vendor_management" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are vendor assessments conducted before onboarding and periodically thereafter based on risk level?",
      helpText: "Assessment methodology, frequency, and due diligence depth.",
      level1Description: "No vendor assessments conducted",
      level2Description: "Assessments done for high-profile vendors only",
      level3Description: "Tiered assessment program with risk-based review frequency",
      level4Description: "Automated questionnaires with scoring and escalation",
      level5Description: "Real-time vendor posture monitoring with auto-triggered reassessment",
      weight: 1,
    },
    {
      domain: "vendor_management" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Are sub-processor changes monitored, and do vendor contracts require sub-processor notification?",
      helpText: "Sub-processor tracking and contract clause enforcement.",
      level1Description: "No visibility into sub-processors",
      level2Description: "Sub-processors known but not systematically managed",
      level3Description: "Sub-processor registry with contract notification clauses",
      level4Description: "Automated sub-processor change alerts with approval workflow",
      level5Description: "Continuous sub-processor mapping with risk cascade analysis",
      weight: 1,
    },

    // Privacy by Design
    {
      domain: "privacy_by_design" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Is privacy reviewed during the design phase of new products, systems, and services before implementation?",
      helpText: "Privacy review gates in product/project lifecycle.",
      level1Description: "Privacy not considered until after deployment",
      level2Description: "Privacy reviewed informally near project end",
      level3Description: "Privacy gates integrated into design and development lifecycle",
      level4Description: "Automated privacy checklist in project management tools",
      level5Description: "Privacy-by-design scoring auto-computed in CI/CD pipelines",
      weight: 2,
    },
    {
      domain: "privacy_by_design" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are data minimization principles applied to limit collection to what is strictly necessary?",
      helpText: "Data collection justification, review processes, and minimization controls.",
      level1Description: "No data minimization practices applied",
      level2Description: "Minimization considered informally without verification",
      level3Description: "Documented minimization standards applied at design review",
      level4Description: "Automated data minimization checks in data schema reviews",
      level5Description: "ML-driven collection analysis identifies minimization opportunities",
      weight: 1,
    },
    {
      domain: "privacy_by_design" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Are privacy-enhancing technologies (PETs) evaluated and implemented where appropriate?",
      helpText: "Encryption, pseudonymization, anonymization, differential privacy usage.",
      level1Description: "No PETs evaluated or deployed",
      level2Description: "Basic encryption used but no systematic PET strategy",
      level3Description: "PET catalog with implementation guidance by data sensitivity",
      level4Description: "PETs integrated into architecture standards and security reviews",
      level5Description: "Advanced PETs (ZKP, federated learning) used for high-risk processing",
      weight: 1,
    },

    // Monitoring & Audit
    {
      domain: "monitoring_audit" as const,
      questionNumber: 1,
      orderIndex: 1,
      questionText:
        "Does your organization conduct internal privacy audits to assess compliance with policies and regulations?",
      helpText: "Audit frequency, scope, independence, and findings management.",
      level1Description: "No internal privacy audits conducted",
      level2Description: "Ad-hoc reviews triggered by incidents only",
      level3Description: "Annual internal privacy audit with findings tracker",
      level4Description: "Risk-based audit program with continuous monitoring between audits",
      level5Description: "Continuous automated audit with AI anomaly detection",
      weight: 2,
    },
    {
      domain: "monitoring_audit" as const,
      questionNumber: 2,
      orderIndex: 2,
      questionText:
        "Are audit findings tracked to closure with root cause analysis and corrective action plans?",
      helpText: "Finding lifecycle management, accountability, and verification.",
      level1Description: "Audit findings not tracked after initial report",
      level2Description: "Findings tracked informally without owner accountability",
      level3Description: "Formal CAP process with owner assignment and target dates",
      level4Description: "CAPs integrated with risk register and evidence management",
      level5Description: "Automated CAP effectiveness tracking with repeat-finding detection",
      weight: 1,
    },
    {
      domain: "monitoring_audit" as const,
      questionNumber: 3,
      orderIndex: 3,
      questionText:
        "Are compliance metrics and KPIs measured, trended, and reported to management on a regular basis?",
      helpText: "Metrics selection, measurement frequency, and management reporting.",
      level1Description: "No compliance metrics tracked",
      level2Description: "Some metrics collected without systematic reporting",
      level3Description: "Defined KPI set with quarterly management reporting",
      level4Description: "Real-time compliance dashboard with trend analysis",
      level5Description: "Predictive compliance analytics with leading indicators",
      weight: 1,
    },
  ];

  await db.insert(maturityQuestions).values(questions);
  logger.info(`  -> ${questions.length} maturity questions seeded across 10 domains`);
}
