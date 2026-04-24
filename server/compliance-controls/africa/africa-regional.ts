// African Union & Regional Economic Community baseline data-protection / cyber controls.
// These are *regional* instruments that apply across multiple member states and serve as
// the baseline framework for African countries that have not yet enacted their own
// national DPA. Seeding these gives Halogate baseline coverage across all 54 AU members
// and unlocks Griot AI grounding for any African jurisdiction question.
//
// Sources:
//   - AU Convention on Cyber Security and Personal Data Protection (Malabo Convention,
//     adopted 2014, entered into force 8 June 2023 after 15th ratification).
//   - ECOWAS Supplementary Act A/SA.1/01/10 on Personal Data Protection (2010).
//   - SADC Model Law on Data Protection (2013, basis for member-state DPAs).

import type { ComplianceControl } from "./types";

// ============================================
// AU MALABO CONVENTION CONTROLS
// ============================================
export const MALABO_CONVENTION_CONTROLS: ComplianceControl[] = [
  {
    id: "malabo-001",
    name: "Establish National Cybersecurity Strategy Alignment",
    description:
      "Demonstrate alignment of the organisation's information-security programme with the host state's national cybersecurity strategy as required by Malabo Convention Chapter II (Cybersecurity).",
    category: "organizational",
    priority: "high",
    framework: "AU Malabo Convention",
    domain: "Cybersecurity Strategy",
    implementationGuidance:
      "1. Identify the host state's national cybersecurity strategy (CIRT/CERT establishment instrument). 2. Map internal controls to strategy pillars (critical-infrastructure protection, incident reporting, capacity building). 3. Document gaps and remediation roadmap. 4. Refresh annually.",
    testingProcedure:
      "Inspect alignment matrix and confirm review within the last 12 months.",
    evidenceRequired: [
      "National strategy mapping document",
      "Annual review minutes",
      "Gap remediation tracker",
    ],
  },
  {
    id: "malabo-002",
    name: "Designate Personal Data Protection Authority Liaison",
    description:
      "Appoint and register a liaison to the host state's Personal Data Protection Authority (PDPA) in line with Malabo Article 11.",
    category: "organizational",
    priority: "high",
    framework: "AU Malabo Convention",
    domain: "Data Protection Governance",
    implementationGuidance:
      "Designate a Data Protection Officer or equivalent; file appointment with the national PDPA where one exists; maintain communication log.",
    testingProcedure: "Inspect PDPA filing acknowledgement and DPO appointment letter.",
    evidenceRequired: ["DPO appointment letter", "PDPA filing receipt"],
  },
  {
    id: "malabo-003",
    name: "Lawful Basis & Consent Recording",
    description:
      "Process personal data only on a lawful basis and record demonstrable consent where consent is the basis (Malabo Article 13).",
    category: "privacy",
    priority: "critical",
    framework: "AU Malabo Convention",
    domain: "Lawful Processing",
    implementationGuidance:
      "Maintain a Record of Processing Activities (RoPA) showing lawful basis per processing purpose; capture consent timestamps and version of notice presented.",
    testingProcedure: "Sample 10 processing activities and verify documented lawful basis.",
    evidenceRequired: ["RoPA", "Consent logs", "Privacy notice version history"],
  },
  {
    id: "malabo-004",
    name: "Data Subject Rights Procedure",
    description:
      "Implement procedures to respond to access, rectification, objection and erasure requests within statutory timelines (Malabo Articles 17–19).",
    category: "privacy",
    priority: "high",
    framework: "AU Malabo Convention",
    domain: "Data Subject Rights",
    implementationGuidance:
      "Publish DSR intake channel; track requests in a register; default SLA 30 days unless national law shortens it.",
    testingProcedure: "Sample DSR register and confirm SLA adherence.",
    evidenceRequired: ["DSR register", "Sample response packs"],
  },
  {
    id: "malabo-005",
    name: "Cross-Border Transfer Controls",
    description:
      "Restrict transfers of personal data outside the host state unless the destination provides adequate protection or appropriate safeguards exist (Malabo Article 14).",
    category: "privacy",
    priority: "high",
    framework: "AU Malabo Convention",
    domain: "International Transfers",
    implementationGuidance:
      "Maintain a transfer register; rely on adequacy decisions, standard contractual clauses, or explicit consent; obtain PDPA authorisation where required.",
    testingProcedure: "Inspect transfer register and supporting authorisation evidence.",
    evidenceRequired: ["Transfer register", "SCC executed copies", "PDPA authorisations"],
  },
  {
    id: "malabo-006",
    name: "Security of Processing",
    description:
      "Implement appropriate technical and organisational measures to protect personal data against unauthorised access, alteration or disclosure (Malabo Article 21).",
    category: "security",
    priority: "critical",
    framework: "AU Malabo Convention",
    domain: "Security",
    implementationGuidance:
      "Encryption at rest and in transit; access controls with MFA; logging and monitoring; segregation of duties.",
    testingProcedure: "Review encryption inventory and access-control matrix.",
    evidenceRequired: ["Encryption inventory", "Access matrix", "Security policy"],
  },
  {
    id: "malabo-007",
    name: "Sensitive Data Heightened Protection",
    description:
      "Apply prohibitions and heightened safeguards for processing of sensitive categories of personal data (racial, religious, health, biometric) per Malabo Article 14(4).",
    category: "privacy",
    priority: "high",
    framework: "AU Malabo Convention",
    domain: "Sensitive Data",
    implementationGuidance:
      "Identify sensitive data flows; require explicit consent or another permitted ground; apply additional encryption and access restrictions.",
    testingProcedure: "Sample sensitive data flows and verify additional safeguards.",
    evidenceRequired: ["Sensitive data inventory", "Heightened-control evidence"],
  },
  {
    id: "malabo-008",
    name: "Cybercrime Incident Reporting",
    description:
      "Report cybercrime incidents (illegal access, system interference, content offences) to national CIRT/CERT in line with Malabo Chapter III.",
    category: "operational",
    priority: "high",
    framework: "AU Malabo Convention",
    domain: "Incident Response",
    implementationGuidance:
      "Maintain CIRT contact details; integrate notification timelines into incident-response runbook; rehearse annually.",
    testingProcedure: "Review IR runbook for CIRT notification path and last drill date.",
    evidenceRequired: ["IR runbook", "CIRT contact register", "Drill report"],
  },
  {
    id: "malabo-009",
    name: "Electronic Transactions Integrity Controls",
    description:
      "Apply integrity, authentication and non-repudiation controls for electronic transactions per Malabo Chapter I (Electronic Transactions).",
    category: "security",
    priority: "medium",
    framework: "AU Malabo Convention",
    domain: "Electronic Transactions",
    implementationGuidance:
      "Use qualified electronic signatures or equivalent; maintain audit trails; protect signature-creation devices.",
    testingProcedure: "Inspect signature platform configuration and audit trail samples.",
    evidenceRequired: ["Signature platform config", "Audit trail samples"],
  },
  {
    id: "malabo-010",
    name: "Personnel Awareness & Capacity Building",
    description:
      "Maintain a programme of staff awareness and training on cybersecurity and personal data protection consistent with Malabo capacity-building obligations.",
    category: "organizational",
    priority: "medium",
    framework: "AU Malabo Convention",
    domain: "Awareness & Training",
    implementationGuidance:
      "Annual mandatory training; role-based modules for engineers and DPO; track completion.",
    testingProcedure: "Review LMS completion reports for last 12 months.",
    evidenceRequired: ["Training plan", "LMS completion report"],
  },
];

