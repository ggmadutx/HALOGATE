// US federal cyber-incident & safeguards rules.
// Three live regimes that customers and US bank/SEC examiners will ask about
// directly. None were seeded prior to this file.
//
// Sources:
//   - CIRCIA: Cyber Incident Reporting for Critical Infrastructure Act of 2022
//     (6 U.S.C. § 681 et seq.); CISA Notice of Proposed Rulemaking 4 Apr 2024;
//     final rule expected Q4 2025; covered-entity reporting goes live on the
//     final-rule effective date. 72-hour incident reports + 24-hour ransom
//     payment reports.
//   - SEC Reg S-K Item 1.05: 17 CFR 229.105; final rule "Cybersecurity Risk
//     Management, Strategy, Governance, and Incident Disclosure"
//     (Release 33-11216), effective 18 Dec 2023 for large filers, 15 Jun 2024
//     for smaller reporting companies. Form 8-K Item 1.05 disclosure of
//     material cybersecurity incidents within 4 business days of materiality
//     determination, plus annual Item 106 governance disclosure on Form 10-K.
//   - SEC Reg S-P (2024 amendments): 17 CFR 248.30; final rule
//     "Regulation S-P: Privacy of Consumer Financial Information and
//     Safeguarding Customer Information" (Release 34-100155), adopted
//     16 May 2024. Compliance dates: 3 Dec 2025 (large entities) /
//     3 Jun 2026 (smaller entities). Applies to broker-dealers, investment
//     advisers, investment companies, and transfer agents. 30-day customer
//     notification of unauthorized access to "sensitive customer information"
//     unless misuse is not reasonably likely.

import type { ComplianceControl } from "./types";

