/**
 * Africa–EU Bridge Compliance Controls
 *
 * Controls for the jurisdictions that serve as bridges between
 * African markets, EU licensing (MiCA), and US market access.
 *
 * Covers:
 *   1. Mauritius FSC VAITOS Act 2021 — the primary EU bridge jurisdiction
 *   2. MiCA Article 60 Third-Country Firm Access — the EU-side pathway
 *   3. MiCA Passporting (Articles 59-61) — once licensed, how to expand
 *   4. Cross-border data bridge controls (EU adequacy ↔ Africa)
 */

import { ComplianceControl } from "../types";

// ---------------------------------------------------------------------------
// 1. Mauritius FSC — Virtual Asset and Initial Token Offering Services (VAITOS) Act 2021
//    The primary African bridge jurisdiction to EU market
// ---------------------------------------------------------------------------

export const MAURITIUS_VAITOS_CONTROLS: ComplianceControl[] = [
  {
    id: "MU-VAITOS-001",
    name: "FSC Virtual Asset Licence Application",
    description:
      "Entities wishing to provide virtual asset services in or from Mauritius must apply to the Financial Services Commission (FSC) for a Virtual Asset licence under the VAITOS Act 2021. Licence classes include Virtual Asset Broker-Dealer, Custodian Wallet Service, and Virtual Asset Market Place.",
    category: "organizational",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "Licensing & Registration",
    implementationGuidance:
      "Submit FSC licence application with: business plan, governance structure, capital adequacy proof, AML/CFT programme, cybersecurity policy, and audited financials. Engage local FSC-approved compliance officer. Note: VAITOS licence is a prerequisite for MiCA Article 60 third-country application.",
    testingProcedure:
      "Review FSC licence certificate; verify scope matches services provided; check renewal status.",
    evidenceRequired: [
      "FSC licence certificate",
      "Application submission receipt",
      "FSC approval letter",
    ],
  },
  {
    id: "MU-VAITOS-002",
    name: "Mauritius Entity Substance Requirements",
    description:
      "VAITOS-licensed entities must maintain genuine economic substance in Mauritius: physical office, at least one resident director, local compliance officer, and operational staff proportionate to business activity.",
    category: "organizational",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "Licensing & Registration",
    implementationGuidance:
      "Establish registered office in Mauritius (not just a registered agent). Employ at least one full-time local compliance officer. Hold board meetings with Mauritius-resident director participation. Maintain local bank account. FSC substance checks are conducted during licence renewal.",
    testingProcedure:
      "Site visit or documentation review: lease agreement, staff records, board meeting minutes, local bank statements.",
    evidenceRequired: [
      "Office lease agreement",
      "Employment contracts for local staff",
      "Board meeting minutes showing Mauritius quorum",
      "Local bank statements",
    ],
  },
  {
    id: "MU-VAITOS-003",
    name: "VAITOS Capital Adequacy",
    description:
      "VAITOS-licensed entities must maintain minimum stated capital of MUR 1,000,000 (approx. USD 22,000) for basic services, with higher requirements for custodians and marketplace operators. Capital must be maintained at all times.",
    category: "organizational",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "Prudential Requirements",
    implementationGuidance:
      "Maintain FSC-prescribed minimum capital throughout the licence period. Prepare monthly capital adequacy calculations. Report to FSC if capital falls below minimum. For MiCA Article 60 alignment, demonstrate capital equivalent to MiCA Article 62 requirements (€50,000 to €150,000 depending on CASP class).",
    testingProcedure:
      "Review audited balance sheet; verify capital adequacy calculation methodology; check FSC reporting records.",
    evidenceRequired: [
      "Audited financial statements",
      "Monthly capital adequacy reports",
      "FSC capital compliance declarations",
    ],
  },
  {
    id: "MU-VAITOS-004",
    name: "VAITOS AML/CFT Programme",
    description:
      "VAITOS-licensed entities must implement a comprehensive AML/CFT programme compliant with the Mauritius Financial Intelligence and Anti-Money Laundering Act (FIAMLA) and FATF Recommendations, including Travel Rule implementation for virtual asset transfers.",
    category: "organizational",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "AML/CFT",
    implementationGuidance:
      "Implement: CIP (Customer Identification Programme), CDD/EDD, transaction monitoring system, STR filing to FIU Mauritius, sanctions screening (UN, EU, OFAC), Travel Rule (≥ MUR 45,000 / USD 1,000). Appoint Money Laundering Reporting Officer (MLRO). Conduct independent AML audit annually.",
    testingProcedure:
      "Review AML programme documentation; test CDD procedures; verify STR filing records; check Travel Rule implementation.",
    evidenceRequired: [
      "AML/CFT Policy",
      "MLRO appointment letter",
      "STR filing logs",
      "CDD samples",
      "Sanctions screening records",
      "Annual AML audit report",
    ],
  },
  {
    id: "MU-VAITOS-005",
    name: "VAITOS Custody and Safekeeping Controls",
    description:
      "VAITOS entities providing custody services must segregate client assets, implement cold/hot wallet security protocols, maintain insurance coverage, and conduct regular reconciliations. Requirements mirror MiCA Article 66.",
    category: "technical",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "Custody & Safekeeping",
    implementationGuidance:
      "Implement multi-signature wallet technology. Store ≥ 95% of client assets in cold storage. Perform daily reconciliation. Obtain professional indemnity insurance covering custody losses. Maintain separate ledger accounts per client. Align with MiCA Article 66 for EU equivalence recognition.",
    testingProcedure:
      "Review custody policy; inspect wallet technology architecture; verify reconciliation procedures; check insurance certificate.",
    evidenceRequired: [
      "Custody Policy",
      "Wallet security architecture documentation",
      "Daily reconciliation records",
      "Professional indemnity insurance certificate",
      "Client asset register",
    ],
  },
  {
    id: "MU-VAITOS-006",
    name: "VAITOS Cybersecurity and ICT Controls",
    description:
      "VAITOS-licensed entities must implement ICT security controls proportionate to the nature of virtual asset services, including penetration testing, incident response, and business continuity. Aligned with MiCA Article 79 and DORA principles.",
    category: "technical",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "ICT & Cybersecurity",
    implementationGuidance:
      "Implement ISO 27001-aligned security programme. Conduct annual penetration testing by independent firm. Maintain incident response plan with FSC notification capability. Business continuity plan tested annually. Align with DORA requirements for EU equivalence.",
    testingProcedure:
      "Review ICT security policies; check penetration test reports; test incident response plan; verify BCP test records.",
    evidenceRequired: [
      "ICT Security Policy",
      "Penetration test reports",
      "Incident Response Plan",
      "BCP test records",
      "ISO 27001 certificate (if held)",
    ],
  },
  {
    id: "MU-VAITOS-007",
    name: "VAITOS Governance and Fit & Proper",
    description:
      "VAITOS-licensed entities must maintain robust governance: board with at least one Mauritius-resident independent director, compliance function, internal audit, and fit & proper requirements for all key persons. Mirrors MiCA Article 63.",
    category: "organizational",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "Governance",
    implementationGuidance:
      "Conduct FSC fit & proper assessment for all directors and senior officers. Establish compliance function reporting to board. Implement internal audit programme. Maintain governance policies covering: conflicts of interest, outsourcing, risk management. Document board oversight of compliance.",
    testingProcedure:
      "Review board composition; check fit & proper records; verify compliance function reports; review internal audit findings.",
    evidenceRequired: [
      "Board composition records",
      "FSC fit & proper approvals",
      "Compliance function charter",
      "Board minutes showing compliance oversight",
      "Internal audit reports",
    ],
  },
  {
    id: "MU-VAITOS-008",
    name: "VAITOS Regulatory Reporting",
    description:
      "VAITOS-licensed entities must submit quarterly financial returns, annual audited accounts, and ad hoc reports (material incidents, ownership changes, licence breaches) to the FSC within prescribed timeframes.",
    category: "organizational",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "Regulatory Reporting",
    implementationGuidance:
      "Set up FSC reporting calendar. Submit quarterly returns within 30 days of quarter-end. File annual audited accounts within 6 months of year-end. Notify FSC within 72 hours of material incidents (cyber breaches, large client losses, regulatory actions). Maintain comprehensive reporting log.",
    testingProcedure:
      "Review FSC reporting submissions; verify timeliness; check incident notification records.",
    evidenceRequired: [
      "FSC quarterly return submissions",
      "Audited annual accounts",
      "Incident notification records",
      "Reporting compliance calendar",
    ],
  },
  {
    id: "MU-VAITOS-009",
    name: "EU GDPR Adequacy Compliance",
    description:
      "As a Mauritius entity receiving personal data from EU clients, VAITOS entities benefit from the EU Commission GDPR adequacy decision for Mauritius. Must maintain compliance with Mauritius Data Protection Act 2017 and EU data subject rights.",
    category: "organizational",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "Data Protection & Privacy",
    implementationGuidance:
      "Comply with Mauritius Data Protection Act 2017 (aligned with GDPR principles). Appoint Data Protection Officer (or nominated person). Implement data subject rights procedures (access, rectification, erasure). Document legal basis for all EU personal data processing. No SCCs or BCRs required for EU↔Mauritius data transfers under adequacy decision.",
    testingProcedure:
      "Review DPA compliance documentation; verify data subject rights procedures; check DPO appointment.",
    evidenceRequired: [
      "Mauritius DPA compliance register",
      "DPO appointment record",
      "Data subject rights procedure",
      "Privacy notice",
      "Records of processing activities",
    ],
  },
  {
    id: "MU-VAITOS-010",
    name: "VAITOS MiCA Article 60 Pre-Application Package",
    description:
      "Mauritius VAITOS-licensed entities seeking EU MiCA third-country recognition under Article 60 must prepare a comprehensive pre-application package demonstrating equivalence of their home-jurisdiction controls with MiCA requirements.",
    category: "organizational",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "EU Market Access",
    implementationGuidance:
      "Prepare MiCA Article 60 pre-application package containing: (1) VAITOS licence certificate + FSC good standing letter; (2) Control matrix mapping VAITOS controls to MiCA Articles 59-79; (3) Capital adequacy statement showing MiCA Article 62 equivalence; (4) Governance documentation aligned with MiCA Article 63; (5) Custody policy aligned with MiCA Article 66; (6) ICT controls aligned with MiCA Article 79 / DORA. Submit to target EU NCA.",
    testingProcedure:
      "Review pre-application package completeness; verify control mapping accuracy; check NCA submission records.",
    evidenceRequired: [
      "MiCA-VAITOS control mapping matrix",
      "Capital adequacy equivalence statement",
      "Pre-application package submitted to EU NCA",
      "NCA acknowledgement letter",
    ],
  },
  {
    id: "MU-VAITOS-011",
    name: "Travel Rule — Cross-Border Implementation",
    description:
      "VAITOS entities must implement FATF Travel Rule for virtual asset transfers, collecting and transmitting originator/beneficiary information. Threshold: MUR 45,000 (≈ USD 1,000). Must interoperate with EU/US Travel Rule solutions.",
    category: "technical",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "AML/CFT",
    implementationGuidance:
      "Integrate with an IVMS101-compliant Travel Rule solution (e.g., Notabene, Sygna, VerifyVASP). Ensure interoperability with EU MiCA-compliant VASPs and US FinCEN-compliant MSBs. Handle unhosted wallet cases per FSC guidance. Implement sunrise issue management for counterparties in non-Travel-Rule jurisdictions.",
    testingProcedure:
      "Test Travel Rule message transmission and receipt; verify threshold monitoring; review unhosted wallet procedures.",
    evidenceRequired: [
      "Travel Rule solution integration documentation",
      "Test transmission records",
      "Threshold monitoring logs",
      "Unhosted wallet policy",
    ],
  },
  {
    id: "MU-VAITOS-012",
    name: "US-Mauritius Partnership Compliance Structure",
    description:
      "When a US firm partners with a Mauritius VAITOS entity for EU market access, a three-way compliance structure must be maintained: US entity (FinCEN/SEC), Mauritius entity (VAITOS/FSC), and EU operations (MiCA). Each regulatory obligation must be clearly assigned and documented.",
    category: "organizational",
    priority: "critical",
    framework: "MU-VAITOS",
    domain: "Cross-Border Partnership",
    implementationGuidance:
      "Draft and execute: (1) Technology services agreement (US→Mauritius); (2) Licensing agreement defining IP, fees, revenue share; (3) Compliance responsibility matrix (three-way); (4) MLRO coordination protocol; (5) Incident notification chain. Use Halogate to manage all three regulatory frameworks in one dashboard. Seek tax counsel on Mauritius GBC (Global Business Company) structuring.",
    testingProcedure:
      "Review partnership agreements; verify compliance responsibility matrix; check cross-border MLRO coordination procedures.",
    evidenceRequired: [
      "Partnership/licensing agreement",
      "Compliance responsibility matrix",
      "MLRO coordination protocol",
      "Three-way compliance dashboard (Halogate)",
    ],
  },
];

