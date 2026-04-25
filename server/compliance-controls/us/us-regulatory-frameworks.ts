// US Regulatory Frameworks for Crypto/Digital Asset Compliance
// SEC, FinCEN, CFTC, OCC, NY BitLicense (NYDFS), State Money Transmitter

import type { ComplianceControl } from "./types";

// ============================================
// SEC (Securities and Exchange Commission)
// Digital Asset Securities Compliance - 25 Controls
// ============================================

export const SEC_CONTROLS: ComplianceControl[] = [
  {
    id: "sec-001",
    name: "Securities Registration Requirements",
    description:
      "Evaluate digital assets under the Howey Test to determine if they qualify as securities requiring SEC registration under the Securities Act of 1933",
    category: "legal",
    priority: "critical",
    framework: "SEC",
    domain: "Securities Registration",
    implementationGuidance:
      "1. Conduct Howey Test analysis for each digital asset. 2. Prepare legal opinion on securities classification. 3. If deemed a security, file Form S-1 or applicable registration statement. 4. Engage qualified securities counsel. 5. Document investment contract analysis.",
    testingProcedure:
      "Review Howey Test analysis documentation. Verify registration status with SEC EDGAR filings.",
    evidenceRequired: [
      "Howey Test legal opinion",
      "SEC registration filings",
      "Securities classification memo",
      "Legal counsel engagement letter",
    ],
  },
  {
    id: "sec-002",
    name: "Broker-Dealer Registration",
    description:
      "Register as a broker-dealer with SEC and FINRA if facilitating securities transactions in digital assets",
    category: "legal",
    priority: "critical",
    framework: "SEC",
    domain: "Licensing",
    implementationGuidance:
      "1. File Form BD with SEC. 2. Complete FINRA membership application. 3. Register in required states. 4. Designate qualified principals. 5. Establish supervisory procedures. 6. Maintain minimum net capital requirements.",
    testingProcedure:
      "Verify SEC/FINRA registration status. Review net capital calculations and supervisory procedures.",
    evidenceRequired: [
      "Form BD filing",
      "FINRA membership approval",
      "State registrations",
      "Net capital computation",
      "Supervisory procedures manual",
    ],
  },
  {
    id: "sec-003",
    name: "Alternative Trading System Registration",
    description:
      "Register as an Alternative Trading System (ATS) under Regulation ATS if operating a digital asset trading platform",
    category: "legal",
    priority: "critical",
    framework: "SEC",
    domain: "Trading Platforms",
    implementationGuidance:
      "1. File Form ATS with SEC. 2. Register as broker-dealer first. 3. Implement fair access requirements. 4. Establish order display and execution procedures. 5. Maintain ATS-specific books and records. 6. Comply with Regulation SCI if applicable.",
    testingProcedure:
      "Review Form ATS filing and amendments. Verify fair access policies and execution procedures.",
    evidenceRequired: [
      "Form ATS filing",
      "Form ATS-N (if NMS)",
      "Fair access policy",
      "Order execution procedures",
      "System safeguard documentation",
    ],
  },
  {
    id: "sec-004",
    name: "Investment Adviser Registration",
    description:
      "Register as an investment adviser under the Investment Advisers Act if providing investment advice on digital asset securities",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Advisory Services",
    implementationGuidance:
      "1. File Form ADV Parts 1 and 2 with SEC. 2. Establish compliance program per Rule 206(4)-7. 3. Designate Chief Compliance Officer. 4. Implement custody rule requirements. 5. Prepare Form CRS for retail investors. 6. Maintain required books and records.",
    testingProcedure:
      "Review Form ADV accuracy. Verify compliance program implementation and CCO designation.",
    evidenceRequired: [
      "Form ADV Parts 1, 2A, 2B",
      "Form CRS",
      "Compliance manual",
      "CCO designation letter",
      "Annual compliance review",
    ],
  },
  {
    id: "sec-005",
    name: "Custody Rule Compliance",
    description:
      "Implement custody safeguards per SEC Rule 206(4)-2 for digital asset securities held for clients",
    category: "technical",
    priority: "critical",
    framework: "SEC",
    domain: "Custody",
    implementationGuidance:
      "1. Use qualified custodian for client assets. 2. Implement surprise examination requirement. 3. Provide quarterly account statements. 4. Conduct annual audit for pooled vehicles. 5. Document custody arrangements. 6. Ensure prompt delivery of client assets.",
    testingProcedure:
      "Review custody arrangements and qualified custodian status. Verify surprise examination completion.",
    evidenceRequired: [
      "Custody agreement",
      "Qualified custodian verification",
      "Surprise examination report",
      "Client account statements",
      "Annual audit report",
    ],
  },
  {
    id: "sec-006",
    name: "Regulation D Private Placement",
    description:
      "Comply with Regulation D exemption requirements for private offerings of digital asset securities",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Private Placements",
    implementationGuidance:
      "1. Determine applicable exemption (Rule 504, 506(b), or 506(c)). 2. Verify accredited investor status. 3. File Form D within 15 days of first sale. 4. Implement general solicitation restrictions (506(b)). 5. Prepare private placement memorandum. 6. Maintain investor records.",
    testingProcedure:
      "Review Form D filings and accredited investor verification procedures. Test investor qualification process.",
    evidenceRequired: [
      "Form D filing",
      "Accredited investor questionnaires",
      "Private placement memorandum",
      "Subscription agreements",
      "Investor verification records",
    ],
  },
  {
    id: "sec-007",
    name: "Regulation A+ Offering Compliance",
    description:
      "Comply with Regulation A+ requirements for mini-IPO offerings of digital asset securities up to $75M",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Public Offerings",
    implementationGuidance:
      "1. Prepare and file Form 1-A offering statement. 2. Obtain SEC qualification. 3. Implement ongoing reporting (Form 1-K, 1-SA, 1-U). 4. Comply with state blue sky laws (Tier 1) or preemption (Tier 2). 5. Prepare offering circular. 6. Establish bad actor verification.",
    testingProcedure:
      "Review Form 1-A qualification. Verify ongoing reporting compliance and bad actor checks.",
    evidenceRequired: [
      "Form 1-A offering statement",
      "SEC qualification order",
      "Offering circular",
      "Form 1-K annual reports",
      "Bad actor certification",
    ],
  },
  {
    id: "sec-008",
    name: "Regulation CF Crowdfunding Compliance",
    description:
      "Comply with Regulation Crowdfunding requirements for digital asset securities offerings up to $5M",
    category: "legal",
    priority: "medium",
    framework: "SEC",
    domain: "Crowdfunding",
    implementationGuidance:
      "1. Conduct offering through registered funding portal or broker-dealer. 2. File Form C with SEC. 3. Implement investor limits based on income/net worth. 4. Provide required disclosures. 5. Comply with advertising restrictions. 6. File annual reports on Form C-AR.",
    testingProcedure:
      "Review Form C filings and funding portal registration. Verify investor limit compliance.",
    evidenceRequired: [
      "Form C filing",
      "Funding portal agreement",
      "Investor limit verification",
      "Required disclosures",
      "Form C-AR annual reports",
    ],
  },
  {
    id: "sec-009",
    name: "Rule 144 Restricted Securities",
    description:
      "Comply with Rule 144 requirements for resale of restricted digital asset securities",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Secondary Trading",
    implementationGuidance:
      "1. Implement holding period tracking (6 months reporting, 1 year non-reporting). 2. Verify current public information availability. 3. Apply trading volume limitations. 4. Implement ordinary brokerage requirements. 5. File Form 144 for affiliates. 6. Remove restrictive legends appropriately.",
    testingProcedure:
      "Review holding period documentation and Form 144 filings. Verify volume limitation calculations.",
    evidenceRequired: [
      "Holding period tracking records",
      "Form 144 filings",
      "Volume limitation calculations",
      "Legal opinion for legend removal",
      "Current public information verification",
    ],
  },
  {
    id: "sec-010",
    name: "Anti-Fraud Provisions Compliance",
    description:
      "Implement controls to prevent violations of SEC anti-fraud provisions (Section 10(b), Rule 10b-5) in digital asset activities",
    category: "organizational",
    priority: "critical",
    framework: "SEC",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Establish policies prohibiting material misstatements/omissions. 2. Implement insider trading policies. 3. Conduct due diligence on offerings. 4. Train employees on anti-fraud requirements. 5. Monitor trading for suspicious patterns. 6. Document all material disclosures.",
    testingProcedure:
      "Review anti-fraud policies and training records. Test disclosure review processes.",
    evidenceRequired: [
      "Anti-fraud policy",
      "Insider trading policy",
      "Employee training records",
      "Due diligence files",
      "Trading surveillance reports",
    ],
  },
  {
    id: "sec-011",
    name: "Market Manipulation Prevention",
    description:
      "Implement controls to detect and prevent market manipulation in digital asset securities trading",
    category: "technical",
    priority: "critical",
    framework: "SEC",
    domain: "Market Surveillance",
    implementationGuidance:
      "1. Deploy market surveillance systems. 2. Implement wash trading detection. 3. Monitor for spoofing and layering. 4. Establish manipulation reporting procedures. 5. Conduct regular surveillance reviews. 6. Maintain manipulation investigation protocols.",
    testingProcedure:
      "Review surveillance system alerts and investigation records. Test manipulation detection capabilities.",
    evidenceRequired: [
      "Market surveillance system documentation",
      "Alert investigation records",
      "Manipulation detection rules",
      "Regulatory reporting records",
      "Surveillance review reports",
    ],
  },
  {
    id: "sec-012",
    name: "Books and Records Requirements",
    description:
      "Maintain required books and records per SEC Rule 17a-3 and 17a-4 for digital asset securities activities",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Recordkeeping",
    implementationGuidance:
      "1. Maintain customer account records. 2. Preserve transaction records (blotters, ledgers). 3. Implement communications archiving. 4. Store records in WORM format. 5. Establish 6-year retention for most records. 6. Designate third-party record access provider.",
    testingProcedure:
      "Review records retention policies and storage systems. Test WORM compliance and retrieval capabilities.",
    evidenceRequired: [
      "Records retention policy",
      "WORM storage certification",
      "Third-party access agreement",
      "Record category inventory",
      "Retrieval test results",
    ],
  },
  {
    id: "sec-013",
    name: "Form 13F Institutional Reporting",
    description:
      "File Form 13F quarterly if managing $100M+ in Section 13(f) securities including digital asset securities",
    category: "organizational",
    priority: "medium",
    framework: "SEC",
    domain: "Institutional Reporting",
    implementationGuidance:
      "1. Track AUM for 13F threshold. 2. Identify reportable securities. 3. File Form 13F within 45 days of quarter end. 4. Implement confidential treatment requests if needed. 5. Maintain position data accuracy. 6. Monitor for reporting amendments.",
    testingProcedure:
      "Review Form 13F filings and position data accuracy. Verify timely filing compliance.",
    evidenceRequired: [
      "Form 13F filings",
      "AUM calculations",
      "Position data records",
      "Filing confirmation receipts",
      "Confidential treatment requests",
    ],
  },
  {
    id: "sec-014",
    name: "Beneficial Ownership Reporting",
    description:
      "File Schedules 13D/13G for beneficial ownership exceeding 5% of digital asset security classes",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Ownership Reporting",
    implementationGuidance:
      "1. Monitor ownership levels across related persons. 2. File Schedule 13D within 10 days (active investors). 3. File Schedule 13G within 45 days (passive investors). 4. Amend filings for material changes. 5. Establish aggregation procedures. 6. Implement filing calendar.",
    testingProcedure:
      "Review ownership monitoring procedures and Schedule 13D/13G filings. Verify timely amendments.",
    evidenceRequired: [
      "Schedule 13D/13G filings",
      "Ownership monitoring records",
      "Aggregation calculations",
      "Amendment filings",
      "Filing calendar documentation",
    ],
  },
  {
    id: "sec-015",
    name: "Section 16 Officer/Director Reporting",
    description:
      "Ensure compliance with Section 16 insider reporting requirements for officers and directors of digital asset security issuers",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Insider Reporting",
    implementationGuidance:
      "1. File Form 3 within 10 days of becoming insider. 2. File Form 4 within 2 business days of transactions. 3. File Form 5 for annual reporting of exempt transactions. 4. Implement pre-clearance procedures. 5. Track short-swing profit liability. 6. Establish Section 16 compliance calendar.",
    testingProcedure:
      "Review Forms 3, 4, 5 filings and pre-clearance procedures. Verify timely filing compliance.",
    evidenceRequired: [
      "Forms 3, 4, 5 filings",
      "Pre-clearance logs",
      "Short-swing profit analysis",
      "Insider list",
      "Compliance calendar",
    ],
  },
  {
    id: "sec-016",
    name: "Regulation SHO Short Sale Compliance",
    description:
      "Comply with Regulation SHO requirements for short sales in digital asset securities",
    category: "technical",
    priority: "medium",
    framework: "SEC",
    domain: "Short Sales",
    implementationGuidance:
      "1. Implement locate requirements before short sales. 2. Comply with close-out requirements. 3. Mark orders correctly as long, short, or short exempt. 4. Maintain threshold securities list monitoring. 5. Implement circuit breaker compliance. 6. Document locate source for each short sale.",
    testingProcedure:
      "Review locate documentation and close-out procedures. Test order marking accuracy.",
    evidenceRequired: [
      "Locate records",
      "Close-out tracking",
      "Order marking procedures",
      "Threshold securities monitoring",
      "Circuit breaker compliance records",
    ],
  },
  {
    id: "sec-017",
    name: "Best Execution Obligation",
    description:
      "Implement best execution procedures for customer orders in digital asset securities",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Order Handling",
    implementationGuidance:
      "1. Establish best execution policy and committee. 2. Conduct regular execution quality analysis. 3. Review routing arrangements. 4. Document order handling procedures. 5. Disclose payment for order flow arrangements. 6. Conduct quarterly best execution reviews.",
    testingProcedure:
      "Review best execution analysis and committee minutes. Verify execution quality metrics.",
    evidenceRequired: [
      "Best execution policy",
      "Execution quality reports",
      "Routing arrangement disclosures",
      "Committee meeting minutes",
      "PFOF disclosures",
    ],
  },
  {
    id: "sec-018",
    name: "Customer Protection Rule Compliance",
    description:
      "Comply with SEC Rule 15c3-3 customer protection requirements for digital asset securities",
    category: "technical",
    priority: "critical",
    framework: "SEC",
    domain: "Customer Assets",
    implementationGuidance:
      "1. Calculate reserve requirement weekly. 2. Maintain customer reserve bank account. 3. Segregate customer securities. 4. Conduct possession or control determination. 5. Comply with physical possession requirements. 6. Document all customer asset locations.",
    testingProcedure:
      "Review reserve calculations and bank account maintenance. Verify securities segregation.",
    evidenceRequired: [
      "Reserve formula calculations",
      "Bank account statements",
      "Possession/control records",
      "Segregation documentation",
      "Customer asset inventory",
    ],
  },
  {
    id: "sec-019",
    name: "Net Capital Requirement",
    description:
      "Maintain minimum net capital requirements under SEC Rule 15c3-1 for broker-dealers in digital assets",
    category: "organizational",
    priority: "critical",
    framework: "SEC",
    domain: "Financial Responsibility",
    implementationGuidance:
      "1. Calculate net capital daily. 2. Maintain required minimum net capital. 3. Apply haircuts to securities positions. 4. Implement early warning notifications. 5. File FOCUS reports. 6. Establish contingency plans for capital deficiencies.",
    testingProcedure:
      "Review net capital calculations and FOCUS reports. Verify early warning procedures.",
    evidenceRequired: [
      "Net capital computations",
      "FOCUS reports",
      "Haircut schedules",
      "Early warning notifications",
      "Capital contingency plan",
    ],
  },
  {
    id: "sec-020",
    name: "Risk Assessment and Controls",
    description:
      "Implement risk assessment program per SEC Rule 15c3-4 for digital asset activities",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Risk Management",
    implementationGuidance:
      "1. Develop written risk assessment policies. 2. Identify and document material risks. 3. Establish internal controls. 4. Conduct periodic risk assessments. 5. Report to senior management. 6. Update assessments for material changes.",
    testingProcedure:
      "Review risk assessment documentation and internal controls. Verify management reporting.",
    evidenceRequired: [
      "Risk assessment policy",
      "Risk inventory",
      "Internal controls documentation",
      "Risk assessment reports",
      "Management presentations",
    ],
  },
  {
    id: "sec-021",
    name: "Suitability and Know Your Customer",
    description:
      "Implement suitability and KYC requirements for digital asset securities recommendations",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Customer Obligations",
    implementationGuidance:
      "1. Collect customer investment profile. 2. Assess suitability before recommendations. 3. Document reasonable basis suitability. 4. Implement customer-specific suitability. 5. Conduct quantitative suitability analysis. 6. Train registered representatives.",
    testingProcedure:
      "Review customer profiles and suitability documentation. Test recommendation review process.",
    evidenceRequired: [
      "Customer account profiles",
      "Suitability analysis records",
      "Recommendation documentation",
      "Training records",
      "Suitability review reports",
    ],
  },
  {
    id: "sec-022",
    name: "Regulation Best Interest Compliance",
    description:
      "Comply with Regulation Best Interest for retail customer recommendations in digital asset securities",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Retail Customer Protection",
    implementationGuidance:
      "1. Act in retail customer's best interest. 2. Provide Form CRS relationship summary. 3. Make required disclosures before recommendation. 4. Exercise reasonable diligence and care. 5. Establish conflict of interest procedures. 6. Maintain compliance policies and procedures.",
    testingProcedure:
      "Review Form CRS delivery and conflict mitigation procedures. Test disclosure compliance.",
    evidenceRequired: [
      "Form CRS",
      "Disclosure documentation",
      "Conflict of interest policy",
      "Care obligation documentation",
      "Compliance procedures",
    ],
  },
  {
    id: "sec-023",
    name: "Communications Compliance",
    description:
      "Implement review and supervision procedures for communications about digital asset securities",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Advertising",
    implementationGuidance:
      "1. Establish communications review procedures. 2. Classify communications (retail vs institutional). 3. Maintain principal pre-approval for retail communications. 4. Archive all communications. 5. Implement social media policies. 6. Conduct spot-checks of communications.",
    testingProcedure:
      "Review communications approval records and archive completeness. Test social media monitoring.",
    evidenceRequired: [
      "Communications policy",
      "Principal approval records",
      "Communication archive",
      "Social media policy",
      "Spot-check reports",
    ],
  },
  {
    id: "sec-024",
    name: "Cybersecurity and Information Security",
    description:
      "Implement cybersecurity program meeting SEC expectations for digital asset securities firms",
    category: "technical",
    priority: "critical",
    framework: "SEC",
    domain: "Cybersecurity",
    implementationGuidance:
      "1. Conduct risk assessment of systems. 2. Implement written cybersecurity policies. 3. Deploy access controls and authentication. 4. Establish incident response procedures. 5. Conduct regular testing and monitoring. 6. Implement vendor management for cyber risks.",
    testingProcedure:
      "Review cybersecurity policies and incident response plans. Verify testing and monitoring procedures.",
    evidenceRequired: [
      "Cybersecurity policy",
      "Risk assessment report",
      "Incident response plan",
      "Penetration test results",
      "Vendor security assessments",
    ],
  },
  {
    id: "sec-025",
    name: "Special Purpose Broker-Dealer Custody",
    description:
      "Comply with SEC Statement on Custody of Digital Asset Securities for special purpose broker-dealers",
    category: "technical",
    priority: "high",
    framework: "SEC",
    domain: "Digital Asset Custody",
    implementationGuidance:
      "1. Limit activities to digital asset securities. 2. Implement possession or control for digital assets. 3. Establish private key security procedures. 4. Document blockchain transaction processes. 5. Maintain customer protection compliance. 6. Implement operational and financial requirements.",
    testingProcedure:
      "Review custody procedures and private key security. Verify customer protection compliance.",
    evidenceRequired: [
      "Custody procedures",
      "Private key security documentation",
      "Blockchain custody records",
      "Customer asset reconciliation",
      "Operational procedures",
    ],
  },
  {
    id: "sec-026",
    name: "Token Classification Framework",
    description:
      "Implement comprehensive token classification framework to determine security vs utility vs commodity status for digital assets",
    category: "organizational",
    priority: "critical",
    framework: "SEC",
    domain: "Asset Classification",
    implementationGuidance:
      "1. Develop token taxonomy classification criteria. 2. Apply Howey Test systematically to each token. 3. Consider Reves family resemblance test for notes. 4. Evaluate utility token characteristics. 5. Document classification rationale. 6. Obtain legal opinions for ambiguous tokens.",
    testingProcedure:
      "Review token classification documentation and legal opinions. Verify classification consistency.",
    evidenceRequired: [
      "Token classification policy",
      "Howey Test analyses",
      "Legal opinions",
      "Classification register",
      "Review committee minutes",
    ],
  },
  {
    id: "sec-027",
    name: "Digital Asset Disclosure Requirements",
    description:
      "Implement comprehensive disclosure requirements for digital asset securities offerings and ongoing reporting",
    category: "organizational",
    priority: "critical",
    framework: "SEC",
    domain: "Disclosure",
    implementationGuidance:
      "1. Prepare risk factor disclosures for crypto-specific risks. 2. Disclose technology and protocol risks. 3. Document token economics and distribution. 4. Provide team and governance disclosures. 5. Disclose smart contract audit results. 6. Update disclosures for material changes.",
    testingProcedure:
      "Review disclosure documents for completeness. Verify material change disclosure procedures.",
    evidenceRequired: [
      "Offering documents",
      "Risk factor disclosures",
      "Token economics documentation",
      "Smart contract audits",
      "Material change filings",
    ],
  },
  {
    id: "sec-028",
    name: "Digital Asset Valuation Policies",
    description:
      "Establish fair value policies and procedures for digital asset securities valuation",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Valuation",
    implementationGuidance:
      "1. Develop digital asset valuation methodology. 2. Establish pricing sources hierarchy. 3. Implement fair value level determination. 4. Document illiquidity adjustments. 5. Establish valuation committee oversight. 6. Conduct periodic valuation reviews.",
    testingProcedure:
      "Review valuation policies and pricing source documentation. Verify committee oversight.",
    evidenceRequired: [
      "Valuation policy",
      "Pricing source documentation",
      "Fair value determinations",
      "Valuation committee minutes",
      "Audit trail documentation",
    ],
  },
  {
    id: "sec-029",
    name: "Staking and Yield Program Compliance",
    description:
      "Ensure compliance with SEC requirements for staking-as-a-service and yield-generating programs",
    category: "legal",
    priority: "critical",
    framework: "SEC",
    domain: "Staking Programs",
    implementationGuidance:
      "1. Analyze staking programs under Howey Test. 2. Evaluate yield programs for securities characteristics. 3. Register programs if deemed securities. 4. Provide required disclosures to participants. 5. Implement investor protection measures. 6. Document risk sharing arrangements.",
    testingProcedure:
      "Review staking program legal analysis. Verify registration status and disclosures.",
    evidenceRequired: [
      "Staking program legal analysis",
      "Registration filings",
      "Participant disclosures",
      "Risk sharing documentation",
      "Yield calculation methodology",
    ],
  },
  {
    id: "sec-030",
    name: "Crypto Lending Platform Compliance",
    description: "Comply with SEC requirements for crypto lending and borrowing platforms",
    category: "legal",
    priority: "critical",
    framework: "SEC",
    domain: "Lending Platforms",
    implementationGuidance:
      "1. Analyze lending products for securities classification. 2. Register interest-bearing accounts if required. 3. Comply with investment company requirements. 4. Implement lender disclosures. 5. Establish collateral requirements. 6. Document investor protection measures.",
    testingProcedure:
      "Review lending product classifications. Verify registration and disclosure compliance.",
    evidenceRequired: [
      "Securities analysis",
      "Registration documents",
      "Lender disclosures",
      "Collateral policies",
      "Investor protection documentation",
    ],
  },
  {
    id: "sec-031",
    name: "NFT Securities Assessment",
    description:
      "Assess NFT offerings for securities characteristics and implement compliance measures",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "NFT Compliance",
    implementationGuidance:
      "1. Evaluate NFT characteristics under securities laws. 2. Assess fractionalized NFTs for securities status. 3. Review investment return expectations. 4. Document artistic vs investment nature. 5. Implement registration if required. 6. Monitor secondary market activities.",
    testingProcedure: "Review NFT securities assessments. Verify fractionalization compliance.",
    evidenceRequired: [
      "NFT legal assessments",
      "Fractionalization analysis",
      "Registration documents",
      "Marketing material review",
      "Secondary market monitoring",
    ],
  },
  {
    id: "sec-032",
    name: "Transfer Agent Digital Assets",
    description: "Comply with SEC transfer agent requirements for digital asset securities",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Transfer Agent",
    implementationGuidance:
      "1. Register as transfer agent if maintaining security holder records. 2. Implement blockchain-based record keeping. 3. Establish prompt transfer procedures. 4. Maintain required books and records. 5. Report to SEC as required. 6. Implement turnaround time compliance.",
    testingProcedure: "Verify transfer agent registration. Review transfer processing times.",
    evidenceRequired: [
      "Transfer agent registration",
      "Record keeping procedures",
      "Transfer logs",
      "SEC reports",
      "Turnaround metrics",
    ],
  },
  {
    id: "sec-033",
    name: "Cross-Border Digital Asset Transactions",
    description:
      "Comply with SEC requirements for cross-border digital asset securities transactions",
    category: "organizational",
    priority: "high",
    framework: "SEC",
    domain: "Cross-Border",
    implementationGuidance:
      "1. Implement Regulation S compliance for offshore offerings. 2. Establish distribution compliance period procedures. 3. Implement directed selling efforts restrictions. 4. Coordinate with foreign regulators. 5. Prevent flowback to US markets. 6. Document offshore transaction certification.",
    testingProcedure:
      "Review Regulation S compliance. Verify distribution compliance period adherence.",
    evidenceRequired: [
      "Regulation S documentation",
      "Distribution compliance records",
      "Offshore certifications",
      "Selling restrictions",
      "Flowback prevention measures",
    ],
  },
  {
    id: "sec-034",
    name: "Investment Company Act Compliance",
    description:
      "Assess and comply with Investment Company Act of 1940 requirements for digital asset investment vehicles",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Investment Company",
    implementationGuidance:
      "1. Analyze fund structure for investment company status. 2. Evaluate 3(c)(1) and 3(c)(7) exemptions. 3. Register if required under 1940 Act. 4. Implement diversification requirements. 5. Comply with custody requirements. 6. Establish board governance if registered.",
    testingProcedure: "Review investment company analysis. Verify exemption qualification.",
    evidenceRequired: [
      "Investment company analysis",
      "Exemption documentation",
      "Registration filings",
      "Diversification calculations",
      "Board documentation",
    ],
  },
  {
    id: "sec-035",
    name: "Digital Asset ETF and Trust Compliance",
    description:
      "Comply with SEC requirements for digital asset ETFs, trusts, and other publicly traded products",
    category: "legal",
    priority: "high",
    framework: "SEC",
    domain: "Public Products",
    implementationGuidance:
      "1. File Form N-1A for ETF registration. 2. Implement basket creation/redemption procedures. 3. Establish NAV calculation methodology. 4. Comply with listing exchange requirements. 5. Implement authorized participant agreements. 6. Maintain premium/discount monitoring.",
    testingProcedure: "Review ETF registration and NAV procedures. Verify listing compliance.",
    evidenceRequired: [
      "Form N-1A registration",
      "NAV methodology",
      "AP agreements",
      "Listing applications",
      "Premium/discount reports",
    ],
  },
];