// ============================================
// CIRCIA — CYBER INCIDENT REPORTING FOR CRITICAL INFRASTRUCTURE ACT
// ============================================
export const CIRCIA_CONTROLS: ComplianceControl[] = [
  {
    id: "circia-001",
    name: "Covered Entity Determination & Annual Re-Scoping",
    description:
      "Determine and re-evaluate annually whether the organisation is a 'covered entity' under CIRCIA — i.e. operates within one of the 16 critical-infrastructure sectors AND meets a sector-specific size or function criterion in the CISA final rule.",
    category: "organizational",
    priority: "critical",
    framework: "CIRCIA",
    domain: "Scope & Applicability",
    implementationGuidance:
      "1. Map business lines to the 16 CISA-defined critical-infrastructure sectors (Financial Services and Information Technology are the most common sector matches for digital-asset firms). 2. Apply each applicable sector-based criterion. 3. Document the determination and re-evaluate at least annually or on material change of business.",
    testingProcedure:
      "Inspect the most recent covered-entity determination memo and confirm it is dated within the last 12 months and signed by Legal/Compliance.",
    evidenceRequired: [
      "Covered-entity determination memo",
      "Sector-mapping worksheet",
      "Annual re-evaluation log",
    ],
  },
  {
    id: "circia-002",
    name: "72-Hour Covered Cyber Incident Report to CISA",
    description:
      "Report a 'covered cyber incident' to CISA via the CIRCIA reporting portal no later than 72 hours after the entity reasonably believes the incident occurred.",
    category: "technical",
    priority: "critical",
    framework: "CIRCIA",
    domain: "Incident Reporting",
    implementationGuidance:
      "1. Define internal triage criteria that map to CIRCIA's 'substantial cyber incident' definition (substantial loss of confidentiality/integrity/availability, serious operational impact, supply-chain compromise, unauthorised access via third party). 2. Wire the 72-hour clock into the incident-response runbook starting from 'reasonable belief'. 3. Pre-stage the CISA report fields. 4. Document supplemental-report obligation (file updates as material new information becomes available until incident is concluded).",
    testingProcedure:
      "Run a tabletop exercise; confirm the 72-hour SLA is met and that the supplemental-report process is documented.",
    evidenceRequired: [
      "Incident-response runbook with CIRCIA SLA",
      "Tabletop exercise after-action report",
      "CISA portal account and submission template",
    ],
  },
  {
    id: "circia-003",
    name: "24-Hour Ransom Payment Report",
    description:
      "Report any ransom payment made by or on behalf of the covered entity in response to a ransomware attack to CISA within 24 hours of the payment.",
    category: "organizational",
    priority: "critical",
    framework: "CIRCIA",
    domain: "Incident Reporting",
    implementationGuidance:
      "1. Establish executive approval workflow for any ransom payment that includes Legal, Compliance, OFAC sanctions screening, and CFO sign-off. 2. Wire CISA reporting into the payment runbook so the report fires within 24 hours regardless of business hours. 3. Coordinate with OFAC advisory obligations and FinCEN Suspicious Activity Report timing.",
    testingProcedure:
      "Inspect the ransom-response playbook and confirm the 24-hour CISA reporting step plus OFAC screening gate.",
    evidenceRequired: [
      "Ransom-payment playbook",
      "OFAC screening procedure",
      "Approval workflow diagram",
    ],
  },
  {
    id: "circia-004",
    name: "Substantially Similar Reporting Carve-Out Tracking",
    description:
      "Track and document use of CIRCIA's 'substantially similar reporting' exception when an equivalent report has already been filed with another federal agency under an information-sharing agreement.",
    category: "organizational",
    priority: "high",
    framework: "CIRCIA",
    domain: "Reporting Coordination",
    implementationGuidance:
      "Maintain a register of incidents reported under SEC Item 1.05, NCUA, OCC, FinCEN SAR, NYDFS 500.17(a), or other regimes; cross-reference whenever invoking the exception. Verify the relevant CISA agreement is in force.",
    testingProcedure:
      "Inspect the cross-reporting register and confirm at least one tabletop validates the carve-out logic.",
    evidenceRequired: [
      "Cross-reporting register",
      "List of in-force CISA inter-agency agreements",
    ],
  },
  {
    id: "circia-005",
    name: "Covered Cyber Incident Records Retention (2 Years)",
    description:
      "Retain all data and records relevant to a covered cyber incident or ransom payment for at least two years from the date of submission of the report to CISA.",
    category: "organizational",
    priority: "high",
    framework: "CIRCIA",
    domain: "Recordkeeping",
    implementationGuidance:
      "Configure the incident-response evidence vault to apply a minimum 2-year retention to all CIRCIA-covered incident artefacts (logs, forensic images, communications, ransom-payment records, screening evidence).",
    testingProcedure:
      "Inspect retention policy and sample evidence-vault retention tags.",
    evidenceRequired: [
      "Retention policy",
      "Sample retention tag from incident vault",
    ],
  },
  {
    id: "circia-006",
    name: "CIRCIA Tabletop Exercise (Annual)",
    description:
      "Conduct at least one annual tabletop exercise that specifically rehearses the CIRCIA 72-hour and 24-hour reporting clocks under realistic incident scenarios.",
    category: "organizational",
    priority: "high",
    framework: "CIRCIA",
    domain: "Preparedness",
    implementationGuidance:
      "Use scenarios that include cross-reporting overlap (SEC, FinCEN, state DFS) and a ransom-payment branch. Document gaps and remediation actions.",
    testingProcedure: "Inspect the most recent exercise after-action report.",
    evidenceRequired: [
      "Exercise plan",
      "After-action report",
      "Remediation tracker",
    ],
  },
  {
    id: "circia-007",
    name: "Third-Party / Vendor Reporting Authorization",
    description:
      "Document the authorisation framework that allows third parties (incident-response firms, MSSPs, affiliates) to file CIRCIA reports on behalf of the covered entity.",
    category: "organizational",
    priority: "medium",
    framework: "CIRCIA",
    domain: "Vendor Management",
    implementationGuidance:
      "Add CIRCIA reporting authority to incident-response retainers and MSSP contracts; require prompt notice to the entity of any report filed.",
    testingProcedure:
      "Inspect at least one third-party contract clause granting reporting authority.",
    evidenceRequired: ["Vendor contract clauses", "Authorisation matrix"],
  },
  {
    id: "circia-008",
    name: "CIRCIA Liability Protection Documentation",
    description:
      "Preserve CIRCIA's statutory liability protections by ensuring reports are submitted only via authorised channels and that report content is handled in accordance with the Act's confidentiality and privilege provisions.",
    category: "organizational",
    priority: "medium",
    framework: "CIRCIA",
    domain: "Legal & Privilege",
    implementationGuidance:
      "Have Legal review the CIRCIA submission workflow; confirm reports are filed only via the official CISA portal and that internal distribution of the report is limited to maintain privilege/confidentiality protections.",
    testingProcedure:
      "Inspect Legal sign-off on the workflow and the internal access list for filed reports.",
    evidenceRequired: [
      "Legal opinion / sign-off",
      "Access control list for filed reports",
    ],
  },
  {
    id: "circia-009",
    name: "Sector-Specific Coordinator Liaison",
    description:
      "Identify and maintain a working relationship with the relevant Sector Risk Management Agency (SRMA) — Treasury for Financial Services, CISA for IT — to enable rapid coordination during a covered incident.",
    category: "organizational",
    priority: "medium",
    framework: "CIRCIA",
    domain: "Sector Coordination",
    implementationGuidance:
      "Maintain SRMA contact list; participate in sector ISACs (FS-ISAC for financial services); rehearse SRMA notification alongside CISA reporting.",
    testingProcedure:
      "Inspect SRMA contact list and ISAC membership confirmation.",
    evidenceRequired: ["SRMA contact list", "ISAC membership letter"],
  },
  {
    id: "circia-010",
    name: "Board-Level Reporting on CIRCIA Posture",
    description:
      "Report CIRCIA covered-entity status, reporting readiness, and any incidents reported under CIRCIA to the board or designated committee at least annually.",
    category: "organizational",
    priority: "medium",
    framework: "CIRCIA",
    domain: "Governance",
    implementationGuidance:
      "Add a CIRCIA standing item to the audit/risk committee agenda; include determination, scenarios rehearsed, incidents reported, and SRMA engagement.",
    testingProcedure: "Inspect committee minutes for the CIRCIA agenda item.",
    evidenceRequired: ["Committee minutes", "Briefing deck"],
  },
];