// ============================================
// ECOWAS SUPPLEMENTARY ACT (PERSONAL DATA) CONTROLS
// ============================================
export const ECOWAS_DATA_PROTECTION_CONTROLS: ComplianceControl[] = [
  {
    id: "ecowas-001",
    name: "Member-State Registration of Processing",
    description:
      "Register or notify processing of personal data with the relevant ECOWAS member-state Data Protection Authority before commencement (ECOWAS Supplementary Act Article 18).",
    category: "organizational",
    priority: "high",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Registration",
    implementationGuidance:
      "Maintain a per-country processing register; file notifications with each ECOWAS DPA where the organisation has data subjects; renew on the cadence required by national law.",
    testingProcedure: "Inspect notification receipts for each ECOWAS country in scope.",
    evidenceRequired: ["DPA notification receipts", "Per-country register"],
  },
  {
    id: "ecowas-002",
    name: "Data Quality & Minimisation",
    description:
      "Process only adequate, relevant and non-excessive personal data and keep it accurate (Article 23).",
    category: "privacy",
    priority: "high",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Data Quality",
    implementationGuidance:
      "Define minimum necessary data per processing purpose in the RoPA; institute periodic accuracy reviews; allow correction by data subjects.",
    testingProcedure: "Sample 5 processing purposes and verify minimisation rationale.",
    evidenceRequired: ["RoPA", "Accuracy review records"],
  },
  {
    id: "ecowas-003",
    name: "Purpose Limitation & Retention Schedule",
    description:
      "Specify processing purpose at collection and retain personal data only as long as necessary (Articles 24–25).",
    category: "privacy",
    priority: "high",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Retention",
    implementationGuidance:
      "Publish retention schedule by data category; implement automated deletion or anonymisation jobs.",
    testingProcedure: "Inspect retention schedule and sample deletion job logs.",
    evidenceRequired: ["Retention schedule", "Deletion job logs"],
  },
  {
    id: "ecowas-004",
    name: "Cross-Border Transfers Within & Outside ECOWAS",
    description:
      "Apply ECOWAS adequacy and safeguard requirements for transfers within and outside the Community (Articles 36–37).",
    category: "privacy",
    priority: "high",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "International Transfers",
    implementationGuidance:
      "Treat intra-ECOWAS transfers as permitted where both countries have transposed the Act; for extra-ECOWAS transfers rely on adequacy, SCCs or explicit consent.",
    testingProcedure: "Inspect transfer register and supporting documentation.",
    evidenceRequired: ["Transfer register", "SCCs", "Adequacy assessment"],
  },
  {
    id: "ecowas-005",
    name: "Data Subject Information Notice",
    description:
      "Provide data subjects with prescribed information at collection (controller identity, purpose, recipients, rights) per Article 38.",
    category: "privacy",
    priority: "high",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Transparency",
    implementationGuidance:
      "Publish layered privacy notice in official language(s) of the ECOWAS member state; capture version history.",
    testingProcedure: "Inspect privacy notice for each ECOWAS country and verify language coverage.",
    evidenceRequired: ["Privacy notices", "Version history"],
  },
  {
    id: "ecowas-006",
    name: "Confidentiality & Processor Obligations",
    description:
      "Bind processors and personnel to confidentiality and security obligations (Articles 41–42).",
    category: "organizational",
    priority: "high",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Processor Management",
    implementationGuidance:
      "Execute Data Processing Agreements with all processors; include sub-processor controls and breach-notification timelines; bind employees via NDAs.",
    testingProcedure: "Sample 5 processor contracts for required clauses.",
    evidenceRequired: ["DPA register", "Sample processor contracts"],
  },
  {
    id: "ecowas-007",
    name: "DPA Cooperation & Inspection Readiness",
    description:
      "Cooperate with member-state DPAs on investigations, inspections and information requests (Article 19).",
    category: "operational",
    priority: "medium",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Regulatory Cooperation",
    implementationGuidance:
      "Maintain inspection-ready evidence pack; pre-position contact lists; rehearse DPA examination playbook annually.",
    testingProcedure: "Inspect inspection-ready pack and most recent rehearsal.",
    evidenceRequired: ["Inspection pack", "Rehearsal log"],
  },
  {
    id: "ecowas-008",
    name: "Sanctions Awareness & Liability Mapping",
    description:
      "Understand and map administrative, civil and criminal sanctions imposed by each ECOWAS member state for non-compliance (Articles 47–49).",
    category: "organizational",
    priority: "medium",
    framework: "ECOWAS Supplementary Act on Personal Data",
    domain: "Liability",
    implementationGuidance:
      "Maintain sanctions matrix per country; brief executives annually; integrate into risk register.",
    testingProcedure: "Inspect sanctions matrix and last executive briefing.",
    evidenceRequired: ["Sanctions matrix", "Executive briefing log"],
  },
];