// ============================================
// FinCEN (Financial Crimes Enforcement Network)
// AML/BSA Compliance for Virtual Assets - 30 Controls
// ============================================

export const FINCEN_CONTROLS: ComplianceControl[] = [
  {
    id: "fincen-001",
    name: "Money Services Business Registration",
    description:
      "Register as a Money Services Business (MSB) with FinCEN if operating as a money transmitter, exchanger, or administrator of convertible virtual currency",
    category: "legal",
    priority: "critical",
    framework: "FinCEN",
    domain: "MSB Registration",
    implementationGuidance:
      "1. Determine MSB category (money transmitter, exchanger, etc.). 2. Complete FinCEN Form 107 registration. 3. Renew registration every 2 years. 4. Notify FinCEN of material changes. 5. Designate compliance officer. 6. Maintain registration documentation.",
    testingProcedure:
      "Verify FinCEN registration status and renewal compliance. Review notification procedures.",
    evidenceRequired: [
      "FinCEN Form 107",
      "Registration confirmation",
      "Renewal records",
      "Material change notifications",
      "Compliance officer designation",
    ],
  },
  {
    id: "fincen-002",
    name: "AML Program Requirements",
    description:
      "Implement and maintain a written AML program with required elements under 31 CFR 1022.210",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "AML Program",
    implementationGuidance:
      "1. Develop written AML policies and procedures. 2. Designate AML compliance officer. 3. Implement employee training program. 4. Conduct independent testing (annual for MSBs). 5. Update program for regulatory changes. 6. Obtain board/senior management approval.",
    testingProcedure:
      "Review AML program documentation and officer designation. Verify training and testing completion.",
    evidenceRequired: [
      "Written AML program",
      "Compliance officer designation",
      "Training records",
      "Independent testing reports",
      "Board approval documentation",
    ],
  },
  {
    id: "fincen-003",
    name: "Customer Identification Program",
    description:
      "Implement Customer Identification Program (CIP) to verify customer identity per FinCEN requirements",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "CIP/KYC",
    implementationGuidance:
      "1. Collect minimum identifying information (name, DOB, address, ID number). 2. Verify identity through documentary or non-documentary methods. 3. Screen against OFAC and government lists. 4. Maintain CIP records for 5 years. 5. Provide customer notice of CIP. 6. Document verification procedures.",
    testingProcedure:
      "Test customer onboarding CIP process. Review identity verification documentation.",
    evidenceRequired: [
      "CIP policy",
      "Identity verification records",
      "OFAC screening logs",
      "Customer notices",
      "Record retention documentation",
    ],
  },
  {
    id: "fincen-004",
    name: "Customer Due Diligence Rule",
    description:
      "Implement Customer Due Diligence (CDD) including beneficial ownership identification per 31 CFR 1010.230",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "CDD",
    implementationGuidance:
      "1. Identify and verify beneficial owners (25%+ ownership). 2. Understand nature and purpose of customer relationships. 3. Conduct ongoing monitoring. 4. Risk-rate customers. 5. Collect beneficial ownership certification. 6. Update customer information periodically.",
    testingProcedure:
      "Review beneficial ownership certifications and risk ratings. Test ongoing monitoring procedures.",
    evidenceRequired: [
      "CDD policy",
      "Beneficial ownership certifications",
      "Customer risk ratings",
      "Relationship purpose documentation",
      "Ongoing monitoring records",
    ],
  },
  {
    id: "fincen-005",
    name: "Enhanced Due Diligence",
    description:
      "Implement Enhanced Due Diligence (EDD) for high-risk customers including PEPs and high-risk jurisdictions",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "EDD",
    implementationGuidance:
      "1. Identify high-risk customer categories. 2. Conduct enhanced verification for high-risk customers. 3. Obtain senior management approval for PEPs. 4. Determine source of funds/wealth. 5. Conduct enhanced ongoing monitoring. 6. Document EDD rationale and findings.",
    testingProcedure:
      "Review EDD customer files and approval documentation. Test high-risk identification procedures.",
    evidenceRequired: [
      "EDD policy",
      "High-risk customer files",
      "Senior management approvals",
      "Source of funds documentation",
      "Enhanced monitoring records",
    ],
  },
  {
    id: "fincen-006",
    name: "Suspicious Activity Reporting",
    description:
      "Implement SAR filing procedures for suspicious transactions involving $2,000+ in virtual currency",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "SAR Filing",
    implementationGuidance:
      "1. Establish SAR identification criteria. 2. Implement alert investigation procedures. 3. File SARs within 30 days of detection. 4. Maintain SAR confidentiality. 5. Retain SAR records for 5 years. 6. Conduct periodic SAR quality reviews.",
    testingProcedure: "Review SAR filing timeliness and quality. Test alert investigation process.",
    evidenceRequired: [
      "SAR policy",
      "SAR filings",
      "Investigation documentation",
      "SAR quality review reports",
      "Confidentiality acknowledgments",
    ],
  },
  {
    id: "fincen-007",
    name: "Currency Transaction Reporting",
    description:
      "File Currency Transaction Reports (CTRs) for virtual currency transactions exceeding $10,000",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "CTR Filing",
    implementationGuidance:
      "1. Implement $10,000 threshold monitoring. 2. Aggregate transactions over 24-hour period. 3. File CTRs within 15 days. 4. Collect required customer information. 5. Implement structuring detection. 6. Retain CTR records for 5 years.",
    testingProcedure: "Review CTR filing completeness and timeliness. Test aggregation logic.",
    evidenceRequired: [
      "CTR policy",
      "CTR filings",
      "Aggregation records",
      "Structuring detection alerts",
      "Record retention documentation",
    ],
  },
  {
    id: "fincen-008",
    name: "Travel Rule Compliance",
    description:
      "Implement FinCEN Travel Rule requirements for virtual currency transfers of $3,000+",
    category: "technical",
    priority: "high",
    framework: "FinCEN",
    domain: "Travel Rule",
    implementationGuidance:
      "1. Collect originator information (name, address, account number). 2. Collect beneficiary information. 3. Transmit information with transfer. 4. Retain records for 5 years. 5. Integrate with Travel Rule solution provider. 6. Implement verification procedures.",
    testingProcedure:
      "Test Travel Rule data collection and transmission. Review counterparty verification.",
    evidenceRequired: [
      "Travel Rule policy",
      "Data transmission records",
      "Originator/beneficiary information",
      "Solution provider integration",
      "Verification procedures",
    ],
  },
  {
    id: "fincen-009",
    name: "OFAC Sanctions Screening",
    description:
      "Screen customers and transactions against OFAC Specially Designated Nationals (SDN) list and other sanctions programs",
    category: "technical",
    priority: "critical",
    framework: "FinCEN",
    domain: "Sanctions",
    implementationGuidance:
      "1. Screen all customers at onboarding. 2. Screen transactions in real-time. 3. Update SDN list within 24 hours of updates. 4. Implement fuzzy matching for name screening. 5. Establish hit investigation procedures. 6. Block confirmed matches and file reports.",
    testingProcedure:
      "Test sanctions screening effectiveness with test scenarios. Review hit investigation records.",
    evidenceRequired: [
      "Sanctions screening policy",
      "Screening system documentation",
      "Hit investigation logs",
      "SDN list update records",
      "Blocked transaction reports",
    ],
  },
  {
    id: "fincen-010",
    name: "Transaction Monitoring System",
    description:
      "Implement automated transaction monitoring system to detect suspicious virtual currency activity",
    category: "technical",
    priority: "critical",
    framework: "FinCEN",
    domain: "Transaction Monitoring",
    implementationGuidance:
      "1. Deploy rules-based monitoring system. 2. Implement typology-based detection rules. 3. Tune rules to minimize false positives. 4. Establish alert investigation workflow. 5. Conduct model validation. 6. Document rule rationale and parameters.",
    testingProcedure:
      "Review monitoring rule effectiveness and alert disposition. Test rule coverage against typologies.",
    evidenceRequired: [
      "Monitoring policy",
      "Rule documentation",
      "Alert investigation records",
      "Model validation report",
      "Tuning analysis",
    ],
  },
  {
    id: "fincen-011",
    name: "Recordkeeping Requirements",
    description: "Maintain required records per 31 CFR 1010.410 for virtual currency transactions",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Recordkeeping",
    implementationGuidance:
      "1. Retain transaction records for 5 years. 2. Maintain customer identification records. 3. Preserve SAR supporting documentation. 4. Store records in retrievable format. 5. Implement record destruction procedures. 6. Document record categories and retention periods.",
    testingProcedure:
      "Review record retention compliance and retrieval capabilities. Test record destruction procedures.",
    evidenceRequired: [
      "Recordkeeping policy",
      "Record inventory",
      "Retention schedule",
      "Retrieval test results",
      "Destruction logs",
    ],
  },
  {
    id: "fincen-012",
    name: "Independent AML Testing",
    description: "Conduct independent testing of AML program at least annually",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Independent Testing",
    implementationGuidance:
      "1. Engage qualified independent tester. 2. Conduct risk-based testing scope. 3. Test all AML program elements. 4. Document findings and recommendations. 5. Track remediation of findings. 6. Report to senior management/board.",
    testingProcedure:
      "Review independent test reports and finding remediation. Verify tester independence.",
    evidenceRequired: [
      "Independent testing report",
      "Tester qualifications",
      "Finding remediation tracking",
      "Management reporting",
      "Engagement letter",
    ],
  },
  {
    id: "fincen-013",
    name: "AML Training Program",
    description: "Implement comprehensive AML training program for all relevant personnel",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Training",
    implementationGuidance:
      "1. Develop role-based training curriculum. 2. Train new employees within 30 days. 3. Conduct annual refresher training. 4. Include virtual currency typologies. 5. Test training comprehension. 6. Maintain training records.",
    testingProcedure:
      "Review training completion records and comprehension testing. Verify curriculum adequacy.",
    evidenceRequired: [
      "Training curriculum",
      "Completion records",
      "Comprehension test results",
      "Training materials",
      "New hire training confirmation",
    ],
  },
  {
    id: "fincen-014",
    name: "Risk Assessment",
    description:
      "Conduct and document BSA/AML risk assessment for virtual currency products and services",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Risk Assessment",
    implementationGuidance:
      "1. Identify inherent risks by category (customer, product, geography, transaction). 2. Assess control effectiveness. 3. Determine residual risk ratings. 4. Update assessment annually or for material changes. 5. Present to board/senior management. 6. Use to inform AML program.",
    testingProcedure:
      "Review risk assessment methodology and ratings. Verify annual update completion.",
    evidenceRequired: [
      "Risk assessment document",
      "Methodology documentation",
      "Board/management presentation",
      "Control effectiveness analysis",
      "Update history",
    ],
  },
  {
    id: "fincen-015",
    name: "Unhosted Wallet Due Diligence",
    description:
      "Implement procedures for transactions with unhosted (self-hosted) virtual currency wallets",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Unhosted Wallets",
    implementationGuidance:
      "1. Identify transactions involving unhosted wallets. 2. Collect counterparty information where possible. 3. Conduct blockchain analytics on unhosted addresses. 4. Apply enhanced monitoring for unhosted wallet transactions. 5. Document risk acceptance. 6. Implement transaction limits if warranted.",
    testingProcedure:
      "Review unhosted wallet identification and due diligence procedures. Test blockchain analytics usage.",
    evidenceRequired: [
      "Unhosted wallet policy",
      "Due diligence records",
      "Blockchain analytics reports",
      "Risk acceptance documentation",
      "Transaction monitoring records",
    ],
  },
  {
    id: "fincen-016",
    name: "Blockchain Analytics Integration",
    description: "Deploy blockchain analytics tools for transaction screening and investigation",
    category: "technical",
    priority: "high",
    framework: "FinCEN",
    domain: "Blockchain Analytics",
    implementationGuidance:
      "1. Integrate blockchain analytics provider. 2. Screen deposits for illicit fund exposure. 3. Screen withdrawals to high-risk addresses. 4. Use analytics for SAR investigations. 5. Establish risk thresholds for exposure. 6. Maintain analytics investigation records.",
    testingProcedure:
      "Test blockchain analytics screening effectiveness. Review investigation usage.",
    evidenceRequired: [
      "Analytics provider agreement",
      "Screening configuration",
      "Risk threshold documentation",
      "Investigation records",
      "Alert logs",
    ],
  },
  {
    id: "fincen-017",
    name: "Mixer/Tumbler Detection",
    description:
      "Implement controls to detect and respond to transactions involving virtual currency mixing services",
    category: "technical",
    priority: "high",
    framework: "FinCEN",
    domain: "Illicit Activity Detection",
    implementationGuidance:
      "1. Configure analytics to detect mixer exposure. 2. Establish mixer exposure thresholds. 3. Investigate transactions with mixer connections. 4. File SARs for significant mixer activity. 5. Consider account restrictions for heavy mixer usage. 6. Document policy rationale.",
    testingProcedure:
      "Test mixer detection capabilities. Review investigation and SAR filing records.",
    evidenceRequired: [
      "Mixer detection policy",
      "Analytics configuration",
      "Investigation records",
      "SAR filings",
      "Account restriction documentation",
    ],
  },
  {
    id: "fincen-018",
    name: "Ransomware Transaction Handling",
    description:
      "Implement procedures for identifying and reporting ransomware-related virtual currency transactions",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "Ransomware",
    implementationGuidance:
      "1. Monitor for known ransomware addresses. 2. Implement rapid SAR filing for ransomware transactions. 3. Coordinate with law enforcement when appropriate. 4. Train staff on ransomware indicators. 5. Consider OFAC implications. 6. Document ransomware response procedures.",
    testingProcedure:
      "Review ransomware detection and reporting procedures. Test coordination processes.",
    evidenceRequired: [
      "Ransomware policy",
      "Known address watchlist",
      "SAR filings",
      "Law enforcement coordination records",
      "Training materials",
    ],
  },
  {
    id: "fincen-019",
    name: "Geographic Risk Management",
    description:
      "Implement controls for virtual currency transactions involving high-risk jurisdictions",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Geographic Risk",
    implementationGuidance:
      "1. Maintain list of high-risk jurisdictions. 2. Apply EDD for high-risk jurisdiction customers. 3. Monitor transactions to/from high-risk countries. 4. Consider prohibitions on highest-risk jurisdictions. 5. Update list based on FATF/FinCEN guidance. 6. Document risk-based approach.",
    testingProcedure:
      "Review geographic risk controls and EDD procedures. Verify jurisdiction list updates.",
    evidenceRequired: [
      "Geographic risk policy",
      "High-risk jurisdiction list",
      "EDD records",
      "Transaction monitoring rules",
      "Prohibition documentation",
    ],
  },
  {
    id: "fincen-020",
    name: "Correspondent Account Due Diligence",
    description:
      "Implement due diligence for virtual currency business correspondent relationships",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Correspondent Banking",
    implementationGuidance:
      "1. Conduct due diligence on VASP counterparties. 2. Obtain AML program certification. 3. Verify licensing status. 4. Assess counterparty risk. 5. Implement ongoing monitoring. 6. Establish contractual AML obligations.",
    testingProcedure:
      "Review correspondent due diligence files. Verify certification and ongoing monitoring.",
    evidenceRequired: [
      "Correspondent due diligence policy",
      "Counterparty files",
      "AML certifications",
      "Licensing verification",
      "Monitoring records",
    ],
  },
  {
    id: "fincen-021",
    name: "FinCEN 314(a) Information Sharing",
    description:
      "Participate in FinCEN 314(a) information sharing program for law enforcement requests",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Information Sharing",
    implementationGuidance:
      "1. Register for 314(a) program. 2. Designate 314(a) contact. 3. Respond to requests within 14 days. 4. Maintain confidentiality of requests. 5. Document search procedures. 6. Report positive matches to FinCEN.",
    testingProcedure:
      "Review 314(a) response procedures and timeliness. Verify confidentiality controls.",
    evidenceRequired: [
      "314(a) registration",
      "Contact designation",
      "Response records",
      "Search procedures",
      "Confidentiality acknowledgments",
    ],
  },
  {
    id: "fincen-022",
    name: "FinCEN 314(b) Voluntary Sharing",
    description:
      "Participate in FinCEN 314(b) voluntary information sharing with other financial institutions",
    category: "organizational",
    priority: "medium",
    framework: "FinCEN",
    domain: "Information Sharing",
    implementationGuidance:
      "1. File annual 314(b) registration. 2. Establish sharing protocols with counterparties. 3. Maintain sharing request records. 4. Ensure safe harbor compliance. 5. Document information received and actions taken. 6. Train staff on 314(b) procedures.",
    testingProcedure:
      "Review 314(b) registration and sharing records. Verify safe harbor compliance.",
    evidenceRequired: [
      "314(b) registration",
      "Sharing protocols",
      "Request/response records",
      "Safe harbor documentation",
      "Training records",
    ],
  },
  {
    id: "fincen-023",
    name: "Cryptocurrency ATM/Kiosk Compliance",
    description: "Implement specific AML controls for cryptocurrency ATM and kiosk operations",
    category: "technical",
    priority: "high",
    framework: "FinCEN",
    domain: "Cryptocurrency ATMs",
    implementationGuidance:
      "1. Implement CIP at kiosk level. 2. Set transaction limits with enhanced verification thresholds. 3. Conduct CTR aggregation across kiosk network. 4. Implement biometric verification where required. 5. Maintain transaction monitoring. 6. Post required FinCEN disclosures.",
    testingProcedure:
      "Test kiosk CIP and verification procedures. Review aggregation and monitoring.",
    evidenceRequired: [
      "Kiosk compliance policy",
      "CIP procedures",
      "Transaction limits",
      "CTR aggregation records",
      "Disclosure postings",
    ],
  },
  {
    id: "fincen-024",
    name: "Third-Party Payment Processor Oversight",
    description:
      "Implement oversight procedures for third-party payment processors used in virtual currency operations",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Third-Party Risk",
    implementationGuidance:
      "1. Conduct due diligence on payment processors. 2. Obtain AML compliance certifications. 3. Include AML contractual requirements. 4. Monitor processor transaction activity. 5. Conduct periodic reviews. 6. Document oversight procedures.",
    testingProcedure:
      "Review processor due diligence and monitoring. Verify contractual compliance.",
    evidenceRequired: [
      "Processor due diligence files",
      "AML certifications",
      "Contracts with AML provisions",
      "Monitoring records",
      "Periodic review reports",
    ],
  },
  {
    id: "fincen-025",
    name: "Regulatory Examination Readiness",
    description:
      "Maintain readiness for FinCEN/IRS examinations of virtual currency MSB operations",
    category: "organizational",
    priority: "high",
    framework: "FinCEN",
    domain: "Examination Readiness",
    implementationGuidance:
      "1. Maintain organized AML documentation. 2. Prepare examination response team. 3. Develop examination preparation checklist. 4. Conduct mock examinations. 5. Address prior examination findings. 6. Maintain examiner communication protocols.",
    testingProcedure:
      "Review examination readiness documentation. Verify prior finding remediation.",
    evidenceRequired: [
      "Examination preparation checklist",
      "Prior examination findings",
      "Remediation tracking",
      "Mock examination results",
      "Documentation inventory",
    ],
  },
  {
    id: "fincen-026",
    name: "Travel Rule Implementation",
    description:
      "Implement FATF Travel Rule requirements for virtual asset transfers exceeding $3,000 threshold",
    category: "technical",
    priority: "critical",
    framework: "FinCEN",
    domain: "Travel Rule",
    implementationGuidance:
      "1. Implement originator information collection. 2. Collect beneficiary information. 3. Transmit required data with transfers. 4. Implement counterparty VASP verification. 5. Store travel rule data for 5 years. 6. Use compliant messaging protocols (TRISA, OpenVASP).",
    testingProcedure:
      "Test travel rule data transmission. Verify counterparty verification procedures.",
    evidenceRequired: [
      "Travel rule policy",
      "Data transmission logs",
      "Counterparty verification records",
      "Protocol documentation",
      "Retention records",
    ],
  },
  {
    id: "fincen-027",
    name: "Enhanced Due Diligence for High-Risk",
    description:
      "Implement enhanced due diligence procedures for high-risk customers, jurisdictions, and products",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "Enhanced CDD",
    implementationGuidance:
      "1. Define high-risk categories (PEPs, high-risk jurisdictions). 2. Implement enhanced verification for high-risk customers. 3. Conduct source of funds verification. 4. Implement ongoing enhanced monitoring. 5. Require senior management approval. 6. Document EDD rationale.",
    testingProcedure:
      "Review EDD procedures and high-risk customer files. Verify management approvals.",
    evidenceRequired: [
      "EDD policy",
      "High-risk customer files",
      "Source of funds documentation",
      "Management approvals",
      "Enhanced monitoring records",
    ],
  },
  {
    id: "fincen-028",
    name: "Beneficial Ownership CDD Requirements",
    description: "Implement beneficial ownership collection and verification per FinCEN CDD Rule",
    category: "organizational",
    priority: "critical",
    framework: "FinCEN",
    domain: "Beneficial Ownership",
    implementationGuidance:
      "1. Collect beneficial ownership for legal entities (25%+ owners). 2. Verify beneficial owner identities. 3. Update beneficial ownership information. 4. Document control person identification. 5. Screen beneficial owners. 6. Maintain beneficial ownership records.",
    testingProcedure: "Review beneficial ownership collection. Verify verification and screening.",
    evidenceRequired: [
      "Beneficial ownership forms",
      "Identity verification",
      "Screening records",
      "Update procedures",
      "Certification forms",
    ],
  },
  {
    id: "fincen-029",
    name: "Unhosted Wallet Transaction Monitoring",
    description:
      "Implement enhanced monitoring and reporting for transactions involving unhosted/self-hosted wallets",
    category: "technical",
    priority: "high",
    framework: "FinCEN",
    domain: "Unhosted Wallets",
    implementationGuidance:
      "1. Identify unhosted wallet transactions. 2. Apply enhanced scrutiny to unhosted wallet transfers. 3. Collect counterparty information where possible. 4. Implement ownership attestation procedures. 5. Flag high-value unhosted transfers for review. 6. Document unhosted wallet risk assessment.",
    testingProcedure:
      "Review unhosted wallet identification and monitoring. Verify risk assessment documentation.",
    evidenceRequired: [
      "Unhosted wallet policy",
      "Transaction monitoring rules",
      "Ownership attestations",
      "Risk assessments",
      "Review documentation",
    ],
  },
  {
    id: "fincen-030",
    name: "DeFi and Anonymizing Service Monitoring",
    description:
      "Implement controls for transactions involving DeFi protocols and anonymizing services (mixers, tumblers)",
    category: "technical",
    priority: "critical",
    framework: "FinCEN",
    domain: "DeFi/Mixers",
    implementationGuidance:
      "1. Identify mixer/tumbler transaction patterns. 2. Flag sanctioned mixing services. 3. Monitor DeFi protocol interactions. 4. Implement blockchain analytics for source tracing. 5. File SARs for suspicious mixing activity. 6. Document risk-based approach to DeFi.",
    testingProcedure: "Test mixer detection and DeFi monitoring. Review SAR filing decisions.",
    evidenceRequired: [
      "Mixer detection rules",
      "Blockchain analytics reports",
      "DeFi monitoring procedures",
      "SAR filings",
      "Risk assessment documentation",
    ],
  },
];

