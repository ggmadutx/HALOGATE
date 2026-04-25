/**
 * Regulation Deep-Link Mapping
 *
 * Maps regulatory framework codes to internal platform routes and
 * authoritative external URLs for citation deep-linking in the AI Copilot.
 */

export interface RegulationLink {
  code: string;
  name: string;
  internalRoute?: string;
  externalUrl: string;
  articleUrlTemplate?: string;
}

export const REGULATION_LINKS: Record<string, RegulationLink> = {
  GDPR: {
    code: "GDPR",
    name: "General Data Protection Regulation",
    internalRoute: "/gdpr-compliance",
    externalUrl: "https://eur-lex.europa.eu/eli/reg/2016/679/oj",
    articleUrlTemplate: "https://gdpr-info.eu/art-{article}/",
  },
  CCPA: {
    code: "CCPA",
    name: "California Consumer Privacy Act",
    internalRoute: "/regional-compliance",
    externalUrl: "https://oag.ca.gov/privacy/ccpa",
    articleUrlTemplate:
      "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?sectionNum={article}&lawCode=CIV",
  },
  HIPAA: {
    code: "HIPAA",
    name: "Health Insurance Portability and Accountability Act",
    internalRoute: "/regional-compliance",
    externalUrl: "https://www.hhs.gov/hipaa/index.html",
    articleUrlTemplate: "https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164",
  },
  SOC2: {
    code: "SOC2",
    name: "SOC 2 Trust Services Criteria",
    internalRoute: "/compliance-processes",
    externalUrl:
      "https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2",
  },
  ISO27001: {
    code: "ISO27001",
    name: "ISO/IEC 27001 Information Security",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.iso.org/standard/27001",
  },
  MiCA: {
    code: "MiCA",
    name: "Markets in Crypto-Assets Regulation",
    internalRoute: "/compliance-processes",
    externalUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114",
    articleUrlTemplate:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114#art_{article}",
  },
  DORA: {
    code: "DORA",
    name: "Digital Operational Resilience Act",
    internalRoute: "/compliance-processes",
    externalUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
    articleUrlTemplate:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554#art_{article}",
  },
  NIS2: {
    code: "NIS2",
    name: "NIS 2 Directive",
    internalRoute: "/compliance-processes",
    externalUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022L2555",
    articleUrlTemplate:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022L2555#art_{article}",
  },
  "PCI-DSS": {
    code: "PCI-DSS",
    name: "Payment Card Industry Data Security Standard",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.pcisecuritystandards.org/document_library/",
  },
  NIST: {
    code: "NIST",
    name: "NIST Cybersecurity Framework",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.nist.gov/cyberframework",
  },
  LGPD: {
    code: "LGPD",
    name: "Lei Geral de Proteção de Dados",
    internalRoute: "/lgpd-compliance",
    externalUrl: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
  },
  PIPEDA: {
    code: "PIPEDA",
    name: "Personal Information Protection and Electronic Documents Act",
    internalRoute: "/regional-compliance",
    externalUrl: "https://laws-lois.justice.gc.ca/eng/acts/p-8.6/",
  },
  PDPA: {
    code: "PDPA",
    name: "Personal Data Protection Act (Singapore)",
    internalRoute: "/apac-compliance",
    externalUrl:
      "https://www.pdpc.gov.sg/overview-of-pdpa/the-legislation/personal-data-protection-act",
  },
  DPDPA: {
    code: "DPDPA",
    name: "Digital Personal Data Protection Act (India)",
    internalRoute: "/dpdpa-compliance",
    externalUrl:
      "https://www.meity.gov.in/writereaddata/files/Digital%20Personal%20Data%20Protection%20Act%202023.pdf",
  },
  EU_AI_Act: {
    code: "EU_AI_Act",
    name: "EU Artificial Intelligence Act",
    internalRoute: "/compliance-processes",
    externalUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    articleUrlTemplate:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689#art_{article}",
  },
  GENIUS_Act: {
    code: "GENIUS_Act",
    name: "GENIUS Act (US Stablecoin)",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.congress.gov/bill/119th-congress/senate-bill/394",
  },
  CASP: {
    code: "CASP",
    name: "Crypto-Asset Service Provider (ESMA)",
    internalRoute: "/compliance-processes",
    externalUrl:
      "https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica",
  },
  NIST_CSF: {
    code: "NIST_CSF",
    name: "NIST Cybersecurity Framework",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.nist.gov/cyberframework",
  },
  NIST_800_53: {
    code: "NIST_800_53",
    name: "NIST SP 800-53 Security Controls",
    internalRoute: "/compliance-processes",
    externalUrl: "https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final",
  },
  APPI: {
    code: "APPI",
    name: "Act on the Protection of Personal Information (Japan)",
    internalRoute: "/apac-compliance",
    externalUrl: "https://www.ppc.go.jp/en/legal/",
  },
  POPIA: {
    code: "POPIA",
    name: "Protection of Personal Information Act (South Africa)",
    internalRoute: "/regional-compliance",
    externalUrl: "https://popia.co.za/",
  },
  NDPA: {
    code: "NDPA",
    name: "Nigeria Data Protection Act 2023",
    internalRoute: "/regional-compliance",
    externalUrl: "https://ndpc.gov.ng/Files/Nigeria_Data_Protection_Act_2023.pdf",
    articleUrlTemplate:
      "https://ndpc.gov.ng/Files/Nigeria_Data_Protection_Act_2023.pdf#section{article}",
  },
  "KE-DPA": {
    code: "KE-DPA",
    name: "Kenya Data Protection Act 2019",
    internalRoute: "/regional-compliance",
    externalUrl:
      "http://kenyalaw.org/kl/fileadmin/pdfdownloads/Acts/2019/TheDataProtectionAct__No24of2019.pdf",
  },
  "GH-DPA": {
    code: "GH-DPA",
    name: "Ghana Data Protection Act 2012 (Act 843)",
    internalRoute: "/regional-compliance",
    externalUrl: "https://www.dataprotection.org.gh/data-protection-act",
  },
  "NG-SEC-VASP": {
    code: "NG-SEC-VASP",
    name: "Nigeria SEC VASP/ARIP Licensing",
    internalRoute: "/compliance-processes",
    externalUrl: "https://sec.gov.ng/regulation/rules-on-virtual-assets/",
  },
  "KE-VASP": {
    code: "KE-VASP",
    name: "Kenya VASP Act 2025",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.centralbank.go.ke/virtual-assets/",
  },
  "ZA-FSCA": {
    code: "ZA-FSCA",
    name: "South Africa FSCA Crypto Asset Licensing",
    internalRoute: "/compliance-processes",
    externalUrl: "https://www.fsca.co.za/Regulatory%20Frameworks/Pages/Crypto-Assets.aspx",
  },
  "AU-AI-Strategy": {
    code: "AU-AI-Strategy",
    name: "AU Continental AI Strategy",
    internalRoute: "/compliance-processes",
    externalUrl: "https://au.int/en/documents/20240714/continental-ai-strategy",
  },
  "NG-AI-Commission": {
    code: "NG-AI-Commission",
    name: "Nigeria AI Commission Bill (Senate Bill 731)",
    internalRoute: "/compliance-processes",
    externalUrl: "https://nassnig.org/document/detail/1231",
  },
};

export interface ParsedCitation {
  regulation: string;
  articleCode: string;
  rawMatch: string;
  internalUrl?: string;
  externalUrl: string;
  displayText: string;
}

export function buildCitationUrl(
  regulation: string,
  articleCode: string,
): { internalUrl?: string; externalUrl: string } {
  const link = REGULATION_LINKS[regulation];
  if (!link) {
    return { externalUrl: "#" };
  }

  const articleMatch = articleCode.match(/(\d+)/);
  const articleNum = articleMatch ? articleMatch[1] : undefined;

  let externalUrl = link.externalUrl;
  if (link.articleUrlTemplate && articleNum) {
    externalUrl = link.articleUrlTemplate.replace("{article}", articleNum);
  }

  return {
    internalUrl: link.internalRoute,
    externalUrl,
  };
}

export function getRegulationDisplayName(code: string): string {
  return REGULATION_LINKS[code]?.name || code;
}
