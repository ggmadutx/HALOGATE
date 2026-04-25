import { ControlDefinition } from "./types";

export const VASP_CONTROLS: ControlDefinition[] = [
  // EU MiCA Requirements
  {
    id: "VASP-EU-1",
    name: "MiCA Authorization Application",
    description:
      "Submit complete authorization application to competent authority including business plan, governance arrangements, and proof of good repute for management.",
    objective:
      "Obtain regulatory authorization to operate as a crypto-asset service provider within the EU under MiCA framework.",
    category: "organizational",
    domain: "EU Licensing",
    ref: "MiCA Art. 59-62",
  },
  {
    id: "VASP-EU-2",
    name: "EU Capital Requirements",
    description:
      "Maintain minimum capital requirements based on service type: EUR 50,000 for custody, EUR 125,000 for exchange/trading, EUR 150,000 for own-account dealing.",
    objective: "Ensure adequate financial resources to absorb losses and protect client assets.",
    category: "organizational",
    domain: "EU Licensing",
    ref: "MiCA Art. 67",
  },
  {
    id: "VASP-EU-3",
    name: "EU Prudential Safeguards",
    description:
      "Implement safeguards including professional indemnity insurance or comparable guarantee covering territories of operation.",
    objective:
      "Provide financial protection against operational failures and professional negligence.",
    category: "organizational",
    domain: "EU Licensing",
    ref: "MiCA Art. 67(3)",
  },
  {
    id: "VASP-EU-4",
    name: "EU Governance Requirements",
    description:
      "Establish robust governance arrangements with clear organizational structure, well-defined responsibilities, and effective risk management procedures.",
    objective: "Ensure sound management and internal control mechanisms.",
    category: "organizational",
    domain: "EU Licensing",
    ref: "MiCA Art. 68",
  },

  // UK FCA Requirements
  {
    id: "VASP-UK-1",
    name: "FCA Registration Application",
    description:
      "Complete FCA cryptoasset registration including AML/CTF compliance demonstration and fit-and-proper assessment of key personnel.",
    objective: "Obtain FCA registration to lawfully conduct cryptoasset activities in the UK.",
    category: "organizational",
    domain: "UK Licensing",
    ref: "MLR 2017 Part 11",
  },
  {
    id: "VASP-UK-2",
    name: "UK Fit and Proper Assessment",
    description:
      "Demonstrate that beneficial owners, officers, and managers are fit and proper through background checks, competency assessments, and financial probity reviews.",
    objective: "Ensure individuals in key positions meet integrity and competence standards.",
    category: "organizational",
    domain: "UK Licensing",
    ref: "MLR 2017 Reg. 58",
  },
  {
    id: "VASP-UK-3",
    name: "UK Financial Promotions Compliance",
    description:
      "Ensure all cryptoasset financial promotions are fair, clear, and not misleading, with required risk warnings and approved by authorized persons.",
    objective: "Protect consumers from misleading marketing and ensure transparent communication.",
    category: "organizational",
    domain: "UK Licensing",
    ref: "FCA COBS 4",
  },

  // Singapore MAS Requirements
  {
    id: "VASP-SG-1",
    name: "MAS DPT License Application",
    description:
      "Apply for Digital Payment Token service license under Payment Services Act, including technology risk assessment and business continuity plans.",
    objective: "Obtain authorization to provide DPT services in Singapore.",
    category: "organizational",
    domain: "Singapore Licensing",
    ref: "PSA 2019 Part 3",
  },
  {
    id: "VASP-SG-2",
    name: "Singapore Capital Requirements",
    description:
      "Maintain base capital of SGD 250,000 for Standard Payment Institution or SGD 100,000 for Major Payment Institution status.",
    objective: "Demonstrate financial stability and ability to meet operational obligations.",
    category: "organizational",
    domain: "Singapore Licensing",
    ref: "PSA 2019 Part 4",
  },
  {
    id: "VASP-SG-3",
    name: "Singapore Technology Risk Management",
    description:
      "Implement comprehensive technology risk management framework aligned with MAS TRM Guidelines including cybersecurity measures.",
    objective: "Ensure robust IT governance and protection against technology-related risks.",
    category: "technical",
    domain: "Singapore Licensing",
    ref: "MAS TRM Guidelines",
  },

  // UAE VARA Requirements
  {
    id: "VASP-UAE-1",
    name: "VARA License Application",
    description:
      "Submit Virtual Asset Regulatory Authority license application for Dubai including detailed business plan and compliance program.",
    objective: "Obtain VARA authorization to operate virtual asset services in Dubai.",
    category: "organizational",
    domain: "UAE Licensing",
    ref: "VARA Regulations 2022",
  },
  {
    id: "VASP-UAE-2",
    name: "UAE Operational Requirements",
    description:
      "Establish physical presence in UAE with local substance, qualified personnel, and adequate operational infrastructure.",
    objective:
      "Demonstrate genuine business establishment and operational capability in jurisdiction.",
    category: "organizational",
    domain: "UAE Licensing",
    ref: "VARA Rule Book",
  },
  {
    id: "VASP-UAE-3",
    name: "UAE Client Asset Segregation",
    description:
      "Maintain strict segregation of client virtual assets with independent custody arrangements and real-time reconciliation.",
    objective: "Protect client assets from operational risks and insolvency scenarios.",
    category: "technical",
    domain: "UAE Licensing",
    ref: "VARA Client Assets Rules",
  },

  // Hong Kong SFC Requirements
  {
    id: "VASP-HK-1",
    name: "SFC VASP License Application",
    description:
      "Apply for Securities and Futures Commission Type 1 or Type 7 license for virtual asset trading platforms serving Hong Kong investors.",
    objective: "Obtain regulatory authorization for virtual asset trading platform operations.",
    category: "organizational",
    domain: "Hong Kong Licensing",
    ref: "SFO Schedule 5",
  },
  {
    id: "VASP-HK-2",
    name: "Hong Kong Professional Investor Requirements",
    description:
      "Implement systems to verify professional investor status and suitability assessment for retail investor access where permitted.",
    objective: "Ensure appropriate investor protection based on investor classification.",
    category: "technical",
    domain: "Hong Kong Licensing",
    ref: "SFC VA Guidelines",
  },
  {
    id: "VASP-HK-3",
    name: "Hong Kong Insurance Requirements",
    description:
      "Maintain insurance coverage for client virtual assets held in hot wallets (minimum 50%) and cold storage arrangements.",
    objective: "Provide financial protection against theft, loss, and custody failures.",
    category: "organizational",
    domain: "Hong Kong Licensing",
    ref: "SFC VA Guidelines Para 7.9",
  },

  // Japan FSA Requirements
  {
    id: "VASP-JP-1",
    name: "JFSA CAES Registration",
    description:
      "Register as Crypto-Asset Exchange Service provider with Japan Financial Services Agency including capital and governance requirements.",
    objective: "Obtain authorization to operate crypto-asset exchange services in Japan.",
    category: "organizational",
    domain: "Japan Licensing",
    ref: "PSA Art. 63-2",
  },
  {
    id: "VASP-JP-2",
    name: "Japan Cold Wallet Requirements",
    description:
      "Maintain 95% or more of customer crypto-assets in cold wallets with multi-signature controls and physical security measures.",
    objective: "Minimize exposure to hot wallet security risks and potential theft.",
    category: "technical",
    domain: "Japan Licensing",
    ref: "JFSA Cabinet Order Art. 25",
  },
  {
    id: "VASP-JP-3",
    name: "Japan User Protection Fund",
    description:
      "Participate in user protection fund or maintain equivalent guarantees to compensate users in case of business failure.",
    objective: "Ensure customer compensation mechanisms are in place for operational failures.",
    category: "organizational",
    domain: "Japan Licensing",
    ref: "PSA Art. 63-11-2",
  },

  // Switzerland FINMA Requirements
  {
    id: "VASP-CH-1",
    name: "FINMA Authorization Application",
    description:
      "Submit FINMA FinTech or banking license application for crypto custody and trading services exceeding CHF 100 million in deposits.",
    objective: "Obtain Swiss regulatory authorization for significant crypto-asset operations.",
    category: "organizational",
    domain: "Switzerland Licensing",
    ref: "FinIA Art. 3",
  },
  {
    id: "VASP-CH-2",
    name: "Switzerland AML/KYC Framework",
    description:
      "Implement AML/KYC procedures aligned with Swiss Anti-Money Laundering Act and FINMA AML Ordinance requirements.",
    objective: "Comply with Swiss AML standards for virtual asset service providers.",
    category: "organizational",
    domain: "Switzerland Licensing",
    ref: "AMLA Art. 3-11",
  },
  {
    id: "VASP-CH-3",
    name: "Switzerland Blockchain Segregation",
    description:
      "Ensure crypto-assets held in custody are legally segregated from VASP assets with clear ownership documentation.",
    objective: "Protect customer assets in bankruptcy through Swiss DLT Act provisions.",
    category: "technical",
    domain: "Switzerland Licensing",
    ref: "DLT Act Art. 973d",
  },

  // US Federal and State Requirements
  {
    id: "VASP-US-1",
    name: "US Money Transmitter Licensing",
    description:
      "Obtain money transmitter licenses in each state where services are offered, with FinCEN MSB registration at federal level.",
    objective:
      "Comply with federal and state-level licensing requirements for virtual currency transmission.",
    category: "organizational",
    domain: "US Licensing",
    ref: "BSA 31 CFR 1010",
  },
  {
    id: "VASP-US-2",
    name: "US State-by-State Compliance",
    description:
      "Maintain licenses and comply with specific requirements across all operational states including NY BitLicense where applicable.",
    objective: "Ensure comprehensive state-level regulatory compliance.",
    category: "organizational",
    domain: "US Licensing",
    ref: "NYDFS BitLicense",
  },
  {
    id: "VASP-US-3",
    name: "US Surety Bond Requirements",
    description:
      "Maintain required surety bonds for each state license, ranging from $10,000 to $5,000,000 depending on transaction volume and state.",
    objective: "Provide financial protection for consumers through bonding requirements.",
    category: "organizational",
    domain: "US Licensing",
    ref: "State MTL Requirements",
  },
  {
    id: "VASP-US-4",
    name: "SEC/CFTC Classification Analysis",
    description:
      "Conduct legal analysis to determine if offered tokens constitute securities (SEC) or commodities (CFTC) requiring additional registration.",
    objective:
      "Identify and comply with applicable federal securities and commodities regulations.",
    category: "organizational",
    domain: "US Licensing",
    ref: "Securities Act 1933",
  },

  // Cross-Jurisdictional Requirements
  {
    id: "VASP-XJ-1",
    name: "Multi-Jurisdiction License Tracking",
    description:
      "Implement centralized license management system to track authorization status, renewal dates, and compliance requirements across all jurisdictions.",
    objective: "Maintain continuous compliance across global regulatory landscape.",
    category: "organizational",
    domain: "Cross-Jurisdictional",
    ref: "Best Practice",
  },
  {
    id: "VASP-XJ-2",
    name: "Regulatory Change Monitoring",
    description:
      "Establish regulatory intelligence function to monitor VASP licensing requirement changes across all operational jurisdictions.",
    objective: "Proactively adapt to evolving regulatory requirements globally.",
    category: "organizational",
    domain: "Cross-Jurisdictional",
    ref: "Best Practice",
  },
  {
    id: "VASP-XJ-3",
    name: "Cross-Border Service Restrictions",
    description:
      "Implement geofencing and jurisdiction detection to prevent unlicensed cross-border service provision.",
    objective: "Prevent regulatory violations from unauthorized cross-border activities.",
    category: "technical",
    domain: "Cross-Jurisdictional",
    ref: "Best Practice",
  },
  {
    id: "VASP-XJ-4",
    name: "Fit and Proper Continuous Monitoring",
    description:
      "Conduct ongoing monitoring of key personnel fitness including adverse media screening, regulatory actions, and financial status changes.",
    objective:
      "Maintain compliance with fit-and-proper requirements through continuous assessment.",
    category: "organizational",
    domain: "Cross-Jurisdictional",
    ref: "FATF Rec. 15",
  },
  {
    id: "VASP-XJ-5",
    name: "Capital Adequacy Reporting",
    description:
      "Generate regular capital adequacy reports demonstrating compliance with minimum capital requirements across all jurisdictions.",
    objective: "Provide transparency on financial health to regulators.",
    category: "organizational",
    domain: "Cross-Jurisdictional",
    ref: "Multi-Jurisdictional",
  },

  // Additional Jurisdiction-Specific Requirements
  {
    id: "VASP-AU-1",
    name: "AUSTRAC DCE Registration",
    description:
      "Register as a Digital Currency Exchange with AUSTRAC and implement AML/CTF program meeting Australian regulatory requirements.",
    objective: "Obtain authorization to operate digital currency exchange services in Australia.",
    category: "organizational",
    domain: "Australia Licensing",
    ref: "AML/CTF Act 2006",
  },
  {
    id: "VASP-CA-1",
    name: "Canada MSB Registration",
    description:
      "Register as a Money Service Business with FINTRAC for virtual currency dealing and implement Canadian AML compliance program.",
    objective: "Comply with Canadian federal requirements for virtual currency services.",
    category: "organizational",
    domain: "Canada Licensing",
    ref: "PCMLTFA 2000",
  },
  {
    id: "VASP-KR-1",
    name: "Korea VASP Registration",
    description:
      "Register with Korea Financial Intelligence Unit as a Virtual Asset Service Provider with real-name account verification partnerships.",
    objective: "Obtain authorization to provide virtual asset services in South Korea.",
    category: "organizational",
    domain: "Korea Licensing",
    ref: "Specific Financial Information Act",
  },
  {
    id: "VASP-BR-1",
    name: "Brazil Virtual Asset Regulation",
    description:
      "Comply with Brazilian Central Bank virtual asset service provider framework including registration and operational requirements.",
    objective: "Meet Brazilian regulatory requirements for crypto-asset services.",
    category: "organizational",
    domain: "Brazil Licensing",
    ref: "Law 14.478/2022",
  },

  // Additional Operational Controls
  {
    id: "VASP-OP-1",
    name: "Market Surveillance System",
    description:
      "Implement automated market surveillance systems to detect manipulation, wash trading, and other abusive trading practices.",
    objective: "Maintain market integrity through systematic surveillance.",
    category: "technical",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
  {
    id: "VASP-OP-2",
    name: "Order Management Controls",
    description:
      "Implement pre-trade risk controls including order size limits, price collars, and position limits appropriate to client classification.",
    objective: "Prevent erroneous trades and protect market stability.",
    category: "technical",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
  {
    id: "VASP-OP-3",
    name: "Client Fund Reconciliation",
    description:
      "Perform daily reconciliation of client fiat and crypto-asset balances with independent verification and exception handling procedures.",
    objective: "Ensure accuracy of client account balances.",
    category: "technical",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
  {
    id: "VASP-OP-4",
    name: "Incident Response Plan",
    description:
      "Maintain documented incident response plan covering security breaches, system outages, and regulatory inquiries with defined escalation paths.",
    objective: "Enable rapid response to operational incidents.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
  {
    id: "VASP-OP-5",
    name: "Vendor Management Program",
    description:
      "Implement formal vendor management program for critical service providers including due diligence, ongoing monitoring, and contractual requirements.",
    objective: "Manage risks from third-party service providers.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
  {
    id: "VASP-OP-6",
    name: "Business Continuity Testing",
    description:
      "Conduct annual business continuity and disaster recovery testing with documented results and remediation of identified gaps.",
    objective: "Validate operational resilience through regular testing.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
];