// ============================================
// CFTC (Commodity Futures Trading Commission)
// Crypto Derivatives Compliance - 25 Controls
// ============================================

export const CFTC_CONTROLS: ComplianceControl[] = [
  {
    id: "cftc-001",
    name: "DCM Registration Requirements",
    description:
      "Register as a Designated Contract Market (DCM) with CFTC if listing cryptocurrency futures or options contracts",
    category: "legal",
    priority: "critical",
    framework: "CFTC",
    domain: "Exchange Registration",
    implementationGuidance:
      "1. File DCM application with CFTC. 2. Demonstrate compliance with core principles. 3. Establish self-regulatory organization structure. 4. Implement trade surveillance systems. 5. Develop product listing procedures. 6. Maintain ongoing compliance reporting.",
    testingProcedure:
      "Review DCM registration and core principle compliance. Verify surveillance capabilities.",
    evidenceRequired: [
      "DCM registration",
      "Core principle compliance documentation",
      "Surveillance system records",
      "Product listing procedures",
      "Compliance reports",
    ],
  },
  {
    id: "cftc-002",
    name: "FCM Registration and Compliance",
    description:
      "Register as a Futures Commission Merchant (FCM) and comply with requirements for cryptocurrency derivatives",
    category: "legal",
    priority: "critical",
    framework: "CFTC",
    domain: "FCM Requirements",
    implementationGuidance:
      "1. File Form 7-R with NFA. 2. Maintain minimum adjusted net capital. 3. Segregate customer funds per CFTC regulations. 4. File daily/monthly financial reports. 5. Implement risk management procedures. 6. Register principals and associated persons.",
    testingProcedure: "Verify FCM registration and capital requirements. Review fund segregation.",
    evidenceRequired: [
      "Form 7-R registration",
      "Capital computations",
      "Segregation records",
      "Financial reports",
      "Principal registrations",
    ],
  },
  {
    id: "cftc-003",
    name: "Swap Dealer Registration",
    description:
      "Register as a Swap Dealer if engaging in cryptocurrency swap dealing activity exceeding de minimis thresholds",
    category: "legal",
    priority: "critical",
    framework: "CFTC",
    domain: "Swap Dealer",
    implementationGuidance:
      "1. Monitor aggregate gross notional for dealer threshold. 2. File swap dealer application if threshold exceeded. 3. Implement business conduct standards. 4. Establish margin requirements. 5. Comply with capital requirements. 6. Implement documentation requirements.",
    testingProcedure:
      "Review notional calculations and registration status. Verify business conduct compliance.",
    evidenceRequired: [
      "Notional tracking",
      "Swap dealer registration",
      "Business conduct policies",
      "Margin documentation",
      "Capital calculations",
    ],
  },
  {
    id: "cftc-004",
    name: "CPO/CTA Registration",
    description:
      "Register as Commodity Pool Operator (CPO) or Commodity Trading Advisor (CTA) for cryptocurrency derivative funds",
    category: "legal",
    priority: "high",
    framework: "CFTC",
    domain: "Fund Registration",
    implementationGuidance:
      "1. File Form 7-R for CPO/CTA registration. 2. Register associated persons. 3. Provide disclosure documents. 4. Maintain books and records. 5. File periodic reports with NFA. 6. Comply with ethics training requirements.",
    testingProcedure:
      "Verify CPO/CTA registration and disclosure document delivery. Review books and records.",
    evidenceRequired: [
      "CPO/CTA registration",
      "Disclosure documents",
      "AP registrations",
      "Books and records",
      "NFA filings",
    ],
  },
  {
    id: "cftc-005",
    name: "Customer Fund Segregation",
    description:
      "Segregate customer funds for cryptocurrency derivatives per CFTC Part 1, 22, and 30 requirements",
    category: "technical",
    priority: "critical",
    framework: "CFTC",
    domain: "Customer Protection",
    implementationGuidance:
      "1. Maintain customer funds in designated accounts. 2. Calculate daily segregation requirements. 3. File daily segregation statements. 4. Obtain customer acknowledgment letters from depositories. 5. Never use customer funds for proprietary purposes. 6. Conduct monthly reconciliations.",
    testingProcedure:
      "Review segregation calculations and depository acknowledgments. Verify daily statements.",
    evidenceRequired: [
      "Segregation calculations",
      "Daily statements",
      "Depository acknowledgment letters",
      "Reconciliation records",
      "Proprietary fund separation",
    ],
  },
  {
    id: "cftc-006",
    name: "Position Limits Compliance",
    description: "Comply with CFTC position limits for cryptocurrency derivatives contracts",
    category: "technical",
    priority: "high",
    framework: "CFTC",
    domain: "Position Limits",
    implementationGuidance:
      "1. Implement position limit monitoring. 2. Aggregate positions across accounts. 3. File large trader reports (Form 102). 4. Implement exemption procedures if applicable. 5. Monitor for limit violations. 6. Report violations to compliance.",
    testingProcedure:
      "Review position limit monitoring and aggregation procedures. Verify reporting compliance.",
    evidenceRequired: [
      "Position monitoring system",
      "Large trader reports",
      "Aggregation documentation",
      "Exemption applications",
      "Violation records",
    ],
  },
  {
    id: "cftc-007",
    name: "Large Trader Reporting",
    description: "File required large trader reports for cryptocurrency derivatives positions",
    category: "organizational",
    priority: "high",
    framework: "CFTC",
    domain: "Reporting",
    implementationGuidance:
      "1. Monitor positions against reportable levels. 2. File Form 40 ownership statements. 3. File Form 102 identification reports. 4. Submit daily 102 position reports. 5. Maintain trader identification records. 6. Update reports for changes.",
    testingProcedure:
      "Review large trader report filing timeliness and accuracy. Verify ownership statements.",
    evidenceRequired: [
      "Form 40 filings",
      "Form 102 reports",
      "Position data",
      "Trader identification records",
      "Amendment filings",
    ],
  },
  {
    id: "cftc-008",
    name: "Trade Execution Requirements",
    description:
      "Comply with trade execution and documentation requirements for cryptocurrency swaps",
    category: "technical",
    priority: "high",
    framework: "CFTC",
    domain: "Trade Execution",
    implementationGuidance:
      "1. Execute swaps on SEF or DCM when required. 2. Document pre-trade negotiations. 3. Confirm trades timely. 4. Maintain execution audit trail. 5. Report trades to SDR. 6. Implement best execution procedures.",
    testingProcedure:
      "Review trade execution compliance and SDR reporting. Verify documentation completeness.",
    evidenceRequired: [
      "Trade execution records",
      "SEF/DCM confirmations",
      "SDR reports",
      "Pre-trade documentation",
      "Audit trail",
    ],
  },
  {
    id: "cftc-009",
    name: "Swap Data Reporting",
    description:
      "Report cryptocurrency swap transactions to Swap Data Repositories (SDR) per CFTC Part 45",
    category: "technical",
    priority: "critical",
    framework: "CFTC",
    domain: "Data Reporting",
    implementationGuidance:
      "1. Register with appropriate SDR. 2. Report creation data timely. 3. Report continuation data for lifecycle events. 4. Obtain Legal Entity Identifiers (LEI). 5. Implement data validation. 6. Maintain reporting records.",
    testingProcedure: "Review SDR reporting timeliness and accuracy. Verify LEI maintenance.",
    evidenceRequired: [
      "SDR registration",
      "Reporting records",
      "LEI documentation",
      "Data validation reports",
      "Error correction logs",
    ],
  },
  {
    id: "cftc-010",
    name: "Clearing Requirements",
    description:
      "Comply with mandatory clearing requirements for cryptocurrency derivatives when applicable",
    category: "technical",
    priority: "high",
    framework: "CFTC",
    domain: "Clearing",
    implementationGuidance:
      "1. Determine clearing requirements for products. 2. Submit trades to DCO for clearing. 3. Post initial and variation margin. 4. Monitor clearing member capacity. 5. Implement exception procedures. 6. Maintain clearing records.",
    testingProcedure:
      "Review clearing compliance and margin posting. Verify exception documentation.",
    evidenceRequired: [
      "Clearing determination",
      "Margin records",
      "DCO confirmations",
      "Exception documentation",
      "Clearing member agreements",
    ],
  },
  {
    id: "cftc-011",
    name: "Margin Requirements for Uncleared Swaps",
    description: "Comply with margin requirements for uncleared cryptocurrency swaps",
    category: "technical",
    priority: "high",
    framework: "CFTC",
    domain: "Margin",
    implementationGuidance:
      "1. Calculate initial and variation margin. 2. Exchange margin with counterparties. 3. Use approved collateral types. 4. Implement margin dispute resolution. 5. Maintain margin documentation. 6. Conduct daily margin monitoring.",
    testingProcedure:
      "Review margin calculations and exchange procedures. Verify dispute resolution.",
    evidenceRequired: [
      "Margin calculations",
      "Collateral records",
      "CSA documentation",
      "Dispute resolution records",
      "Daily monitoring reports",
    ],
  },
  {
    id: "cftc-012",
    name: "Risk Management Program",
    description:
      "Implement comprehensive risk management program for cryptocurrency derivatives activities",
    category: "organizational",
    priority: "critical",
    framework: "CFTC",
    domain: "Risk Management",
    implementationGuidance:
      "1. Establish written risk management policies. 2. Implement position limits and monitoring. 3. Conduct stress testing. 4. Monitor credit risk exposure. 5. Report to senior management/board. 6. Conduct periodic program reviews.",
    testingProcedure:
      "Review risk management policies and stress testing results. Verify reporting to management.",
    evidenceRequired: [
      "Risk management policy",
      "Position limit procedures",
      "Stress test results",
      "Management reports",
      "Program review documentation",
    ],
  },
  {
    id: "cftc-013",
    name: "Market Surveillance and Manipulation Prevention",
    description:
      "Implement market surveillance to detect and prevent manipulation in cryptocurrency derivatives",
    category: "technical",
    priority: "critical",
    framework: "CFTC",
    domain: "Market Surveillance",
    implementationGuidance:
      "1. Deploy trade surveillance systems. 2. Monitor for manipulation patterns. 3. Detect wash trading and spoofing. 4. Investigate surveillance alerts. 5. Report potential violations to CFTC. 6. Maintain surveillance records.",
    testingProcedure:
      "Review surveillance system coverage and alert investigation. Verify regulatory reporting.",
    evidenceRequired: [
      "Surveillance system documentation",
      "Alert investigation records",
      "Regulatory reports",
      "Manipulation detection rules",
      "Investigation outcomes",
    ],
  },
  {
    id: "cftc-014",
    name: "Recordkeeping Requirements",
    description:
      "Maintain required books and records for cryptocurrency derivatives per CFTC Part 1.31",
    category: "organizational",
    priority: "high",
    framework: "CFTC",
    domain: "Recordkeeping",
    implementationGuidance:
      "1. Maintain all required records. 2. Store records in accessible format. 3. Retain records for required periods (5+ years). 4. Implement record production procedures. 5. Preserve electronic communications. 6. Conduct periodic record audits.",
    testingProcedure: "Review record retention and accessibility. Verify production capability.",
    evidenceRequired: [
      "Record retention policy",
      "Record inventory",
      "Storage system documentation",
      "Production test results",
      "Communication archives",
    ],
  },
  {
    id: "cftc-015",
    name: "Business Conduct Standards",
    description: "Comply with business conduct standards for cryptocurrency swap dealing",
    category: "organizational",
    priority: "high",
    framework: "CFTC",
    domain: "Business Conduct",
    implementationGuidance:
      "1. Verify counterparty eligibility. 2. Provide required disclosures. 3. Implement fair dealing practices. 4. Document material economic terms. 5. Obtain daily mark values. 6. Maintain communication records.",
    testingProcedure:
      "Review business conduct policies and disclosure procedures. Verify counterparty verification.",
    evidenceRequired: [
      "Business conduct policies",
      "Disclosure documentation",
      "Counterparty verification",
      "Daily marks",
      "Communication records",
    ],
  },
  {
    id: "cftc-016",
    name: "Chief Compliance Officer Requirements",
    description:
      "Designate Chief Compliance Officer and establish compliance program for cryptocurrency derivatives",
    category: "organizational",
    priority: "high",
    framework: "CFTC",
    domain: "Compliance Program",
    implementationGuidance:
      "1. Designate qualified CCO. 2. File annual compliance report. 3. Establish written compliance policies. 4. Conduct compliance reviews. 5. Report to board of directors. 6. Maintain CCO independence.",
    testingProcedure:
      "Review CCO designation and annual compliance reports. Verify program adequacy.",
    evidenceRequired: [
      "CCO designation",
      "Annual compliance reports",
      "Compliance policies",
      "Board reports",
      "Review documentation",
    ],
  },
  {
    id: "cftc-017",
    name: "Retail Commodity Transaction Requirements",
    description: "Comply with requirements for retail cryptocurrency transactions under the CEA",
    category: "legal",
    priority: "high",
    framework: "CFTC",
    domain: "Retail Transactions",
    implementationGuidance:
      "1. Determine if transactions qualify as retail commodity transactions. 2. Implement actual delivery procedures within 28 days. 3. Apply leverage restrictions. 4. Provide required disclosures. 5. Register appropriately. 6. Document transaction structure.",
    testingProcedure:
      "Review retail transaction structure and delivery compliance. Verify disclosures.",
    evidenceRequired: [
      "Transaction analysis",
      "Delivery documentation",
      "Leverage controls",
      "Retail disclosures",
      "Registration documentation",
    ],
  },
  {
    id: "cftc-018",
    name: "Anti-Fraud and Manipulation Compliance",
    description:
      "Implement controls to comply with CFTC anti-fraud and anti-manipulation rules for crypto derivatives",
    category: "organizational",
    priority: "critical",
    framework: "CFTC",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Establish anti-fraud policies. 2. Implement material disclosure procedures. 3. Prohibit wash trading and spoofing. 4. Train personnel on prohibited conduct. 5. Monitor for violations. 6. Report potential violations.",
    testingProcedure:
      "Review anti-fraud policies and training. Verify monitoring and reporting procedures.",
    evidenceRequired: [
      "Anti-fraud policy",
      "Training records",
      "Monitoring procedures",
      "Violation reports",
      "Disclosure procedures",
    ],
  },
  {
    id: "cftc-019",
    name: "Cybersecurity and System Safeguards",
    description:
      "Implement system safeguards for cryptocurrency derivatives platforms per CFTC requirements",
    category: "technical",
    priority: "critical",
    framework: "CFTC",
    domain: "System Safeguards",
    implementationGuidance:
      "1. Conduct risk analysis for systems. 2. Implement access controls. 3. Deploy intrusion detection. 4. Establish incident response procedures. 5. Conduct penetration testing. 6. Maintain business continuity plans.",
    testingProcedure:
      "Review system safeguard controls and testing results. Verify incident response capabilities.",
    evidenceRequired: [
      "System risk analysis",
      "Access control documentation",
      "Penetration test results",
      "Incident response plan",
      "BCP documentation",
    ],
  },
  {
    id: "cftc-020",
    name: "Product Listing and Certification",
    description:
      "Comply with product listing and certification requirements for new cryptocurrency derivatives",
    category: "legal",
    priority: "high",
    framework: "CFTC",
    domain: "Product Listing",
    implementationGuidance:
      "1. Conduct product review for CEA compliance. 2. Prepare product certification or approval filing. 3. Submit to CFTC with required documentation. 4. Implement surveillance procedures for new products. 5. Establish position limits. 6. Provide product disclosures.",
    testingProcedure:
      "Review product certification filings and surveillance procedures. Verify position limits.",
    evidenceRequired: [
      "Product certification",
      "CFTC filings",
      "Surveillance procedures",
      "Position limits",
      "Product disclosures",
    ],
  },
  {
    id: "cftc-021",
    name: "Digital Commodity Classification",
    description:
      "Implement procedures to classify digital assets as commodities subject to CFTC jurisdiction",
    category: "organizational",
    priority: "critical",
    framework: "CFTC",
    domain: "Commodity Classification",
    implementationGuidance:
      "1. Analyze digital assets for commodity characteristics. 2. Document commodity vs security analysis. 3. Coordinate with SEC on jurisdictional issues. 4. Monitor regulatory guidance on classification. 5. Establish classification review committee. 6. Maintain classification documentation.",
    testingProcedure:
      "Review commodity classification analyses. Verify classification committee oversight.",
    evidenceRequired: [
      "Classification analysis",
      "Committee minutes",
      "Regulatory guidance tracking",
      "Jurisdictional memos",
      "Classification register",
    ],
  },
  {
    id: "cftc-022",
    name: "Retail Commodity Transaction Compliance",
    description:
      "Comply with CFTC requirements for retail commodity transactions in virtual currencies",
    category: "legal",
    priority: "high",
    framework: "CFTC",
    domain: "Retail Transactions",
    implementationGuidance:
      "1. Implement actual delivery requirements (28-day rule). 2. Document actual delivery verification. 3. Avoid retail margin trading violations. 4. Implement custody transfer procedures. 5. Document customer control of assets. 6. Maintain transaction records.",
    testingProcedure: "Review actual delivery compliance. Verify customer custody documentation.",
    evidenceRequired: [
      "Actual delivery policy",
      "Delivery verification records",
      "Custody transfer logs",
      "Customer control documentation",
      "Transaction records",
    ],
  },
  {
    id: "cftc-023",
    name: "DeFi Protocol Regulatory Compliance",
    description:
      "Assess and comply with CFTC requirements for decentralized finance protocol operations",
    category: "organizational",
    priority: "high",
    framework: "CFTC",
    domain: "DeFi Compliance",
    implementationGuidance:
      "1. Analyze DeFi protocols for CFTC jurisdiction. 2. Assess swap/derivative characteristics of DeFi products. 3. Document decentralization analysis. 4. Monitor CFTC enforcement actions in DeFi. 5. Implement controls for regulated activities. 6. Maintain protocol governance documentation.",
    testingProcedure: "Review DeFi jurisdictional analysis. Verify compliance controls.",
    evidenceRequired: [
      "DeFi analysis documents",
      "Product classification memos",
      "Decentralization assessment",
      "Enforcement monitoring",
      "Governance documentation",
    ],
  },
  {
    id: "cftc-024",
    name: "Virtual Currency Spot Market Oversight",
    description: "Comply with CFTC anti-manipulation authority over virtual currency spot markets",
    category: "technical",
    priority: "critical",
    framework: "CFTC",
    domain: "Spot Market",
    implementationGuidance:
      "1. Implement spot market surveillance. 2. Monitor for manipulation affecting derivatives. 3. Report suspicious spot market activity. 4. Coordinate with DCMs on surveillance. 5. Maintain spot market data. 6. Document surveillance methodology.",
    testingProcedure:
      "Review spot market surveillance and data sharing. Verify reporting procedures.",
    evidenceRequired: [
      "Surveillance procedures",
      "Manipulation reports",
      "DCM coordination records",
      "Market data logs",
      "Methodology documentation",
    ],
  },
  {
    id: "cftc-025",
    name: "Whistleblower and Enforcement Cooperation",
    description: "Implement procedures for CFTC whistleblower program and enforcement cooperation",
    category: "organizational",
    priority: "medium",
    framework: "CFTC",
    domain: "Enforcement",
    implementationGuidance:
      "1. Establish internal whistleblower procedures. 2. Train employees on CFTC whistleblower protections. 3. Implement anti-retaliation policies. 4. Develop enforcement response protocols. 5. Document voluntary cooperation procedures. 6. Maintain privileged investigation records.",
    testingProcedure:
      "Review whistleblower procedures and training. Verify anti-retaliation compliance.",
    evidenceRequired: [
      "Whistleblower policy",
      "Training records",
      "Anti-retaliation policy",
      "Enforcement response protocol",
      "Cooperation procedures",
    ],
  },
];