// ---------------------------------------------------------------------------
// 2. MiCA Article 60 — Third-Country Firm Access Controls
//    How non-EU firms (US, African) access the EU market under MiCA
// ---------------------------------------------------------------------------

export const MICA_THIRD_COUNTRY_CONTROLS: ComplianceControl[] = [
  {
    id: "MiCA-TC-Art60.1",
    name: "Third-Country CASP Registration with ESMA",
    description:
      "A third-country firm (non-EU, including US and African firms) wishing to provide crypto-asset services in the EU to retail clients must be registered in ESMA's register of third-country CASPs. Registration requires demonstrating equivalent regulatory oversight in the home jurisdiction.",
    category: "organizational",
    priority: "critical",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "Submit ESMA registration application: (1) Proof of authorisation/registration in home jurisdiction; (2) Description of home jurisdiction's regulatory framework; (3) Equivalence assessment relative to MiCA Title V; (4) Programme of operations in the EU; (5) Governance arrangements; (6) Contact details of home NCA. ESMA maintains public register of approved third-country CASPs.",
    testingProcedure:
      "Verify ESMA register listing; review registration documentation; check home-jurisdiction authorisation is current.",
    evidenceRequired: [
      "ESMA third-country CASP registration confirmation",
      "Home jurisdiction authorisation certificate",
      "Equivalence assessment document",
      "ESMA register extract",
    ],
  },
  {
    id: "MiCA-TC-Art60.2",
    name: "Reverse Solicitation Carve-Out Documentation",
    description:
      "Under MiCA Article 61, third-country firms may provide crypto-asset services to EU clients without ESMA registration only when the client initiates the service on their own exclusive initiative. This reverse solicitation exemption must be strictly documented and cannot be used systematically.",
    category: "organizational",
    priority: "high",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "Implement reverse solicitation compliance programme: (1) No advertising, cold-calling, or marketing directed at EU persons; (2) Document each instance where EU client initiates contact; (3) Obtain written confirmation from client that they initiated; (4) Legal review of any EU-directed communications to ensure no solicitation; (5) Restrict reverse solicitation to identified services — cannot extend unsolicited to new services. Train all commercial staff.",
    testingProcedure:
      "Review client onboarding records; verify no EU-directed marketing; check reverse solicitation documentation for each EU client.",
    evidenceRequired: [
      "Reverse solicitation policy",
      "Client-initiated contact records",
      "Marketing materials review confirming no EU targeting",
      "Legal opinion on reverse solicitation compliance",
    ],
  },
  {
    id: "MiCA-TC-Art60.3",
    name: "Home Jurisdiction Equivalence Assessment",
    description:
      "Third-country firms applying for EU market access must demonstrate that their home jurisdiction's regulatory framework is equivalent to MiCA Title V requirements, including authorisation, prudential, governance, custody, conduct of business, and AML/CFT standards.",
    category: "organizational",
    priority: "critical",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "Prepare detailed equivalence assessment mapping home jurisdiction controls to MiCA Articles 59-79: (1) Authorisation requirements (Art 59); (2) Management body qualifications (Art 60); (3) Capital adequacy (Art 62); (4) Governance (Art 63); (5) Safekeeping (Art 66); (6) Conduct of business (Art 68); (7) Conflicts of interest (Art 72); (8) Outsourcing (Art 76); (9) ICT security (Art 79). Mauritius VAITOS and SA FSCA provide the strongest equivalence foundations.",
    testingProcedure:
      "Review equivalence assessment; verify control-by-control mapping; check legal opinion on equivalence.",
    evidenceRequired: [
      "Equivalence assessment document",
      "Control mapping matrix (home jurisdiction → MiCA Articles)",
      "Legal opinion from EU counsel on equivalence",
      "Home NCA confirmation letter",
    ],
  },
  {
    id: "MiCA-TC-Art60.4",
    name: "EU NCA Notification for Third-Country Services",
    description:
      "Before providing crypto-asset services in any EU member state, a registered third-country CASP must notify the NCA of that member state at least 30 days in advance, specifying the services to be provided and the member state.",
    category: "organizational",
    priority: "high",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "For each EU member state where services will be offered: (1) Identify target NCA; (2) Prepare 30-day advance notification with: ESMA registration number, services to be provided, client categories (retail/professional), and governance contact; (3) Maintain NCA notification log; (4) Update notifications if services expand. Consider starting with one or two member states before pan-EU expansion.",
    testingProcedure:
      "Review NCA notification submissions; verify 30-day advance submission; check service scope accuracy.",
    evidenceRequired: [
      "NCA notification letters (per member state)",
      "NCA acknowledgements",
      "Notification log",
      "Service scope documentation",
    ],
  },
  {
    id: "MiCA-TC-Art60.5",
    name: "Professional Client Restriction for Third-Country CASPs",
    description:
      "Under MiCA Article 60, third-country CASPs may only provide services to professional clients and eligible counterparties in the EU. They cannot serve EU retail clients without obtaining full MiCA CASP authorisation through an EU-established legal entity.",
    category: "organizational",
    priority: "critical",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "Implement client classification system: (1) Classify all EU clients as professional or retail per MiCA definitions (aligned with MiFID II); (2) Refuse onboarding of EU retail clients under third-country regime; (3) Conduct professional client elective opt-up procedure where permitted; (4) Document client classification for each EU customer; (5) Monitor for EU retail inquiries and redirect to compliant channels.",
    testingProcedure:
      "Review EU client classification records; verify no retail clients onboarded under third-country registration; check opt-up procedure documentation.",
    evidenceRequired: [
      "EU client classification policy",
      "Client classification register",
      "Professional client assessment records",
      "Retail client rejection records (where applicable)",
    ],
  },
  {
    id: "MiCA-TC-Art60.6",
    name: "Home NCA Cooperation and Information Sharing",
    description:
      "The home jurisdiction NCA must have a cooperation agreement (MoU or equivalent) with ESMA or relevant EU NCAs to enable supervisory information sharing. This is a prerequisite for ESMA to approve third-country CASP registration.",
    category: "organizational",
    priority: "high",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "Verify that home NCA has regulatory cooperation agreement with ESMA/relevant EU NCAs: (1) Mauritius FSC — MoU with ESMA (in place); (2) South Africa FSCA — regulatory cooperation with ESMA through FSB/IOSCO; (3) Nigeria SEC — IOSCO MMoU signatory; (4) Kenya CMA — IOSCO signatory. Obtain confirmation letter from home NCA confirming cooperation agreement. This is typically obtained during licensing process.",
    testingProcedure:
      "Review home NCA–ESMA cooperation agreement; verify NCA confirmation letter on file.",
    evidenceRequired: [
      "Home NCA–ESMA cooperation agreement",
      "NCA confirmation letter",
      "IOSCO MMoU signatory certificate",
    ],
  },
  {
    id: "MiCA-TC-Art60.7",
    name: "Third-Country CASP Ongoing Compliance Obligations",
    description:
      "Registered third-country CASPs must maintain ongoing compliance with home-jurisdiction requirements AND applicable MiCA conduct-of-business rules for EU clients, including complaint handling, conflict of interest management, and client communication standards.",
    category: "organizational",
    priority: "high",
    framework: "MiCA",
    domain: "Third-Country Access",
    implementationGuidance:
      "For EU clients, apply MiCA conduct standards: (1) Complaint handling procedure (Art 75) — EU clients must receive MiCA-compliant complaints process; (2) Conflicts of interest policy (Art 72) disclosed to EU clients; (3) Client communications fair, clear, and not misleading per Art 68; (4) Risk warnings per Art 68(3). Maintain dual compliance tracking: home jurisdiction + EU client-facing rules.",
    testingProcedure:
      "Review EU client complaint records; check conflicts disclosure to EU clients; review EU client communications for MiCA compliance.",
    evidenceRequired: [
      "EU client complaints log and resolution records",
      "Conflict of interest disclosure (EU client version)",
      "EU client communication samples",
      "Complaint handling policy (MiCA-compliant version)",
    ],
  },
  {
    id: "MiCA-TC-Art61.1",
    name: "MiCA EU Passporting Notification",
    description:
      "Once a CASP is authorised in its home EU member state, it may provide services in any other EU member state by notifying its home NCA under MiCA Article 61. The passport becomes effective 15 working days after notification.",
    category: "organizational",
    priority: "high",
    framework: "MiCA",
    domain: "EU Passporting",
    implementationGuidance:
      "For CASPs with EU authorisation (via EU subsidiary or third-country branch): (1) Identify all EU member states where services will be offered; (2) Submit Article 61 passport notification to home NCA for each target member state; (3) Notification must include: services to be passported, member states, date of commencement; (4) Home NCA notifies host member state NCA; (5) Services can commence after 15 working day period (unless NCA objects); (6) Maintain passport register.",
    testingProcedure:
      "Review Article 61 notifications; verify 15-day waiting period respected; check passport register completeness.",
    evidenceRequired: [
      "Article 61 passport notifications (per member state)",
      "Home NCA acknowledgements",
      "Passport register",
      "Host NCA confirmation letters",
    ],
  },
];

