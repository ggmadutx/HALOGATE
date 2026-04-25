export type AnchorStatus = "anchored" | "pending";

export interface RegulatoryWhy {
  framework: string;
  capabilityFocus: string;
  why: string;
  citation?: string;
  risk?: string;
}

export interface PageRegulatoryMeta {
  regulatoryID: string;
  auditLevel: "Critical" | "High" | "Medium" | "Low";
  regulatoryWhys: RegulatoryWhy[];
}

export const FRAMEWORK_WHYS: Record<string, RegulatoryWhy[]> = {
  gdpr: [
    {
      framework: "GDPR",
      capabilityFocus: "RoPA / Data Mapping",
      why: "Mandatory under Art. 30. Controllers and processors must maintain written records of all processing activities.",
      citation: "GDPR Art. 30",
      risk: "Fines up to 4% of global annual turnover",
    },
    {
      framework: "GDPR",
      capabilityFocus: "DSAR Management",
      why: "Art. 15–22 grants data subjects rights to access, rectify, erase, and port their personal data. Responses required within 30 days.",
      citation: "GDPR Art. 15–22",
      risk: "Fines up to 4% of global annual turnover",
    },
    {
      framework: "GDPR",
      capabilityFocus: "DPIA",
      why: "Art. 35 requires impact assessments before processing that is likely to result in high risk to individuals' rights and freedoms.",
      citation: "GDPR Art. 35",
      risk: "Supervisory authority enforcement action",
    },
    {
      framework: "GDPR",
      capabilityFocus: "Consent Management",
      why: "Art. 6(1)(a) requires freely given, specific, informed, and unambiguous consent. Art. 7 sets conditions for valid consent.",
      citation: "GDPR Art. 6–7",
      risk: "Processing without valid legal basis",
    },
    {
      framework: "GDPR",
      capabilityFocus: "Breach Notification",
      why: "Art. 33–34 mandates notification to supervisory authority within 72 hours and affected individuals without undue delay.",
      citation: "GDPR Art. 33–34",
      risk: "Administrative fines and reputational damage",
    },
    {
      framework: "GDPR",
      capabilityFocus: "Data Transfers",
      why: "Chapter V restricts transfers to third countries without adequate safeguards (SCCs, BCRs, or adequacy decisions).",
      citation: "GDPR Ch. V (Art. 44–49)",
      risk: "Transfer prohibition and enforcement",
    },
    {
      framework: "GDPR",
      capabilityFocus: "Privacy Notices",
      why: "Art. 13–14 requires transparent information about data collection purposes, legal basis, retention, and data subject rights.",
      citation: "GDPR Art. 13–14",
    },
  ],
  ndpa: [
    {
      framework: "NDPA",
      capabilityFocus: "Data Sovereignty",
      why: "Ensures compliance with NDPR/NDPA requirements for local data processing and cross-border transfer audits.",
      citation: "NDPA 2023 §§ 24–28",
    },
    {
      framework: "NDPA",
      capabilityFocus: "Registration",
      why: "Data controllers and processors handling Nigerian data must register with NDPC and maintain documented processing records.",
      citation: "NDPA 2023 § 7",
    },
    {
      framework: "NDPA",
      capabilityFocus: "Breach Notification",
      why: "Controllers must notify the NDPC and affected data subjects of breaches that pose risk to rights and freedoms.",
      citation: "NDPA 2023 § 40",
    },
    {
      framework: "NDPA",
      capabilityFocus: "Cross-Border Transfer",
      why: "Transfers outside Nigeria require adequacy determination or appropriate safeguards approved by NDPC.",
      citation: "NDPA 2023 § 26",
    },
  ],
  popia: [
    {
      framework: "POPIA",
      capabilityFocus: "Operator Management",
      why: "Section 19 requires 'Responsible Parties' to ensure 'Operators' (processors) maintain strict security measures.",
      citation: "POPIA § 19",
    },
    {
      framework: "POPIA",
      capabilityFocus: "Condition 7 – Security",
      why: "Section 19 mandates appropriate technical and organizational measures to prevent loss, damage, or unauthorized access.",
      citation: "POPIA § 19",
    },
    {
      framework: "POPIA",
      capabilityFocus: "Data Subject Rights",
      why: "Sections 23–25 grant rights to access, correct, and delete personal information processed by responsible parties.",
      citation: "POPIA §§ 23–25",
    },
  ],
  mica: [
    {
      framework: "MiCA",
      capabilityFocus: "White Paper Verification",
      why: "Article 6 compliance: Verification of crypto-asset white papers and marketing communications for transparency.",
      citation: "MiCA Art. 6",
    },
    {
      framework: "MiCA",
      capabilityFocus: "CASP Authorization",
      why: "Art. 59–63 requires authorization for crypto-asset service providers offering custody, exchange, or transfer services.",
      citation: "MiCA Art. 59–63",
      risk: "Operating without authorization",
    },
    {
      framework: "MiCA",
      capabilityFocus: "Reserve Transparency",
      why: "Art. 36 requires stablecoin issuers to maintain and publish reserve asset composition and independent audits.",
      citation: "MiCA Art. 36",
    },
    {
      framework: "MiCA",
      capabilityFocus: "Consumer Disclosure",
      why: "Art. 66–68 mandates clear risk warnings, fee disclosures, and conflict of interest policies for CASPs.",
      citation: "MiCA Art. 66–68",
    },
  ],
  dora: [
    {
      framework: "DORA",
      capabilityFocus: "ICT Risk Management",
      why: "Digital Operational Resilience Act: Verifies your ability to withstand, respond to, and recover from ICT disruptions.",
      citation: "DORA Art. 5–16",
    },
    {
      framework: "DORA",
      capabilityFocus: "Incident Reporting",
      why: "Art. 17–23 mandates classification and reporting of major ICT-related incidents to competent authorities.",
      citation: "DORA Art. 17–23",
      risk: "Regulatory enforcement and operational risk",
    },
    {
      framework: "DORA",
      capabilityFocus: "Resilience Testing",
      why: "Art. 24–27 requires threat-led penetration testing (TLPT) and regular resilience testing of critical ICT systems.",
      citation: "DORA Art. 24–27",
    },
    {
      framework: "DORA",
      capabilityFocus: "Third-Party Risk",
      why: "Art. 28–44 governs ICT third-party service provider risk management, including critical provider oversight.",
      citation: "DORA Art. 28–44",
    },
  ],
  eu_ai_act: [
    {
      framework: "EU AI Act",
      capabilityFocus: "AI Registry",
      why: "Classification of High-Risk AI systems as per Annex III. Ensure data quality and human oversight logs are anchored.",
      citation: "EU AI Act Annex III",
    },
    {
      framework: "EU AI Act",
      capabilityFocus: "Risk Classification",
      why: "Art. 6 requires providers to classify AI systems by risk level and apply corresponding requirements.",
      citation: "EU AI Act Art. 6",
    },
    {
      framework: "EU AI Act",
      capabilityFocus: "Transparency Obligations",
      why: "Art. 52 mandates disclosure when users interact with AI systems, especially chatbots and deepfakes.",
      citation: "EU AI Act Art. 52",
    },
  ],
  iso27001: [
    {
      framework: "ISO 27001",
      capabilityFocus: "Annex A Controls",
      why: "Directly maps to Annex A.12 (Operations Security) and A.18 (Compliance). Anchor evidence to prove 'Point-in-Time' implementation.",
      citation: "ISO 27001 Annex A",
    },
    {
      framework: "ISO 27001",
      capabilityFocus: "ISMS Documentation",
      why: "Clause 7.5 requires documented information for the ISMS scope, policies, risk assessment, and statement of applicability.",
      citation: "ISO 27001 Cl. 7.5",
    },
    {
      framework: "ISO 27001",
      capabilityFocus: "Risk Assessment",
      why: "Clause 6.1.2 requires a risk assessment process identifying risks to confidentiality, integrity, and availability.",
      citation: "ISO 27001 Cl. 6.1.2",
    },
    {
      framework: "ISO 27001",
      capabilityFocus: "Internal Audit",
      why: "Clause 9.2 mandates planned internal audits at defined intervals to verify ISMS effectiveness.",
      citation: "ISO 27001 Cl. 9.2",
    },
    {
      framework: "ISO 27001",
      capabilityFocus: "Management Review",
      why: "Clause 9.3 requires top management review of the ISMS at planned intervals.",
      citation: "ISO 27001 Cl. 9.3",
    },
  ],
  kenya_dpa: [
    {
      framework: "Kenya DPA",
      capabilityFocus: "Registration",
      why: "Section 18: Documentation of processing activities to maintain your registration with the ODPC.",
      citation: "Kenya DPA § 18",
    },
    {
      framework: "Kenya DPA",
      capabilityFocus: "Cross-Border Transfer",
      why: "Section 48 restricts transfers to countries without adequate data protection, requiring ODPC approval.",
      citation: "Kenya DPA § 48",
    },
    {
      framework: "Kenya DPA",
      capabilityFocus: "Data Subject Rights",
      why: "Part IV grants rights to access, rectification, erasure, and objection to processing.",
      citation: "Kenya DPA Part IV",
    },
  ],
};