// ============================================
// OCC (Office of the Comptroller of Currency)
// Bank Crypto Custody Compliance - 25 Controls
// ============================================

export const OCC_CONTROLS: ComplianceControl[] = [
  {
    id: "occ-001",
    name: "Crypto-Asset Custody Authorization",
    description:
      "Obtain appropriate authorization for national bank or federal savings association crypto-asset custody activities per OCC Interpretive Letters",
    category: "legal",
    priority: "critical",
    framework: "OCC",
    domain: "Custody Authorization",
    implementationGuidance:
      "1. Review OCC Interpretive Letters 1170, 1172. 2. Conduct legal analysis of custody authority. 3. Notify OCC examiner-in-charge of custody plans. 4. Obtain required approvals. 5. Document authority basis. 6. Establish custody service parameters.",
    testingProcedure: "Review OCC notification and approval documentation. Verify authority basis.",
    evidenceRequired: [
      "OCC notification letter",
      "Legal authority analysis",
      "Examiner acknowledgment",
      "Board approval",
      "Service parameters documentation",
    ],
  },
  {
    id: "occ-002",
    name: "Risk Management Framework for Crypto",
    description:
      "Establish comprehensive risk management framework for cryptocurrency custody activities",
    category: "organizational",
    priority: "critical",
    framework: "OCC",
    domain: "Risk Management",
    implementationGuidance:
      "1. Identify crypto-specific risks. 2. Establish risk appetite and limits. 3. Implement three lines of defense. 4. Develop risk monitoring procedures. 5. Report to board regularly. 6. Update framework for emerging risks.",
    testingProcedure:
      "Review risk framework documentation and board reporting. Verify risk monitoring effectiveness.",
    evidenceRequired: [
      "Risk management framework",
      "Risk appetite statement",
      "Board reports",
      "Risk monitoring procedures",
      "Framework updates",
    ],
  },
  {
    id: "occ-003",
    name: "Private Key Security Controls",
    description: "Implement robust private key security controls for crypto-asset custody",
    category: "technical",
    priority: "critical",
    framework: "OCC",
    domain: "Key Management",
    implementationGuidance:
      "1. Implement hardware security modules (HSM). 2. Establish multi-signature requirements. 3. Implement key ceremony procedures. 4. Conduct regular key audits. 5. Establish key recovery procedures. 6. Implement access controls for key systems.",
    testingProcedure:
      "Review HSM implementation and key ceremony procedures. Verify access controls.",
    evidenceRequired: [
      "HSM documentation",
      "Multi-sig configuration",
      "Key ceremony records",
      "Key audit reports",
      "Access control logs",
    ],
  },
  {
    id: "occ-004",
    name: "Cold Storage Requirements",
    description: "Implement cold storage procedures for majority of crypto-assets in custody",
    category: "technical",
    priority: "critical",
    framework: "OCC",
    domain: "Cold Storage",
    implementationGuidance:
      "1. Maintain majority of assets in cold storage. 2. Implement air-gapped systems. 3. Establish cold storage access procedures. 4. Conduct regular cold storage audits. 5. Implement geographic distribution. 6. Document cold storage protocols.",
    testingProcedure:
      "Review cold storage procedures and audit results. Verify air-gapped implementation.",
    evidenceRequired: [
      "Cold storage policy",
      "Air-gap documentation",
      "Access procedures",
      "Audit reports",
      "Geographic distribution records",
    ],
  },
  {
    id: "occ-005",
    name: "Hot Wallet Controls",
    description:
      "Implement appropriate controls for hot wallet operations supporting crypto custody",
    category: "technical",
    priority: "high",
    framework: "OCC",
    domain: "Hot Wallet",
    implementationGuidance:
      "1. Limit hot wallet balances. 2. Implement automated replenishment. 3. Deploy real-time monitoring. 4. Establish withdrawal limits. 5. Implement velocity controls. 6. Conduct regular hot wallet reconciliation.",
    testingProcedure: "Review hot wallet limits and monitoring. Verify reconciliation procedures.",
    evidenceRequired: [
      "Hot wallet policy",
      "Balance limits",
      "Monitoring system documentation",
      "Velocity controls",
      "Reconciliation records",
    ],
  },
  {
    id: "occ-006",
    name: "Customer Asset Segregation",
    description: "Implement segregation of customer crypto-assets from bank proprietary holdings",
    category: "technical",
    priority: "critical",
    framework: "OCC",
    domain: "Asset Segregation",
    implementationGuidance:
      "1. Maintain separate wallets for customer vs proprietary. 2. Implement omnibus vs segregated account structures. 3. Document ownership records. 4. Conduct daily reconciliations. 5. Establish clear title documentation. 6. Implement bankruptcy-remote structures.",
    testingProcedure:
      "Review segregation controls and ownership documentation. Verify reconciliation accuracy.",
    evidenceRequired: [
      "Segregation policy",
      "Wallet structure documentation",
      "Ownership records",
      "Reconciliation reports",
      "Legal structure documentation",
    ],
  },
  {
    id: "occ-007",
    name: "Third-Party Risk Management",
    description: "Implement third-party risk management for crypto custody service providers",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Conduct due diligence on crypto vendors. 2. Assess vendor security controls. 3. Include contractual protections. 4. Conduct ongoing monitoring. 5. Establish contingency plans. 6. Report to board on critical vendors.",
    testingProcedure: "Review vendor due diligence and monitoring. Verify contractual protections.",
    evidenceRequired: [
      "Vendor due diligence files",
      "Security assessments",
      "Contracts",
      "Monitoring reports",
      "Board reports",
    ],
  },
  {
    id: "occ-008",
    name: "Business Continuity for Crypto Operations",
    description:
      "Establish business continuity and disaster recovery for crypto custody operations",
    category: "organizational",
    priority: "critical",
    framework: "OCC",
    domain: "Business Continuity",
    implementationGuidance:
      "1. Develop crypto-specific BCP. 2. Establish RTOs and RPOs. 3. Implement key recovery procedures. 4. Conduct annual DR testing. 5. Maintain backup custody arrangements. 6. Document succession procedures.",
    testingProcedure:
      "Review BCP documentation and DR test results. Verify key recovery capabilities.",
    evidenceRequired: [
      "BCP documentation",
      "RTO/RPO definitions",
      "DR test reports",
      "Key recovery procedures",
      "Backup custody agreements",
    ],
  },
  {
    id: "occ-009",
    name: "Cybersecurity for Crypto Systems",
    description: "Implement enhanced cybersecurity controls for cryptocurrency custody systems",
    category: "technical",
    priority: "critical",
    framework: "OCC",
    domain: "Cybersecurity",
    implementationGuidance:
      "1. Conduct crypto-specific threat assessment. 2. Implement defense-in-depth. 3. Deploy blockchain-specific monitoring. 4. Establish incident response procedures. 5. Conduct regular penetration testing. 6. Implement employee security training.",
    testingProcedure:
      "Review cybersecurity controls and testing results. Verify monitoring effectiveness.",
    evidenceRequired: [
      "Threat assessment",
      "Security architecture",
      "Monitoring documentation",
      "Incident response plan",
      "Penetration test reports",
    ],
  },
  {
    id: "occ-010",
    name: "Internal Audit of Crypto Activities",
    description: "Include crypto custody activities in internal audit scope and planning",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Internal Audit",
    implementationGuidance:
      "1. Include crypto in audit universe. 2. Assess crypto-specific risks. 3. Develop audit procedures for crypto. 4. Engage auditors with crypto expertise. 5. Report findings to audit committee. 6. Track finding remediation.",
    testingProcedure: "Review audit coverage and crypto expertise. Verify finding remediation.",
    evidenceRequired: [
      "Audit plan",
      "Crypto audit procedures",
      "Audit reports",
      "Auditor qualifications",
      "Remediation tracking",
    ],
  },
  {
    id: "occ-011",
    name: "Compliance with BSA/AML for Crypto",
    description: "Implement BSA/AML compliance program for cryptocurrency custody activities",
    category: "organizational",
    priority: "critical",
    framework: "OCC",
    domain: "BSA/AML",
    implementationGuidance:
      "1. Update BSA/AML program for crypto. 2. Implement CIP for crypto customers. 3. Deploy blockchain analytics. 4. Establish SAR procedures for crypto. 5. Train staff on crypto AML risks. 6. Include crypto in risk assessment.",
    testingProcedure: "Review BSA/AML program updates and training. Verify SAR procedures.",
    evidenceRequired: [
      "Updated BSA/AML program",
      "CIP procedures",
      "Blockchain analytics documentation",
      "SAR filing records",
      "Training records",
    ],
  },
  {
    id: "occ-012",
    name: "Consumer Compliance for Crypto Services",
    description:
      "Ensure compliance with consumer protection requirements for crypto custody services",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Develop clear fee disclosures. 2. Provide risk disclosures. 3. Implement complaint handling procedures. 4. Ensure fair lending compliance if applicable. 5. Comply with UDAP/UDAAP. 6. Document customer communications.",
    testingProcedure: "Review disclosures and complaint handling. Verify fair dealing practices.",
    evidenceRequired: [
      "Fee disclosures",
      "Risk disclosures",
      "Complaint logs",
      "Fair lending analysis",
      "UDAAP compliance documentation",
    ],
  },
  {
    id: "occ-013",
    name: "Stablecoin Reserve Verification",
    description:
      "Implement controls for verifying stablecoin reserves if providing custody for stablecoin issuers",
    category: "technical",
    priority: "high",
    framework: "OCC",
    domain: "Stablecoin Custody",
    implementationGuidance:
      "1. Verify reserve asset composition. 2. Conduct daily reserve attestations. 3. Implement reserve monitoring. 4. Ensure 1:1 backing verification. 5. Coordinate with independent auditors. 6. Document reserve policies.",
    testingProcedure:
      "Review reserve verification procedures and attestations. Verify backing ratios.",
    evidenceRequired: [
      "Reserve policy",
      "Daily attestations",
      "Reserve composition records",
      "Audit coordination records",
      "Monitoring reports",
    ],
  },
  {
    id: "occ-014",
    name: "Fork and Airdrop Handling",
    description:
      "Establish procedures for handling blockchain forks and airdrops for custody customers",
    category: "organizational",
    priority: "medium",
    framework: "OCC",
    domain: "Protocol Events",
    implementationGuidance:
      "1. Monitor for upcoming forks. 2. Establish customer communication procedures. 3. Develop fork claiming procedures. 4. Document airdrop policies. 5. Implement tax reporting for fork proceeds. 6. Maintain records of fork/airdrop handling.",
    testingProcedure:
      "Review fork handling procedures and customer communications. Verify documentation.",
    evidenceRequired: [
      "Fork handling policy",
      "Customer communications",
      "Fork claiming records",
      "Airdrop policy",
      "Tax reporting documentation",
    ],
  },
  {
    id: "occ-015",
    name: "Proof of Reserves",
    description: "Implement proof of reserves procedures to verify custody holdings",
    category: "technical",
    priority: "high",
    framework: "OCC",
    domain: "Reserve Verification",
    implementationGuidance:
      "1. Implement cryptographic proof of reserves. 2. Conduct regular PoR attestations. 3. Engage third-party auditors. 4. Publish PoR reports to customers. 5. Implement Merkle tree verification. 6. Document PoR methodology.",
    testingProcedure:
      "Review PoR methodology and attestation results. Verify third-party involvement.",
    evidenceRequired: [
      "PoR methodology",
      "Attestation reports",
      "Third-party audit reports",
      "Customer reports",
      "Technical documentation",
    ],
  },
  {
    id: "occ-016",
    name: "Capital and Liquidity for Crypto",
    description: "Maintain appropriate capital and liquidity for cryptocurrency custody activities",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Capital/Liquidity",
    implementationGuidance:
      "1. Assess capital requirements for crypto risk. 2. Include crypto in liquidity planning. 3. Conduct stress testing with crypto scenarios. 4. Monitor risk-weighted assets. 5. Report to OCC on capital adequacy. 6. Document capital allocation.",
    testingProcedure: "Review capital calculations and stress testing. Verify liquidity planning.",
    evidenceRequired: [
      "Capital analysis",
      "Liquidity plan",
      "Stress test results",
      "RWA calculations",
      "OCC reports",
    ],
  },
  {
    id: "occ-017",
    name: "Board Oversight of Crypto Activities",
    description:
      "Ensure adequate board and senior management oversight of crypto custody activities",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Governance",
    implementationGuidance:
      "1. Provide regular crypto briefings to board. 2. Establish board-approved crypto strategy. 3. Define risk appetite for crypto. 4. Implement escalation procedures. 5. Ensure board crypto competency. 6. Document board oversight activities.",
    testingProcedure: "Review board minutes and crypto reporting. Verify strategy approval.",
    evidenceRequired: [
      "Board minutes",
      "Crypto strategy",
      "Risk appetite statement",
      "Escalation procedures",
      "Director training records",
    ],
  },
  {
    id: "occ-018",
    name: "Insurance for Crypto Custody",
    description: "Obtain appropriate insurance coverage for cryptocurrency custody activities",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Insurance",
    implementationGuidance:
      "1. Assess crypto custody insurance needs. 2. Obtain crime/specie insurance. 3. Evaluate errors and omissions coverage. 4. Consider excess/umbrella coverage. 5. Review policy exclusions. 6. Document coverage gaps.",
    testingProcedure: "Review insurance policies and coverage adequacy. Verify claims procedures.",
    evidenceRequired: [
      "Insurance policies",
      "Coverage analysis",
      "Policy exclusion review",
      "Coverage gap documentation",
      "Claims procedures",
    ],
  },
  {
    id: "occ-019",
    name: "Smart Contract Risk Assessment",
    description: "Assess and manage risks associated with smart contracts in custody operations",
    category: "technical",
    priority: "high",
    framework: "OCC",
    domain: "Smart Contract Risk",
    implementationGuidance:
      "1. Conduct smart contract code reviews. 2. Assess protocol risks. 3. Monitor for smart contract vulnerabilities. 4. Establish interaction limitations. 5. Document approved protocols. 6. Implement smart contract monitoring.",
    testingProcedure:
      "Review smart contract assessments and approved protocols. Verify monitoring.",
    evidenceRequired: [
      "Code review reports",
      "Protocol risk assessments",
      "Vulnerability monitoring",
      "Approved protocol list",
      "Monitoring procedures",
    ],
  },
  {
    id: "occ-020",
    name: "Regulatory Reporting and Examination",
    description:
      "Establish procedures for regulatory reporting and examination readiness for crypto custody",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Regulatory Compliance",
    implementationGuidance:
      "1. Notify OCC of new crypto activities. 2. Maintain examination-ready documentation. 3. Develop examiner briefing materials. 4. Track MRA/MRIAs related to crypto. 5. Establish regulatory change monitoring. 6. Document compliance with OCC guidance.",
    testingProcedure:
      "Review regulatory notification and examination readiness. Verify MRA tracking.",
    evidenceRequired: [
      "OCC notifications",
      "Examination materials",
      "MRA tracking",
      "Regulatory change monitoring",
      "OCC guidance compliance",
    ],
  },
  {
    id: "occ-021",
    name: "Stablecoin Reserve Requirements",
    description:
      "Implement reserve requirements and attestation procedures for stablecoin custody and issuance",
    category: "organizational",
    priority: "critical",
    framework: "OCC",
    domain: "Stablecoin Reserves",
    implementationGuidance:
      "1. Maintain 1:1 reserve backing. 2. Hold reserves in high-quality liquid assets. 3. Conduct independent attestation monthly. 4. Implement reserve segregation. 5. Report reserve composition to regulators. 6. Establish reserve redemption procedures.",
    testingProcedure: "Review reserve attestation reports. Verify asset quality and segregation.",
    evidenceRequired: [
      "Reserve attestation",
      "Asset composition reports",
      "Segregation documentation",
      "Redemption procedures",
      "Regulatory reports",
    ],
  },
  {
    id: "occ-022",
    name: "Cryptocurrency Payment Activities",
    description:
      "Comply with OCC Interpretive Letter 1174 requirements for cryptocurrency payment activities",
    category: "legal",
    priority: "high",
    framework: "OCC",
    domain: "Payment Activities",
    implementationGuidance:
      "1. Review authority for payment activities. 2. Implement stablecoin payment processing. 3. Establish INVNs (Independent Node Verification Networks) participation. 4. Document payment activity risk management. 5. Maintain payment records. 6. Coordinate with OCC on new payment services.",
    testingProcedure:
      "Review payment activity authorization. Verify INVN participation documentation.",
    evidenceRequired: [
      "Authority documentation",
      "Payment processing records",
      "INVN participation",
      "Risk management documentation",
      "OCC coordination records",
    ],
  },
  {
    id: "occ-023",
    name: "Bank-Fintech Partnership Oversight",
    description:
      "Implement oversight procedures for bank partnerships with crypto fintech companies",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Fintech Partnerships",
    implementationGuidance:
      "1. Conduct fintech partner due diligence. 2. Establish contractual compliance requirements. 3. Implement ongoing monitoring. 4. Assess partner regulatory status. 5. Document Bank Service Company Act compliance. 6. Report material partnerships to OCC.",
    testingProcedure:
      "Review partner due diligence and monitoring. Verify regulatory status assessments.",
    evidenceRequired: [
      "Due diligence files",
      "Partnership contracts",
      "Monitoring records",
      "BSA compliance",
      "OCC notifications",
    ],
  },
  {
    id: "occ-024",
    name: "Crypto Asset Accounting Treatment",
    description:
      "Implement proper accounting treatment for crypto-asset custody activities per regulatory guidance",
    category: "organizational",
    priority: "high",
    framework: "OCC",
    domain: "Accounting",
    implementationGuidance:
      "1. Note: SAB 121 was modified by SAB 122 (issued February 2026) — qualified regulated entities may avoid balance sheet recognition of customer crypto assets if they meet specified conditions. 2. Assess whether your entity qualifies under SAB 122 exemption criteria. 3. If SAB 121 still applies, record crypto assets on balance sheet with corresponding safeguarding liability. 4. Establish fair value measurement procedures. 5. Document safeguarding liability. 6. Implement Call Report requirements. 7. Coordinate with external auditors on SAB 121/122 transition analysis.",
    testingProcedure:
      "Review SAB 121/SAB 122 applicability analysis. Confirm whether entity qualifies for SAB 122 exemption. Verify Call Report accuracy and auditor coordination.",
    evidenceRequired: [
      "SAB 121/SAB 122 applicability analysis",
      "Balance sheet documentation",
      "Fair value procedures",
      "Call Reports",
      "Auditor communications",
      "SAB 122 exemption assessment (if applicable)",
    ],
  },
  {
    id: "occ-025",
    name: "Climate Risk for Digital Asset Activities",
    description:
      "Assess and manage climate-related financial risks for digital asset and blockchain activities",
    category: "organizational",
    priority: "medium",
    framework: "OCC",
    domain: "Climate Risk",
    implementationGuidance:
      "1. Assess energy consumption of crypto activities. 2. Evaluate proof-of-work mining exposure. 3. Document environmental policy alignment. 4. Consider ESG implications. 5. Monitor regulatory climate guidance. 6. Report climate exposures as required.",
    testingProcedure:
      "Review climate risk assessments and ESG documentation. Verify energy consumption analysis.",
    evidenceRequired: [
      "Climate risk assessment",
      "Energy consumption analysis",
      "ESG policy",
      "Regulatory guidance tracking",
      "Risk reports",
    ],
  },
];

