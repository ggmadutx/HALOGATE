// GENIUS Act (Guiding and Establishing National Innovation for U.S. Stablecoins)
// First comprehensive US federal stablecoin framework - In force since July 17, 2025 (enacted US law; fully operative as of 2026)
// 68 Controls covering reserve requirements, issuer licensing, AML/CFT, consumer protection

import type { ComplianceControl } from "./types";

// ============================================
// GENIUS ACT COMPLIANCE CONTROLS
// Federal Stablecoin Regulation Framework
// ============================================

export const GENIUS_ACT_CONTROLS: ComplianceControl[] = [
  // ============================================
  // RESERVE REQUIREMENTS (genius-001 to genius-012)
  // 1:1 backing, permitted reserves, no rehypothecation
  // ============================================
  {
    id: "genius-001",
    name: "1:1 Reserve Backing Requirement",
    description:
      "Maintain reserves equal to or greater than the aggregate outstanding amount of all payment stablecoins issued, valued at not less than par on a 1:1 basis",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Establish daily reserve calculation procedures. 2. Implement real-time tracking of outstanding stablecoin supply. 3. Maintain reserve assets equal to or exceeding supply. 4. Develop automated alerts for reserve deficiency. 5. Document reserve maintenance procedures. 6. Conduct daily reconciliation between supply and reserves.",
    testingProcedure:
      "Review daily reserve calculations and reconciliation reports. Verify reserves meet or exceed outstanding supply.",
    evidenceRequired: [
      "Daily reserve reports",
      "Supply tracking records",
      "Reconciliation documentation",
      "Reserve deficiency alerts",
      "Audit confirmations",
    ],
  },
  {
    id: "genius-002",
    name: "Permitted Reserve Asset Composition",
    description:
      "Hold reserves exclusively in permitted assets: US currency, Federal Reserve deposits, Treasury bills (≤93 days), repurchase agreements backed by Treasuries, insured deposits, government money market funds, or central bank reserve deposits",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Define permitted reserve asset categories per GENIUS Act. 2. Establish asset classification procedures. 3. Implement investment policy limiting to permitted assets. 4. Monitor Treasury bill maturity (must be ≤93 days). 5. Verify FDIC insurance for deposit holdings. 6. Ensure money market funds meet Rule 2a-7 government fund requirements.",
    testingProcedure:
      "Review reserve asset holdings against permitted categories. Verify Treasury bill maturities and deposit insurance.",
    evidenceRequired: [
      "Reserve asset inventory",
      "Investment policy",
      "Treasury bill maturity schedule",
      "FDIC insurance verification",
      "Money market fund documentation",
    ],
  },
  {
    id: "genius-003",
    name: "Prohibition on Reserve Rehypothecation",
    description:
      "Ensure reserve assets are not pledged, rehypothecated, or otherwise encumbered except for the sole purpose of creating liquidity to meet redemption requests",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Establish policy prohibiting rehypothecation. 2. Implement controls preventing pledge of reserves. 3. Document any liquidity arrangements for redemptions. 4. Conduct periodic audits for encumbrances. 5. Train treasury staff on prohibition. 6. Review custody agreements for rehypothecation clauses.",
    testingProcedure:
      "Review custody agreements and verify no encumbrance clauses. Test for unauthorized pledges or liens.",
    evidenceRequired: [
      "Anti-rehypothecation policy",
      "Custody agreements",
      "Encumbrance audit reports",
      "Training records",
      "Legal review documentation",
    ],
  },
  {
    id: "genius-004",
    name: "Reserve Segregation Requirements",
    description:
      "Maintain reserve assets in segregated accounts separate from operational funds and other corporate assets",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Establish dedicated reserve accounts. 2. Implement account naming conventions indicating reserve status. 3. Prohibit commingling with operational funds. 4. Document segregation procedures. 5. Conduct periodic segregation audits. 6. Maintain clear audit trail for reserve movements.",
    testingProcedure:
      "Verify reserve accounts are separate from operational accounts. Review account structures and fund flows.",
    evidenceRequired: [
      "Account structure documentation",
      "Segregation policy",
      "Bank statements showing dedicated accounts",
      "Internal audit reports",
      "Account naming conventions",
    ],
  },
  {
    id: "genius-005",
    name: "Qualified Custodian Requirements",
    description:
      "Use qualified custodians for holding reserve assets including national banks, Federal Reserve member banks, trust companies, or SEC-registered broker-dealers",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Identify qualified custodian categories. 2. Conduct due diligence on potential custodians. 3. Verify custodian regulatory status. 4. Execute custody agreements. 5. Monitor custodian ongoing compliance. 6. Document custodian selection rationale.",
    testingProcedure:
      "Verify custodian qualifications and regulatory registrations. Review custody agreements and due diligence files.",
    evidenceRequired: [
      "Custodian due diligence report",
      "Regulatory verification",
      "Custody agreements",
      "Ongoing monitoring records",
      "Qualification documentation",
    ],
  },
  {
    id: "genius-006",
    name: "Reserve Valuation Methodology",
    description:
      "Implement fair value methodology for reserve assets ensuring accurate valuation at par or market value as applicable",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Develop reserve valuation policy. 2. Establish pricing sources for each asset type. 3. Implement daily mark-to-market procedures. 4. Document valuation adjustments. 5. Conduct periodic valuation methodology reviews. 6. Maintain valuation audit trail.",
    testingProcedure:
      "Review valuation methodology and pricing sources. Verify daily valuation calculations.",
    evidenceRequired: [
      "Valuation policy",
      "Pricing source documentation",
      "Daily valuation reports",
      "Methodology review records",
      "Valuation audit trail",
    ],
  },
  {
    id: "genius-007",
    name: "Reserve Liquidity Management",
    description:
      "Maintain sufficient liquidity in reserve assets to meet anticipated redemption demands without delay",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Analyze historical redemption patterns. 2. Establish liquidity buffers. 3. Maintain portion of reserves in highly liquid assets (cash, overnight). 4. Develop liquidity stress testing. 5. Implement liquidity monitoring dashboards. 6. Create contingency liquidity plans.",
    testingProcedure:
      "Review liquidity analysis and stress testing results. Verify liquid asset ratios.",
    evidenceRequired: [
      "Liquidity policy",
      "Redemption pattern analysis",
      "Stress test results",
      "Liquidity buffer documentation",
      "Contingency plans",
    ],
  },
  {
    id: "genius-008",
    name: "Reserve Interest and Yield Prohibition",
    description:
      "Ensure payment stablecoins do not pay interest or yield to holders, distinguishing from securities",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Structure stablecoin to not pay interest. 2. Document non-interest-bearing nature in terms. 3. Ensure no yield distribution mechanisms. 4. Train marketing on prohibited claims. 5. Review promotional materials for yield references. 6. Obtain legal opinion confirming non-security status.",
    testingProcedure:
      "Review stablecoin terms and marketing materials for interest/yield features. Verify legal classification.",
    evidenceRequired: [
      "Stablecoin terms of service",
      "Legal opinion on classification",
      "Marketing review records",
      "Training documentation",
      "Product structure documentation",
    ],
  },
  {
    id: "genius-009",
    name: "Reserve Shortfall Remediation",
    description:
      "Implement procedures to promptly cure any reserve shortfall within 24 hours or as required by the primary federal regulator",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Establish reserve monitoring thresholds. 2. Define shortfall notification procedures. 3. Maintain capital buffer for shortfall cure. 4. Document escalation procedures. 5. Develop shortfall remediation playbook. 6. Test shortfall response procedures.",
    testingProcedure:
      "Review shortfall detection and notification procedures. Test remediation response times.",
    evidenceRequired: [
      "Shortfall procedures",
      "Notification protocols",
      "Capital buffer documentation",
      "Escalation matrix",
      "Remediation test results",
    ],
  },
  {
    id: "genius-010",
    name: "Reserve Reporting to Regulators",
    description:
      "Submit reserve composition reports to the primary federal payment stablecoin regulator at required intervals",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Identify regulatory reporting requirements. 2. Establish reporting calendar. 3. Develop standardized report formats. 4. Implement data collection procedures. 5. Establish review and approval workflow. 6. Maintain submission records.",
    testingProcedure:
      "Review regulatory submission records and report accuracy. Verify timely filing.",
    evidenceRequired: [
      "Regulatory reports",
      "Submission confirmations",
      "Reporting calendar",
      "Data collection procedures",
      "Review and approval records",
    ],
  },
  {
    id: "genius-011",
    name: "Reserve Concentration Limits",
    description:
      "Implement concentration limits on reserve assets to manage counterparty and issuer risk",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Establish counterparty exposure limits. 2. Define concentration thresholds by asset type. 3. Implement monitoring for limit breaches. 4. Document concentration risk framework. 5. Conduct periodic concentration reviews. 6. Report concentration metrics to board.",
    testingProcedure:
      "Review concentration monitoring reports. Verify compliance with established limits.",
    evidenceRequired: [
      "Concentration policy",
      "Limit breach reports",
      "Counterparty exposure analysis",
      "Board reports",
      "Concentration monitoring records",
    ],
  },
  {
    id: "genius-012",
    name: "Reserve Investment Policy Governance",
    description:
      "Establish board-approved reserve investment policy with clear guidelines on permitted investments and risk parameters",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reserve Requirements",
    implementationGuidance:
      "1. Draft comprehensive investment policy. 2. Obtain board approval annually. 3. Define permitted investment criteria. 4. Establish risk parameters and limits. 5. Document policy exceptions process. 6. Conduct annual policy review.",
    testingProcedure:
      "Review board-approved investment policy. Verify investments comply with policy parameters.",
    evidenceRequired: [
      "Board-approved investment policy",
      "Board meeting minutes",
      "Policy review documentation",
      "Investment compliance reports",
      "Exception documentation",
    ],
  },

  // ============================================
  // ISSUER LICENSING (genius-013 to genius-024)
  // Bank subsidiary, OCC federal nonbank, state qualified
  // ============================================
  {
    id: "genius-013",
    name: "Issuer Type Classification",
    description:
      "Determine and document payment stablecoin issuer type: insured depository institution subsidiary, OCC-chartered federal nonbank, or state-qualified issuer",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Evaluate organizational structure. 2. Assess applicable licensing pathways. 3. Document issuer type determination. 4. Obtain legal opinion on classification. 5. File appropriate charter or license application. 6. Maintain ongoing compliance with issuer type requirements.",
    testingProcedure:
      "Review issuer classification documentation and legal opinions. Verify appropriate license/charter.",
    evidenceRequired: [
      "Issuer classification memo",
      "Legal opinion",
      "Charter or license",
      "Organizational structure",
      "Regulatory correspondence",
    ],
  },
  {
    id: "genius-014",
    name: "OCC Federal Nonbank Charter Application",
    description:
      "Complete OCC charter application for federal payment stablecoin issuer status if pursuing federal nonbank pathway",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Prepare comprehensive charter application. 2. Submit business plan to OCC. 3. Provide capital and liquidity projections. 4. Document management qualifications. 5. Address OCC information requests. 6. Prepare for OCC examination.",
    testingProcedure:
      "Review OCC application materials and regulatory correspondence. Verify charter status.",
    evidenceRequired: [
      "OCC charter application",
      "Business plan",
      "Capital projections",
      "Management qualifications",
      "OCC correspondence",
      "Charter approval",
    ],
  },
  {
    id: "genius-015",
    name: "State Qualified Issuer Registration",
    description:
      "Obtain state payment stablecoin license for issuers with less than $10 billion in outstanding stablecoins under reciprocity framework",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Identify state licensing requirements. 2. Confirm outstanding supply below $10B threshold. 3. Submit state license application. 4. Demonstrate state regulatory equivalency. 5. Maintain reciprocity compliance. 6. Monitor supply approaching $10B threshold.",
    testingProcedure:
      "Review state license and supply monitoring. Verify ongoing eligibility for state pathway.",
    evidenceRequired: [
      "State license",
      "Supply monitoring reports",
      "Threshold tracking",
      "State regulatory correspondence",
      "Reciprocity documentation",
    ],
  },
  {
    id: "genius-016",
    name: "Bank Subsidiary Registration",
    description:
      "Register as subsidiary of insured depository institution with appropriate Federal Reserve, OCC, or FDIC oversight",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Establish subsidiary corporate structure. 2. Obtain parent bank approval. 3. File subsidiary notification with federal regulator. 4. Implement inter-company agreements. 5. Establish operational independence requirements. 6. Document supervision arrangements.",
    testingProcedure:
      "Review subsidiary registration and parent bank oversight arrangements. Verify regulatory filings.",
    evidenceRequired: [
      "Subsidiary registration",
      "Parent bank approval",
      "Federal regulator filings",
      "Inter-company agreements",
      "Supervision documentation",
    ],
  },
  {
    id: "genius-017",
    name: "120-Day Auto-Approval Process",
    description:
      "Track application timeline for automatic approval if regulator does not act within 120 days of complete application submission",
    category: "legal",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Document complete application submission date. 2. Track regulatory response timeline. 3. Maintain communication records with regulator. 4. Prepare for automatic approval documentation. 5. Understand conditions for automatic approval. 6. Document any timeline interruptions.",
    testingProcedure:
      "Review application timeline documentation. Verify completeness determination date.",
    evidenceRequired: [
      "Application submission records",
      "Timeline tracking",
      "Regulatory correspondence",
      "Completeness determination",
      "Auto-approval documentation",
    ],
  },
  {
    id: "genius-018",
    name: "Application Denial Appeal Rights",
    description:
      "Establish procedures for appealing application denials to federal district court within 60 days of denial",
    category: "legal",
    priority: "medium",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Document denial reasons and date. 2. Evaluate appeal grounds. 3. Engage appellate counsel. 4. File appeal within 60-day window. 5. Prepare appeal documentation. 6. Track appeal proceedings.",
    testingProcedure:
      "Review appeal procedures and timeline tracking. Verify legal counsel engagement process.",
    evidenceRequired: [
      "Appeal procedures",
      "Legal counsel engagement",
      "Timeline tracking system",
      "Appeal documentation templates",
      "Previous appeal records",
    ],
  },
  {
    id: "genius-019",
    name: "Primary Federal Regulator Determination",
    description:
      "Identify and document primary federal payment stablecoin regulator based on issuer type (OCC, Federal Reserve, or FDIC)",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Determine issuer type classification. 2. Identify corresponding primary federal regulator. 3. Document regulatory relationship. 4. Establish regulatory communication channels. 5. Understand examination expectations. 6. Maintain regulatory contact information.",
    testingProcedure:
      "Review primary regulator determination documentation. Verify ongoing regulatory relationship.",
    evidenceRequired: [
      "Regulator determination memo",
      "Regulatory correspondence",
      "Contact directory",
      "Examination schedule",
      "Regulatory relationship documentation",
    ],
  },
  {
    id: "genius-020",
    name: "Multi-Regulator Coordination",
    description:
      "Coordinate compliance activities when subject to multiple regulators (federal and state, prudential and AML)",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Map all applicable regulatory relationships. 2. Establish regulatory liaison function. 3. Coordinate examination schedules. 4. Manage overlapping requirements. 5. Document regulatory communications. 6. Maintain regulatory relationship matrix.",
    testingProcedure:
      "Review multi-regulator coordination procedures. Verify communication and coordination records.",
    evidenceRequired: [
      "Regulatory matrix",
      "Coordination procedures",
      "Communication logs",
      "Examination coordination records",
      "Liaison assignments",
    ],
  },
  {
    id: "genius-021",
    name: "Issuer Ongoing Compliance Monitoring",
    description:
      "Implement continuous compliance monitoring program for all applicable GENIUS Act requirements",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Develop compliance monitoring program. 2. Assign compliance responsibilities. 3. Implement monitoring dashboards. 4. Conduct periodic compliance testing. 5. Report compliance status to board. 6. Document remediation activities.",
    testingProcedure:
      "Review compliance monitoring program and testing results. Verify issue remediation.",
    evidenceRequired: [
      "Compliance monitoring program",
      "Testing schedules",
      "Dashboard reports",
      "Board reports",
      "Remediation tracking",
    ],
  },
  {
    id: "genius-022",
    name: "License Renewal and Maintenance",
    description:
      "Maintain ongoing license requirements including annual renewals, fee payments, and updated filings",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Track license expiration dates. 2. Prepare renewal applications. 3. Update required filings. 4. Pay renewal fees timely. 5. Confirm renewal approvals. 6. Maintain license documentation.",
    testingProcedure:
      "Review license maintenance records. Verify renewal submissions and fee payments.",
    evidenceRequired: [
      "License renewal calendar",
      "Renewal applications",
      "Fee payment records",
      "Updated filings",
      "Approval confirmations",
    ],
  },
  {
    id: "genius-023",
    name: "$10 Billion Threshold Monitoring",
    description:
      "Monitor outstanding stablecoin supply approaching $10 billion threshold requiring transition from state to federal oversight",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Implement real-time supply tracking. 2. Establish threshold alerts (80%, 90%, 95%). 3. Develop federal transition plan. 4. Prepare federal application materials. 5. Coordinate with state and federal regulators. 6. Document threshold crossing procedures.",
    testingProcedure:
      "Review supply monitoring and threshold alerts. Verify transition planning documentation.",
    evidenceRequired: [
      "Supply monitoring reports",
      "Threshold alert records",
      "Transition plan",
      "Federal application materials",
      "Regulator coordination records",
    ],
  },
  {
    id: "genius-024",
    name: "Issuer Organizational Requirements",
    description:
      "Maintain required organizational structure including board composition, committees, and management roles",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Issuer Licensing",
    implementationGuidance:
      "1. Establish compliant board structure. 2. Form required committees (risk, audit, compliance). 3. Appoint qualified officers. 4. Document governance structure. 5. Conduct annual governance reviews. 6. Maintain board and officer records.",
    testingProcedure:
      "Review organizational structure and governance documentation. Verify committee formations.",
    evidenceRequired: [
      "Organizational chart",
      "Board composition",
      "Committee charters",
      "Officer appointments",
      "Governance policies",
    ],
  },

  // ============================================
  // AML/CFT/SANCTIONS (genius-025 to genius-036)
  // BSA compliance, FinCEN rules, sanctions programs
  // ============================================
  {
    id: "genius-025",
    name: "BSA Financial Institution Classification",
    description:
      "Comply with Bank Secrecy Act requirements as a 'financial institution' for payment stablecoin issuance activities",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Register as financial institution with FinCEN. 2. Develop comprehensive BSA/AML program. 3. Designate BSA compliance officer. 4. Implement all applicable BSA requirements. 5. Conduct BSA training. 6. Maintain BSA documentation.",
    testingProcedure:
      "Review FinCEN registration and BSA program documentation. Verify compliance officer designation.",
    evidenceRequired: [
      "FinCEN registration",
      "BSA/AML program",
      "Compliance officer designation",
      "Training records",
      "BSA policies",
    ],
  },
  {
    id: "genius-026",
    name: "Customer Identification Program (CIP)",
    description:
      "Implement comprehensive customer identification program for all payment stablecoin customers per 31 CFR 1020.220",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Develop written CIP procedures. 2. Collect required identification information. 3. Verify customer identity through documentary or non-documentary methods. 4. Maintain identity records. 5. Compare against government lists. 6. Provide customer notice of CIP requirements.",
    testingProcedure:
      "Review CIP procedures and customer records. Test identity verification processes.",
    evidenceRequired: [
      "CIP policy",
      "Customer identification records",
      "Verification documentation",
      "Government list screening records",
      "CIP notice",
    ],
  },
  {
    id: "genius-027",
    name: "Customer Due Diligence (CDD)",
    description:
      "Implement risk-based customer due diligence including beneficial ownership identification and ongoing monitoring",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Develop risk-based CDD procedures. 2. Identify and verify beneficial owners. 3. Understand nature and purpose of customer relationships. 4. Conduct ongoing monitoring. 5. Implement enhanced due diligence for high-risk customers. 6. Update customer information periodically.",
    testingProcedure:
      "Review CDD procedures and customer risk profiles. Test beneficial ownership verification.",
    evidenceRequired: [
      "CDD policy",
      "Beneficial ownership records",
      "Customer risk assessments",
      "Ongoing monitoring records",
      "EDD documentation",
    ],
  },
  {
    id: "genius-028",
    name: "Suspicious Activity Reporting (SAR)",
    description:
      "File Suspicious Activity Reports for transactions meeting BSA thresholds or involving suspicious behavior",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Develop SAR filing procedures. 2. Train staff on suspicious activity indicators. 3. Implement transaction monitoring systems. 4. Conduct alert investigations. 5. File SARs within 30 days. 6. Maintain SAR supporting documentation for 5 years.",
    testingProcedure:
      "Review SAR filing procedures and investigation records. Verify timely filing compliance.",
    evidenceRequired: [
      "SAR policy",
      "Filed SARs",
      "Investigation records",
      "Alert disposition documentation",
      "SAR supporting files",
    ],
  },
  {
    id: "genius-029",
    name: "Currency Transaction Reporting (CTR)",
    description:
      "File Currency Transaction Reports for cash transactions exceeding $10,000 threshold",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Implement CTR filing procedures. 2. Track aggregated transactions. 3. Identify structuring attempts. 4. File CTRs within 15 days. 5. Maintain CTR records. 6. Train staff on CTR requirements.",
    testingProcedure:
      "Review CTR filing procedures and transaction monitoring. Verify filing accuracy.",
    evidenceRequired: [
      "CTR policy",
      "Filed CTRs",
      "Transaction aggregation records",
      "Structuring detection reports",
      "Training records",
    ],
  },
  {
    id: "genius-030",
    name: "OFAC Sanctions Screening",
    description:
      "Screen all customers and transactions against OFAC sanctions lists (SDN, Sectoral Sanctions, Geographic Programs)",
    category: "technical",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Implement OFAC screening systems. 2. Screen at onboarding and ongoing. 3. Screen all transactions in real-time. 4. Maintain updated sanctions lists. 5. Document screening results. 6. Establish hit disposition procedures.",
    testingProcedure:
      "Review OFAC screening system and hit disposition. Test screening coverage and accuracy.",
    evidenceRequired: [
      "OFAC screening policy",
      "System documentation",
      "Screening records",
      "Hit disposition files",
      "List update logs",
    ],
  },
  {
    id: "genius-031",
    name: "Travel Rule Compliance",
    description:
      "Transmit required originator and beneficiary information for payment stablecoin transfers per FATF Recommendation 16",
    category: "technical",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Implement Travel Rule messaging protocols. 2. Collect required originator information. 3. Transmit information to receiving institutions. 4. Maintain records of Travel Rule transmissions. 5. Screen counterparty institutions. 6. Document incomplete Travel Rule transfers.",
    testingProcedure:
      "Review Travel Rule implementation and transmission records. Test information collection.",
    evidenceRequired: [
      "Travel Rule policy",
      "Transmission records",
      "Counterparty screening",
      "Incomplete transfer logs",
      "Protocol documentation",
    ],
  },
  {
    id: "genius-032",
    name: "AML Risk Assessment",
    description:
      "Conduct comprehensive enterprise-wide AML/CFT risk assessment covering products, customers, geographies, and channels",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Conduct annual risk assessment. 2. Assess inherent and residual risks. 3. Evaluate control effectiveness. 4. Document risk methodology. 5. Present findings to board. 6. Update controls based on assessment.",
    testingProcedure: "Review risk assessment methodology and findings. Verify control mapping.",
    evidenceRequired: [
      "Risk assessment report",
      "Methodology documentation",
      "Control mapping",
      "Board presentation",
      "Remediation tracking",
    ],
  },
  {
    id: "genius-033",
    name: "BSA/AML Independent Testing",
    description:
      "Conduct annual independent testing of BSA/AML program by qualified internal audit or external party",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Develop independent testing plan. 2. Engage qualified auditors. 3. Test all BSA program components. 4. Document findings and recommendations. 5. Track remediation of findings. 6. Report results to board/audit committee.",
    testingProcedure:
      "Review independent testing reports and remediation tracking. Verify auditor qualifications.",
    evidenceRequired: [
      "Testing reports",
      "Auditor qualifications",
      "Findings tracking",
      "Remediation documentation",
      "Board/committee reports",
    ],
  },
  {
    id: "genius-034",
    name: "BSA Compliance Officer Designation",
    description:
      "Designate qualified BSA compliance officer with authority and resources to implement the compliance program",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Appoint qualified BSA officer. 2. Document qualifications and experience. 3. Provide authority for program implementation. 4. Allocate adequate resources. 5. Establish reporting lines to senior management. 6. Conduct periodic officer reviews.",
    testingProcedure:
      "Review BSA officer appointment and qualifications. Verify resource allocation.",
    evidenceRequired: [
      "Appointment documentation",
      "Qualifications records",
      "Authority documentation",
      "Resource allocation",
      "Reporting structure",
    ],
  },
  {
    id: "genius-035",
    name: "Transaction Monitoring System",
    description:
      "Implement automated transaction monitoring system calibrated for payment stablecoin activity patterns",
    category: "technical",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Deploy transaction monitoring system. 2. Develop stablecoin-specific detection scenarios. 3. Calibrate alert thresholds. 4. Implement blockchain analytics integration. 5. Establish alert investigation procedures. 6. Conduct periodic model validation.",
    testingProcedure:
      "Review monitoring system and scenario coverage. Test alert generation and disposition.",
    evidenceRequired: [
      "System documentation",
      "Detection scenarios",
      "Calibration records",
      "Model validation reports",
      "Investigation procedures",
    ],
  },
  {
    id: "genius-036",
    name: "Recordkeeping Requirements",
    description:
      "Maintain BSA records including transaction records, customer identification, and SARs for required retention periods",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "AML/CFT/Sanctions",
    implementationGuidance:
      "1. Implement BSA recordkeeping policy. 2. Retain records for minimum 5 years. 3. Ensure records are accessible. 4. Protect confidentiality of SARs. 5. Implement record retrieval procedures. 6. Conduct periodic recordkeeping audits.",
    testingProcedure:
      "Review recordkeeping policies and retention schedules. Test record retrieval capabilities.",
    evidenceRequired: [
      "Recordkeeping policy",
      "Retention schedules",
      "Record retrieval tests",
      "SAR confidentiality procedures",
      "Audit reports",
    ],
  },

  // ============================================
  // REPORTING & DISCLOSURE (genius-037 to genius-048)
  // Redemption procedures, reserve composition, audits
  // ============================================
  {
    id: "genius-037",
    name: "Executive Certification of Reports",
    description:
      "Obtain executive officer certification for periodic reserve and financial reports submitted to regulators",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Identify certification requirements. 2. Develop certification procedures. 3. Prepare sub-certifications from functional areas. 4. Obtain CEO/CFO certifications. 5. Document certification basis. 6. Maintain certification records.",
    testingProcedure:
      "Review certification procedures and signed certifications. Verify sub-certification process.",
    evidenceRequired: [
      "Certification procedures",
      "Signed certifications",
      "Sub-certifications",
      "Certification basis documentation",
      "Certification records",
    ],
  },
  {
    id: "genius-038",
    name: "Public Reserve Disclosure",
    description:
      "Publish monthly reserve composition disclosure on company website within 10 days of month end",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Prepare monthly reserve reports. 2. Review for accuracy and completeness. 3. Obtain management approval. 4. Publish on website within 10 days. 5. Archive historical disclosures. 6. Monitor disclosure access.",
    testingProcedure:
      "Review published disclosures and publication timing. Verify accuracy against internal records.",
    evidenceRequired: [
      "Published disclosures",
      "Publication dates",
      "Management approvals",
      "Archived disclosures",
      "Internal reconciliation",
    ],
  },
  {
    id: "genius-039",
    name: "Annual Independent Audit",
    description:
      "Obtain annual independent CPA audit of reserve assets for issuers with more than $50 billion in outstanding stablecoins",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Engage PCAOB-registered auditor. 2. Define audit scope (reserve attestation). 3. Prepare audit documentation. 4. Facilitate audit procedures. 5. Review and publish audit report. 6. Address audit findings.",
    testingProcedure:
      "Review audit engagement and reports. Verify auditor independence and qualifications.",
    evidenceRequired: [
      "Audit engagement letter",
      "Auditor independence confirmation",
      "Audit report",
      "Findings remediation",
      "Publication confirmation",
    ],
  },
  {
    id: "genius-040",
    name: "Monthly Reserve Attestation",
    description:
      "Obtain monthly CPA attestation on reserve composition for issuers below $50 billion threshold",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Engage CPA for monthly attestation. 2. Prepare attestation documentation. 3. Facilitate attestation procedures. 4. Obtain signed attestation report. 5. Publish attestation. 6. Address any exceptions.",
    testingProcedure:
      "Review attestation reports and CPA qualifications. Verify monthly completion.",
    evidenceRequired: [
      "CPA engagement",
      "Monthly attestation reports",
      "Supporting documentation",
      "Publication records",
      "Exception handling",
    ],
  },
  {
    id: "genius-041",
    name: "Redemption Policy Disclosure",
    description:
      "Publicly disclose redemption policies including procedures, timeframes, and any fees or conditions",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Develop clear redemption policy. 2. Document redemption procedures. 3. Disclose any fees or conditions. 4. Publish on website and in terms. 5. Ensure accessibility of disclosure. 6. Update for policy changes.",
    testingProcedure:
      "Review redemption policy disclosures. Test accessibility and clarity of disclosure.",
    evidenceRequired: [
      "Redemption policy",
      "Published disclosure",
      "Terms of service",
      "Website publication",
      "Policy change logs",
    ],
  },
  {
    id: "genius-042",
    name: "Periodic Regulatory Reporting",
    description:
      "Submit required periodic reports to primary federal regulator including financial statements and operational metrics",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Identify all reporting requirements. 2. Establish reporting calendar. 3. Develop report preparation procedures. 4. Implement quality review. 5. Submit reports timely. 6. Maintain submission records.",
    testingProcedure: "Review reporting calendar and submission records. Verify report accuracy.",
    evidenceRequired: [
      "Reporting calendar",
      "Submitted reports",
      "Submission confirmations",
      "Quality review records",
      "Report preparation procedures",
    ],
  },
  {
    id: "genius-043",
    name: "Material Event Disclosure",
    description:
      "Promptly disclose material events affecting reserve adequacy, operations, or consumer protection",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Define material event criteria. 2. Establish notification procedures. 3. Implement rapid assessment process. 4. Notify regulators promptly. 5. Issue public disclosure if required. 6. Document event and response.",
    testingProcedure:
      "Review material event procedures and historical disclosures. Verify notification timeliness.",
    evidenceRequired: [
      "Materiality criteria",
      "Event notification procedures",
      "Historical disclosures",
      "Regulator notifications",
      "Event documentation",
    ],
  },
  {
    id: "genius-044",
    name: "Risk Disclosure Documentation",
    description:
      "Provide clear risk disclosures to consumers regarding stablecoin risks including potential loss of value",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Identify all material risks. 2. Draft clear risk disclosures. 3. Present at point of purchase/onboarding. 4. Ensure consumer acknowledgment. 5. Update disclosures for new risks. 6. Maintain disclosure records.",
    testingProcedure:
      "Review risk disclosures and consumer acknowledgment process. Verify disclosure completeness.",
    evidenceRequired: [
      "Risk disclosures",
      "Consumer acknowledgments",
      "Onboarding materials",
      "Disclosure updates",
      "Review records",
    ],
  },
  {
    id: "genius-045",
    name: "Issuer Financial Statements",
    description:
      "Prepare and maintain financial statements in accordance with GAAP or applicable accounting standards",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Prepare GAAP-compliant financial statements. 2. Document accounting policies. 3. Implement financial controls. 4. Obtain audit or review as required. 5. Present to board/audit committee. 6. Maintain financial records.",
    testingProcedure:
      "Review financial statements and accounting policies. Verify GAAP compliance.",
    evidenceRequired: [
      "Financial statements",
      "Accounting policies",
      "Audit/review reports",
      "Board presentations",
      "Control documentation",
    ],
  },
  {
    id: "genius-046",
    name: "Smart Contract Disclosure",
    description:
      "Disclose smart contract functionality, audit results, and any known vulnerabilities for blockchain-based operations",
    category: "technical",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Document smart contract functionality. 2. Conduct security audits. 3. Disclose audit findings. 4. Publish contract addresses. 5. Disclose known limitations. 6. Update for contract changes.",
    testingProcedure:
      "Review smart contract disclosures and audit reports. Verify publication of contract details.",
    evidenceRequired: [
      "Smart contract documentation",
      "Audit reports",
      "Published disclosures",
      "Contract addresses",
      "Vulnerability disclosure",
    ],
  },
  {
    id: "genius-047",
    name: "Technology Risk Disclosure",
    description:
      "Disclose technology and cybersecurity risks associated with payment stablecoin operations",
    category: "organizational",
    priority: "medium",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Identify technology risks. 2. Document cybersecurity risks. 3. Include in consumer disclosures. 4. Update for new threats. 5. Coordinate with security team. 6. Maintain disclosure records.",
    testingProcedure: "Review technology risk disclosures. Verify alignment with risk assessment.",
    evidenceRequired: [
      "Technology risk disclosures",
      "Cybersecurity risk documentation",
      "Consumer materials",
      "Risk assessment alignment",
      "Update records",
    ],
  },
  {
    id: "genius-048",
    name: "Fee and Charge Transparency",
    description:
      "Clearly disclose all fees, charges, and costs associated with purchasing, holding, or redeeming stablecoins",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Document all applicable fees. 2. Create clear fee schedule. 3. Disclose prior to transactions. 4. Publish on website. 5. Include in terms of service. 6. Notify of fee changes.",
    testingProcedure:
      "Review fee disclosures and consumer notification. Verify transparency and accessibility.",
    evidenceRequired: [
      "Fee schedule",
      "Website publication",
      "Terms of service",
      "Pre-transaction disclosure",
      "Change notifications",
    ],
  },

  // ============================================
  // GOVERNANCE (genius-049 to genius-054)
  // Background checks, prohibited persons, officer requirements
  // ============================================
  {
    id: "genius-049",
    name: "Officer and Director Background Checks",
    description:
      "Conduct comprehensive background checks on all officers, directors, and controlling persons",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Governance",
    implementationGuidance:
      "1. Develop background check policy. 2. Screen all officers and directors. 3. Verify qualifications and experience. 4. Check criminal history. 5. Review regulatory history. 6. Conduct periodic re-screening.",
    testingProcedure:
      "Review background check policy and completed screenings. Verify coverage of all required persons.",
    evidenceRequired: [
      "Background check policy",
      "Screening reports",
      "Qualification verification",
      "Criminal history checks",
      "Re-screening records",
    ],
  },
  {
    id: "genius-050",
    name: "Prohibited Person Restrictions",
    description:
      "Ensure no convicted felons or persons with regulatory bars serve as officers, directors, or control persons",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Governance",
    implementationGuidance:
      "1. Define prohibited person categories. 2. Screen against prohibition criteria. 3. Implement ongoing monitoring. 4. Document clearance determinations. 5. Establish removal procedures. 6. Report violations to regulator.",
    testingProcedure:
      "Review prohibition screening and clearance documentation. Verify ongoing monitoring.",
    evidenceRequired: [
      "Prohibition criteria",
      "Screening records",
      "Clearance documentation",
      "Monitoring procedures",
      "Violation reporting",
    ],
  },
  {
    id: "genius-051",
    name: "Board Composition Requirements",
    description:
      "Maintain board composition meeting regulatory expectations including independent directors and relevant expertise",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Governance",
    implementationGuidance:
      "1. Define board composition requirements. 2. Recruit qualified directors. 3. Ensure adequate independence. 4. Document expertise matrix. 5. Conduct annual board evaluations. 6. Disclose composition to regulators.",
    testingProcedure:
      "Review board composition and independence determinations. Verify expertise coverage.",
    evidenceRequired: [
      "Board composition documentation",
      "Independence determinations",
      "Expertise matrix",
      "Evaluation records",
      "Regulatory disclosures",
    ],
  },
  {
    id: "genius-052",
    name: "Risk Committee Establishment",
    description:
      "Establish board-level risk committee with oversight of reserve, operational, and compliance risks",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Governance",
    implementationGuidance:
      "1. Form risk committee. 2. Adopt committee charter. 3. Define risk oversight scope. 4. Establish meeting cadence. 5. Require committee reporting. 6. Document committee activities.",
    testingProcedure:
      "Review risk committee charter and meeting records. Verify oversight activities.",
    evidenceRequired: [
      "Committee charter",
      "Meeting minutes",
      "Risk reports",
      "Committee membership",
      "Oversight documentation",
    ],
  },
  {
    id: "genius-053",
    name: "Compliance Program Governance",
    description:
      "Establish board-approved compliance program with designated Chief Compliance Officer and adequate resources",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Governance",
    implementationGuidance:
      "1. Adopt comprehensive compliance program. 2. Appoint qualified CCO. 3. Allocate adequate resources. 4. Establish board oversight. 5. Conduct annual program review. 6. Report compliance status to board.",
    testingProcedure:
      "Review compliance program and CCO appointment. Verify resource allocation and board reporting.",
    evidenceRequired: [
      "Compliance program",
      "CCO appointment",
      "Resource documentation",
      "Board approvals",
      "Annual reviews",
    ],
  },
  {
    id: "genius-054",
    name: "Internal Audit Function",
    description:
      "Establish independent internal audit function or engage external auditors for ongoing compliance testing",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Governance",
    implementationGuidance:
      "1. Establish internal audit function or engagement. 2. Develop risk-based audit plan. 3. Conduct regular audits. 4. Report findings to audit committee. 5. Track remediation. 6. Ensure auditor independence.",
    testingProcedure:
      "Review internal audit function and audit reports. Verify remediation tracking.",
    evidenceRequired: [
      "Internal audit charter",
      "Audit plan",
      "Audit reports",
      "Committee reports",
      "Remediation tracking",
    ],
  },

  // ============================================
  // CAPITAL & LIQUIDITY (genius-055 to genius-058)
  // Tailored requirements, interest rate risk, operational risk
  // ============================================
  {
    id: "genius-055",
    name: "Tailored Capital Requirements",
    description:
      "Maintain capital levels meeting regulator-specified requirements tailored to payment stablecoin business model",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Identify applicable capital requirements. 2. Calculate required capital levels. 3. Maintain capital above minimums. 4. Monitor capital adequacy daily. 5. Report capital to regulators. 6. Develop capital contingency plans.",
    testingProcedure:
      "Review capital calculations and adequacy monitoring. Verify regulatory compliance.",
    evidenceRequired: [
      "Capital requirements",
      "Capital calculations",
      "Monitoring reports",
      "Regulatory reports",
      "Contingency plans",
    ],
  },
  {
    id: "genius-056",
    name: "Interest Rate Risk Management",
    description:
      "Manage interest rate risk arising from reserve asset investments including duration and repricing risk",
    category: "technical",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Measure interest rate exposure. 2. Limit duration of reserve assets. 3. Conduct interest rate stress tests. 4. Report exposure to risk committee. 5. Implement hedging if appropriate. 6. Monitor rate environment.",
    testingProcedure:
      "Review interest rate risk measurement and stress testing. Verify exposure limits.",
    evidenceRequired: [
      "IRR policy",
      "Duration reports",
      "Stress test results",
      "Committee reports",
      "Hedging documentation",
    ],
  },
  {
    id: "genius-057",
    name: "Operational Risk Capital",
    description:
      "Maintain capital reserves for operational risks including technology, cybersecurity, and fraud risks",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Assess operational risk exposure. 2. Quantify potential operational losses. 3. Allocate capital for operational risk. 4. Implement operational controls. 5. Monitor operational incidents. 6. Report to risk committee.",
    testingProcedure:
      "Review operational risk assessment and capital allocation. Verify control implementation.",
    evidenceRequired: [
      "Operational risk assessment",
      "Capital allocation",
      "Control documentation",
      "Incident reports",
      "Committee reports",
    ],
  },
  {
    id: "genius-058",
    name: "Liquidity Stress Testing",
    description:
      "Conduct periodic liquidity stress testing to ensure ability to meet redemption demands under adverse scenarios",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Develop liquidity stress scenarios. 2. Model redemption demand under stress. 3. Test reserve liquidity adequacy. 4. Document stress test results. 5. Develop contingency funding plans. 6. Report to board and regulators.",
    testingProcedure: "Review stress testing methodology and results. Verify contingency planning.",
    evidenceRequired: [
      "Stress test methodology",
      "Scenario documentation",
      "Test results",
      "Contingency plans",
      "Board/regulatory reports",
    ],
  },

  // ============================================
  // FOREIGN ISSUER COMPLIANCE (genius-059 to genius-062)
  // Comparable framework, registration, reserve holding
  // ============================================
  {
    id: "genius-059",
    name: "Foreign Issuer Registration",
    description:
      "Register with Treasury as foreign payment stablecoin issuer before offering stablecoins to US persons",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Foreign Issuer Compliance",
    implementationGuidance:
      "1. Determine foreign issuer status. 2. Prepare Treasury registration application. 3. Demonstrate home country framework equivalence. 4. Submit registration materials. 5. Maintain ongoing registration. 6. Report material changes.",
    testingProcedure:
      "Review Treasury registration and equivalence determination. Verify ongoing compliance.",
    evidenceRequired: [
      "Treasury registration",
      "Equivalence analysis",
      "Home country framework documentation",
      "Registration correspondence",
      "Change reports",
    ],
  },
  {
    id: "genius-060",
    name: "Comparable Framework Demonstration",
    description:
      "Demonstrate home jurisdiction regulatory framework provides substantially similar consumer protections as GENIUS Act",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Foreign Issuer Compliance",
    implementationGuidance:
      "1. Map home country requirements to GENIUS Act. 2. Identify gaps and equivalencies. 3. Prepare comparability analysis. 4. Obtain legal opinion. 5. Submit to Treasury. 6. Update for regulatory changes.",
    testingProcedure: "Review comparability analysis and legal opinions. Verify mapping accuracy.",
    evidenceRequired: [
      "Comparability analysis",
      "Regulatory mapping",
      "Legal opinion",
      "Treasury submission",
      "Update documentation",
    ],
  },
  {
    id: "genius-061",
    name: "US Reserve Holding Requirements",
    description:
      "Maintain required portion of reserves within United States at qualified custodians for foreign issuers",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Foreign Issuer Compliance",
    implementationGuidance:
      "1. Determine US reserve requirements. 2. Establish US custody relationships. 3. Maintain required US reserve portion. 4. Report US reserve holdings. 5. Monitor compliance continuously. 6. Document reserve location.",
    testingProcedure:
      "Review US reserve holdings and custodian arrangements. Verify required percentages.",
    evidenceRequired: [
      "US custody agreements",
      "Reserve holding reports",
      "Compliance monitoring",
      "Custodian verification",
      "Location documentation",
    ],
  },
  {
    id: "genius-062",
    name: "Foreign Issuer Compliance Agent",
    description:
      "Designate US-based agent for service of process and regulatory communications as required for foreign issuers",
    category: "legal",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Foreign Issuer Compliance",
    implementationGuidance:
      "1. Appoint qualified US agent. 2. Document agent appointment. 3. Register agent with regulators. 4. Establish communication procedures. 5. Maintain agent relationship. 6. Update for agent changes.",
    testingProcedure: "Review agent appointment and registration. Verify communication procedures.",
    evidenceRequired: [
      "Agent appointment",
      "Registration documentation",
      "Communication procedures",
      "Agent agreements",
      "Update records",
    ],
  },

  // ============================================
  // CONSUMER PROTECTION (genius-063 to genius-068)
  // Bankruptcy priority, redemption rights, privacy
  // ============================================
  {
    id: "genius-063",
    name: "Bankruptcy First Priority Claims",
    description:
      "Structure reserves to ensure stablecoin holders have first priority claims in bankruptcy over other creditors",
    category: "legal",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Structure reserves as bankruptcy-remote. 2. Obtain legal opinion on priority. 3. Implement trust or similar structure. 4. Document holder priority rights. 5. Disclose priority status to holders. 6. Review structure periodically.",
    testingProcedure:
      "Review legal structure and opinions on bankruptcy priority. Verify holder disclosures.",
    evidenceRequired: [
      "Legal structure documentation",
      "Priority opinion",
      "Trust documentation",
      "Holder disclosures",
      "Periodic reviews",
    ],
  },
  {
    id: "genius-064",
    name: "Redemption at Par Value",
    description:
      "Guarantee redemption of payment stablecoins for US dollars at par value (1:1) without unreasonable delay",
    category: "organizational",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Establish par value redemption policy. 2. Implement redemption procedures. 3. Define reasonable redemption timeframes. 4. Maintain liquidity for redemptions. 5. Disclose redemption process. 6. Monitor redemption performance.",
    testingProcedure: "Review redemption policy and performance metrics. Test redemption process.",
    evidenceRequired: [
      "Redemption policy",
      "Performance metrics",
      "Liquidity documentation",
      "Consumer disclosures",
      "Process testing",
    ],
  },
  {
    id: "genius-065",
    name: "Gramm-Leach-Bliley Privacy Compliance",
    description:
      "Comply with Gramm-Leach-Bliley Act privacy requirements as financial institution for consumer protection",
    category: "legal",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Develop privacy policy per GLBA. 2. Provide privacy notices to customers. 3. Implement opt-out procedures. 4. Safeguard customer information. 5. Limit information sharing. 6. Train staff on privacy requirements.",
    testingProcedure: "Review GLBA compliance and privacy notices. Test safeguard implementation.",
    evidenceRequired: [
      "Privacy policy",
      "Privacy notices",
      "Opt-out procedures",
      "Safeguard documentation",
      "Training records",
    ],
  },
  {
    id: "genius-066",
    name: "Consumer Complaint Procedures",
    description:
      "Establish procedures for receiving, investigating, and resolving consumer complaints",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Develop complaint handling procedures. 2. Provide multiple complaint channels. 3. Investigate complaints promptly. 4. Track complaint resolution. 5. Report complaint trends. 6. Escalate systemic issues.",
    testingProcedure:
      "Review complaint procedures and resolution tracking. Verify timely resolution.",
    evidenceRequired: [
      "Complaint procedures",
      "Complaint logs",
      "Resolution documentation",
      "Trend reports",
      "Escalation records",
    ],
  },
  {
    id: "genius-067",
    name: "Unauthorized Transaction Protection",
    description:
      "Implement protections for consumers against unauthorized transactions including fraud detection and recovery procedures",
    category: "technical",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Deploy fraud detection systems. 2. Implement transaction monitoring. 3. Establish dispute resolution. 4. Define liability allocation. 5. Provide recovery procedures. 6. Educate consumers on security.",
    testingProcedure:
      "Review fraud detection and dispute procedures. Test consumer recovery process.",
    evidenceRequired: [
      "Fraud detection documentation",
      "Dispute procedures",
      "Liability policies",
      "Recovery records",
      "Consumer education",
    ],
  },
  {
    id: "genius-068",
    name: "Clear Terms of Service",
    description:
      "Provide clear, understandable terms of service disclosing all rights, obligations, and risks to consumers",
    category: "organizational",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Draft clear terms of service. 2. Use plain language. 3. Highlight key terms and risks. 4. Obtain consumer acceptance. 5. Provide terms accessibility. 6. Notify of material changes.",
    testingProcedure:
      "Review terms of service clarity and consumer acknowledgment. Verify change notification.",
    evidenceRequired: [
      "Terms of service",
      "Consumer acknowledgments",
      "Change notifications",
      "Accessibility documentation",
      "Plain language review",
    ],
  },
];

// Summary counts for reporting
export const GENIUS_ACT_CONTROL_SUMMARY = {
  reserveRequirements: 12,
  issuerLicensing: 12,
  amlCftSanctions: 12,
  reportingDisclosure: 12,
  governance: 6,
  capitalLiquidity: 4,
  foreignIssuer: 4,
  consumerProtection: 6,
  total: GENIUS_ACT_CONTROLS.length,
};
