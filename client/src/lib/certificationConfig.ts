import type { AuditorExpectation } from "@/components/audit/CertificationPageHeader";

export interface CertificationModuleConfig {
  isoClause: string;
  clauseTitle: string;
  description: string;
  standard: "ISO 27001:2022" | "ISO 27701:2019" | "Both";
  auditorExpects: AuditorExpectation[];
  gettingStartedSteps: string[];
  emptyStateTitle: string;
  emptyStateDescription: string;
}

export const certificationConfigs: Record<string, CertificationModuleConfig> = {
  "statement-of-applicability": {
    isoClause: "Clause 6.1.3 / Annex A",
    clauseTitle: "Statement of Applicability (SoA)",
    description:
      "Declare which Annex A controls are applicable, justify exclusions, and map each control to implementation evidence. The SoA is a mandatory document for ISO 27001 certification.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "All 93 Annex A controls addressed with applicability decisions" },
      { label: "Justification provided for every excluded control" },
      { label: "Each applicable control mapped to implementation evidence" },
      { label: "SoA reviewed and approved by management within the last 12 months" },
      { label: "Version history maintained with change tracking" },
    ],
    gettingStartedSteps: [
      "Review all 93 Annex A controls from ISO 27001:2022",
      "Mark each control as Applicable or Not Applicable",
      "Provide justification for any excluded controls",
      "Link applicable controls to implementation evidence",
      "Have management review and approve the SoA",
    ],
    emptyStateTitle: "No Statement of Applicability Yet",
    emptyStateDescription:
      "The Statement of Applicability is a mandatory document for ISO 27001 certification. Create your SoA to declare which Annex A controls apply to your organization.",
  },

  "management-review": {
    isoClause: "Clause 9.3",
    clauseTitle: "Management Review",
    description:
      "Document top management reviews of the ISMS at planned intervals. Records must cover inputs (audit results, feedback, risk status) and outputs (decisions, improvement actions).",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Management reviews conducted at planned intervals (at least annually)" },
      { label: "Review inputs include audit results, incident trends, and risk status" },
      { label: "Documented decisions and action items with assigned owners" },
      { label: "Evidence of top management participation (chair, attendees)" },
      { label: "Action items tracked to completion with effectiveness verification" },
    ],
    gettingStartedSteps: [
      "Schedule your first management review meeting",
      "Prepare review inputs: audit results, incidents, risk changes",
      "Record attendees, decisions, and assigned action items",
      "Track action items to completion",
      "Schedule the next review date before closing",
    ],
    emptyStateTitle: "No Management Reviews Recorded",
    emptyStateDescription:
      "Management reviews are required at planned intervals to demonstrate top management commitment. Create your first review to document leadership oversight of the ISMS.",
  },

  "capa-register": {
    isoClause: "Clause 10.1 / 10.2",
    clauseTitle: "Corrective & Preventive Action (CAPA)",
    description:
      "Track nonconformities, determine root causes, implement corrective and preventive actions, and verify their effectiveness. CAPA demonstrates continual improvement to auditors.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Nonconformities identified and documented with root cause analysis" },
      { label: "Corrective actions defined with owners and due dates" },
      { label: "Preventive actions implemented to prevent recurrence" },
      { label: "Effectiveness of actions verified after implementation" },
      { label: "CAPA register regularly reviewed and updated" },
    ],
    gettingStartedSteps: [
      "Record any identified nonconformities or audit findings",
      "Perform root cause analysis for each nonconformity",
      "Define corrective and preventive actions with owners",
      "Set due dates and track implementation progress",
      "Verify effectiveness after actions are completed",
    ],
    emptyStateTitle: "No CAPA Records Yet",
    emptyStateDescription:
      "The CAPA register tracks how your organization identifies and resolves nonconformities. Add your first corrective action to demonstrate continual improvement.",
  },

  "risk-treatment-plan": {
    isoClause: "Clause 6.1.3",
    clauseTitle: "Risk Treatment Plans",
    description:
      "Define risk treatment options (mitigate, accept, transfer, avoid) for identified risks. Map each treatment to specific controls and track residual risk levels.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Treatment plans defined for all identified risks above tolerance" },
      { label: "Treatment options (mitigate, accept, transfer, avoid) documented" },
      { label: "Residual risk levels assessed after treatment" },
      { label: "Risk owners assigned and accountable" },
      { label: "Treatment plans reviewed at planned intervals" },
    ],
    gettingStartedSteps: [
      "Review your risk register for risks above tolerance",
      "Select treatment options for each risk",
      "Map treatments to specific Annex A controls",
      "Assign risk owners and set treatment timelines",
      "Calculate and document residual risk levels",
    ],
    emptyStateTitle: "No Risk Treatment Plans",
    emptyStateDescription:
      "Risk treatment plans document how your organization addresses identified risks. Create plans to demonstrate structured risk management to auditors.",
  },

  "asset-register": {
    isoClause: "Annex A.5.9",
    clauseTitle: "Information Asset Register",
    description:
      "Maintain an inventory of information assets with classification, ownership, and acceptable use rules. Asset identification is foundational for risk assessment.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Complete inventory of information assets" },
      { label: "Assets classified by confidentiality, integrity, and availability" },
      { label: "Asset owners assigned and documented" },
      { label: "Acceptable use rules defined for each asset class" },
      { label: "Asset register reviewed and updated regularly" },
    ],
    gettingStartedSteps: [
      "Identify all information assets (data, systems, people, facilities)",
      "Classify each asset by sensitivity level",
      "Assign an owner responsible for each asset",
      "Define acceptable use rules per classification",
      "Schedule periodic reviews of the asset register",
    ],
    emptyStateTitle: "No Assets Registered",
    emptyStateDescription:
      "The asset register is foundational for risk assessment. Add your information assets to establish the scope of what needs protection.",
  },

  "iso-clause-mapping": {
    isoClause: "Clause 4-10 / Annex A",
    clauseTitle: "ISO Clause-to-Evidence Mapping",
    description:
      "Map every ISO 27001/27701 clause and control to your implementation evidence. This provides auditors a clear trail from requirements to proof of compliance.",
    standard: "Both",
    auditorExpects: [
      { label: "Every mandatory clause (4-10) mapped to evidence" },
      { label: "All applicable Annex A controls linked to implementation proof" },
      { label: "Evidence is current and accessible" },
      { label: "Gaps clearly identified with remediation plans" },
      { label: "Mapping reviewed and updated before audit" },
    ],
    gettingStartedSteps: [
      "Start with mandatory clauses 4 through 10",
      "Link each clause to relevant policies, procedures, or records",
      "Map Annex A controls to implementation evidence",
      "Identify gaps where evidence is missing or outdated",
      "Create remediation plans for any gaps found",
    ],
    emptyStateTitle: "No Clause Mappings Created",
    emptyStateDescription:
      "Clause mapping provides auditors a direct trail from ISO requirements to your compliance evidence. Start mapping to identify and close gaps.",
  },

  "continual-improvement": {
    isoClause: "Clause 10.1",
    clauseTitle: "Continual Improvement Register",
    description:
      "Track improvement opportunities, measure effectiveness of implemented changes, and demonstrate that the ISMS is continually improving over time.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Improvement opportunities systematically identified" },
      { label: "Improvement actions implemented with measurable outcomes" },
      { label: "Effectiveness of improvements measured and documented" },
      { label: "Trends showing ISMS maturity improvement over time" },
      { label: "Register reviewed at management review meetings" },
    ],
    gettingStartedSteps: [
      "Identify improvement opportunities from audits, incidents, or feedback",
      "Document proposed improvements with expected outcomes",
      "Implement improvements and track progress",
      "Measure effectiveness against defined KPIs",
      "Present improvement trends at management reviews",
    ],
    emptyStateTitle: "No Improvement Items Tracked",
    emptyStateDescription:
      "The continual improvement register demonstrates your organization's commitment to enhancing the ISMS over time. Add your first improvement item.",
  },

  "internal-audit-plans": {
    isoClause: "Clause 9.2",
    clauseTitle: "Internal Audit Plans",
    description:
      "Plan and execute internal audits of the ISMS at planned intervals. Document scope, criteria, auditor assignments, findings, and corrective actions.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Audit program covers all ISMS clauses and applicable controls" },
      { label: "Auditor independence ensured (not auditing own work)" },
      { label: "Audit scope, criteria, and methods documented" },
      { label: "Findings classified by severity with corrective actions" },
      { label: "Audit results reported to management" },
    ],
    gettingStartedSteps: [
      "Define the annual audit program scope and schedule",
      "Assign qualified auditors ensuring independence",
      "Document audit scope, criteria, and methods for each audit",
      "Execute audits and record findings with severity ratings",
      "Report findings to management and track corrective actions",
    ],
    emptyStateTitle: "No Internal Audits Planned",
    emptyStateDescription:
      "Internal audits are mandatory for ISO 27001 certification. Create your audit program to systematically verify ISMS effectiveness.",
  },

  "control-effectiveness-testing": {
    isoClause: "Clause 9.1",
    clauseTitle: "Control Effectiveness Testing",
    description:
      "Test security controls to verify they are operating effectively. Document test procedures, results, evidence, and effectiveness scores.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Testing program covers key controls from the SoA" },
      { label: "Test procedures documented with expected vs actual results" },
      { label: "Evidence collected and linked to each test" },
      { label: "Ineffective controls identified with remediation plans" },
      { label: "Testing frequency aligned with risk levels" },
    ],
    gettingStartedSteps: [
      "Select high-priority controls from your SoA for testing",
      "Define test procedures with pass/fail criteria",
      "Execute tests and document actual results",
      "Collect and attach supporting evidence",
      "Score effectiveness and plan remediation for failures",
    ],
    emptyStateTitle: "No Control Tests Recorded",
    emptyStateDescription:
      "Control effectiveness testing validates that your security controls are actually working. Start testing to provide auditors with operating effectiveness evidence.",
  },

  "evidence-snapshots": {
    isoClause: "Clause 7.5 / 9.1",
    clauseTitle: "Evidence Snapshots",
    description:
      "Capture point-in-time evidence with cryptographic hashing and optional blockchain attestation. Provides tamper-proof proof of compliance state at any given moment.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Evidence captured at defined intervals for key controls" },
      { label: "Cryptographic hashes ensuring evidence integrity" },
      { label: "Timestamps proving when evidence was captured" },
      { label: "Evidence linked to specific controls and clauses" },
      { label: "Blockchain attestation for critical evidence (where applicable)" },
    ],
    gettingStartedSteps: [
      "Identify which controls need point-in-time evidence capture",
      "Set up evidence collection schedules",
      "Capture initial snapshots with cryptographic hashing",
      "Link snapshots to relevant controls and clauses",
      "Optionally anchor critical evidence on blockchain for immutability",
    ],
    emptyStateTitle: "No Evidence Snapshots Captured",
    emptyStateDescription:
      "Evidence snapshots provide tamper-proof, timestamped proof of your compliance state. Capture your first snapshot to build your evidence trail.",
  },

  "competence-matrix": {
    isoClause: "Clause 7.2",
    clauseTitle: "Competence Matrix",
    description:
      "Track personnel competence, training records, and skill gaps. Demonstrate that people performing ISMS work have the necessary competence.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Competence requirements defined for ISMS-related roles" },
      { label: "Training records maintained for all relevant personnel" },
      { label: "Competence gaps identified with development plans" },
      { label: "Effectiveness of training evaluated" },
      { label: "Records retained as documented information" },
    ],
    gettingStartedSteps: [
      "Define competence requirements for each ISMS-related role",
      "Record existing training and certifications for personnel",
      "Identify gaps between required and actual competence",
      "Create training plans to address identified gaps",
      "Evaluate training effectiveness and update records",
    ],
    emptyStateTitle: "No Competence Records",
    emptyStateDescription:
      "The competence matrix demonstrates that your team has the skills needed for ISMS roles. Add personnel records to track training and skill development.",
  },

  "communication-register": {
    isoClause: "Clause 7.4",
    clauseTitle: "Communication Register",
    description:
      "Plan and record internal and external communications about the ISMS. Define what, when, who, and how for each communication type.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Communication plan covering internal and external stakeholders" },
      { label: "Communication topics, frequency, and methods defined" },
      { label: "Responsible parties assigned for each communication type" },
      { label: "Records of communications maintained" },
      { label: "Communication plan reviewed at planned intervals" },
    ],
    gettingStartedSteps: [
      "Identify internal and external communication needs",
      "Define what needs to be communicated, to whom, and how",
      "Assign responsibility for each communication type",
      "Set up recurring communication schedules",
      "Maintain records of all ISMS-related communications",
    ],
    emptyStateTitle: "No Communications Registered",
    emptyStateDescription:
      "The communication register ensures all stakeholders receive the right information at the right time. Set up your communication plan.",
  },

  "evidence-automation": {
    isoClause: "Clause 9.1 / 7.5",
    clauseTitle: "Evidence Automation",
    description:
      "Automate evidence collection with scheduled control tests, automated compliance scoring, and continuous monitoring. Reduces manual audit preparation effort.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Automated evidence collection schedules configured" },
      { label: "Control tests executed on a regular cadence" },
      { label: "Compliance scores calculated and tracked over time" },
      { label: "Automated alerts for control failures or score drops" },
      { label: "Evidence collection audit trail maintained" },
    ],
    gettingStartedSteps: [
      "Select controls for automated evidence collection",
      "Configure collection schedules and test frequencies",
      "Define pass/fail criteria for automated tests",
      "Set up alerts for failures or compliance score drops",
      "Review automation results and refine over time",
    ],
    emptyStateTitle: "No Automation Schedules Configured",
    emptyStateDescription:
      "Evidence automation reduces manual effort by collecting compliance evidence on a schedule. Configure your first automated collection.",
  },

  "internal-audit-program": {
    isoClause: "Clause 9.2",
    clauseTitle: "Internal Audit Program",
    description:
      "Manage the overall internal audit program including scheduling, execution, findings management, and reporting. Ensures systematic and comprehensive ISMS verification.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Annual audit program with defined scope and schedule" },
      { label: "Auditor qualifications and independence documented" },
      { label: "Audit findings tracked with severity and corrective actions" },
      { label: "Audit reports provided to management" },
      { label: "Follow-up on previous audit findings demonstrated" },
    ],
    gettingStartedSteps: [
      "Define the annual audit program covering all ISMS areas",
      "Assign qualified auditors with documented independence",
      "Schedule audits across the certification cycle",
      "Execute audits and document findings systematically",
      "Report results to management and track remediation",
    ],
    emptyStateTitle: "No Audit Program Defined",
    emptyStateDescription:
      "The internal audit program provides systematic verification of your ISMS. Set up your program to plan, execute, and track audits across the certification cycle.",
  },

  "risk-assessment": {
    isoClause: "Clause 6.1.2",
    clauseTitle: "Risk Assessment",
    description:
      "Identify information security risks using a structured methodology. Assess likelihood and impact, calculate risk scores, and determine treatment priorities.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Risk assessment methodology documented and consistently applied" },
      { label: "Risk register with identified threats and vulnerabilities" },
      { label: "Likelihood and impact assessed using defined criteria" },
      { label: "Risk scores calculated and prioritized" },
      { label: "Risk assessment reviewed at planned intervals" },
    ],
    gettingStartedSteps: [
      "Define your risk assessment methodology and criteria",
      "Identify threats and vulnerabilities to information assets",
      "Assess likelihood and impact for each risk scenario",
      "Calculate risk scores and prioritize treatments",
      "Document risk acceptance decisions with justification",
    ],
    emptyStateTitle: "No Risk Assessments Performed",
    emptyStateDescription:
      "Risk assessment is the foundation of ISO 27001. Identify and assess your information security risks to determine what controls are needed.",
  },

  "security-training": {
    isoClause: "Annex A.6.3",
    clauseTitle: "Security Awareness Training",
    description:
      "Manage security awareness training programs, track completion rates, and verify that all personnel understand their security responsibilities.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Training program covering all personnel with ISMS responsibilities" },
      { label: "Training content relevant to roles and current threats" },
      { label: "Completion rates tracked with follow-up for non-completion" },
      { label: "Training effectiveness evaluated (tests, exercises)" },
      { label: "Training records retained as documented information" },
    ],
    gettingStartedSteps: [
      "Define training requirements by role and responsibility",
      "Create or select training content covering key security topics",
      "Assign training to relevant personnel with deadlines",
      "Track completion and follow up with non-compliant staff",
      "Evaluate training effectiveness through assessments",
    ],
    emptyStateTitle: "No Training Programs Configured",
    emptyStateDescription:
      "Security awareness training ensures your team understands their security responsibilities. Set up your training program to demonstrate compliance.",
  },

  "physical-security-evidence": {
    isoClause: "Annex A.7",
    clauseTitle: "Physical Security Evidence",
    description:
      "Document physical security controls including cloud provider shared responsibility mapping. Track evidence for facility access, environmental controls, and equipment security.",
    standard: "ISO 27001:2022",
    auditorExpects: [
      { label: "Physical security controls documented and evidenced" },
      { label: "Cloud provider shared responsibility model mapped" },
      { label: "SOC 2 or equivalent reports obtained from cloud providers" },
      { label: "Physical access controls appropriate for asset sensitivity" },
      { label: "Environmental and equipment security measures evidenced" },
    ],
    gettingStartedSteps: [
      "Identify your cloud providers and hosting arrangements",
      "Obtain SOC 2 or ISO 27001 reports from cloud providers",
      "Map shared responsibility for physical controls",
      "Document any on-premises physical security controls",
      "Link evidence to Annex A.7 controls in your SoA",
    ],
    emptyStateTitle: "No Physical Security Evidence",
    emptyStateDescription:
      "Physical security evidence, including cloud provider certifications and shared responsibility mapping, is required for Annex A.7 compliance.",
  },

  "incident-response": {
    isoClause: "Annex A.5.24-5.28",
    clauseTitle: "Incident Response",
    description:
      "Manage information security incidents from detection through resolution. Track GDPR 72-hour breach notification obligations and post-incident reviews.",
    standard: "Both",
    auditorExpects: [
      { label: "Incident response procedures documented and tested" },
      { label: "Incidents classified by severity with defined escalation paths" },
      { label: "Response times tracked against SLA targets" },
      { label: "GDPR 72-hour breach notification compliance demonstrated" },
      { label: "Post-incident reviews conducted with lessons learned" },
    ],
    gettingStartedSteps: [
      "Document your incident response procedure and escalation paths",
      "Define incident severity classifications and response SLAs",
      "Record any past incidents with response details",
      "Set up breach notification tracking for GDPR compliance",
      "Conduct a tabletop exercise to test your response plan",
    ],
    emptyStateTitle: "No Incidents Recorded",
    emptyStateDescription:
      "The incident response register tracks how your organization detects, responds to, and learns from security incidents. Having zero incidents is normal for new programs.",
  },
};

export function getCertificationConfig(pageId: string): CertificationModuleConfig | undefined {
  return certificationConfigs[pageId];
}