// ============================================
// NY BitLicense (NYDFS)
// New York Crypto Business License - 35 Controls
// ============================================

export const BITLICENSE_CONTROLS: ComplianceControl[] = [
  {
    id: "bitlic-001",
    name: "BitLicense Application and Approval",
    description:
      "Obtain BitLicense from NYDFS before engaging in Virtual Currency Business Activity in New York",
    category: "legal",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Licensing",
    implementationGuidance:
      "1. Prepare comprehensive BitLicense application. 2. Submit with $5,000 application fee. 3. Provide detailed business plan. 4. Demonstrate financial responsibility. 5. Pass NYDFS review process. 6. Obtain final license approval.",
    testingProcedure:
      "Verify BitLicense status and approval documentation. Review license conditions.",
    evidenceRequired: [
      "BitLicense application",
      "NYDFS approval letter",
      "License conditions",
      "Business plan submitted",
      "Financial responsibility documentation",
    ],
  },
  {
    id: "bitlic-002",
    name: "Compliance Officer Designation",
    description:
      "Designate qualified compliance officer responsible for regulatory compliance with 23 NYCRR 200",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Governance",
    implementationGuidance:
      "1. Designate qualified compliance officer. 2. Ensure officer has authority and resources. 3. Establish reporting lines to board. 4. Document officer qualifications. 5. Notify NYDFS of designation. 6. Establish succession planning.",
    testingProcedure:
      "Review compliance officer designation and qualifications. Verify NYDFS notification.",
    evidenceRequired: [
      "Compliance officer designation",
      "Qualifications documentation",
      "NYDFS notification",
      "Reporting structure",
      "Succession plan",
    ],
  },
  {
    id: "bitlic-003",
    name: "AML Program Requirements",
    description: "Implement comprehensive AML program meeting NYDFS 23 NYCRR 200.15 requirements",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "AML Program",
    implementationGuidance:
      "1. Develop written AML policies and procedures. 2. Designate BSA compliance officer. 3. Implement internal controls. 4. Conduct employee training. 5. Conduct independent AML audit. 6. File required reports (SAR, CTR).",
    testingProcedure:
      "Review AML program documentation and audit results. Verify filing compliance.",
    evidenceRequired: [
      "AML policy",
      "BSA officer designation",
      "Internal controls documentation",
      "Training records",
      "Independent audit report",
    ],
  },
  {
    id: "bitlic-004",
    name: "Cybersecurity Program",
    description: "Implement cybersecurity program per NYDFS 23 NYCRR Part 500 requirements",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Cybersecurity",
    implementationGuidance:
      "1. Develop written cybersecurity policy. 2. Designate CISO. 3. Conduct risk assessment. 4. Implement required controls. 5. File annual certification. 6. Report cybersecurity events within 72 hours.",
    testingProcedure:
      "Review cybersecurity program and annual certification. Verify event reporting procedures.",
    evidenceRequired: [
      "Cybersecurity policy",
      "CISO designation",
      "Risk assessment",
      "Annual certification",
      "Event reporting procedures",
    ],
  },
  {
    id: "bitlic-005",
    name: "Capital Requirements",
    description:
      "Maintain minimum capital requirements as determined by NYDFS based on risk assessment",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Capital",
    implementationGuidance:
      "1. Determine NYDFS capital requirement. 2. Maintain required capital levels. 3. Submit quarterly capital reports. 4. Establish capital contingency plans. 5. Notify NYDFS of capital deficiency. 6. Document capital sources.",
    testingProcedure: "Review capital calculations and quarterly reports. Verify capital adequacy.",
    evidenceRequired: [
      "Capital requirement determination",
      "Capital reports",
      "Financial statements",
      "Contingency plan",
      "NYDFS notifications",
    ],
  },
  {
    id: "bitlic-006",
    name: "Surety Bond or Trust Account",
    description: "Maintain surety bond or trust account as required by NYDFS per 23 NYCRR 200.9",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Financial Security",
    implementationGuidance:
      "1. Obtain required surety bond from approved provider. 2. Alternatively establish trust account. 3. Maintain bond/trust at required level. 4. Provide evidence to NYDFS. 5. Renew bond annually. 6. Update for changes in required amount.",
    testingProcedure: "Verify surety bond or trust account status. Review NYDFS submissions.",
    evidenceRequired: [
      "Surety bond certificate",
      "Trust account documentation",
      "NYDFS submissions",
      "Renewal records",
      "Amount calculations",
    ],
  },
  {
    id: "bitlic-007",
    name: "Consumer Protection Disclosures",
    description: "Provide required consumer disclosures per 23 NYCRR 200.19",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Disclose risks of virtual currency. 2. Provide fee schedule. 3. Explain liability policies. 4. Describe complaint procedures. 5. Make disclosures prior to transaction. 6. Obtain customer acknowledgment.",
    testingProcedure:
      "Review disclosure materials and acknowledgment procedures. Verify timing compliance.",
    evidenceRequired: [
      "Risk disclosures",
      "Fee schedule",
      "Liability policy",
      "Complaint procedures",
      "Customer acknowledgments",
    ],
  },
  {
    id: "bitlic-008",
    name: "Customer Identification and Verification",
    description: "Implement customer identification program per 23 NYCRR 200.15(d)",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "KYC",
    implementationGuidance:
      "1. Collect required identification data. 2. Verify identity through documentary methods. 3. Screen against watchlists. 4. Maintain identification records. 5. Update records periodically. 6. Implement enhanced verification for higher risk.",
    testingProcedure: "Test customer identification process. Review verification documentation.",
    evidenceRequired: [
      "CIP policy",
      "Identification records",
      "Verification documentation",
      "Watchlist screening logs",
      "Record update procedures",
    ],
  },
  {
    id: "bitlic-009",
    name: "Transaction Monitoring",
    description: "Implement transaction monitoring system per 23 NYCRR 200.15(e) requirements",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Transaction Monitoring",
    implementationGuidance:
      "1. Deploy automated monitoring system. 2. Implement detection rules for suspicious activity. 3. Monitor for structuring. 4. Investigate alerts timely. 5. Document disposition of alerts. 6. Tune rules regularly.",
    testingProcedure:
      "Review monitoring system and alert investigation. Verify rule effectiveness.",
    evidenceRequired: [
      "Monitoring system documentation",
      "Detection rules",
      "Alert investigation records",
      "Tuning analysis",
      "Disposition documentation",
    ],
  },
  {
    id: "bitlic-010",
    name: "Customer Asset Custody",
    description: "Maintain custody of customer virtual currency per 23 NYCRR 200.10 requirements",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Custody",
    implementationGuidance:
      "1. Hold customer virtual currency in trust. 2. Maintain adequate balances. 3. Segregate from proprietary holdings. 4. Implement security controls. 5. Conduct regular reconciliations. 6. Provide account statements.",
    testingProcedure: "Review custody controls and reconciliation. Verify segregation compliance.",
    evidenceRequired: [
      "Custody policy",
      "Segregation documentation",
      "Reconciliation records",
      "Security controls",
      "Customer statements",
    ],
  },
  {
    id: "bitlic-011",
    name: "Books and Records Maintenance",
    description: "Maintain required books and records per 23 NYCRR 200.12",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Recordkeeping",
    implementationGuidance:
      "1. Maintain transaction records for 7 years. 2. Keep customer identification records. 3. Preserve compliance documentation. 4. Store in accessible format. 5. Implement record retention policy. 6. Ensure retrieval capability.",
    testingProcedure: "Review record retention and accessibility. Test retrieval procedures.",
    evidenceRequired: [
      "Record retention policy",
      "Record inventory",
      "Storage documentation",
      "Retrieval test results",
      "7-year retention verification",
    ],
  },
  {
    id: "bitlic-012",
    name: "Examination and Reporting",
    description: "Submit required reports and cooperate with NYDFS examinations",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Regulatory Reporting",
    implementationGuidance:
      "1. Submit quarterly financial reports. 2. File annual audited financial statements. 3. Prepare for NYDFS examinations. 4. Respond to regulatory inquiries. 5. Notify NYDFS of material changes. 6. Submit compliance certifications.",
    testingProcedure:
      "Review regulatory filing compliance and examination readiness. Verify timely submissions.",
    evidenceRequired: [
      "Quarterly reports",
      "Audited financials",
      "Examination files",
      "Regulatory correspondence",
      "Material change notifications",
    ],
  },
  {
    id: "bitlic-013",
    name: "Business Continuity Planning",
    description: "Maintain business continuity and disaster recovery plan per 23 NYCRR 200.14",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Business Continuity",
    implementationGuidance:
      "1. Develop written BCP/DR plan. 2. Identify critical systems. 3. Establish recovery procedures. 4. Test plan annually. 5. Train personnel. 6. Update for changes.",
    testingProcedure: "Review BCP documentation and test results. Verify personnel training.",
    evidenceRequired: [
      "BCP document",
      "Critical systems inventory",
      "Recovery procedures",
      "Test results",
      "Training records",
    ],
  },
  {
    id: "bitlic-014",
    name: "Complaints Handling Procedure",
    description:
      "Establish and maintain customer complaints handling procedures per 23 NYCRR 200.20",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Customer Service",
    implementationGuidance:
      "1. Establish written complaints policy. 2. Provide complaints submission method. 3. Acknowledge complaints promptly. 4. Investigate and resolve complaints. 5. Maintain complaints log. 6. Report significant complaints to NYDFS.",
    testingProcedure: "Review complaints handling and resolution. Verify NYDFS reporting.",
    evidenceRequired: [
      "Complaints policy",
      "Complaints log",
      "Resolution documentation",
      "NYDFS reports",
      "Customer acknowledgments",
    ],
  },
  {
    id: "bitlic-015",
    name: "Advertising and Marketing Compliance",
    description: "Ensure advertising and marketing materials comply with 23 NYCRR 200.18",
    category: "organizational",
    priority: "medium",
    framework: "NY BitLicense",
    domain: "Marketing",
    implementationGuidance:
      "1. Review all advertising for compliance. 2. Avoid misleading statements. 3. Include required disclosures. 4. Maintain advertising files. 5. Implement approval procedures. 6. Monitor third-party marketing.",
    testingProcedure:
      "Review advertising approval process and materials. Verify disclosure inclusion.",
    evidenceRequired: [
      "Advertising policy",
      "Approval records",
      "Advertising samples",
      "Disclosure evidence",
      "Third-party monitoring",
    ],
  },
  {
    id: "bitlic-016",
    name: "Prior NYDFS Approval for Changes",
    description: "Obtain prior NYDFS approval for material changes to business per 23 NYCRR 200.4",
    category: "legal",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Regulatory Approval",
    implementationGuidance:
      "1. Identify changes requiring prior approval. 2. Submit applications for new products/services. 3. Obtain approval before implementation. 4. Notify NYDFS of other material changes. 5. Maintain approval documentation. 6. Track pending approvals.",
    testingProcedure:
      "Review change approval procedures and documentation. Verify compliance timing.",
    evidenceRequired: [
      "Approval applications",
      "NYDFS approval letters",
      "Change notifications",
      "Tracking documentation",
      "Implementation records",
    ],
  },
  {
    id: "bitlic-017",
    name: "Control Person and Principal Officer Requirements",
    description: "Ensure control persons and principal officers meet NYDFS requirements",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Personnel",
    implementationGuidance:
      "1. Conduct background checks on principals. 2. Submit fingerprints to NYDFS. 3. Obtain NYDFS approval for new principals. 4. Notify NYDFS of departures. 5. Maintain personnel files. 6. Screen for disqualifying conditions.",
    testingProcedure:
      "Review principal officer approvals and background checks. Verify NYDFS notifications.",
    evidenceRequired: [
      "Background checks",
      "NYDFS approvals",
      "Fingerprint submissions",
      "Personnel notifications",
      "Disqualification screening",
    ],
  },
  {
    id: "bitlic-018",
    name: "Written Policies and Procedures",
    description: "Maintain comprehensive written policies and procedures per 23 NYCRR 200.7",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Policies",
    implementationGuidance:
      "1. Develop required written policies. 2. Include all required topics. 3. Obtain board approval. 4. Distribute to employees. 5. Update policies regularly. 6. Maintain version control.",
    testingProcedure: "Review policy completeness and approval. Verify employee distribution.",
    evidenceRequired: [
      "Policy manual",
      "Board approvals",
      "Distribution records",
      "Update history",
      "Version control documentation",
    ],
  },
  {
    id: "bitlic-019",
    name: "Annual Compliance Certification",
    description: "Submit annual compliance certification to NYDFS",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Certification",
    implementationGuidance:
      "1. Conduct annual compliance review. 2. Prepare compliance certification. 3. Obtain board/senior management sign-off. 4. Submit to NYDFS by deadline. 5. Document certification basis. 6. Maintain supporting documentation.",
    testingProcedure:
      "Review compliance certification process and submission. Verify supporting documentation.",
    evidenceRequired: [
      "Annual certification",
      "Compliance review",
      "Board/management sign-off",
      "Submission confirmation",
      "Supporting documentation",
    ],
  },
  {
    id: "bitlic-020",
    name: "Transaction Receipt Requirements",
    description: "Provide transaction receipts with required information per 23 NYCRR 200.19(b)",
    category: "organizational",
    priority: "medium",
    framework: "NY BitLicense",
    domain: "Transaction Documentation",
    implementationGuidance:
      "1. Generate receipt for each transaction. 2. Include required information. 3. Provide receipt promptly. 4. Maintain receipt records. 5. Include customer contact information. 6. Implement receipt delivery methods.",
    testingProcedure: "Review receipt content and delivery. Verify required information inclusion.",
    evidenceRequired: [
      "Receipt templates",
      "Sample receipts",
      "Delivery confirmation",
      "Receipt archives",
      "Information checklist",
    ],
  },
  {
    id: "bitlic-021",
    name: "Independent Audit Requirements",
    description: "Conduct annual independent audit per 23 NYCRR 200.13",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Audit",
    implementationGuidance:
      "1. Engage independent CPA firm. 2. Conduct annual financial audit. 3. Submit audited financials to NYDFS. 4. Address audit findings. 5. Track remediation. 6. Maintain audit correspondence.",
    testingProcedure: "Review auditor independence and audit results. Verify NYDFS submission.",
    evidenceRequired: [
      "Auditor engagement letter",
      "Audited financial statements",
      "NYDFS submission",
      "Management letter",
      "Remediation tracking",
    ],
  },
  {
    id: "bitlic-022",
    name: "New Product/Service Approval",
    description: "Obtain NYDFS approval before offering new virtual currency products or services",
    category: "legal",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Product Approval",
    implementationGuidance:
      "1. Assess if product requires approval. 2. Prepare product submission. 3. Include risk assessment. 4. Submit to NYDFS. 5. Await approval before launch. 6. Document approval conditions.",
    testingProcedure:
      "Review product approval process and documentation. Verify pre-launch approval.",
    evidenceRequired: [
      "Product submissions",
      "Risk assessments",
      "NYDFS approvals",
      "Launch documentation",
      "Approval conditions",
    ],
  },
  {
    id: "bitlic-023",
    name: "Prohibited Activities Compliance",
    description: "Ensure compliance with prohibited activities under 23 NYCRR 200.11",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Prohibited Activities",
    implementationGuidance:
      "1. Identify prohibited activities. 2. Implement controls to prevent violations. 3. Train employees on prohibitions. 4. Monitor for prohibited conduct. 5. Report violations internally. 6. Document compliance measures.",
    testingProcedure:
      "Review prohibited activity controls and monitoring. Verify employee training.",
    evidenceRequired: [
      "Prohibited activities list",
      "Prevention controls",
      "Training records",
      "Monitoring procedures",
      "Incident reports",
    ],
  },
  {
    id: "bitlic-024",
    name: "NYDFS Reporting of Material Events",
    description: "Report material events to NYDFS within required timeframes",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Event Reporting",
    implementationGuidance:
      "1. Identify material reportable events. 2. Establish reporting procedures. 3. Report events within required timeframes. 4. Maintain reporting records. 5. Designate reporting contacts. 6. Track reporting compliance.",
    testingProcedure:
      "Review event reporting procedures and timeliness. Verify contact designation.",
    evidenceRequired: [
      "Reportable events list",
      "Reporting procedures",
      "Event reports",
      "Timing documentation",
      "Contact designations",
    ],
  },
  {
    id: "bitlic-025",
    name: "OFAC and Sanctions Compliance",
    description: "Implement OFAC and sanctions screening per 23 NYCRR 200.15(f)",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Sanctions",
    implementationGuidance:
      "1. Screen all customers against OFAC lists. 2. Screen transactions in real-time. 3. Block prohibited transactions. 4. Report blocked transactions. 5. Update screening lists promptly. 6. Investigate potential matches.",
    testingProcedure: "Test sanctions screening and blocking. Review investigation procedures.",
    evidenceRequired: [
      "Screening system documentation",
      "Blocked transaction reports",
      "OFAC list updates",
      "Investigation records",
      "Match resolution documentation",
    ],
  },
  {
    id: "bitlic-026",
    name: "23 NYCRR 500 Cybersecurity Policy",
    description:
      "Implement comprehensive written cybersecurity policy per 23 NYCRR Part 500 requirements",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Cybersecurity",
    implementationGuidance:
      "1. Develop written cybersecurity policy approved by senior officer. 2. Address information security, data governance, asset inventory. 3. Include access controls and identity management. 4. Document business continuity and disaster recovery. 5. Establish vendor and third-party security. 6. Annual board review and approval.",
    testingProcedure: "Review 500.03 policy compliance. Verify board approval documentation.",
    evidenceRequired: [
      "Written cybersecurity policy",
      "Board approval",
      "Senior officer certification",
      "Annual review records",
      "Policy update log",
    ],
  },
  {
    id: "bitlic-027",
    name: "Chief Information Security Officer",
    description: "Designate qualified CISO per 23 NYCRR 500.04 requirements",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Cybersecurity Governance",
    implementationGuidance:
      "1. Designate qualified CISO (internal or external). 2. Document CISO qualifications and authority. 3. Establish reporting line to senior management. 4. CISO provides annual board report. 5. Ensure adequate resources. 6. Document succession planning.",
    testingProcedure: "Verify CISO designation and qualifications. Review board reporting.",
    evidenceRequired: [
      "CISO designation",
      "Qualifications documentation",
      "Board reports",
      "Reporting structure",
      "Resource allocation",
    ],
  },
  {
    id: "bitlic-028",
    name: "Penetration Testing and Vulnerability Assessment",
    description:
      "Conduct annual penetration testing and bi-annual vulnerability assessments per 23 NYCRR 500.05",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Security Testing",
    implementationGuidance:
      "1. Conduct annual penetration testing. 2. Perform bi-annual vulnerability assessments. 3. Document testing methodology and scope. 4. Track and remediate findings. 5. Verify remediation effectiveness. 6. Maintain testing documentation.",
    testingProcedure:
      "Review penetration test and vulnerability assessment reports. Verify remediation tracking.",
    evidenceRequired: [
      "Penetration test reports",
      "Vulnerability assessments",
      "Remediation tracking",
      "Testing scope documentation",
      "Finding resolution evidence",
    ],
  },
  {
    id: "bitlic-029",
    name: "Multi-Factor Authentication Requirements",
    description: "Implement multi-factor authentication per 23 NYCRR 500.12 requirements",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Access Control",
    implementationGuidance:
      "1. Implement MFA for accessing internal networks from external. 2. Require MFA for privileged access. 3. Use MFA for third-party applications with nonpublic information. 4. Document risk assessment for controls. 5. Implement compensating controls where needed. 6. Maintain MFA logs.",
    testingProcedure: "Test MFA implementation coverage. Verify privileged access controls.",
    evidenceRequired: [
      "MFA policy",
      "Implementation documentation",
      "Risk assessment",
      "Access logs",
      "Compensating controls documentation",
    ],
  },
  {
    id: "bitlic-030",
    name: "Cybersecurity Personnel Training",
    description: "Provide regular cybersecurity awareness training per 23 NYCRR 500.14",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Training",
    implementationGuidance:
      "1. Develop cybersecurity awareness training program. 2. Train all personnel upon hiring. 3. Conduct regular refresher training. 4. Include social engineering awareness. 5. Document training completion. 6. Update training for emerging threats.",
    testingProcedure: "Review training program and completion records. Verify content currency.",
    evidenceRequired: [
      "Training program",
      "Completion records",
      "Training materials",
      "Assessment results",
      "Update history",
    ],
  },
  {
    id: "bitlic-031",
    name: "Data Encryption Requirements",
    description: "Implement encryption for nonpublic information per 23 NYCRR 500.15",
    category: "technical",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Encryption",
    implementationGuidance:
      "1. Encrypt nonpublic information in transit. 2. Encrypt nonpublic information at rest. 3. Implement key management procedures. 4. Document encryption standards used. 5. Implement compensating controls where encryption not feasible. 6. Conduct encryption coverage reviews.",
    testingProcedure: "Test encryption implementation. Verify key management procedures.",
    evidenceRequired: [
      "Encryption policy",
      "Implementation documentation",
      "Key management procedures",
      "Compensating controls",
      "Coverage assessment",
    ],
  },
  {
    id: "bitlic-032",
    name: "Incident Response Plan",
    description: "Maintain and test cybersecurity incident response plan per 23 NYCRR 500.16",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Incident Response",
    implementationGuidance:
      "1. Develop written incident response plan. 2. Address internal escalation procedures. 3. Include external communication protocols. 4. Define roles and responsibilities. 5. Conduct annual testing. 6. Document plan revisions.",
    testingProcedure:
      "Review incident response plan and testing records. Verify notification procedures.",
    evidenceRequired: [
      "Incident response plan",
      "Testing records",
      "Tabletop exercise documentation",
      "Plan revisions",
      "Contact lists",
    ],
  },
  {
    id: "bitlic-033",
    name: "72-Hour Breach Notification",
    description:
      "Implement 72-hour NYDFS notification requirement for cybersecurity events per 23 NYCRR 500.17",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Establish cybersecurity event identification procedures. 2. Define notification triggers (unauthorized access, harm potential). 3. Prepare notification templates. 4. Document notification timeline tracking. 5. Designate notification contacts at NYDFS. 6. Maintain notification records.",
    testingProcedure:
      "Review notification procedures and timeline tracking. Verify NYDFS contact documentation.",
    evidenceRequired: [
      "Notification procedures",
      "Timeline documentation",
      "NYDFS notifications",
      "Contact documentation",
      "Event assessment records",
    ],
  },
  {
    id: "bitlic-034",
    name: "Annual Certification of Compliance",
    description: "Submit annual certification of compliance to NYDFS per 23 NYCRR 500.17(b)",
    category: "organizational",
    priority: "critical",
    framework: "NY BitLicense",
    domain: "Certification",
    implementationGuidance:
      "1. Conduct comprehensive compliance assessment. 2. Document material compliance findings. 3. Obtain senior officer or board signature. 4. Submit certification by April 15 deadline. 5. Maintain supporting documentation for 5 years. 6. Track certification submission.",
    testingProcedure: "Verify annual certification submission. Review supporting documentation.",
    evidenceRequired: [
      "Annual certification",
      "Compliance assessment",
      "Senior officer signature",
      "Submission confirmation",
      "Supporting documentation",
    ],
  },
  {
    id: "bitlic-035",
    name: "Third-Party Service Provider Security",
    description: "Implement third-party service provider security policy per 23 NYCRR 500.11",
    category: "organizational",
    priority: "high",
    framework: "NY BitLicense",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Develop third-party security policy. 2. Conduct risk assessment of service providers. 3. Implement minimum security practices for vendors. 4. Include cybersecurity requirements in contracts. 5. Conduct periodic vendor assessments. 6. Document vendor access to nonpublic information.",
    testingProcedure:
      "Review third-party security policy and vendor assessments. Verify contract requirements.",
    evidenceRequired: [
      "Third-party security policy",
      "Vendor risk assessments",
      "Contract provisions",
      "Periodic reviews",
      "Access documentation",
    ],
  },
];