// ============================================
// SEC REG S-K ITEM 1.05 — MATERIAL CYBERSECURITY INCIDENT DISCLOSURE
// ============================================
export const SEC_REGSK_ITEM_105_CONTROLS: ComplianceControl[] = [
  {
    id: "regsk-105-001",
    name: "Materiality Determination Process for Cyber Incidents",
    description:
      "Maintain a written process for determining whether a cybersecurity incident is material under federal securities law, with the determination made 'without unreasonable delay' after discovery.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Materiality Assessment",
    implementationGuidance:
      "1. Document the qualitative and quantitative factors considered (financial impact, operational disruption, reputational harm, regulatory consequences, customer/data impact). 2. Convene a Disclosure Committee with Legal, IR, CISO, CFO, and outside counsel as needed. 3. Time-stamp the determination — the 4-business-day Form 8-K clock starts on materiality determination, not on incident discovery.",
    testingProcedure:
      "Inspect the materiality determination playbook and at least one tabletop where a hypothetical incident was assessed end-to-end.",
    evidenceRequired: [
      "Materiality determination playbook",
      "Disclosure Committee charter",
      "Tabletop after-action report",
    ],
  },
  {
    id: "regsk-105-002",
    name: "4-Business-Day Form 8-K Item 1.05 Filing Workflow",
    description:
      "File a Form 8-K Item 1.05 disclosing a material cybersecurity incident within 4 business days of the materiality determination, describing the nature, scope, timing, and material impact (including financial impact) of the incident.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Disclosure",
    implementationGuidance:
      "1. Pre-stage Item 1.05 templates. 2. Workflow integration with EDGAR filing agent. 3. Coordinate with CIRCIA, FinCEN SAR, NYDFS, and state breach notification timing. 4. Document any DOJ-approved national-security/public-safety delay invocation under Rule 0-1 (delays must be approved in writing by the Attorney General).",
    testingProcedure:
      "Inspect the disclosure runbook and confirm a tabletop where the 4-day clock was met.",
    evidenceRequired: [
      "Form 8-K Item 1.05 template",
      "EDGAR filing agent contact",
      "Tabletop after-action report",
    ],
  },
  {
    id: "regsk-105-003",
    name: "Form 8-K Amendment for Updated Information",
    description:
      "File an amendment to the Form 8-K Item 1.05 within 4 business days of identifying any required information that was not determined or available at the time of the initial filing.",
    category: "organizational",
    priority: "high",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Disclosure",
    implementationGuidance:
      "Maintain an open-incident tracker that triggers a re-assessment whenever material new information surfaces (forensic findings, cost estimates, downstream impact). Document each decision to amend or not amend.",
    testingProcedure: "Inspect the open-incident tracker and amendment log.",
    evidenceRequired: ["Open-incident tracker", "Amendment decision log"],
  },
  {
    id: "regsk-105-004",
    name: "Annual Item 106 Governance Disclosure (Form 10-K)",
    description:
      "Disclose annually on Form 10-K under Item 106 the registrant's processes for assessing, identifying, and managing material risks from cybersecurity threats, the board's oversight of those risks, and management's role and expertise.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Annual Disclosure",
    implementationGuidance:
      "Maintain Item 106 source-of-truth narrative, refreshed each year, covering: cyber risk-management processes, integration with overall enterprise risk management, use of third-party assessors, board committee with cyber oversight, frequency of reporting to board, management positions responsible (e.g., CISO) including their relevant expertise.",
    testingProcedure:
      "Inspect the most recent 10-K Item 106 disclosure and supporting narrative source files.",
    evidenceRequired: [
      "Item 106 disclosure source narrative",
      "Board committee charter excerpt",
      "CISO bio/expertise statement",
    ],
  },
  {
    id: "regsk-105-005",
    name: "Disclosure Controls & Procedures Wired to Cyber Pipeline",
    description:
      "Update Sarbanes-Oxley §302 disclosure controls and procedures so that the CEO and CFO can certify that material cybersecurity incidents are escalated to the Disclosure Committee on a timely basis.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-K Item 1.05",
    domain: "SOX Integration",
    implementationGuidance:
      "Map the security operations escalation path into the SOX 302/404 control framework; certify quarterly that no material cyber events have been omitted from disclosure.",
    testingProcedure:
      "Inspect the most recent SOX 302 sub-certification covering cyber escalation.",
    evidenceRequired: [
      "Updated DCP narrative",
      "Quarterly sub-certification covering cyber",
    ],
  },
  {
    id: "regsk-105-006",
    name: "Aggregation Analysis of Related Incidents",
    description:
      "Assess whether a series of related immaterial cybersecurity incidents collectively constitute a material event triggering Item 1.05 disclosure.",
    category: "organizational",
    priority: "high",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Materiality Assessment",
    implementationGuidance:
      "Maintain incident clustering logic in the IR system; periodically review related incidents (same threat actor, same vulnerability, same affected system class) for cumulative materiality.",
    testingProcedure: "Inspect clustering logic and a sample aggregation review.",
    evidenceRequired: [
      "Clustering logic documentation",
      "Sample aggregation review memo",
    ],
  },
  {
    id: "regsk-105-007",
    name: "Selective Disclosure / Reg FD Coordination",
    description:
      "Coordinate Item 1.05 timing with Regulation FD to prevent selective disclosure of material non-public cybersecurity information to analysts, investors, or media before public filing.",
    category: "organizational",
    priority: "high",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Reg FD Compliance",
    implementationGuidance:
      "Brief Investor Relations and the executive team that no cyber-incident commentary may be made externally until Item 1.05 is filed (or appropriate Reg FD safe harbour applies).",
    testingProcedure:
      "Inspect IR / executive communication policy referencing cyber incidents.",
    evidenceRequired: ["IR communication policy", "Trading window memo"],
  },
  {
    id: "regsk-105-008",
    name: "Insider Trading Window Lockout on Cyber Materiality",
    description:
      "Trigger an immediate trading window lockout for insiders upon discovery of a potentially material cybersecurity incident and maintain the lockout until the matter is publicly disclosed or determined immaterial.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Insider Trading Controls",
    implementationGuidance:
      "Wire the incident-response system to the insider-trading administrator; document the lockout and lift decisions.",
    testingProcedure:
      "Inspect the lockout log and confirm at least one incident-driven lockout has been exercised.",
    evidenceRequired: ["Lockout log", "Insider-trading policy update"],
  },
  {
    id: "regsk-105-009",
    name: "Foreign Private Issuer Form 6-K Workflow",
    description:
      "If the registrant is a foreign private issuer, ensure equivalent material cybersecurity incident disclosure is filed promptly on Form 6-K under Item 1.05's parallel requirements.",
    category: "organizational",
    priority: "medium",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Disclosure",
    implementationGuidance:
      "Identify whether home-country requirements would have triggered disclosure; file 6-K if so. Coordinate with home-country regulators.",
    testingProcedure: "Inspect FPI status memo and 6-K workflow.",
    evidenceRequired: ["FPI determination", "Form 6-K runbook"],
  },
  {
    id: "regsk-105-010",
    name: "External Auditor & Audit Committee Briefing on Cyber",
    description:
      "Brief the external auditor and audit committee on cyber incidents, materiality assessments, and disclosure decisions on a timely basis to support audit opinion and 10-K Item 106 governance disclosure.",
    category: "organizational",
    priority: "medium",
    framework: "SEC Reg S-K Item 1.05",
    domain: "Audit & Governance",
    implementationGuidance:
      "Include cyber as a standing audit-committee agenda item; provide a quarterly briefing to the external auditor.",
    testingProcedure: "Inspect audit committee minutes and auditor briefing log.",
    evidenceRequired: ["Audit committee minutes", "Auditor briefing log"],
  },
];