// ---------------------------------------------------------------------------
// 3. Cross-Border Data Bridge Controls
//    Managing data flows across the US-EU-Africa triangle
// ---------------------------------------------------------------------------

export const CROSS_BORDER_DATA_BRIDGE_CONTROLS: ComplianceControl[] = [
  {
    id: "BRIDGE-DATA-001",
    name: "EU–Mauritius Data Transfers (Adequacy)",
    description:
      "Personal data transfers between EU entities and Mauritius-based partners benefit from the EU Commission GDPR adequacy decision for Mauritius. No Standard Contractual Clauses or other transfer mechanisms required.",
    category: "organizational",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "Cross-Border Data",
    implementationGuidance:
      "Document all EU→Mauritius data flows in records of processing activities. Note adequacy decision as transfer basis. Monitor EU Commission adequacy status (reviewed periodically). No SCCs required but Mauritius DPA 2017 compliance must be maintained. For mixed EU–US data, separate EU and US data streams with different transfer mechanisms.",
    testingProcedure:
      "Verify EU→Mauritius transfer documentation cites adequacy decision; check Mauritius DPA compliance of receiving entity.",
    evidenceRequired: [
      "Records of processing activities showing adequacy basis",
      "Mauritius DPA compliance documentation",
      "Data flow mapping",
    ],
  },
  {
    id: "BRIDGE-DATA-002",
    name: "EU–South Africa Data Transfers (SCCs)",
    description:
      "Personal data transfers from EU to South Africa require Standard Contractual Clauses (SCCs) or other GDPR transfer mechanisms, as South Africa has not received an EU adequacy decision (POPIA is functionally aligned but not formally adequate).",
    category: "organizational",
    priority: "high",
    framework: "ZA-FSCA",
    domain: "Cross-Border Data",
    implementationGuidance:
      "Implement EU SCCs 2021 (Commission Decision 2021/914) for all EU→SA data transfers. Conduct Transfer Impact Assessment (TIA) for South Africa: analyse South African surveillance laws, government access powers, and POPIA enforcement. Document TIA results. Include SCCs in all EU-SA data processing agreements.",
    testingProcedure:
      "Verify SCCs executed for EU→SA transfers; review TIA documentation; check SCC incorporation in data processing agreements.",
    evidenceRequired: [
      "Signed SCCs (EU→SA)",
      "Transfer Impact Assessment",
      "Data processing agreements with SA entities",
      "TIA review record",
    ],
  },
  {
    id: "BRIDGE-DATA-003",
    name: "US–EU Data Transfers (DPF or SCCs)",
    description:
      "Personal data transfers from EU to US entities require either Data Privacy Framework (DPF) certification (if US entity is certified) or SCCs. US firms in the US-EU-Africa mesh must comply with EU data transfer rules when receiving EU customer data.",
    category: "organizational",
    priority: "high",
    framework: "MiCA",
    domain: "Cross-Border Data",
    implementationGuidance:
      "Option 1 (preferred): Certify US entity under EU-US Data Privacy Framework (DPF, effective July 2023). Option 2: Execute EU SCCs 2021 with US entity as data importer. Conduct Transfer Impact Assessment for US transfers. Ensure US entity's privacy practices meet EU standards. Monitor DPF stability — Schrems III litigation risk.",
    testingProcedure:
      "Verify DPF certification or SCCs in place; review Transfer Impact Assessment; check DPF certification currency.",
    evidenceRequired: [
      "DPF certification (if applicable)",
      "Signed SCCs (EU→US) (if applicable)",
      "Transfer Impact Assessment",
      "Privacy policy aligned with EU standards",
    ],
  },
  {
    id: "BRIDGE-DATA-004",
    name: "Three-Way Data Governance Framework",
    description:
      "Firms operating across US, EU, and Africa must implement a unified data governance framework addressing all three regulatory regimes simultaneously: GDPR (EU), Mauritius DPA / SA POPIA / KE DPA / NG NDPA (Africa), and CCPA + sector regulations (US).",
    category: "organizational",
    priority: "high",
    framework: "MU-VAITOS",
    domain: "Cross-Border Data",
    implementationGuidance:
      "Implement layered privacy programme: (1) Core privacy principles satisfying all three regimes (consent, purpose limitation, security, breach notification); (2) Jurisdiction-specific supplements for requirements that differ; (3) Data mapping identifying which data is subject to which regime; (4) Single DPO (or privacy lead) coordinating all three regimes; (5) Unified consent management platform tracking all regimes; (6) Halogate as the compliance management layer across all three.",
    testingProcedure:
      "Review three-way data governance framework; verify DPO/privacy lead appointed; check data mapping completeness; verify breach notification procedures cover all three regimes.",
    evidenceRequired: [
      "Three-way data governance framework document",
      "DPO appointment",
      "Data flow map with jurisdiction labels",
      "Multi-regime breach notification procedure",
    ],
  },
];