// ============================================
// State Money Transmitter Requirements
// Multi-State MTL Compliance - 15 Controls
// ============================================

export const STATE_MTL_CONTROLS: ComplianceControl[] = [
  {
    id: "mtl-001",
    name: "State Money Transmitter Licensing",
    description:
      "Obtain money transmitter licenses in all states where required for virtual currency transmission",
    category: "legal",
    priority: "critical",
    framework: "State MTL",
    domain: "Licensing",
    implementationGuidance:
      "1. Identify states requiring licensure. 2. Apply through NMLS system. 3. Meet state-specific requirements. 4. Post required surety bonds. 5. Pay licensing fees. 6. Maintain license renewals.",
    testingProcedure: "Verify license status in all required states. Review NMLS records.",
    evidenceRequired: [
      "NMLS filings",
      "State licenses",
      "Surety bonds",
      "Fee receipts",
      "Renewal documentation",
    ],
  },
  {
    id: "mtl-002",
    name: "Surety Bond Requirements",
    description: "Maintain surety bonds meeting each state's requirements for money transmission",
    category: "organizational",
    priority: "critical",
    framework: "State MTL",
    domain: "Financial Security",
    implementationGuidance:
      "1. Determine bond requirements per state. 2. Obtain bonds from approved sureties. 3. Maintain bonds at required levels. 4. Upload to NMLS. 5. Renew bonds before expiration. 6. Adjust for volume changes.",
    testingProcedure: "Review surety bond coverage and compliance. Verify NMLS uploads.",
    evidenceRequired: [
      "Surety bond certificates",
      "State requirement matrix",
      "NMLS uploads",
      "Renewal records",
      "Coverage calculations",
    ],
  },
  {
    id: "mtl-003",
    name: "Net Worth and Capital Requirements",
    description:
      "Maintain minimum net worth and capital per state requirements for money transmitters",
    category: "organizational",
    priority: "critical",
    framework: "State MTL",
    domain: "Capital",
    implementationGuidance:
      "1. Identify state capital requirements. 2. Maintain minimum net worth. 3. Submit financial statements to states. 4. Track permissible investments. 5. Report capital deficiencies. 6. Establish capital contingency.",
    testingProcedure:
      "Review capital calculations and state compliance. Verify financial statement submissions.",
    evidenceRequired: [
      "Capital calculations",
      "Financial statements",
      "State filings",
      "Permissible investments",
      "Deficiency notifications",
    ],
  },
  {
    id: "mtl-004",
    name: "Permissible Investments",
    description:
      "Invest customer funds only in permissible investments under state money transmission laws",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "Investment Compliance",
    implementationGuidance:
      "1. Identify permissible investment categories. 2. Invest customer funds appropriately. 3. Track investment compliance. 4. Report investments to regulators. 5. Maintain investment records. 6. Conduct regular reviews.",
    testingProcedure:
      "Review investment portfolio against permissible categories. Verify regulatory reporting.",
    evidenceRequired: [
      "Investment policy",
      "Investment records",
      "Permissibility analysis",
      "Regulatory reports",
      "Investment reviews",
    ],
  },
  {
    id: "mtl-005",
    name: "NMLS Reporting Requirements",
    description:
      "Submit required reports through NMLS including MSB Call Reports and financial statements",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "Regulatory Reporting",
    implementationGuidance:
      "1. File quarterly MSB Call Reports. 2. Submit audited annual financial statements. 3. Update NMLS for material changes. 4. File authorized delegate reports. 5. Submit state-specific reports. 6. Track filing deadlines.",
    testingProcedure: "Review NMLS filing compliance and timeliness. Verify report accuracy.",
    evidenceRequired: [
      "MSB Call Reports",
      "Financial statements",
      "Material change filings",
      "Delegate reports",
      "Filing calendar",
    ],
  },
  {
    id: "mtl-006",
    name: "Authorized Delegate Management",
    description:
      "Implement oversight procedures for authorized delegates conducting money transmission",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "Delegate Management",
    implementationGuidance:
      "1. Conduct due diligence on delegates. 2. Execute delegate contracts. 3. Train delegates on compliance. 4. Monitor delegate activities. 5. Report delegates to states. 6. Terminate non-compliant delegates.",
    testingProcedure: "Review delegate due diligence and monitoring. Verify state reporting.",
    evidenceRequired: [
      "Delegate due diligence files",
      "Delegate contracts",
      "Training records",
      "Monitoring reports",
      "State filings",
    ],
  },
  {
    id: "mtl-007",
    name: "State-Specific AML Requirements",
    description:
      "Comply with state-specific AML requirements in addition to federal BSA requirements",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "AML Compliance",
    implementationGuidance:
      "1. Identify state-specific AML requirements. 2. Implement enhanced state requirements. 3. Conduct state-required training. 4. Submit state-required reports. 5. Maintain state-specific records. 6. Prepare for state examinations.",
    testingProcedure:
      "Review state-specific AML compliance. Verify enhanced requirements implementation.",
    evidenceRequired: [
      "State AML requirements matrix",
      "Enhanced procedures",
      "State training records",
      "State reports",
      "Examination files",
    ],
  },
  {
    id: "mtl-008",
    name: "Multi-State Examination Coordination",
    description: "Coordinate examinations across multiple state regulators efficiently",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "Examination",
    implementationGuidance:
      "1. Maintain examination readiness. 2. Coordinate multi-state exam schedules. 3. Prepare state-specific documentation. 4. Designate examination contacts. 5. Track examination findings. 6. Implement remediation across states.",
    testingProcedure:
      "Review examination coordination and finding remediation. Verify readiness documentation.",
    evidenceRequired: [
      "Examination schedule",
      "State documentation",
      "Examination contacts",
      "Finding tracking",
      "Remediation evidence",
    ],
  },
  {
    id: "mtl-009",
    name: "Consumer Complaint Handling",
    description: "Implement complaint handling procedures meeting state requirements",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Establish complaint intake procedures. 2. Respond to complaints timely. 3. Report complaints to states if required. 4. Maintain complaint logs. 5. Track complaint trends. 6. Report to NMLS.",
    testingProcedure:
      "Review complaint handling and resolution. Verify state reporting compliance.",
    evidenceRequired: [
      "Complaint policy",
      "Complaint log",
      "Resolution records",
      "State reports",
      "NMLS filings",
    ],
  },
  {
    id: "mtl-010",
    name: "Disclosure and Receipt Requirements",
    description: "Provide required disclosures and receipts per state money transmission laws",
    category: "organizational",
    priority: "high",
    framework: "State MTL",
    domain: "Disclosures",
    implementationGuidance:
      "1. Identify state disclosure requirements. 2. Develop compliant receipt formats. 3. Include required information. 4. Provide receipts for all transactions. 5. Post required notices. 6. Maintain disclosure records.",
    testingProcedure:
      "Review disclosure and receipt compliance. Verify required information inclusion.",
    evidenceRequired: [
      "State requirements matrix",
      "Receipt templates",
      "Disclosure materials",
      "Notice postings",
      "Delivery records",
    ],
  },
  {
    id: "mtl-011",
    name: "Refund Policy Compliance",
    description: "Implement refund policies complying with state money transmission requirements",
    category: "organizational",
    priority: "medium",
    framework: "State MTL",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Develop compliant refund policies. 2. Meet state-specific refund timeframes. 3. Disclose refund policies to customers. 4. Process refunds timely. 5. Maintain refund records. 6. Train staff on procedures.",
    testingProcedure:
      "Review refund policy compliance and processing. Verify customer disclosures.",
    evidenceRequired: [
      "Refund policy",
      "State requirements",
      "Customer disclosures",
      "Refund records",
      "Training documentation",
    ],
  },
  {
    id: "mtl-012",
    name: "Change of Control Notification",
    description: "Obtain regulatory approval for changes in control of licensed money transmitter",
    category: "legal",
    priority: "critical",
    framework: "State MTL",
    domain: "Corporate Changes",
    implementationGuidance:
      "1. Identify change of control triggers. 2. File applications before change. 3. Obtain state approvals. 4. Update NMLS records. 5. Notify all licensed states. 6. Document approval conditions.",
    testingProcedure: "Review change of control procedures and approvals. Verify NMLS updates.",
    evidenceRequired: [
      "Change of control applications",
      "State approvals",
      "NMLS filings",
      "Approval conditions",
      "Timeline documentation",
    ],
  },
  {
    id: "mtl-013",
    name: "Cybersecurity State Requirements",
    description: "Comply with state-specific cybersecurity requirements for money transmitters",
    category: "technical",
    priority: "high",
    framework: "State MTL",
    domain: "Cybersecurity",
    implementationGuidance:
      "1. Identify state cybersecurity requirements. 2. Implement required controls. 3. Submit required certifications. 4. Report cyber incidents to states. 5. Conduct required assessments. 6. Maintain cybersecurity documentation.",
    testingProcedure:
      "Review state-specific cybersecurity compliance. Verify certification submissions.",
    evidenceRequired: [
      "State requirements matrix",
      "Control documentation",
      "Certifications",
      "Incident reports",
      "Assessment records",
    ],
  },
  {
    id: "mtl-014",
    name: "License Renewal Management",
    description: "Manage annual license renewals across all licensed states",
    category: "organizational",
    priority: "critical",
    framework: "State MTL",
    domain: "License Management",
    implementationGuidance:
      "1. Track renewal deadlines per state. 2. Prepare renewal applications. 3. Update financial information. 4. Pay renewal fees. 5. Submit through NMLS. 6. Confirm renewal approval.",
    testingProcedure: "Review renewal tracking and submission. Verify all state renewals.",
    evidenceRequired: [
      "Renewal calendar",
      "Renewal applications",
      "Fee payment records",
      "NMLS confirmations",
      "Approval documentation",
    ],
  },
  {
    id: "mtl-015",
    name: "Abandoned Property Compliance",
    description: "Comply with state unclaimed property and abandoned funds requirements",
    category: "organizational",
    priority: "medium",
    framework: "State MTL",
    domain: "Unclaimed Property",
    implementationGuidance:
      "1. Identify dormant accounts. 2. Conduct due diligence outreach. 3. Escheat funds per state timelines. 4. File unclaimed property reports. 5. Maintain documentation. 6. Respond to state inquiries.",
    testingProcedure:
      "Review unclaimed property procedures and reporting. Verify escheatment compliance.",
    evidenceRequired: [
      "Dormancy policy",
      "Due diligence records",
      "Escheatment reports",
      "State filings",
      "Inquiry responses",
    ],
  },
];

