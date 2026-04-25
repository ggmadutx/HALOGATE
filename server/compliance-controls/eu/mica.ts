import { ControlDefinition } from "./types";

export const MICA_CONTROLS: ControlDefinition[] = [
  {
    id: "MiCA-Art59.1",
    name: "Authorization Application",
    description:
      "Crypto-asset service providers must apply for authorization to the competent authority of their home Member State before providing services.",
    objective: "Obtain regulatory authorization before operating.",
    category: "organizational",
    domain: "Authorization Requirements",
    ref: "Article 59",
  },
  {
    id: "MiCA-Art59.2",
    name: "Legal Entity Requirement",
    description:
      "Only legal persons or undertakings established in the EU may apply for authorization as a CASP.",
    objective: "Ensure CASPs have EU legal presence.",
    category: "organizational",
    domain: "Authorization Requirements",
    ref: "Article 59",
  },
  {
    id: "MiCA-Art59.3",
    name: "Authorization Scope",
    description:
      "Authorization must specify which crypto-asset services the CASP is authorized to provide.",
    objective: "Obtain authorization for specific service types.",
    category: "organizational",
    domain: "Authorization Requirements",
    ref: "Article 59",
  },
  {
    id: "MiCA-Art60.1",
    name: "Application Information Requirements",
    description:
      "Applications must include programme of operations, description of governance arrangements, proof of good repute, and other specified information.",
    objective: "Provide complete authorization application.",
    category: "organizational",
    domain: "Application for Authorization",
    ref: "Article 60",
  },
  {
    id: "MiCA-Art60.2",
    name: "Management Body Qualifications",
    description:
      "Members of management body must possess sufficient knowledge, skills, experience, and good repute.",
    objective: "Ensure qualified and reputable leadership.",
    category: "organizational",
    domain: "Application for Authorization",
    ref: "Article 60",
  },
  {
    id: "MiCA-Art62.1",
    name: "Prudential Safeguards",
    description:
      "CASPs must have prudential safeguards equal to permanent minimum capital requirements or a quarter of fixed overheads.",
    objective: "Maintain adequate financial resources.",
    category: "organizational",
    domain: "Prudential Requirements",
    ref: "Article 62",
  },
  {
    id: "MiCA-Art62.2",
    name: "Own Funds Composition",
    description:
      "Own funds of CASPs shall consist of Common Equity Tier 1 items and Tier 2 instruments.",
    objective: "Maintain appropriate quality of capital.",
    category: "organizational",
    domain: "Prudential Requirements",
    ref: "Article 62",
  },
  {
    id: "MiCA-Art63.1",
    name: "Governance Arrangements",
    description:
      "CASPs shall have robust governance arrangements including clear organizational structure with well-defined responsibilities.",
    objective: "Establish effective governance framework.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },
  {
    id: "MiCA-Art63.2",
    name: "Risk Management Framework",
    description:
      "CASPs shall establish and maintain appropriate and proportionate systems, resources, and procedures for risk management.",
    objective: "Implement comprehensive risk management.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },
  {
    id: "MiCA-Art63.3",
    name: "Internal Control Mechanisms",
    description:
      "CASPs shall implement adequate internal control mechanisms including sound administrative and accounting procedures.",
    objective: "Establish effective internal controls.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },
  {
    id: "MiCA-Art63.4",
    name: "Business Continuity Policy",
    description:
      "CASPs shall have in place a business continuity policy ensuring maintenance of essential data and functions.",
    objective: "Ensure operational resilience.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },
  {
    id: "MiCA-Art66.1",
    name: "Client Asset Segregation",
    description:
      "CASPs holding client crypto-assets shall make adequate arrangements to safeguard client ownership rights.",
    objective: "Protect client crypto-assets.",
    category: "technical",
    domain: "Safekeeping Requirements",
    ref: "Article 66",
  },
  {
    id: "MiCA-Art66.2",
    name: "Custody Policy",
    description:
      "CASPs providing custody shall establish and implement a custody policy setting out their approach to custody.",
    objective: "Document and implement custody procedures.",
    category: "organizational",
    domain: "Safekeeping Requirements",
    ref: "Article 66",
  },
  {
    id: "MiCA-Art66.3",
    name: "Liability for Loss",
    description:
      "CASPs shall be liable to clients for loss of crypto-assets as a result of malfunction or hack.",
    objective: "Accept liability for custody failures.",
    category: "organizational",
    domain: "Safekeeping Requirements",
    ref: "Article 66",
  },
  {
    id: "MiCA-Art66.4",
    name: "Private Key Protection",
    description:
      "CASPs shall implement appropriate security policies and procedures to protect private cryptographic keys.",
    objective: "Implement robust key management.",
    category: "technical",
    domain: "Safekeeping Requirements",
    ref: "Article 66",
  },
  {
    id: "MiCA-Art68.1",
    name: "Acting Honestly and Fairly",
    description:
      "CASPs shall act honestly, fairly, and professionally and in the best interests of their clients.",
    objective: "Maintain high standards of conduct.",
    category: "organizational",
    domain: "Conduct of Business",
    ref: "Article 68",
  },
  {
    id: "MiCA-Art68.2",
    name: "Fair and Clear Communications",
    description: "All information provided by CASPs shall be fair, clear, and not misleading.",
    objective: "Provide transparent client communications.",
    category: "organizational",
    domain: "Conduct of Business",
    ref: "Article 68",
  },
  {
    id: "MiCA-Art68.3",
    name: "Risk Warnings",
    description:
      "CASPs shall warn clients of risks associated with crypto-assets in a clear, fair, and not misleading manner.",
    objective: "Disclose risks to clients.",
    category: "organizational",
    domain: "Conduct of Business",
    ref: "Article 68",
  },
  {
    id: "MiCA-Art72.1",
    name: "Conflicts of Interest Policy",
    description:
      "CASPs shall establish, implement, and maintain an effective conflicts of interest policy.",
    objective: "Identify and manage conflicts of interest.",
    category: "organizational",
    domain: "Conflicts of Interest",
    ref: "Article 72",
  },
  {
    id: "MiCA-Art72.2",
    name: "Conflicts Disclosure",
    description:
      "Where conflicts cannot be adequately managed, CASPs shall disclose them to clients before acting.",
    objective: "Disclose unmanaged conflicts to clients.",
    category: "organizational",
    domain: "Conflicts of Interest",
    ref: "Article 72",
  },
  {
    id: "MiCA-Art75.1",
    name: "Complaints Handling Procedure",
    description:
      "CASPs shall establish and maintain effective and transparent procedures for prompt handling of complaints.",
    objective: "Handle client complaints effectively.",
    category: "organizational",
    domain: "Complaint Handling",
    ref: "Article 75",
  },
  {
    id: "MiCA-Art75.2",
    name: "Complaints Record Keeping",
    description:
      "CASPs shall maintain records of all complaints received and measures taken for resolution.",
    objective: "Document complaint handling.",
    category: "organizational",
    domain: "Complaint Handling",
    ref: "Article 75",
  },
  {
    id: "MiCA-Art76.1",
    name: "Outsourcing Policy",
    description:
      "CASPs that outsource operational functions shall remain fully responsible for compliance with their obligations.",
    objective: "Maintain accountability for outsourced functions.",
    category: "organizational",
    domain: "Outsourcing",
    ref: "Article 76",
  },
  {
    id: "MiCA-Art76.2",
    name: "Outsourcing Due Diligence",
    description:
      "CASPs shall ensure that service providers have the ability, capacity, and authorizations to perform outsourced functions.",
    objective: "Vet outsourcing service providers.",
    category: "organizational",
    domain: "Outsourcing",
    ref: "Article 76",
  },
  {
    id: "MiCA-Art79.1",
    name: "ICT Systems Appropriate to Services",
    description:
      "CASPs shall have in place ICT systems and security arrangements appropriate to the crypto-asset services provided.",
    objective: "Implement appropriate IT infrastructure.",
    category: "technical",
    domain: "ICT Systems Security",
    ref: "Article 79",
  },
  {
    id: "MiCA-Art79.2",
    name: "ICT Security Policy",
    description:
      "CASPs shall establish ICT security policies, protocols, and procedures to ensure data availability, authenticity, and confidentiality.",
    objective: "Document and implement ICT security policies.",
    category: "technical",
    domain: "ICT Systems Security",
    ref: "Article 79",
  },
  {
    id: "MiCA-Art79.3",
    name: "ICT Incident Management",
    description:
      "CASPs shall implement procedures to manage ICT incidents including detection, response, and notification.",
    objective: "Establish ICT incident response capability.",
    category: "technical",
    domain: "ICT Systems Security",
    ref: "Article 79",
  },
  {
    id: "MiCA-Art83.1",
    name: "Custody Record Keeping",
    description:
      "CASPs providing custody shall maintain records enabling them to distinguish assets held for one client from those held for others.",
    objective: "Maintain accurate custody records.",
    category: "technical",
    domain: "Custody and Administration",
    ref: "Article 83",
  },
  {
    id: "MiCA-Art83.2",
    name: "Client Position Reporting",
    description:
      "CASPs shall regularly provide clients with statements of their crypto-asset positions.",
    objective: "Report client positions regularly.",
    category: "technical",
    domain: "Custody and Administration",
    ref: "Article 83",
  },

  // Additional Governance Requirements
  {
    id: "MiCA-Art63.5",
    name: "Management Body Responsibility",
    description:
      "The management body shall be responsible for approving and overseeing the implementation of the governance arrangements, strategic objectives, and organizational structure.",
    objective: "Ensure board-level oversight of governance.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },
  {
    id: "MiCA-Art63.6",
    name: "Compliance Function",
    description:
      "CASPs shall establish and maintain a permanent and effective compliance function operating independently and reporting directly to the management body.",
    objective: "Ensure independent compliance oversight.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },
  {
    id: "MiCA-Art63.7",
    name: "Internal Audit Function",
    description:
      "CASPs shall establish and maintain an internal audit function separate from other functions, responsible for evaluating the adequacy and effectiveness of internal control systems.",
    objective: "Provide independent internal assurance.",
    category: "organizational",
    domain: "Governance Arrangements",
    ref: "Article 63",
  },

  // Additional Capital Adequacy Details
  {
    id: "MiCA-Art62.3",
    name: "Capital Calculation Methodology",
    description:
      "CASPs shall calculate own funds requirements using the higher of permanent minimum capital or a percentage of fixed overheads from the previous year.",
    objective: "Apply correct capital calculation methodology.",
    category: "organizational",
    domain: "Prudential Requirements",
    ref: "Article 62",
  },
  {
    id: "MiCA-Art62.4",
    name: "Capital Monitoring and Reporting",
    description:
      "CASPs shall continuously monitor capital adequacy and report to competent authorities when own funds fall below required levels or are at risk of falling.",
    objective: "Maintain ongoing capital compliance.",
    category: "organizational",
    domain: "Prudential Requirements",
    ref: "Article 62",
  },
  {
    id: "MiCA-Art67.1",
    name: "Insurance Requirements",
    description:
      "CASPs shall hold a professional indemnity insurance covering territories where services are actively marketed or a comparable guarantee.",
    objective: "Provide additional financial protection through insurance.",
    category: "organizational",
    domain: "Prudential Requirements",
    ref: "Article 67",
  },

  // Additional Custody Requirements
  {
    id: "MiCA-Art66.5",
    name: "Third-Party Custody Arrangements",
    description:
      "Where CASPs use third-party custody providers, they shall conduct due diligence and maintain contractual arrangements ensuring client asset protection.",
    objective: "Ensure third-party custody meets regulatory standards.",
    category: "organizational",
    domain: "Safekeeping Requirements",
    ref: "Article 66",
  },
  {
    id: "MiCA-Art66.6",
    name: "Client Asset Reconciliation",
    description:
      "CASPs shall perform regular reconciliations of client crypto-assets held, ensuring records match actual holdings on relevant blockchains.",
    objective: "Verify accuracy of custody records.",
    category: "technical",
    domain: "Safekeeping Requirements",
    ref: "Article 66",
  },
  {
    id: "MiCA-Art83.3",
    name: "Custody Security Standards",
    description:
      "CASPs providing custody shall implement multi-layer security controls including cold storage, multi-signature requirements, and hardware security modules.",
    objective: "Implement robust custody security architecture.",
    category: "technical",
    domain: "Custody and Administration",
    ref: "Article 83",
  },
  {
    id: "MiCA-Art83.4",
    name: "Client Consent for Asset Usage",
    description:
      "CASPs shall obtain explicit prior consent from clients before using their crypto-assets for any purpose and shall inform clients of associated risks.",
    objective: "Protect client assets through informed consent.",
    category: "organizational",
    domain: "Custody and Administration",
    ref: "Article 83",
  },

  // ── Third-Country Firm Access (Articles 59-61) ─────────────────────────────
  // These controls apply to US firms and African VASPs seeking EU market access
  // and to EU CASPs passporting across member states
  {
    id: "MiCA-Art59.4",
    name: "Third-Country Firm — No Direct EU Access Without Authorisation",
    description:
      "Third-country firms (non-EU, including US and African entities) may not provide crypto-asset services to EU clients without either (a) establishing an EU legal entity and obtaining MiCA CASP authorisation, or (b) registering with ESMA under Article 60 (professional/institutional clients only). US firms must route EU services through an EU entity or African bridge jurisdiction.",
    objective: "Prevent unregulated third-country access to EU crypto markets.",
    category: "organizational",
    domain: "Third-Country Access",
    ref: "Article 59",
  },
  {
    id: "MiCA-Art60.3",
    name: "ESMA Third-Country CASP Registration",
    description:
      "Third-country firms seeking to provide crypto-asset services to professional clients in the EU must register with ESMA under this operative pathway, which has been in force since December 30, 2024. Registration requires: proof of home-jurisdiction authorisation, equivalence assessment of home regulatory framework relative to MiCA Title V, and cooperation agreement between home NCA and ESMA.",
    objective:
      "Enable non-EU firms to access EU professional markets through structured registration.",
    category: "organizational",
    domain: "Third-Country Access",
    ref: "Article 60",
  },
  {
    id: "MiCA-Art60.4",
    name: "Third-Country Equivalence Assessment",
    description:
      "The home jurisdiction regulatory framework of a third-country CASP applicant must be assessed for equivalence with MiCA Title V requirements. African bridge jurisdictions (Mauritius VAITOS Act, South Africa FSCA) and US regulatory frameworks (FinCEN, SEC) must be mapped against MiCA Articles 59-79 to demonstrate equivalent prudential, governance, and conduct standards.",
    objective: "Demonstrate regulatory equivalence to support third-country market access.",
    category: "organizational",
    domain: "Third-Country Access",
    ref: "Article 60",
  },
  {
    id: "MiCA-Art60.5",
    name: "Professional Client Restriction for Third-Country CASPs",
    description:
      "Third-country CASPs registered under Article 60 may only serve EU professional clients and eligible counterparties. EU retail investors are inaccessible under the third-country regime — full MiCA CASP authorisation through an EU-established entity is required for retail access.",
    objective: "Protect EU retail investors from unregulated third-country exposure.",
    category: "organizational",
    domain: "Third-Country Access",
    ref: "Article 60",
  },
  {
    id: "MiCA-Art61.1",
    name: "Reverse Solicitation Exemption (Article 61)",
    description:
      "A third-country firm may provide crypto-asset services to an EU client without ESMA registration or MiCA authorisation ONLY when the service is provided at the exclusive initiative of the EU client (reverse solicitation). The firm must document each instance. Systematic use of reverse solicitation to circumvent MiCA is prohibited and subject to enforcement.",
    objective:
      "Allow client-initiated access while preventing systematic regulatory circumvention.",
    category: "organizational",
    domain: "Third-Country Access",
    ref: "Article 61",
  },
  {
    id: "MiCA-Art61.2",
    name: "EU Passporting Notification Procedure",
    description:
      "A MiCA-authorised CASP wishing to provide services in EU member states beyond its home state must notify its home NCA under Article 61. Notification must specify services, target member states, and commencement date. Passport becomes effective 15 working days after notification unless home NCA objects.",
    objective: "Enable seamless EU-wide service expansion post-authorisation.",
    category: "organizational",
    domain: "EU Passporting",
    ref: "Article 61",
  },

  // ── Africa Bridge Specific Controls ────────────────────────────────────────
  // Controls specifically relevant to African firms seeking EU recognition
  {
    id: "MiCA-Bridge-001",
    name: "African Bridge Jurisdiction Licence Presentation",
    description:
      "African VASP/CASP licensees (Mauritius VAITOS, South Africa FSCA, Kenya CMA/CBK, Nigeria SEC) seeking MiCA Article 60 third-country registration must present their home licence as the foundation of the equivalence assessment. Mauritius VAITOS provides the strongest basis due to GDPR adequacy decision and FSC-ESMA regulatory cooperation.",
    objective: "Leverage African regulatory credentials for EU market access.",
    category: "organizational",
    domain: "Africa–EU Bridge",
    ref: "Article 60",
  },
  {
    id: "MiCA-Bridge-002",
    name: "US Firm Partnership with African Bridge Entity",
    description:
      "US firms that cannot directly obtain MiCA authorisation may partner with or establish an African bridge entity (Mauritius, South Africa) to access EU markets via the Article 60 third-country pathway. The US firm provides technology and US-market distribution; the African entity holds the regulatory licence. Both are managed on Halogate.",
    objective: "Enable US firms to access EU markets through African licensing bridges.",
    category: "organizational",
    domain: "Africa–EU Bridge",
    ref: "Article 60",
  },
  {
    id: "MiCA-Bridge-003",
    name: "EU MiCA CASP → US Market Access Programme",
    description:
      "EU MiCA-authorised CASPs seeking US market distribution must implement: (1) FinCEN MSB registration; (2) SEC Regulation S institutional programme; (3) OFAC sanctions screening for US persons; (4) State money transmitter licence assessment. EU CASP MiCA compliance does not substitute for US regulatory requirements.",
    objective: "Enable EU-licensed CASPs to access US markets compliantly.",
    category: "organizational",
    domain: "US Market Access for EU Firms",
    ref: "Article 59",
  },
];
