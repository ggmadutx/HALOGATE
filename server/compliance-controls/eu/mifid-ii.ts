// MiFID II (Markets in Financial Instruments Directive II)
// EU Directive 2014/65/EU regulating investment services across the European Economic Area
// Comprehensive compliance controls for blockchain/crypto investment services
// 50+ Controls covering authorization, investor protection, transparency, reporting, algorithmic trading

import type { ComplianceControl } from "./types";

// ============================================
// MiFID II COMPLIANCE CONTROLS
// EU Investment Services Regulation Framework
// ============================================

export const MIFID_II_CONTROLS: ComplianceControl[] = [
  // ============================================
  // AUTHORIZATION & LICENSING (MIFID-001 to MIFID-008)
  // Investment firm authorization, passporting, tied agents, capital requirements
  // ============================================
  {
    id: "MIFID-001",
    name: "Investment Firm Authorization",
    description:
      "Obtain authorization from the home Member State National Competent Authority (NCA) before providing investment services or activities in crypto-assets that qualify as financial instruments. The authorization application must demonstrate adequate initial capital, fit and proper management, robust governance arrangements, and appropriate organizational structure. Authorization is mandatory for any entity providing investment services including reception and transmission of orders, execution of orders, dealing on own account, portfolio management, or investment advice related to MiFID-qualifying crypto-assets.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Submit comprehensive authorization application to home state NCA including business plan, capital adequacy documentation, management fit and proper assessments, and organizational structure details. Engage with regulator early to understand specific requirements for crypto-asset investment services.",
    testingProcedure:
      "Verify active authorization status with home state NCA. Review authorization conditions and any restrictions. Confirm ongoing compliance with authorization requirements.",
    evidenceRequired: [
      "NCA authorization certificate",
      "Authorization application and supporting documents",
      "Business plan submitted to regulator",
      "Management fit and proper assessments",
      "Ongoing authorization compliance reports",
    ],
  },
  {
    id: "MIFID-002",
    name: "Passporting for Cross-Border Services",
    description:
      "Utilize the EU passporting regime to provide cross-border investment services in other Member States without requiring separate authorization in each jurisdiction. The firm must notify its home NCA of the intention to provide services in host Member States, specifying the investment services to be provided and the instruments covered. The home NCA transmits this notification to host NCAs, enabling the firm to commence cross-border activities. For crypto-asset investment services, ensure the specific instruments are clearly identified as MiFID financial instruments.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Submit passporting notifications to home NCA for each target Member State specifying services and instruments. Maintain register of passported activities and host state notifications. Monitor host state regulatory requirements for any additional local rules.",
    testingProcedure:
      "Review passporting notifications and host NCA acknowledgments. Verify services provided match notified activities. Confirm compliance with host state conduct rules.",
    evidenceRequired: [
      "Passporting notifications to home NCA",
      "Host NCA acknowledgment letters",
      "Register of passported activities by Member State",
      "Host state conduct rule compliance documentation",
      "Cross-border client location records",
    ],
  },
  {
    id: "MIFID-003",
    name: "Tied Agent Registration",
    description:
      "Register all tied agents who act on behalf of the investment firm in promoting investment or ancillary services, receiving client orders, placing financial instruments, or providing advice on crypto-asset financial instruments. Tied agents must be registered in the home Member State public register maintained by the NCA. The investment firm remains fully responsible for tied agent activities and must ensure agents meet fit and proper requirements and receive adequate training on crypto-asset products.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Establish tied agent due diligence and onboarding procedures. Register agents with home NCA before commencement of activities. Implement ongoing monitoring and training programs for tied agents covering crypto-asset specific knowledge.",
    testingProcedure:
      "Verify all tied agents are registered with home NCA. Review due diligence files and fit and proper assessments. Test training records and competency assessments.",
    evidenceRequired: [
      "NCA tied agent register entries",
      "Tied agent due diligence files",
      "Fit and proper assessments",
      "Training records and competency certificates",
      "Tied agent agreement contracts",
    ],
  },
  {
    id: "MIFID-004",
    name: "Initial Capital Requirements",
    description:
      "Maintain initial capital meeting minimum thresholds based on authorized investment services: EUR 750,000 for firms dealing on own account or underwriting; EUR 150,000 for firms authorized to hold client money/assets but not dealing on own account; EUR 75,000 for firms not holding client money/assets and not dealing on own account. For crypto-asset trading firms operating matched principal trading or market making, the higher capital requirements typically apply. Capital must be in eligible form and permanently available.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Determine applicable capital requirement tier based on authorized activities. Maintain capital in eligible instruments (common equity tier 1, additional tier 1, tier 2). Implement capital monitoring and early warning procedures.",
    testingProcedure:
      "Review capital adequacy calculations and regulatory returns. Verify capital instruments meet eligibility requirements. Test capital monitoring and escalation procedures.",
    evidenceRequired: [
      "Capital adequacy calculations",
      "Regulatory capital returns",
      "Bank statements and investment certificates",
      "Capital monitoring reports",
      "Board capital adequacy assessments",
    ],
  },
  {
    id: "MIFID-005",
    name: "Own Funds Requirements (IFR/IFD)",
    description:
      "Calculate and maintain ongoing own funds requirements under the Investment Firms Regulation (IFR) and Investment Firms Directive (IFD) which complement MiFID II. Own funds requirements are the higher of permanent minimum capital, fixed overheads requirement (25% of annual fixed overheads), and K-factor requirements covering risk to clients (K-AUM, K-CMH, K-ASA, K-COH), risk to market (K-NPR, K-CMG), and risk to firm (K-TCD, K-DTF, K-CON). Crypto-asset trading activities may attract significant K-factor requirements.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Implement K-factor calculation methodologies for each applicable factor. Establish monthly own funds monitoring against requirements. Develop capital planning including stress scenarios for crypto-asset market volatility.",
    testingProcedure:
      "Verify K-factor calculations against regulatory methodology. Review own funds composition and eligibility. Test stress testing scenarios and capital buffer adequacy.",
    evidenceRequired: [
      "K-factor calculation workbooks",
      "Own funds regulatory returns (IF reports)",
      "Fixed overheads calculation",
      "Stress testing results",
      "Capital planning documentation",
    ],
  },
  {
    id: "MIFID-006",
    name: "Organizational Requirements",
    description:
      "Implement robust organizational arrangements including clear organizational structure with well-defined lines of responsibility, effective processes to identify and manage conflicts of interest, adequate internal control mechanisms, appropriate policies and procedures to ensure compliance, and business continuity arrangements. For crypto-asset services, organizational arrangements must address technology-specific risks including blockchain infrastructure, wallet management, and smart contract governance.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Document organizational structure with reporting lines and responsibilities. Establish compliance, risk management, and internal audit functions proportionate to business. Develop policies addressing blockchain and crypto-asset specific operational risks.",
    testingProcedure:
      "Review organizational chart and role descriptions. Test effectiveness of three lines of defense. Verify policies cover crypto-asset specific risks.",
    evidenceRequired: [
      "Organizational chart and terms of reference",
      "Compliance policies and procedures",
      "Risk management framework",
      "Business continuity plans",
      "Internal control effectiveness assessments",
    ],
  },
  {
    id: "MIFID-007",
    name: "Record-Keeping Obligations",
    description:
      "Maintain records sufficient to enable the NCA to fulfill its supervisory tasks and perform enforcement actions, ensuring the investment firm complied with its obligations including those owed to clients. Records must be retained for minimum five years (seven years where requested by NCA). For crypto-asset transactions, this includes blockchain transaction records, wallet addresses, order details, execution reports, and client communications. Records must enable reconstruction of each transaction and demonstrate regulatory compliance.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Implement comprehensive record retention system covering all MiFID-required categories. Ensure blockchain transaction data is archived with off-chain records. Establish retention schedules meeting minimum five-year requirement with seven-year capability.",
    testingProcedure:
      "Test record retrieval capabilities across required categories. Verify retention periods meet regulatory minimums. Review record integrity and completeness.",
    evidenceRequired: [
      "Record retention policy",
      "Record inventory by category",
      "Retrieval test results",
      "Archiving system documentation",
      "Destruction schedules and certificates",
    ],
  },
  {
    id: "MIFID-008",
    name: "Compliance Function Requirements",
    description:
      "Establish and maintain a permanent and effective compliance function that operates independently and has appropriate authority, resources, and expertise. The compliance function must monitor and assess the adequacy of the firm's measures and actions to address deficiencies, advise on regulatory obligations, and identify compliance risks. For crypto-asset investment services, compliance staff must have specialized knowledge of blockchain technology, crypto-asset regulations, and the intersection with traditional financial services regulation.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Authorization & Licensing",
    implementationGuidance:
      "Appoint compliance officer with direct board reporting line. Ensure compliance function has adequate resources for crypto-asset specialized oversight. Implement compliance monitoring program covering all MiFID obligations.",
    testingProcedure:
      "Review compliance function charter and reporting lines. Assess compliance officer qualifications and crypto-asset expertise. Test compliance monitoring coverage and effectiveness.",
    evidenceRequired: [
      "Compliance function charter",
      "Compliance officer appointment and qualifications",
      "Compliance monitoring plan",
      "Compliance reports to board",
      "Crypto-asset training records for compliance staff",
    ],
  },

  // ============================================
  // INVESTOR PROTECTION (MIFID-009 to MIFID-018)
  // Client categorization, suitability, KYC, product governance, best execution
  // ============================================
  {
    id: "MIFID-009",
    name: "Client Categorization",
    description:
      "Categorize all clients as retail clients, professional clients, or eligible counterparties according to MiFID II criteria before providing any investment services. Retail clients receive the highest level of protection. Professional clients include entities meeting size thresholds (balance sheet €20M, net turnover €40M, own funds €2M), regulated entities, and individuals meeting experience/knowledge/transaction criteria. For crypto-asset services, apply categorization considering client's specific experience with blockchain technology and digital assets.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Implement client onboarding workflow requiring categorization before service provision. Document criteria assessment for each categorization decision. Establish re-categorization request procedures for clients seeking different classification.",
    testingProcedure:
      "Sample test client categorization decisions against documented criteria. Verify categorization is completed before service provision. Review re-categorization requests and assessments.",
    evidenceRequired: [
      "Client categorization policy",
      "Client categorization records",
      "Re-categorization request documentation",
      "Criteria assessment worksheets",
      "Client notification of category",
    ],
  },
  {
    id: "MIFID-010",
    name: "Suitability Assessment",
    description:
      "Conduct suitability assessments when providing investment advice or portfolio management services, gathering information on client's knowledge and experience, financial situation including ability to bear losses, and investment objectives including risk tolerance. For crypto-asset advice, assess client understanding of blockchain technology, volatility characteristics, custody risks, and regulatory uncertainty. The assessment must demonstrate that specific recommendations or portfolio decisions are suitable for the individual client.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Design suitability questionnaire covering required information categories with crypto-asset specific questions. Implement suitability assessment workflow requiring completion before advice. Document rationale for how recommendations meet suitability requirements.",
    testingProcedure:
      "Review suitability questionnaire completeness. Test that investment advice aligns with assessed suitability. Verify suitability reports are provided to clients.",
    evidenceRequired: [
      "Suitability questionnaire templates",
      "Completed client suitability assessments",
      "Suitability reports provided to clients",
      "Recommendation documentation with suitability rationale",
      "Periodic suitability reviews",
    ],
  },
  {
    id: "MIFID-011",
    name: "Appropriateness Assessment",
    description:
      "Conduct appropriateness tests when providing execution-only services for complex products to assess whether the client has the necessary experience and knowledge to understand the risks involved. Crypto-asset financial instruments are generally considered complex products requiring appropriateness assessment. If appropriateness cannot be established, provide a standardized warning that the product may not be appropriate but the client may still choose to proceed.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Classify crypto-asset products as complex requiring appropriateness assessment. Implement appropriateness questionnaire in execution workflow. Configure warning generation for clients failing appropriateness test.",
    testingProcedure:
      "Verify appropriateness assessments conducted for complex product orders. Review warning delivery for clients failing assessment. Test client acknowledgment of warnings.",
    evidenceRequired: [
      "Appropriateness assessment policy",
      "Product complexity classification",
      "Completed appropriateness questionnaires",
      "Appropriateness warnings issued",
      "Client acknowledgment records",
    ],
  },
  {
    id: "MIFID-012",
    name: "Know Your Customer (KYC) Requirements",
    description:
      "Implement comprehensive KYC procedures for client identification, verification, and ongoing due diligence as required under both MiFID II organizational requirements and applicable AML directives. For crypto-asset clients, KYC must address wallet ownership verification, source of crypto-assets, and blockchain transaction history analysis. Enhanced due diligence applies for higher-risk clients, PEPs, and complex ownership structures involving crypto-assets.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Implement tiered KYC procedures with enhanced measures for high-risk clients. Integrate blockchain analytics for source of funds verification. Establish ongoing monitoring triggers for client activity review.",
    testingProcedure:
      "Sample test KYC file completeness. Verify enhanced due diligence applied where required. Test ongoing monitoring alert generation and resolution.",
    evidenceRequired: [
      "KYC policy and procedures",
      "Client identification documents",
      "Verification records",
      "Enhanced due diligence documentation",
      "Ongoing monitoring reports",
    ],
  },
  {
    id: "MIFID-013",
    name: "Product Governance - Manufacturer Obligations",
    description:
      "As a product manufacturer, implement product governance arrangements ensuring products are designed to meet the needs of an identified target market of end clients. Product approval processes must assess all relevant risks, ensure distribution strategy is consistent with the identified target market, and implement regular product reviews. For crypto-asset products, consider specific risks including technology risk, liquidity risk, counterparty risk, and regulatory uncertainty in target market identification.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Establish product approval committee for new crypto-asset products. Define target market at granular level considering knowledge, experience, risk tolerance, and objectives. Implement product lifecycle reviews at minimum annually.",
    testingProcedure:
      "Review product approval documentation. Verify target market assessment addresses crypto-specific risks. Test product review processes and outcomes.",
    evidenceRequired: [
      "Product governance policy",
      "Product approval committee minutes",
      "Target market assessments",
      "Product lifecycle reviews",
      "Distribution strategy documentation",
    ],
  },
  {
    id: "MIFID-014",
    name: "Product Governance - Distributor Obligations",
    description:
      "As a product distributor, implement product governance arrangements to understand the products distributed and assess compatibility with client needs. Obtain target market information from manufacturers, assess the firm's own client base against target market, and ensure distribution channel is appropriate. For distributed crypto-asset products, distributors must understand the underlying technology, risks, and ensure their advice capabilities match product complexity.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Establish procedures to obtain and maintain manufacturer target market information. Assess distributed products against client base characteristics. Train distribution staff on crypto-asset product features and risks.",
    testingProcedure:
      "Verify target market information obtained from manufacturers. Review distribution channel appropriateness assessments. Test staff knowledge of distributed crypto-asset products.",
    evidenceRequired: [
      "Distributor governance policy",
      "Manufacturer target market information",
      "Client base analysis",
      "Distribution channel assessments",
      "Staff training records",
    ],
  },
  {
    id: "MIFID-015",
    name: "Disclosure of Costs and Charges",
    description:
      "Provide clients with comprehensive information on all costs and associated charges before and after providing investment services. Aggregate cost disclosure must include investment service costs, product costs, entry/exit charges, ongoing costs, and any third-party payments. For crypto-asset transactions, disclose blockchain network fees, exchange spreads, custody costs, and any smart contract interaction costs. Ex-post annual cost disclosure is mandatory.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Develop standardized cost disclosure templates covering all applicable cost categories. Implement systems to calculate aggregate costs including crypto-specific fees. Generate and deliver annual ex-post cost statements.",
    testingProcedure:
      "Verify ex-ante cost disclosures provided before service. Review accuracy of cost calculations. Test annual ex-post cost statement delivery.",
    evidenceRequired: [
      "Cost disclosure policy",
      "Ex-ante cost disclosure templates",
      "Ex-post annual cost statements",
      "Cost calculation methodologies",
      "Client acknowledgment of cost disclosures",
    ],
  },
  {
    id: "MIFID-016",
    name: "Best Execution Obligations",
    description:
      "Take all sufficient steps to obtain the best possible result for clients when executing orders, taking into account price, costs, speed, likelihood of execution and settlement, size, nature, and any other relevant considerations. Establish and implement an order execution policy identifying venues and factors considered. For crypto-asset orders, consider multiple exchange venues, DEX liquidity, settlement finality on different blockchains, and network congestion costs.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Develop best execution policy identifying crypto-asset trading venues and selection criteria. Implement execution monitoring comparing outcomes across venues. Publish annual best execution reports (RTS 28).",
    testingProcedure:
      "Review execution quality monitoring reports. Verify venue selection aligns with policy. Test RTS 28 report accuracy and timeliness.",
    evidenceRequired: [
      "Best execution policy",
      "Order execution monitoring reports",
      "RTS 28 annual reports",
      "Venue analysis documentation",
      "Client order execution summaries",
    ],
  },
  {
    id: "MIFID-017",
    name: "Client Asset Protection",
    description:
      "Implement arrangements to safeguard client ownership rights over financial instruments and funds, minimizing risk of loss through misuse, fraud, or negligence. Use qualified third-party custodians, maintain accurate records distinguishing client assets from firm assets, and conduct regular reconciliations. For crypto-assets, implement secure custody solutions including hardware security modules, multi-signature arrangements, and segregated wallet infrastructure.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Implement segregated custody architecture for client crypto-assets. Establish daily reconciliation between internal records and on-chain balances. Use qualified custodians meeting regulatory requirements.",
    testingProcedure:
      "Verify client asset segregation from firm assets. Test reconciliation procedures and timeliness. Review custodian due diligence and agreements.",
    evidenceRequired: [
      "Client asset safeguarding policy",
      "Custody agreements",
      "Daily reconciliation reports",
      "Wallet segregation documentation",
      "External auditor custody report",
    ],
  },
  {
    id: "MIFID-018",
    name: "Inducements and Conflicts of Interest",
    description:
      "Implement policies to identify, prevent, and manage conflicts of interest and to prohibit inducements that may impair quality of service to clients. Third-party payments are only permissible if designed to enhance service quality and disclosed to clients. For crypto-asset services, address conflicts arising from trading against client flow, proprietary token holdings, staking revenue sharing, and relationships with token issuers.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Investor Protection",
    implementationGuidance:
      "Map potential conflicts of interest including crypto-specific conflicts. Establish inducements register and quality enhancement justification. Implement information barriers where required.",
    testingProcedure:
      "Review conflicts of interest register. Test inducement disclosure and quality enhancement documentation. Verify information barrier effectiveness.",
    evidenceRequired: [
      "Conflicts of interest policy",
      "Conflicts register",
      "Inducements register",
      "Quality enhancement justifications",
      "Information barrier documentation",
    ],
  },

  // ============================================
  // MARKET TRANSPARENCY (MIFID-019 to MIFID-026)
  // Pre-trade, post-trade transparency, trading venue requirements
  // ============================================
  {
    id: "MIFID-019",
    name: "Pre-Trade Transparency - Equity Instruments",
    description:
      "Publish current bid and offer prices and depth of trading interest for equity instruments (shares, depositary receipts, ETFs, certificates) through trading venues or systematic internalisers. Operators of trading venues must make pre-trade information available on reasonable commercial basis and in near real-time. For tokenized equity instruments traded on-chain, transparency requirements apply where instruments qualify as MiFID financial instruments.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Implement order book visibility systems meeting real-time publication requirements. Configure waiver applications where applicable (large in scale, reference price). Ensure tokenized equity order books meet transparency standards.",
    testingProcedure:
      "Verify pre-trade data publication timeliness. Review waiver usage and justification. Test data feed quality and completeness.",
    evidenceRequired: [
      "Pre-trade transparency policy",
      "Order book publication systems",
      "Waiver documentation",
      "Data feed specifications",
      "Transparency compliance reports",
    ],
  },
  {
    id: "MIFID-020",
    name: "Pre-Trade Transparency - Non-Equity Instruments",
    description:
      "Make public current bid and offer prices for non-equity instruments including bonds, structured finance products, emission allowances, and derivatives. Pre-trade transparency applies to trading venues and systematic internalisers with specific calibrations by asset class. Crypto-derivative instruments qualifying as MiFID financial instruments are subject to non-equity pre-trade transparency based on asset class and liquidity classification.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Classify crypto-derivatives for applicable transparency regime. Implement quote publication for systematic internaliser activity. Apply for waivers where liquidity thresholds are met.",
    testingProcedure:
      "Review instrument classification for transparency purposes. Verify quote publication for SI activity. Test waiver application documentation.",
    evidenceRequired: [
      "Non-equity transparency policy",
      "Instrument classification records",
      "SI quote publication records",
      "Waiver applications",
      "Liquidity assessments",
    ],
  },
  {
    id: "MIFID-021",
    name: "Post-Trade Transparency - Equity Instruments",
    description:
      "Publish post-trade information on executed transactions in equity instruments as close to real-time as technically possible, maximum one minute delay. Required data includes price, volume, and time of transaction. Trading venues must publish transaction data and investment firms trading outside venues must report through Approved Publication Arrangements (APAs). Tokenized equity transactions require post-trade publication regardless of on-chain or off-chain execution.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Implement trade publication systems meeting one-minute timeliness. Configure APA connectivity for OTC transactions. Map tokenized equity transactions to publication requirements.",
    testingProcedure:
      "Test trade publication timeliness. Verify APA connectivity and data transmission. Review deferral applications where applicable.",
    evidenceRequired: [
      "Post-trade publication policy",
      "Publication system logs",
      "APA connectivity documentation",
      "Trade publication records",
      "Deferral documentation",
    ],
  },
  {
    id: "MIFID-022",
    name: "Post-Trade Transparency - Non-Equity Instruments",
    description:
      "Publish post-trade information on executed transactions in non-equity instruments with timing and deferral provisions calibrated by instrument type. Deferrals are available for large in scale transactions or transactions in illiquid instruments. For crypto-derivative transactions, publication requirements apply based on underlying asset classification and liquidity determination.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Implement tiered publication timing based on instrument classification. Apply deferrals where threshold criteria met. Establish end-of-day publication for deferred transactions.",
    testingProcedure:
      "Verify publication timing by instrument class. Review deferral justifications. Test end-of-day deferred publication processes.",
    evidenceRequired: [
      "Non-equity publication policy",
      "Instrument liquidity classifications",
      "Deferral records",
      "End-of-day publication logs",
      "NCA deferral authorizations",
    ],
  },
  {
    id: "MIFID-023",
    name: "Trading Venue Transparency Obligations",
    description:
      "Operators of regulated markets, MTFs, and OTFs must implement transparency arrangements as trading venues, including pre-trade quote publication, post-trade transaction publication, and data provision to consolidated tape providers where applicable. Crypto-asset trading platforms operating as MTFs must implement full MiFID transparency framework.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Implement complete transparency technology stack for trading venue operation. Establish data feeds for consolidated tape providers. Configure waiver and deferral management systems.",
    testingProcedure:
      "Test trading venue transparency systems. Verify data feed quality and timeliness. Review waiver/deferral application accuracy.",
    evidenceRequired: [
      "Trading venue transparency specifications",
      "Data feed agreements",
      "System audit reports",
      "NCA venue authorization",
      "Transparency compliance testing",
    ],
  },
  {
    id: "MIFID-024",
    name: "Systematic Internaliser Obligations",
    description:
      "Determine systematic internaliser (SI) status for equity and non-equity instruments by assessing whether the firm deals on own account in an organized, frequent, systematic, and substantial basis outside trading venues. SIs have quote publication obligations with specific size and timing requirements. For crypto-asset instruments, assess SI status based on OTC dealing activity in MiFID-qualifying instruments.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Implement SI threshold monitoring by instrument class. Establish quarterly SI status assessment. Configure quote publication systems if SI thresholds triggered.",
    testingProcedure:
      "Review SI threshold calculations. Verify quote publication if SI status triggered. Test SI obligation compliance.",
    evidenceRequired: [
      "SI status assessment methodology",
      "Quarterly SI threshold calculations",
      "Quote publication records if applicable",
      "OTC dealing activity reports",
      "SI notification to NCA",
    ],
  },
  {
    id: "MIFID-025",
    name: "Reference Data Reporting",
    description:
      "Submit reference data to competent authorities for all financial instruments admitted to trading or traded on trading venues, and for OTC derivatives. Reference data enables transaction reporting matching and market surveillance. For new crypto-asset instruments, submit reference data before trading commences including instrument identifiers (ISIN/FISN), trading venue identifiers, and instrument characteristics.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Implement reference data submission for new instrument listings. Establish ISIN/FISN application processes for tokenized instruments. Configure daily reference data file submissions to FIRDS.",
    testingProcedure:
      "Verify reference data submission completeness. Test ISIN application processes. Review FIRDS submission logs.",
    evidenceRequired: [
      "Reference data submission policy",
      "ISIN application records",
      "FIRDS submission logs",
      "Instrument reference database",
      "NCA acknowledgments",
    ],
  },
  {
    id: "MIFID-026",
    name: "Market Data Disaggregation",
    description:
      "Provide market data on a disaggregated basis, allowing clients to purchase pre-trade and post-trade transparency data separately and by asset class. Pricing must be reasonable commercial basis and data must be available on non-discriminatory terms. For crypto-asset trading venues, implement market data services meeting disaggregation and pricing requirements.",
    category: "organizational",
    priority: "medium",
    framework: "MiFID II",
    domain: "Market Transparency",
    implementationGuidance:
      "Design market data products with disaggregated offering structure. Establish reasonable commercial basis pricing methodology. Implement non-discriminatory access controls.",
    testingProcedure:
      "Review market data product offerings. Verify pricing methodology reasonableness. Test client access to disaggregated data.",
    evidenceRequired: [
      "Market data policy",
      "Pricing methodology",
      "Product disaggregation documentation",
      "Client access records",
      "Commercial reasonableness analysis",
    ],
  },

  // ============================================
  // TRANSACTION REPORTING (MIFID-027 to MIFID-034)
  // RTS 25 reporting, order records, data quality, clock synchronization
  // ============================================
  {
    id: "MIFID-027",
    name: "Transaction Reporting to Competent Authorities",
    description:
      "Report complete and accurate transaction reports to competent authorities for all transactions in financial instruments, as close to real-time as possible and no later than close of following working day. Reports must include 65 data fields covering instrument identification, transaction details, client identification, and trading capacity. For crypto-asset transactions, ensure blockchain-specific identifiers and transaction hashes are correctly mapped to reporting fields.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement transaction reporting system meeting RTS 25 schema. Configure ARM connectivity or NCA direct reporting. Map blockchain transaction data to required reporting fields.",
    testingProcedure:
      "Test transaction report completeness and accuracy. Verify reporting timeliness. Review ARM feedback and error rates.",
    evidenceRequired: [
      "Transaction reporting policy",
      "ARM agreements or NCA reporting authorization",
      "Daily reporting logs",
      "Error resolution records",
      "Reporting completeness metrics",
    ],
  },
  {
    id: "MIFID-028",
    name: "Order Record Keeping (RTS 25)",
    description:
      "Maintain records of orders received and executed including order identification, time of receipt, order characteristics, client identification, and all modifications or cancellations. Order records must be retained for five years and available to competent authorities on request. For crypto-asset orders, include wallet addresses, blockchain network identifiers, and smart contract addresses where applicable.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement order management system capturing all required RTS 25 fields. Configure order lifecycle tracking including amendments and cancellations. Establish five-year retention with regulatory retrieval capability.",
    testingProcedure:
      "Test order record completeness. Verify lifecycle tracking accuracy. Review retrieval capabilities for regulatory requests.",
    evidenceRequired: [
      "Order record keeping policy",
      "OMS system specifications",
      "Sample order records",
      "Retention configuration",
      "Regulatory retrieval test results",
    ],
  },
  {
    id: "MIFID-029",
    name: "Client Identification for Reporting",
    description:
      "Obtain and verify client identification information necessary for transaction reporting including Legal Entity Identifiers (LEIs) for legal entities and national identifiers for natural persons. Client identification must be obtained before executing transactions. For crypto-asset clients, link wallet addresses to verified client identities for reporting purposes.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement client onboarding capturing LEI or national identifier. Verify identifier validity against official databases. Configure reporting systems to populate client identifiers correctly.",
    testingProcedure:
      "Verify LEI capture at client onboarding. Test identifier population in transaction reports. Review identifier verification procedures.",
    evidenceRequired: [
      "Client identification policy",
      "LEI verification records",
      "National identifier documentation",
      "Reporting system configuration",
      "Identifier error reports",
    ],
  },
  {
    id: "MIFID-030",
    name: "Trading Venue and Instrument Identification",
    description:
      "Use standardized identifiers for trading venues (MIC codes) and financial instruments (ISIN) in all transaction reports and order records. Obtain instrument identifiers from authorized sources and maintain mapping between internal product codes and regulatory identifiers. For tokenized instruments, ensure ISIN assignment before trading and correct MIC usage for blockchain-based venues.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement reference data management for venue and instrument identifiers. Establish ISIN application procedures for new tokenized instruments. Configure identifier validation in trade capture.",
    testingProcedure:
      "Verify identifier usage in transaction reports. Test ISIN application procedures. Review identifier mapping accuracy.",
    evidenceRequired: [
      "Reference data management policy",
      "ISIN register",
      "MIC code mapping",
      "Identifier validation logs",
      "New instrument ISIN applications",
    ],
  },
  {
    id: "MIFID-031",
    name: "Data Quality Standards",
    description:
      "Implement data quality controls ensuring transaction reports and order records are complete, accurate, and submitted on time. Monitor rejection rates from ARMs and NCAs, investigate and correct errors promptly, and maintain data quality metrics. For crypto-asset reporting, validate blockchain data accuracy including transaction hashes, block numbers, and confirmation status.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement pre-submission validation against RTS 25 schema. Monitor ARM rejection feedback and error resolution. Establish data quality dashboards and escalation thresholds.",
    testingProcedure:
      "Review data quality metrics. Test validation rule effectiveness. Verify error investigation and resolution.",
    evidenceRequired: [
      "Data quality policy",
      "Validation rule documentation",
      "Error rate reports",
      "Correction records",
      "Data quality dashboards",
    ],
  },
  {
    id: "MIFID-032",
    name: "Clock Synchronization Requirements",
    description:
      "Synchronize business clocks to Coordinated Universal Time (UTC) with accuracy appropriate to activity type: one second for trading venues and high-frequency trading members, one millisecond for voice trading. All timestamps in records and reports must use synchronized clocks. For blockchain transactions, reconcile on-chain timestamps with internal system timestamps.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement NTP or GPS time synchronization meeting accuracy requirements. Configure all trading and reporting systems to use synchronized time source. Document blockchain timestamp reconciliation methodology.",
    testingProcedure:
      "Verify clock synchronization accuracy. Test timestamp consistency across systems. Review blockchain timestamp reconciliation.",
    evidenceRequired: [
      "Clock synchronization policy",
      "NTP configuration documentation",
      "Synchronization accuracy logs",
      "Timestamp audit reports",
      "Blockchain timestamp mapping",
    ],
  },
  {
    id: "MIFID-033",
    name: "Reporting Through Approved Reporting Mechanisms",
    description:
      "Submit transaction reports through Approved Reporting Mechanisms (ARMs) authorized by competent authorities or report directly to NCAs where permitted. Establish ARM connectivity agreements, implement message protocols, and monitor submission confirmations. For crypto-asset transactions, ensure ARM can process instrument identifiers and transaction characteristics.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Select and contract with authorized ARM. Implement ARM connectivity and message format requirements. Establish submission monitoring and error handling procedures.",
    testingProcedure:
      "Verify ARM authorization status. Test connectivity and message submission. Review submission confirmation monitoring.",
    evidenceRequired: [
      "ARM agreement",
      "Connectivity specifications",
      "Submission logs",
      "Confirmation records",
      "Error handling documentation",
    ],
  },
  {
    id: "MIFID-034",
    name: "Cancellation and Correction Reporting",
    description:
      "Submit cancellations and amendments for previously reported transactions within required timeframes. Cancel reports for transactions reported in error and submit corrected reports for inaccurate data. Maintain audit trail of all corrections. For blockchain transactions, address corrections where on-chain data is immutable by reporting correcting entries.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Transaction Reporting",
    implementationGuidance:
      "Implement cancellation and correction submission capability. Establish error detection and correction workflows. Document immutable blockchain data correction approach.",
    testingProcedure:
      "Test cancellation and correction submission. Review error detection triggers. Verify audit trail completeness.",
    evidenceRequired: [
      "Correction policy",
      "Cancellation records",
      "Amendment submissions",
      "Audit trail documentation",
      "Error detection reports",
    ],
  },

  // ============================================
  // ALGORITHMIC & HFT TRADING (MIFID-035 to MIFID-040)
  // Algorithm testing, kill switches, market making, DEA controls
  // ============================================
  {
    id: "MIFID-035",
    name: "Algorithmic Trading Authorization and Controls",
    description:
      "Implement effective systems and risk controls for algorithmic trading including pre-trade controls (price collars, maximum order values, maximum order volumes), real-time monitoring, and post-trade surveillance. Notify home NCA of algorithmic trading activity and maintain authorization covering algorithmic trading. For crypto-asset algorithmic trading, controls must address blockchain-specific risks including network latency, smart contract execution, and cross-chain arbitrage.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Algorithmic & HFT Trading",
    implementationGuidance:
      "Implement algorithmic trading governance framework. Configure pre-trade risk controls appropriate to crypto-asset volatility. Establish real-time algorithm performance monitoring.",
    testingProcedure:
      "Test pre-trade control effectiveness. Verify monitoring coverage. Review algorithm performance reports.",
    evidenceRequired: [
      "Algorithmic trading policy",
      "Pre-trade control configuration",
      "Monitoring dashboards",
      "Algorithm inventory",
      "NCA notification",
    ],
  },
  {
    id: "MIFID-036",
    name: "Algorithm Testing and Deployment",
    description:
      "Test trading algorithms in non-production environments before deployment and after material changes. Testing must verify algorithm behavior under stressed market conditions and ensure controls function correctly. Document testing procedures and results. For crypto-asset algorithms, testing must include blockchain testnet deployment and simulation of network congestion scenarios.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Algorithmic & HFT Trading",
    implementationGuidance:
      "Establish algorithm testing environment including blockchain testnets. Define testing scenarios covering normal and stressed conditions. Implement change management requiring testing before production deployment.",
    testingProcedure:
      "Review testing documentation for deployed algorithms. Verify testing covers required scenarios. Test change management compliance.",
    evidenceRequired: [
      "Algorithm testing policy",
      "Test environment specifications",
      "Testing records",
      "Change management approvals",
      "Stress scenario documentation",
    ],
  },
  {
    id: "MIFID-037",
    name: "Kill Switch and Circuit Breaker Implementation",
    description:
      "Implement kill switches enabling immediate cancellation of all unexecuted orders and cessation of trading activity. Trading venues must implement circuit breakers halting trading during abnormal price movements. For crypto-asset trading, kill switches must address both centralized order books and smart contract interactions with capability to pause contract execution where applicable.",
    category: "technical",
    priority: "critical",
    framework: "MiFID II",
    domain: "Algorithmic & HFT Trading",
    implementationGuidance:
      "Implement kill switch with sub-second order cancellation capability. Configure circuit breaker thresholds calibrated to crypto-asset volatility. Test kill switch activation procedures regularly.",
    testingProcedure:
      "Test kill switch activation and order cancellation. Verify circuit breaker trigger levels. Review regular testing records.",
    evidenceRequired: [
      "Kill switch documentation",
      "Circuit breaker configuration",
      "Testing records",
      "Activation logs",
      "Procedure documentation",
    ],
  },
  {
    id: "MIFID-038",
    name: "Market Making Obligations",
    description:
      "Where providing market making activity, enter into binding market making agreements with trading venues or have policies defining market making strategy. Market makers must post quotes at competitive prices with adequate size during specified trading hours. For crypto-asset market making, address liquidity provision across multiple venues and manage inventory risk from position accumulation.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Algorithmic & HFT Trading",
    implementationGuidance:
      "Document market making strategy and venue agreements. Establish quote publication schedules and size requirements. Implement inventory risk management for market making positions.",
    testingProcedure:
      "Verify compliance with market making obligations. Review quote publication metrics. Test inventory risk controls.",
    evidenceRequired: [
      "Market making agreements",
      "Strategy documentation",
      "Quote publication records",
      "Inventory reports",
      "Venue correspondence",
    ],
  },
  {
    id: "MIFID-039",
    name: "Direct Electronic Access Controls",
    description:
      "Implement controls for clients using direct electronic access (DEA) to trading venues, including due diligence on DEA clients, pre-trade controls preventing limit breaches, real-time monitoring, and capability to immediately stop DEA client access. DEA providers remain responsible for DEA client trading. For crypto-asset DEA, controls must address API access to order submission and smart contract interaction permissions.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Algorithmic & HFT Trading",
    implementationGuidance:
      "Implement DEA client onboarding with appropriate due diligence. Configure client-specific pre-trade limits. Establish DEA monitoring and client suspension capability.",
    testingProcedure:
      "Review DEA client due diligence files. Test pre-trade limit enforcement. Verify suspension capability.",
    evidenceRequired: [
      "DEA policy",
      "Client due diligence records",
      "Pre-trade limit configuration",
      "Monitoring reports",
      "Suspension procedure documentation",
    ],
  },
  {
    id: "MIFID-040",
    name: "High-Frequency Trading Notification",
    description:
      "Notify home NCA if engaging in high-frequency trading techniques characterized by infrastructure minimizing latencies, system determination of order parameters without human intervention, and high message rates. HFT firms face enhanced organizational requirements including senior management approval and enhanced record keeping. For crypto-asset HFT, assess whether MEV strategies or cross-chain arbitrage constitute HFT.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Algorithmic & HFT Trading",
    implementationGuidance:
      "Assess trading activity against HFT criteria. Submit HFT notification to NCA if applicable. Implement enhanced governance for HFT activity.",
    testingProcedure:
      "Review HFT assessment documentation. Verify NCA notification if applicable. Test enhanced record keeping compliance.",
    evidenceRequired: [
      "HFT assessment documentation",
      "NCA notification if applicable",
      "Senior management approvals",
      "Enhanced record keeping",
      "Infrastructure documentation",
    ],
  },

  // ============================================
  // COMMODITY DERIVATIVES (MIFID-041 to MIFID-045)
  // Position limits, position reporting, ancillary exemption
  // ============================================
  {
    id: "MIFID-041",
    name: "Commodity Derivative Position Limits",
    description:
      "Comply with position limits set by competent authorities for commodity derivatives to prevent market abuse and support orderly pricing. Position limits apply to the net position that can be held in commodity derivative contracts. For crypto-asset linked commodity derivatives (e.g., Bitcoin futures), position limits may apply if the derivative is traded on a MiFID venue and the underlying qualifies as commodity.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Commodity Derivatives",
    implementationGuidance:
      "Monitor position limits published by trading venues and NCAs. Implement position monitoring against applicable limits. Establish alerts for limit approaching thresholds.",
    testingProcedure:
      "Verify position limit monitoring. Review alert generation and escalation. Test limit breach response procedures.",
    evidenceRequired: [
      "Position limit monitoring policy",
      "Limit register by contract",
      "Position reports",
      "Breach alert logs",
      "Escalation records",
    ],
  },
  {
    id: "MIFID-042",
    name: "Position Reporting",
    description:
      "Submit position reports to trading venues and competent authorities for commodity derivative positions above reporting thresholds. Reports must be submitted daily and categorize positions by type (risk-reducing for commercial activity, other). Trading venues must publish aggregate position reports. For crypto-linked commodity derivatives, position reporting applies based on contract classification.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Commodity Derivatives",
    implementationGuidance:
      "Implement position reporting capability meeting venue and NCA requirements. Establish position categorization methodology. Configure automated daily reporting.",
    testingProcedure:
      "Verify position report submission. Review categorization accuracy. Test reporting timeliness.",
    evidenceRequired: [
      "Position reporting policy",
      "Daily position reports",
      "Categorization documentation",
      "Submission confirmations",
      "Threshold monitoring",
    ],
  },
  {
    id: "MIFID-043",
    name: "Position Management Controls",
    description:
      "Trading venues must establish position management controls for commodity derivative contracts including ability to monitor open interest, access position information from members, require position reduction, and close out positions. For crypto-asset commodity derivatives, venues must have technical capability to enforce position limits on blockchain-based positions.",
    category: "technical",
    priority: "high",
    framework: "MiFID II",
    domain: "Commodity Derivatives",
    implementationGuidance:
      "Implement open interest monitoring for commodity derivatives. Establish member position information access. Configure position reduction and close-out capabilities.",
    testingProcedure:
      "Verify position management controls. Test position reduction capability. Review control effectiveness.",
    evidenceRequired: [
      "Position management policy",
      "Open interest reports",
      "Member position access documentation",
      "Control testing records",
      "Close-out procedures",
    ],
  },
  {
    id: "MIFID-044",
    name: "Ancillary Activity Exemption Assessment",
    description:
      "Assess eligibility for ancillary activity exemption from authorization if dealing on own account in commodity derivatives is ancillary to main business. Annual assessment required using specified calculations (speculative vs hedging activity, overall market size comparison). For firms trading crypto-asset commodity derivatives, exemption eligibility depends on core business activity classification.",
    category: "organizational",
    priority: "medium",
    framework: "MiFID II",
    domain: "Commodity Derivatives",
    implementationGuidance:
      "Conduct annual ancillary activity calculation. Document main business activity and hedging rationale. Submit exemption notification to NCA if claiming exemption.",
    testingProcedure:
      "Review ancillary activity calculations. Verify hedging categorization. Test calculation methodology.",
    evidenceRequired: [
      "Ancillary activity calculation",
      "Main business documentation",
      "Hedging justification",
      "NCA notification if applicable",
      "Annual reassessment records",
    ],
  },
  {
    id: "MIFID-045",
    name: "Commodity Derivative Hedging Exemption",
    description:
      "Apply for hedging exemption from position limits where positions are objectively measurable as reducing risks directly relating to commercial activity. Hedging exemption requests must be submitted to relevant NCA with supporting documentation. For crypto-linked commodities, hedging relationships must be clearly documented with commercial activity.",
    category: "organizational",
    priority: "medium",
    framework: "MiFID II",
    domain: "Commodity Derivatives",
    implementationGuidance:
      "Document hedging relationships and commercial activities. Submit hedging exemption applications to NCA. Maintain ongoing documentation of hedging effectiveness.",
    testingProcedure:
      "Verify hedging exemption applications. Review hedging relationship documentation. Test exemption usage monitoring.",
    evidenceRequired: [
      "Hedging exemption applications",
      "Commercial activity documentation",
      "Hedging effectiveness analysis",
      "NCA approval letters",
      "Ongoing monitoring records",
    ],
  },

  // ============================================
  // THIRD COUNTRY FIRMS (MIFID-046 to MIFID-050)
  // Equivalence, branch requirements, reverse solicitation
  // ============================================
  {
    id: "MIFID-046",
    name: "Third Country Equivalence Assessment",
    description:
      "For third country (non-EU/EEA) firms seeking to provide investment services in the EU, assess applicability of equivalence decisions by the European Commission. Where equivalence is established, third country firms may provide services to eligible counterparties and professional clients without branch establishment. For crypto-asset third country firms, equivalence status of home jurisdiction is critical for EU market access.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Third Country Firms",
    implementationGuidance:
      "Monitor European Commission equivalence decisions for home jurisdiction. Assess client categories that can be served under equivalence. Document equivalence status in compliance records.",
    testingProcedure:
      "Verify equivalence decision applicability. Review client category compliance. Test equivalence documentation.",
    evidenceRequired: [
      "Equivalence assessment documentation",
      "EC equivalence decision",
      "Client category verification",
      "Legal opinion on applicability",
      "Ongoing monitoring records",
    ],
  },
  {
    id: "MIFID-047",
    name: "Third Country Branch Establishment",
    description:
      "Establish authorized branch in EU Member State to provide investment services to retail clients or where equivalence is not available. Branch authorization is granted by host Member State NCA and requires meeting organizational, capital, and conduct requirements. For third country crypto-asset firms, branch establishment may be required depending on target client base and services offered.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Third Country Firms",
    implementationGuidance:
      "Submit branch authorization application to host Member State NCA. Establish branch organization meeting local requirements. Implement conduct arrangements for EU clients.",
    testingProcedure:
      "Verify branch authorization status. Review organizational compliance. Test conduct arrangement effectiveness.",
    evidenceRequired: [
      "Branch authorization application",
      "NCA approval",
      "Branch organizational documentation",
      "Capital adequacy records",
      "Conduct arrangements",
    ],
  },
  {
    id: "MIFID-048",
    name: "Third Country Branch Conduct Requirements",
    description:
      "Third country branches must comply with MiFID II conduct of business requirements including client categorization, suitability, best execution, and client asset protection for services provided to EU clients. Additional requirements may be imposed by host Member State. For crypto-asset branch operations, conduct requirements apply fully to all EU client services.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Third Country Firms",
    implementationGuidance:
      "Implement full MiFID conduct requirements for branch operations. Monitor host state additional requirements. Train branch staff on EU conduct obligations.",
    testingProcedure:
      "Verify conduct requirement compliance. Review host state requirement adherence. Test staff knowledge.",
    evidenceRequired: [
      "Conduct policy for EU operations",
      "Staff training records",
      "Compliance monitoring reports",
      "Host state requirement register",
      "Client treatment documentation",
    ],
  },
  {
    id: "MIFID-049",
    name: "Reverse Solicitation Rules",
    description:
      "Third country firms may provide investment services to EU clients where the client initiates the service request without prior solicitation (reverse solicitation). Document client initiation and ensure no marketing or solicitation activities in the EU. For crypto-asset services, reverse solicitation claims are subject to strict scrutiny by regulators.",
    category: "organizational",
    priority: "high",
    framework: "MiFID II",
    domain: "Third Country Firms",
    implementationGuidance:
      "Document client-initiated contact for all reverse solicitation claims. Prohibit marketing activities targeting EU clients where relying on reverse solicitation. Train staff on reverse solicitation requirements.",
    testingProcedure:
      "Review reverse solicitation documentation. Test marketing prohibition compliance. Verify client initiation evidence.",
    evidenceRequired: [
      "Reverse solicitation policy",
      "Client initiation documentation",
      "Marketing restriction records",
      "Staff training records",
      "Legal opinion on applicability",
    ],
  },
  {
    id: "MIFID-050",
    name: "Third Country Firm ESMA Registration",
    description:
      "Third country firms providing services under equivalence must register with ESMA and maintain registration status. Registration requires notification of services provided, home country authorization details, and cooperation arrangements. For crypto-asset third country firms operating under equivalence, ESMA registration is mandatory before commencing EU services.",
    category: "organizational",
    priority: "critical",
    framework: "MiFID II",
    domain: "Third Country Firms",
    implementationGuidance:
      "Submit ESMA registration application with required information. Maintain accurate registration details. Establish cooperation with ESMA and home country authority.",
    testingProcedure:
      "Verify ESMA registration status. Review registration information accuracy. Test cooperation arrangement compliance.",
    evidenceRequired: [
      "ESMA registration application",
      "Registration confirmation",
      "Ongoing notification records",
      "Cooperation agreements",
      "Registration update records",
    ],
  },
];

// ============================================
// MiFID II CONTROL SUMMARY
// ============================================

export const MIFID_II_CONTROL_SUMMARY = {
  authorizationLicensing: 8,
  investorProtection: 10,
  marketTransparency: 8,
  transactionReporting: 8,
  algorithmicHftTrading: 6,
  commodityDerivatives: 5,
  thirdCountryFirms: 5,
  total: 50,
  framework: "MiFID II (EU Directive 2014/65/EU)",
  jurisdiction: "European Union / European Economic Area",
  applicability:
    "Investment firms providing services in MiFID-qualifying crypto-assets and blockchain-based financial instruments",
  effectiveDate: "January 3, 2018 (with ongoing amendments)",
  keyRegulations: [
    "MiFID II Directive 2014/65/EU",
    "MiFIR Regulation 600/2014",
    "RTS 25 Transaction Reporting",
    "RTS 27/28 Best Execution Reporting",
    "IFR/IFD Investment Firm Prudential Requirements",
    "Commission Delegated Regulations",
  ],
};