// Summary counts for reporting
// Note: GENIUS Act controls are maintained separately in genius-act.ts
export const US_REGULATORY_CONTROL_SUMMARY = {
  sec: SEC_CONTROLS.length,
  fincen: FINCEN_CONTROLS.length,
  cftc: CFTC_CONTROLS.length,
  occ: OCC_CONTROLS.length,
  bitlicense: BITLICENSE_CONTROLS.length,
  stateMtl: STATE_MTL_CONTROLS.length,
  geniusAct: 68, // GENIUS Act stablecoin regulation - see genius-act.ts for full controls
  total:
    SEC_CONTROLS.length +
    FINCEN_CONTROLS.length +
    CFTC_CONTROLS.length +
    OCC_CONTROLS.length +
    BITLICENSE_CONTROLS.length +
    STATE_MTL_CONTROLS.length,
  totalWithGeniusAct:
    SEC_CONTROLS.length +
    FINCEN_CONTROLS.length +
    CFTC_CONTROLS.length +
    OCC_CONTROLS.length +
    BITLICENSE_CONTROLS.length +
    STATE_MTL_CONTROLS.length +
    68,
};

// Export all controls as array
export const ALL_US_REGULATORY_CONTROLS: ComplianceControl[] = [
  ...SEC_CONTROLS,
  ...FINCEN_CONTROLS,
  ...CFTC_CONTROLS,
  ...OCC_CONTROLS,
  ...BITLICENSE_CONTROLS,
  ...STATE_MTL_CONTROLS,
];