// ---------------------------------------------------------------------------
// Exports and Summaries
// ---------------------------------------------------------------------------

export const ALL_AFRICA_EU_BRIDGE_CONTROLS: ComplianceControl[] = [
  ...MAURITIUS_VAITOS_CONTROLS,
  ...MICA_THIRD_COUNTRY_CONTROLS,
  ...CROSS_BORDER_DATA_BRIDGE_CONTROLS,
];

export const AFRICA_EU_BRIDGE_SUMMARY = {
  mauritiusVAITOS: {
    count: MAURITIUS_VAITOS_CONTROLS.length,
    jurisdiction: "Mauritius",
    framework: "VAITOS Act 2021 (FSC)",
    euBridgeStrength: "primary",
    gdprAdequacy: true,
    micaEquivalencePending: true,
  },
  micaThirdCountry: {
    count: MICA_THIRD_COUNTRY_CONTROLS.length,
    framework: "MiCA Title V (Articles 59-61)",
    applicableTo: ["US firms", "African VASPs", "Any non-EU CASP"],
    keyRestriction: "Professional/institutional clients only until equivalence decision",
  },
  crossBorderData: {
    count: CROSS_BORDER_DATA_BRIDGE_CONTROLS.length,
    coveredRoutes: ["EU↔Mauritius (adequacy)", "EU↔SA (SCCs)", "EU↔US (DPF/SCCs)"],
  },
  total: ALL_AFRICA_EU_BRIDGE_CONTROLS.length,
};

/** Get controls by jurisdiction for the bridge module */
export function getBridgeControlsByJurisdiction(
  jurisdiction: "MU" | "EU" | "CROSS_BORDER",
): ComplianceControl[] {
  if (jurisdiction === "MU") return MAURITIUS_VAITOS_CONTROLS;
  if (jurisdiction === "EU") return MICA_THIRD_COUNTRY_CONTROLS;
  return CROSS_BORDER_DATA_BRIDGE_CONTROLS;
}

/** Get all controls critical to EU market access for non-EU firms */
export function getCriticalEUAccessControls(): ComplianceControl[] {
  return ALL_AFRICA_EU_BRIDGE_CONTROLS.filter((c) => c.priority === "critical");
}