export const PAGE_REGULATORY_META: Record<string, PageRegulatoryMeta> = {
  "/dsar": {
    regulatoryID: "HG-PRIV-DSAR",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[1], FRAMEWORK_WHYS.ndpa[0]],
  },
  "/ropa-generator": {
    regulatoryID: "HG-PRIV-ROPA",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[0], FRAMEWORK_WHYS.kenya_dpa[0]],
  },
  "/consent-hub": {
    regulatoryID: "HG-PRIV-CONSENT",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[3]],
  },
  "/pia": {
    regulatoryID: "HG-PRIV-DPIA",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[2]],
  },
  "/data-inventory": {
    regulatoryID: "HG-PRIV-DINV",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[0], FRAMEWORK_WHYS.ndpa[0]],
  },
  "/incident-hub": {
    regulatoryID: "HG-PRIV-BREACH",
    auditLevel: "Critical",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[4], FRAMEWORK_WHYS.ndpa[2], FRAMEWORK_WHYS.dora[1]],
  },
  "/privacy-notices": {
    regulatoryID: "HG-PRIV-NOTICE",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[6]],
  },
  "/legal-basis-justification": {
    regulatoryID: "HG-PRIV-LBASIS",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[3]],
  },
  "/evidence-hub": {
    regulatoryID: "HG-AUD-EVIDENCE",
    auditLevel: "Critical",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[0], FRAMEWORK_WHYS.iso27001[1]],
  },
  "/enterprise-controls": {
    regulatoryID: "HG-SEC-CONTROLS",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[0], FRAMEWORK_WHYS.dora[0]],
  },
  "/vendor-management": {
    regulatoryID: "HG-SEC-VENDOR",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.popia[0], FRAMEWORK_WHYS.dora[3]],
  },
  "/security-posture": {
    regulatoryID: "HG-SEC-POSTURE",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[2], FRAMEWORK_WHYS.dora[0]],
  },
  "/policies": {
    regulatoryID: "HG-GOV-POLICY",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[1]],
  },
  "/blockchain-hub": {
    regulatoryID: "HG-WEB3-CHAIN",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.mica[1]],
  },
  "/mica-dora-hub": {
    regulatoryID: "HG-WEB3-MICADORA",
    auditLevel: "Critical",
    regulatoryWhys: [FRAMEWORK_WHYS.mica[0], FRAMEWORK_WHYS.mica[1], FRAMEWORK_WHYS.dora[0]],
  },
  "/travel-rule": {
    regulatoryID: "HG-WEB3-TRAVEL",
    auditLevel: "High",
    regulatoryWhys: [],
  },
  "/stablecoin-reserves": {
    regulatoryID: "HG-WEB3-STABLE",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.mica[2]],
  },
  "/ai-governance": {
    regulatoryID: "HG-AI-GOV",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.eu_ai_act[0], FRAMEWORK_WHYS.eu_ai_act[1]],
  },
  "/rcsa": {
    regulatoryID: "HG-AUD-RCSA",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[2]],
  },
  "/audit-workspace-hub": {
    regulatoryID: "HG-AUD-WORKSPACE",
    auditLevel: "Critical",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[3]],
  },
  "/access-control": {
    regulatoryID: "HG-SEC-ACCESS",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[0]],
  },
  "/access-reviews": {
    regulatoryID: "HG-SEC-AREV",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.iso27001[0]],
  },
  "/crypto-shredding": {
    regulatoryID: "HG-SEC-CSHRED",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[3]],
  },
  "/global-market-access": {
    regulatoryID: "HG-GLOBAL-ACCESS",
    auditLevel: "Medium",
    regulatoryWhys: [FRAMEWORK_WHYS.gdpr[5], FRAMEWORK_WHYS.ndpa[3], FRAMEWORK_WHYS.kenya_dpa[1]],
  },
  "/regulatory-intelligence": {
    regulatoryID: "HG-AI-REGINTEL",
    auditLevel: "Medium",
    regulatoryWhys: [],
  },
  "/compliance-autopilot": {
    regulatoryID: "HG-AUT-PILOT",
    auditLevel: "Medium",
    regulatoryWhys: [],
  },
  "/whistleblower": {
    regulatoryID: "HG-PRIV-WHISTLE",
    auditLevel: "High",
    regulatoryWhys: [],
  },
  "/vulnerability-management": {
    regulatoryID: "HG-SEC-VULN",
    auditLevel: "High",
    regulatoryWhys: [FRAMEWORK_WHYS.dora[2]],
  },
  "/healthcare-governance": {
    regulatoryID: "HG-HC-GOV",
    auditLevel: "Critical",
    regulatoryWhys: [],
  },
};

export function getRegulatoryMeta(path: string): PageRegulatoryMeta | undefined {
  const cleanPath = path.split("?")[0];
  return PAGE_REGULATORY_META[cleanPath];
}

export function getFrameworkWhys(frameworkKey: string): RegulatoryWhy[] {
  return FRAMEWORK_WHYS[frameworkKey] || [];
}