// ============================================
// SEC REG S-P (May 2024 Amendments) — SAFEGUARDS + DISPOSAL + BREACH NOTIFICATION
// ============================================
export const SEC_REG_SP_2024_CONTROLS: ComplianceControl[] = [
  {
    id: "regsp-001",
    name: "Covered Institution Determination",
    description:
      "Determine whether the firm is a 'covered institution' subject to amended Reg S-P (broker-dealer, registered investment adviser, registered investment company, or transfer agent registered with the SEC or another appropriate regulatory agency).",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-P (2024)",
    domain: "Scope & Applicability",
    implementationGuidance:
      "Document SEC registration status and confirm applicability of the 2024 amendments. Identify compliance date tier (large entity: 3 Dec 2025; smaller entity: 3 Jun 2026).",
    testingProcedure:
      "Inspect determination memo and registration confirmation.",
    evidenceRequired: ["Determination memo", "SEC registration confirmation"],
  },
  {
    id: "regsp-002",
    name: "Written Incident Response Program",
    description:
      "Adopt a written incident response program reasonably designed to detect, respond to, and recover from unauthorised access to or use of customer information, as required by amended Rule 30(a)(3).",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-P (2024)",
    domain: "Incident Response",
    implementationGuidance:
      "Program must include: (i) procedures to assess the nature and scope of any incident, (ii) procedures to take steps to contain and control the incident, (iii) procedures for notification of affected individuals, and (iv) procedures for board / senior management oversight.",
    testingProcedure:
      "Inspect the written IR program document and approval signature page.",
    evidenceRequired: ["Written IR program", "Board/senior approval record"],
  },
  {
    id: "regsp-003",
    name: "30-Day Customer Notification of Sensitive Customer Information Breach",
    description:
      "Notify each affected individual whose 'sensitive customer information' was, or is reasonably likely to have been, accessed or used without authorisation no later than 30 days after the firm becomes aware of the incident, unless the firm determines that misuse has not occurred and is not reasonably likely to occur.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-P (2024)",
    domain: "Customer Notification",
    implementationGuidance:
      "1. Pre-stage notice templates that satisfy the rule's content requirements (description of incident, type of information involved, steps taken, what the customer can do, contact information). 2. Wire 30-day SLA into the incident-response runbook. 3. Document the 'misuse not reasonably likely' analysis if invoking the exception. 4. Coordinate with state breach-notification laws and FinCEN/SAR timing.",
    testingProcedure:
      "Inspect notification template, the 30-day SLA in the IR runbook, and a tabletop exercise covering the notification path.",
    evidenceRequired: [
      "Customer notice template",
      "IR runbook with 30-day SLA",
      "Tabletop after-action report",
    ],
  },
  {
    id: "regsp-004",
    name: "Sensitive Customer Information Inventory",
    description:
      "Maintain an inventory of where 'sensitive customer information' (the 2024 expanded definition: any portion of a customer's information that, if compromised, would create a reasonably likely risk of substantial harm or inconvenience) is stored, processed, and transmitted.",
    category: "technical",
    priority: "high",
    framework: "SEC Reg S-P (2024)",
    domain: "Data Inventory",
    implementationGuidance:
      "Tag SSNs, account numbers, biometrics, government-issued IDs, online credentials, and other sensitive data elements in the data inventory; ensure scoping aligns with the SCI definition.",
    testingProcedure:
      "Inspect the data inventory and confirm SCI tagging coverage.",
    evidenceRequired: [
      "Data inventory export",
      "SCI tagging methodology",
    ],
  },
  {
    id: "regsp-005",
    name: "Service Provider Oversight & Notification Flow-Through",
    description:
      "Take appropriate measures to oversee service providers, including by contractually requiring them to notify the covered institution of any breach involving sensitive customer information no later than 72 hours after becoming aware so the institution can meet its 30-day notice obligation.",
    category: "organizational",
    priority: "critical",
    framework: "SEC Reg S-P (2024)",
    domain: "Vendor Management",
    implementationGuidance:
      "Update vendor contracts to require 72-hour breach notification; perform initial and periodic due diligence on service-provider security; maintain register.",
    testingProcedure:
      "Inspect a sample of vendor contracts and confirm 72-hour clause.",
    evidenceRequired: [
      "Updated vendor contract template",
      "Vendor register with notification clause flag",
    ],
  },
  {
    id: "regsp-006",
    name: "Consumer Disposal Rule Coverage Extension to Transfer Agents",
    description:
      "Apply Rule 30(b) (Disposal of Consumer Report Information) to all consumer information, including transfer-agent records, ensuring proper destruction of paper and electronic media.",
    category: "technical",
    priority: "high",
    framework: "SEC Reg S-P (2024)",
    domain: "Data Disposal",
    implementationGuidance:
      "Use cross-cut shred (paper) and NIST SP 800-88 sanitisation (electronic). Document destruction; obtain certificates from third-party shredders.",
    testingProcedure: "Inspect destruction certificates and disposal log.",
    evidenceRequired: ["Destruction certificates", "Disposal log"],
  },
  {
    id: "regsp-007",
    name: "Recordkeeping of IR Program & Notifications",
    description:
      "Maintain records of policies and procedures, incident-response actions taken, notifications sent, and reasons for any decision not to notify, in accordance with Rule 17a-4(b) (broker-dealers) or Rule 204-2 (investment advisers).",
    category: "organizational",
    priority: "high",
    framework: "SEC Reg S-P (2024)",
    domain: "Recordkeeping",
    implementationGuidance:
      "Apply WORM-equivalent storage to IR program and incident records; retain for the period required by the applicable SEC rule (generally 3 years readily accessible, 6 years total for BDs; 5 years for IAs).",
    testingProcedure: "Inspect retention configuration and sample record.",
    evidenceRequired: ["Retention policy", "WORM storage attestation"],
  },
  {
    id: "regsp-008",
    name: "Annual Privacy Notice Delivery (Reg S-P §248.5)",
    description:
      "Deliver an initial privacy notice to each customer at the start of the relationship and an annual notice thereafter, except where the §248.5(e) annual-notice exception applies (no change in policies and notice contains no opt-out trigger).",
    category: "organizational",
    priority: "medium",
    framework: "SEC Reg S-P (2024)",
    domain: "Privacy Notices",
    implementationGuidance:
      "Maintain delivery log; reassess applicability of the annual-notice exception each year.",
    testingProcedure: "Inspect delivery log and exception analysis memo.",
    evidenceRequired: ["Delivery log", "Annual-notice exception memo"],
  },
  {
    id: "regsp-009",
    name: "Opt-Out Mechanism for Non-Affiliated Sharing",
    description:
      "Provide an opt-out method for sharing non-public personal information with non-affiliated third parties as required by Reg S-P §248.7, with an effective opt-out window before sharing begins.",
    category: "organizational",
    priority: "medium",
    framework: "SEC Reg S-P (2024)",
    domain: "Privacy Notices",
    implementationGuidance:
      "Implement and document the opt-out mechanism (online form + phone + written response). Suppress sharing during the opt-out window.",
    testingProcedure:
      "Inspect opt-out workflow and a sample suppression record.",
    evidenceRequired: ["Opt-out workflow", "Sample suppression log"],
  },
  {
    id: "regsp-010",
    name: "Compliance Date Readiness Tracking",
    description:
      "Track readiness against the applicable Reg S-P 2024 compliance date — 3 December 2025 for large entities or 3 June 2026 for smaller entities — with milestones for IR program adoption, vendor contract repapering, and customer notice template approval.",
    category: "organizational",
    priority: "high",
    framework: "SEC Reg S-P (2024)",
    domain: "Program Management",
    implementationGuidance:
      "Build a readiness plan; report progress monthly to the Compliance Committee; lock down by compliance date.",
    testingProcedure: "Inspect the most recent readiness status report.",
    evidenceRequired: ["Readiness plan", "Monthly status report"],
  },
  {
    id: "regsp-011",
    name: "Board / Senior Management Oversight of IR Program",
    description:
      "Provide for board or senior management oversight of the incident-response program, including review and approval of the program and reports of incidents and notifications.",
    category: "organizational",
    priority: "high",
    framework: "SEC Reg S-P (2024)",
    domain: "Governance",
    implementationGuidance:
      "Add a standing Reg S-P agenda item to the board / risk committee; include incident summaries and notification metrics.",
    testingProcedure: "Inspect committee minutes for the Reg S-P agenda item.",
    evidenceRequired: ["Committee minutes", "IR program approval record"],
  },
  {
    id: "regsp-012",
    name: "Coordination with State Breach-Notification Laws",
    description:
      "Coordinate Reg S-P 30-day notification with the breach-notification laws of every state in which an affected individual resides, applying the shorter notice deadline where required.",
    category: "organizational",
    priority: "medium",
    framework: "SEC Reg S-P (2024)",
    domain: "Multi-Regime Coordination",
    implementationGuidance:
      "Maintain a state breach-notification matrix referenced from the IR runbook; default to the shortest applicable deadline.",
    testingProcedure: "Inspect state matrix and IR runbook reference.",
    evidenceRequired: [
      "State breach-notification matrix",
      "IR runbook cross-reference",
    ],
  },
];

// ============================================
// AGGREGATE EXPORTS
// ============================================
export const ALL_US_CYBER_RULE_CONTROLS: ComplianceControl[] = [
  ...CIRCIA_CONTROLS,
  ...SEC_REGSK_ITEM_105_CONTROLS,
  ...SEC_REG_SP_2024_CONTROLS,
];

export const US_CYBER_RULES_SUMMARY = {
  circia: CIRCIA_CONTROLS.length,
  regSkItem105: SEC_REGSK_ITEM_105_CONTROLS.length,
  regSp2024: SEC_REG_SP_2024_CONTROLS.length,
  total: ALL_US_CYBER_RULE_CONTROLS.length,
};
