import type { ComplianceControl } from "./types";

// ============================================
// TEXAS - DATA PRIVACY AND SECURITY ACT (TCDPA)
// Tex. Bus. & Com. Code Ch. 541. Effective July 1, 2024.
// Enforced by Texas Attorney General. No private right of action.
// 30-day cure period for violations identified by the AG.
// ============================================

export const TEXAS_TCDPA_CONTROLS: ComplianceControl[] = [
  {
    id: "tcdpa-001",
    name: "Applicability Determination",
    description:
      "Determine whether the controller is subject to TCDPA under § 541.002 — conducts business in Texas or produces products/services consumed by Texas residents AND processes or sells personal data, and is not a small business as defined by the SBA (subject to the sensitive-data sale exception in § 541.107).",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Scope & Applicability",
    implementationGuidance:
      "1. Document Texas nexus (operations, customers, employees). 2. Confirm SBA-size status; even small businesses must obtain consent before selling sensitive data (§ 541.107). 3. Maintain an applicability memo updated annually. 4. Re-evaluate after material changes to processing or revenue.",
    testingProcedure:
      "Inspect the applicability memo and confirm it cites § 541.002 thresholds and is dated within the last 12 months.",
    evidenceRequired: [
      "TCDPA applicability memo",
      "SBA-size attestation",
      "Texas customer/processing inventory",
    ],
  },
  {
    id: "tcdpa-002",
    name: "Privacy Notice Requirements",
    description:
      "Publish a reasonably accessible and clear privacy notice meeting § 541.102 — categories of personal data processed, purpose, categories shared, categories of third parties, consumer-rights description, and a means to exercise rights including appeal.",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Transparency",
    implementationGuidance:
      "1. Draft notice covering all § 541.102(a) elements. 2. Disclose any sale of sensitive personal data with the verbatim notice required by § 541.107. 3. Disclose any sale of biometric data with the verbatim notice required by § 541.107. 4. Make notice reasonably accessible (footer link, in-product). 5. Version-control and date every change.",
    testingProcedure:
      "Compare published notice against the seven elements of § 541.102(a); verify required verbatim disclosures appear when sensitive or biometric data is sold.",
    evidenceRequired: [
      "Published privacy notice",
      "Notice changelog with effective dates",
      "Sensitive/biometric sale disclosure (if applicable)",
    ],
  },
  {
    id: "tcdpa-003",
    name: "Consumer Rights Fulfillment",
    description:
      "Implement consumer rights under § 541.051 — confirm processing, access, correct, delete, obtain a portable copy, and opt out of targeted advertising, sale, and certain profiling. Respond within 45 days, with one 45-day extension permitted on notice.",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Consumer Rights",
    implementationGuidance:
      "1. Build a verifiable consumer-request intake (web form + email). 2. Authenticate the requester before fulfilling. 3. Track 45-day SLA with automated reminders at day 30 and day 40. 4. Provide a free response twice in any 12-month period; document any decision to charge or refuse. 5. Honor universal opt-out signals once a recognized standard exists.",
    testingProcedure:
      "Submit synthetic requests for each right; verify completion within 45 days and that authentication and outcome are logged.",
    evidenceRequired: [
      "Consumer request portal URL",
      "Identity verification procedure",
      "45-day SLA tracking dashboard",
      "Sample fulfilled requests (each right type)",
    ],
  },
  {
    id: "tcdpa-004",
    name: "Right to Appeal",
    description:
      "Provide an internal appeal process under § 541.053 for any consumer whose request was refused. Respond to the appeal within 60 days, in writing, with a justification and the contact information for the Texas Attorney General if the consumer wishes to escalate.",
    category: "organizational",
    priority: "high",
    framework: "US-TX-TCDPA",
    domain: "Consumer Rights",
    implementationGuidance:
      "1. Document the appeal workflow distinct from the initial-request workflow. 2. Track 60-day appeal SLA. 3. Include AG contact information in every appeal response. 4. Retain appeal records for at least 24 months.",
    testingProcedure:
      "Inspect a refused-request sample and verify an appeal channel is offered and that an appeal would be answered within 60 days.",
    evidenceRequired: [
      "Appeal workflow documentation",
      "Sample appeal response containing AG contact",
      "Appeal log",
    ],
  },
  {
    id: "tcdpa-005",
    name: "Sensitive Data Consent",
    description:
      "Obtain freely given, specific, informed, and unambiguous opt-in consent before processing sensitive personal data (race, ethnicity, religious beliefs, mental/physical health, sex life, sexual orientation, citizenship/immigration status, genetic/biometric data, precise geolocation, or data of a known child) under § 541.101(b).",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Lawful Processing",
    implementationGuidance:
      "1. Identify all sensitive-data flows in the data inventory. 2. Replace implicit collection with explicit opt-in dialogs. 3. Capture and timestamp consent receipts. 4. For known children, comply with COPPA in addition. 5. Allow withdrawal as easily as it was given.",
    testingProcedure:
      "Walk a sensitive-data path end to end and verify opt-in is solicited and the consent record is persisted.",
    evidenceRequired: [
      "Sensitive-data inventory",
      "Opt-in consent UX screenshots",
      "Consent receipt records",
    ],
  },
  {
    id: "tcdpa-006",
    name: "Data Protection Assessments",
    description:
      "Conduct and document a data protection assessment under § 541.105 for processing that presents a heightened risk of harm — targeted advertising, sale, certain profiling with legal/significant effects, sensitive-data processing, and any other heightened-risk activity. Make assessments available to the AG on request.",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Risk Assessment",
    implementationGuidance:
      "1. Define DPA triggers aligned with § 541.105(a). 2. Use a structured template (purpose, benefits, risks, safeguards, residual risk). 3. Re-assess upon material change. 4. Store DPAs with the related processing activity. 5. Be prepared to produce them within the AG's stated timeframe.",
    testingProcedure:
      "Sample five high-risk processing activities and verify each has a current DPA on file.",
    evidenceRequired: [
      "DPA template",
      "Completed DPAs",
      "DPA register linked to processing activities",
    ],
  },
  {
    id: "tcdpa-007",
    name: "Data Security Practices",
    description:
      "Establish, implement, and maintain reasonable administrative, technical, and physical data-security practices appropriate to the volume and nature of the personal data, under § 541.101(a)(3).",
    category: "technical",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Security",
    implementationGuidance:
      "1. Map controls to a recognized framework (NIST CSF, ISO 27001, SOC 2). 2. Encrypt personal data in transit and at rest. 3. Apply least-privilege access. 4. Run vulnerability scans and remediate critical findings within SLA. 5. Train workforce annually on data handling.",
    testingProcedure:
      "Verify encryption configurations, access reviews, and the most recent vulnerability scan and remediation log.",
    evidenceRequired: [
      "Encryption configuration evidence",
      "Access review records",
      "Vulnerability scan and remediation log",
      "Workforce training completion records",
    ],
  },
  {
    id: "tcdpa-008",
    name: "Processor Contracts",
    description:
      "Bind every processor to a written contract meeting § 541.104 — processing instructions, confidentiality obligations, deletion/return at end of processing, audit rights, sub-processor flow-down, and assistance with consumer-rights requests, security obligations, and data protection assessments.",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Inventory every processor handling Texas resident data. 2. Use a standard DPA addendum that covers all § 541.104(b) clauses. 3. Track sub-processor approvals. 4. Re-paper legacy contracts on renewal. 5. Audit processors at a defined cadence.",
    testingProcedure:
      "Sample five processors and verify a TCDPA-compliant contract is in force for each.",
    evidenceRequired: [
      "Processor inventory",
      "DPA addendum template",
      "Signed processor contracts (sample)",
      "Sub-processor approval log",
    ],
  },
  {
    id: "tcdpa-009",
    name: "Targeted Advertising and Sale Opt-Out",
    description:
      "Provide a clear and conspicuous mechanism to opt out of targeted advertising and the sale of personal data under § 541.051(b)(5)–(6), including support for an authenticated agent acting on the consumer's behalf.",
    category: "technical",
    priority: "high",
    framework: "US-TX-TCDPA",
    domain: "Consumer Rights",
    implementationGuidance:
      "1. Surface a 'Do Not Sell or Share My Personal Information' link or equivalent. 2. Honor opt-out across all browser sessions tied to the consumer where reasonably possible. 3. Accept and authenticate authorized-agent submissions. 4. Pass opt-out signals downstream to ad-tech and data-broker recipients. 5. Suppress within 15 days of receipt.",
    testingProcedure:
      "Submit an opt-out and verify it is honored across the controller's surfaces and propagated to relevant processors within 15 days.",
    evidenceRequired: [
      "Opt-out UX screenshot",
      "Authorized-agent procedure",
      "Downstream propagation log",
    ],
  },
  {
    id: "tcdpa-010",
    name: "Universal Opt-Out Signal Recognition",
    description:
      "From January 1, 2026, recognize and honor universal opt-out preference signals (e.g., Global Privacy Control) for sale and targeted advertising, as required by § 541.055.",
    category: "technical",
    priority: "high",
    framework: "US-TX-TCDPA",
    domain: "Consumer Rights",
    implementationGuidance:
      "1. Implement a GPC listener on web properties. 2. Bind the signal to the consumer's profile when authenticated. 3. Treat the signal as an opt-out for targeted advertising and sale. 4. Document conformance with the relevant technical specification.",
    testingProcedure:
      "Send a GPC header from a test browser session and verify opt-out is recorded and honored.",
    evidenceRequired: [
      "GPC implementation specification",
      "Test session log proving signal recognition",
    ],
  },
  {
    id: "tcdpa-011",
    name: "Children's Data Protections",
    description:
      "Treat data of known minors under 13 as sensitive data subject to opt-in consent under § 541.101(b)(1)(F), and comply with COPPA where applicable.",
    category: "organizational",
    priority: "critical",
    framework: "US-TX-TCDPA",
    domain: "Lawful Processing",
    implementationGuidance:
      "1. Implement age gating where children are reasonably likely users. 2. Obtain verifiable parental consent for under-13 processing. 3. Apply default privacy-protective settings. 4. Refrain from selling or using children's data for targeted advertising.",
    testingProcedure:
      "Inspect a flow involving under-13 users and verify parental-consent collection and that no targeted-ad or sale signals fire.",
    evidenceRequired: [
      "Age-gating screenshot",
      "Verifiable parental consent procedure",
      "Children's data flow inventory",
    ],
  },
  {
    id: "tcdpa-012",
    name: "Attorney General Cooperation and Cure",
    description:
      "Maintain readiness to receive an AG enforcement notice under § 541.155, cure the alleged violation within 30 days, and provide a written statement that the violation has been cured and that no further violations will occur.",
    category: "organizational",
    priority: "high",
    framework: "US-TX-TCDPA",
    domain: "Enforcement Readiness",
    implementationGuidance:
      "1. Designate a TCDPA point-of-contact and back-up. 2. Publish a process for receiving and routing AG correspondence. 3. Maintain a 30-day cure runbook with template responses and root-cause analysis. 4. Track every AG inquiry to closure.",
    testingProcedure:
      "Walk through the AG cure runbook in a tabletop exercise and verify a cure statement could be produced within 30 days.",
    evidenceRequired: [
      "AG cure runbook",
      "Designated point-of-contact roster",
      "Tabletop exercise records",
    ],
  },
];