// ============================================
// SADC MODEL LAW (DATA PROTECTION) CONTROLS
// ============================================
export const SADC_MODEL_LAW_CONTROLS: ComplianceControl[] = [
  {
    id: "sadc-001",
    name: "Lawful, Fair & Transparent Processing",
    description:
      "Process personal data lawfully, fairly and transparently in line with SADC Model Law on Data Protection (Section 11).",
    category: "privacy",
    priority: "high",
    framework: "SADC Model Law on Data Protection",
    domain: "Processing Principles",
    implementationGuidance:
      "Document lawful basis per processing activity; publish privacy notices; ensure information is comprehensible.",
    testingProcedure: "Sample processing activities and inspect lawful-basis documentation.",
    evidenceRequired: ["RoPA", "Privacy notices"],
  },
  {
    id: "sadc-002",
    name: "Data Subject Rights Implementation",
    description:
      "Implement access, correction, deletion and objection rights consistent with SADC Model Law Sections 22–26.",
    category: "privacy",
    priority: "high",
    framework: "SADC Model Law on Data Protection",
    domain: "Data Subject Rights",
    implementationGuidance:
      "Operate DSR portal or email channel; default 30-day SLA; track responses in register.",
    testingProcedure: "Inspect DSR register sample and confirm timely response.",
    evidenceRequired: ["DSR register", "DSR response samples"],
  },
  {
    id: "sadc-003",
    name: "Cross-Border Transfer Restrictions",
    description:
      "Restrict transfers outside SADC member states unless equivalent protection or appropriate safeguards exist (Section 35).",
    category: "privacy",
    priority: "high",
    framework: "SADC Model Law on Data Protection",
    domain: "International Transfers",
    implementationGuidance:
      "Maintain transfer register; rely on adequacy, SCCs, BCRs or explicit consent.",
    testingProcedure: "Inspect transfer register and supporting documentation.",
    evidenceRequired: ["Transfer register", "SCCs/BCRs"],
  },
  {
    id: "sadc-004",
    name: "Security Safeguards",
    description:
      "Apply appropriate technical and organisational safeguards to personal data (Section 27).",
    category: "security",
    priority: "critical",
    framework: "SADC Model Law on Data Protection",
    domain: "Security",
    implementationGuidance:
      "Encryption, access control, monitoring, vulnerability management; align with ISO 27001 where practical.",
    testingProcedure: "Review security control inventory and recent assessment.",
    evidenceRequired: ["Security control inventory", "Recent assessment report"],
  },
  {
    id: "sadc-005",
    name: "Data Breach Notification",
    description:
      "Notify the supervisory authority and affected data subjects of personal-data breaches without undue delay (Section 28).",
    category: "operational",
    priority: "critical",
    framework: "SADC Model Law on Data Protection",
    domain: "Breach Notification",
    implementationGuidance:
      "Maintain breach notification runbook with country-specific timelines (typically 72 hours); rehearse annually.",
    testingProcedure: "Inspect runbook and most recent breach drill report.",
    evidenceRequired: ["Breach runbook", "Drill report"],
  },
  {
    id: "sadc-006",
    name: "Data Protection Officer Appointment",
    description:
      "Appoint a Data Protection Officer where required by national transpositions of the SADC Model Law (Section 41).",
    category: "organizational",
    priority: "high",
    framework: "SADC Model Law on Data Protection",
    domain: "Governance",
    implementationGuidance:
      "Appoint DPO with sufficient independence; publish contact details; file with national DPA where applicable.",
    testingProcedure: "Inspect DPO appointment letter and DPA filing.",
    evidenceRequired: ["DPO appointment letter", "DPA filing"],
  },
  {
    id: "sadc-007",
    name: "Special Categories of Personal Information",
    description:
      "Apply additional safeguards for processing of religious, political, health, biometric and other special-category data (Sections 14–17).",
    category: "privacy",
    priority: "high",
    framework: "SADC Model Law on Data Protection",
    domain: "Special Categories",
    implementationGuidance:
      "Identify special-category flows; require explicit consent or another permitted basis; apply enhanced encryption and access restrictions.",
    testingProcedure: "Sample special-category flows and verify safeguards.",
    evidenceRequired: ["Special-category inventory", "Enhanced-control evidence"],
  },
  {
    id: "sadc-008",
    name: "Records of Processing & Accountability",
    description:
      "Maintain records of processing operations and demonstrate compliance on request (accountability principle, Section 12).",
    category: "organizational",
    priority: "medium",
    framework: "SADC Model Law on Data Protection",
    domain: "Accountability",
    implementationGuidance:
      "Maintain RoPA; conduct annual self-assessment; retain evidence packs aligned to ISO 27701 where practical.",
    testingProcedure: "Inspect RoPA and self-assessment report.",
    evidenceRequired: ["RoPA", "Self-assessment report"],
  },
];

export const ALL_AFRICA_REGIONAL_CONTROLS = [
  ...MALABO_CONVENTION_CONTROLS,
  ...ECOWAS_DATA_PROTECTION_CONTROLS,
  ...SADC_MODEL_LAW_CONTROLS,
];

export const AFRICA_REGIONAL_SUMMARY = {
  malabo: MALABO_CONVENTION_CONTROLS.length,
  ecowas: ECOWAS_DATA_PROTECTION_CONTROLS.length,
  sadc: SADC_MODEL_LAW_CONTROLS.length,
  total: ALL_AFRICA_REGIONAL_CONTROLS.length,
};
