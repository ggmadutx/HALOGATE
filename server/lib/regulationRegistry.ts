/**
 * Regulatory Citation Registry
 *
 * Comprehensive registry of valid regulatory citations used across
 * the Halogate compliance platform. Enables validation of AI outputs
 * to detect hallucinated or fabricated regulatory references.
 */

import { logger } from "../logger";

/** Describes a single regulation article or section entry */
export interface RegulationArticle {
  code: string;
  regulation: string;
  description: string;
  maxArticleNum?: number;
}

/** Internal entry stored in the registry map */
interface RegistryEntry {
  name: string;
  description: string;
  maxArticleNum?: number;
  /** Regex patterns that match valid article / section references */
  validPatterns: RegExp[];
  /** Optional validator called after pattern match to range-check numbers */
  validate?: (articleCode: string) => boolean;
}

/** Result returned by extractCitations */
export interface ExtractedCitation {
  regulation: string;
  articleCode: string;
  rawMatch: string;
  startIndex: number;
}

// ---------------------------------------------------------------------------
// Registry Data
// ---------------------------------------------------------------------------

const REGULATION_REGISTRY = new Map<string, RegistryEntry>();

REGULATION_REGISTRY.set("GDPR", {
  name: "General Data Protection Regulation",
  description: "EU data protection regulation with Articles 1-99 and Recitals 1-173",
  maxArticleNum: 99,
  validPatterns: [
    /\bArt(?:icle)?\.?\s*(\d{1,3})(?:\s*\(\d+\))*(?:\s*\([a-z]\))*/gi,
    /\bRecital\s*(\d{1,3})/gi,
  ],
  validate(code: string): boolean {
    const recitalMatch = code.match(/^Recital\s*(\d+)/i);
    if (recitalMatch)
      return parseInt(recitalMatch[1], 10) >= 1 && parseInt(recitalMatch[1], 10) <= 173;
    const artMatch = code.match(/(\d+)/);
    if (artMatch) return parseInt(artMatch[1], 10) >= 1 && parseInt(artMatch[1], 10) <= 99;
    return false;
  },
});

REGULATION_REGISTRY.set("CCPA", {
  name: "California Consumer Privacy Act / CPRA",
  description: "California privacy law, Sections 1798.100-1798.199",
  validPatterns: [/\b(?:Section|§|Sec\.?)\s*1798\.(\d{3})/gi, /\b1798\.(\d{3})/gi],
  validate(code: string): boolean {
    const m = code.match(/1798\.(\d{3})/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 100 && num <= 199;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("HIPAA", {
  name: "Health Insurance Portability and Accountability Act",
  description: "US health data regulation – 45 CFR Parts 160, 162, 164 (sections 164.302-164.534)",
  validPatterns: [
    /\b(?:45\s*CFR\s*)?(?:§\s*)?164\.(\d{3})/gi,
    /\b(?:45\s*CFR\s*)?(?:§\s*)?16[02]\.(\d{3})/gi,
    /\bPart\s*(160|162|164)/gi,
  ],
  validate(code: string): boolean {
    const sectionMatch = code.match(/164\.(\d{3})/);
    if (sectionMatch) {
      const num = parseInt(sectionMatch[1], 10);
      return num >= 302 && num <= 534;
    }
    const partMatch = code.match(/(?:160|162)\.(\d{3})/);
    if (partMatch) return true;
    const partOnly = code.match(/Part\s*(160|162|164)/i);
    if (partOnly) return true;
    return false;
  },
});

REGULATION_REGISTRY.set("SOC2", {
  name: "SOC 2 Trust Services Criteria",
  description: "AICPA SOC 2 criteria: CC1-CC9, A1, C1, PI1, P1",
  validPatterns: [/\bCC([1-9])(?:\.(\d{1,2}))?/gi, /\b(A1|C1|PI1|P1)(?:\.(\d{1,2}))?/gi],
  validate(code: string): boolean {
    const ccMatch = code.match(/CC(\d)/i);
    if (ccMatch) {
      const num = parseInt(ccMatch[1], 10);
      return num >= 1 && num <= 9;
    }
    if (/^(A1|C1|PI1|P1)/i.test(code)) return true;
    return false;
  },
});

REGULATION_REGISTRY.set("ISO27001", {
  name: "ISO/IEC 27001 Information Security",
  description: "Annex A controls A.5-A.18 (2013) / A.5-A.8 (2022)",
  validPatterns: [/\b(?:Annex\s*)?A\.(\d{1,2})(?:\.(\d{1,2})(?:\.(\d{1,2}))?)?/gi],
  validate(code: string): boolean {
    const m = code.match(/A\.(\d+)/i);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 5 && num <= 18;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("MiCA", {
  name: "Markets in Crypto-Assets Regulation",
  description: "EU crypto regulation with Articles 1-149",
  maxArticleNum: 149,
  validPatterns: [/\bArt(?:icle)?\.?\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 149;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("DORA", {
  name: "Digital Operational Resilience Act",
  description: "EU ICT resilience regulation with Articles 1-56",
  maxArticleNum: 56,
  validPatterns: [/\bArt(?:icle)?\.?\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 56;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("NIS2", {
  name: "NIS 2 Directive",
  description: "EU network and information security directive, Articles 1-46",
  maxArticleNum: 46,
  validPatterns: [/\bArt(?:icle)?\.?\s*(\d{1,2})(?:\.(\d{1,2}))?(?:\s*\([a-z]\))*/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 46;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("EU_AI_Act", {
  name: "EU Artificial Intelligence Act",
  description: "EU AI regulation with Articles 1-85 and Recitals",
  maxArticleNum: 85,
  validPatterns: [/\bArt(?:icle)?\.?\s*(\d{1,3})/gi, /\bRecital\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const recitalMatch = code.match(/^Recital\s*(\d+)/i);
    if (recitalMatch) return parseInt(recitalMatch[1], 10) >= 1;
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 85;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("PCI-DSS", {
  name: "Payment Card Industry Data Security Standard",
  description: "PCI DSS Requirements 1-12",
  validPatterns: [/\bReq(?:uirement)?\.?\s*(\d{1,2})(?:\.(\d{1,2})(?:\.(\d{1,2}))?)?/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 12;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("NIST_CSF", {
  name: "NIST Cybersecurity Framework",
  description: "NIST CSF categories: ID, PR, DE, RS, RC",
  validPatterns: [/\b(ID|PR|DE|RS|RC)\.[A-Z]{2}(?:-\d{1,2})?/gi],
  validate(code: string): boolean {
    return /^(ID|PR|DE|RS|RC)\./i.test(code);
  },
});

REGULATION_REGISTRY.set("NIST_800_53", {
  name: "NIST SP 800-53 Security Controls",
  description:
    "NIST 800-53 control families: AC, AT, AU, CA, CM, CP, IA, IR, MA, MP, PE, PL, PM, PS, PT, RA, SA, SC, SI, SR",
  validPatterns: [
    /\b(AC|AT|AU|CA|CM|CP|IA|IR|MA|MP|PE|PL|PM|PS|PT|RA|SA|SC|SI|SR)-(\d{1,2})(?:\((\d{1,2})\))?/gi,
  ],
  validate(code: string): boolean {
    const families = [
      "AC",
      "AT",
      "AU",
      "CA",
      "CM",
      "CP",
      "IA",
      "IR",
      "MA",
      "MP",
      "PE",
      "PL",
      "PM",
      "PS",
      "PT",
      "RA",
      "SA",
      "SC",
      "SI",
      "SR",
    ];
    const m = code.match(/^([A-Z]{2})-/i);
    if (m) return families.includes(m[1].toUpperCase());
    return false;
  },
});

REGULATION_REGISTRY.set("LGPD", {
  name: "Lei Geral de Proteção de Dados (Brazil)",
  description: "Brazilian data protection law with Articles 1-65",
  maxArticleNum: 65,
  validPatterns: [/\bArt(?:icle|igo)?\.?\s*(\d{1,2})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 65;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("PIPEDA", {
  name: "Personal Information Protection and Electronic Documents Act (Canada)",
  description: "Canadian privacy law with Principles 1-10",
  validPatterns: [/\bPrinciple\s*(\d{1,2})/gi, /\bSchedule\s*1/gi],
  validate(code: string): boolean {
    const m = code.match(/Principle\s*(\d+)/i);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 10;
    }
    if (/Schedule\s*1/i.test(code)) return true;
    return false;
  },
});

REGULATION_REGISTRY.set("PDPA", {
  name: "Personal Data Protection Act (Singapore)",
  description: "Singapore data protection act – Sections and Parts",
  validPatterns: [/\b(?:Section|Part)\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 100;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("APPI", {
  name: "Act on the Protection of Personal Information (Japan)",
  description: "Japanese data protection law – Articles",
  validPatterns: [/\bArt(?:icle)?\.?\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 185;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("POPIA", {
  name: "Protection of Personal Information Act (South Africa)",
  description: "South African data protection law – Sections",
  validPatterns: [/\b(?:Section|§)\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 115;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("NDPA", {
  name: "Nigeria Data Protection Act 2023",
  description: "Nigerian data protection law (replacing NDPR 2019) – Sections 1-64",
  maxArticleNum: 64,
  validPatterns: [/\b(?:Section|§|Sec\.?)\s*(\d{1,3})/gi, /\bPart\s+([IVX]+)/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 64;
    }
    return true;
  },
});

REGULATION_REGISTRY.set("KE-DPA", {
  name: "Kenya Data Protection Act 2019",
  description: "Kenyan data protection law – Sections 1-72",
  maxArticleNum: 72,
  validPatterns: [/\b(?:Section|§|Sec\.?)\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 72;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("GH-DPA", {
  name: "Ghana Data Protection Act 2012 (Act 843)",
  description: "Ghanaian data protection law – Sections 1-64",
  maxArticleNum: 64,
  validPatterns: [/\b(?:Section|§|Sec\.?)\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 64;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("NG-SEC-VASP", {
  name: "Nigeria SEC VASP/ARIP Licensing",
  description: "SEC Nigeria virtual asset service provider regulations under ISA 2025",
  validPatterns: [/\b(?:Rule|Regulation|Sec\.?|Section)\s*(\d{1,3})/gi],
});

REGULATION_REGISTRY.set("KE-VASP", {
  name: "Kenya VASP Act 2025",
  description: "Kenya virtual asset service provider regulation under CBK/CMA dual oversight",
  validPatterns: [/\b(?:Section|§|Sec\.?)\s*(\d{1,3})/gi],
});

REGULATION_REGISTRY.set("ZA-FSCA", {
  name: "South Africa FSCA Crypto Asset Licensing",
  description: "FSCA regulation of crypto assets under General Notice 1350 and FAIS Act",
  validPatterns: [/\b(?:Section|§|Sec\.?|Notice)\s*(\d{1,4})/gi],
});

REGULATION_REGISTRY.set("AU-AI-Strategy", {
  name: "AU Continental AI Strategy",
  description: "African Union Continental AI Strategy endorsed July 2024",
  validPatterns: [/\b(?:Principle|Pillar|Goal|Section)\s*(\d{1,2})/gi],
});

REGULATION_REGISTRY.set("NG-AI-Commission", {
  name: "Nigeria AI Commission Bill (Senate Bill 731)",
  description:
    "Nigerian AI governance bill – passed Senate committee review 2025; advancing through legislative process as of Q1 2026. Expected enactment 2026.",
  validPatterns: [/\b(?:Section|§|Sec\.?)\s*(\d{1,3})/gi],
});

// ---------------------------------------------------------------------------
// Africa–EU Bridge & Jurisdiction Mesh Regulations
// ---------------------------------------------------------------------------

REGULATION_REGISTRY.set("MU-VAITOS", {
  name: "Mauritius VAITOS Act 2021 (Financial Services Commission)",
  description:
    "Mauritius Virtual Asset and Initial Token Offering Services Act 2021 – Sections and FSC rules. EU GDPR adequacy decision holder, primary Africa→EU bridge jurisdiction.",
  maxArticleNum: 60,
  validPatterns: [
    /\b(?:Section|§|Sec\.?)\s*(\d{1,3})/gi,
    /\b(?:Rule|Regulation|FSC\s*Notice)\s*(\d{1,4})/gi,
  ],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 1 && num <= 60;
    }
    return true;
  },
});

REGULATION_REGISTRY.set("MICA-TC", {
  name: "MiCA Third-Country Access (Articles 59-61)",
  description: "EU MiCA third-country firm access framework – Articles 59-61, 60(1)-(5), 61(1)-(2)",
  maxArticleNum: 61,
  validPatterns: [/\bArt(?:icle)?\.?\s*(\d{1,3})/gi],
  validate(code: string): boolean {
    const m = code.match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      return num >= 59 && num <= 61;
    }
    return false;
  },
});

REGULATION_REGISTRY.set("MU-GDPR-ADEQUACY", {
  name: "EU Commission GDPR Adequacy Decision — Mauritius",
  description:
    "EU Commission adequacy decision for Mauritius (2018, confirmed 2023). Enables free EU↔Mauritius personal data flows without SCCs.",
  validPatterns: [/\b(?:Adequacy\s*Decision|Commission\s*Decision)\s*(2018\/[\d]+|2023\/[\d]+)?/gi],
});

REGULATION_REGISTRY.set("FATF-REC16", {
  name: "FATF Recommendation 16 — Travel Rule",
  description:
    "FATF Recommendation 16 on wire transfer rules for virtual asset transfers, applicable across US (FinCEN), EU (MiCA/TFR), and African (VAITOS/FSCA/KE-VASP) jurisdictions.",
  validPatterns: [/\b(?:Recommendation|Rec\.?)\s*16/gi, /\bR\.?16/gi],
});

// ---------------------------------------------------------------------------
// Aliases so we can resolve common alternative names
// ---------------------------------------------------------------------------

const REGULATION_ALIASES: Record<string, string> = {
  CPRA: "CCPA",
  "SOC 2": "SOC2",
  "SOC2 TYPE II": "SOC2",
  "SOC 2 TYPE II": "SOC2",
  "ISO 27001": "ISO27001",
  "ISO/IEC 27001": "ISO27001",
  "PCI DSS": "PCI-DSS",
  PCIDSS: "PCI-DSS",
  "PCI-DSS V4": "PCI-DSS",
  "NIST CSF": "NIST_CSF",
  "NIST CYBERSECURITY FRAMEWORK": "NIST_CSF",
  "NIST 800-53": "NIST_800_53",
  "NIST SP 800-53": "NIST_800_53",
  "NIST SP800-53": "NIST_800_53",
  "EU AI ACT": "EU_AI_Act",
  "AI ACT": "EU_AI_Act",
  "NIS 2": "NIS2",
  MICA: "MiCA",
  NDPR: "NDPA",
  "NIGERIA DATA PROTECTION ACT": "NDPA",
  "KENYA DPA": "KE-DPA",
  "KENYA DATA PROTECTION ACT": "KE-DPA",
  "GHANA DPA": "GH-DPA",
  "GHANA DATA PROTECTION ACT": "GH-DPA",
  FSCA: "ZA-FSCA",
  "AU AI STRATEGY": "AU-AI-Strategy",
  "AFRICAN UNION AI": "AU-AI-Strategy",
  "NIGERIA AI COMMISSION": "NG-AI-Commission",
  // Africa–EU Bridge aliases
  VAITOS: "MU-VAITOS",
  "MAURITIUS VAITOS": "MU-VAITOS",
  "MAURITIUS FSC": "MU-VAITOS",
  "MU VAITOS": "MU-VAITOS",
  "MICA THIRD COUNTRY": "MICA-TC",
  "MICA ARTICLE 60": "MICA-TC",
  "THIRD COUNTRY CASP": "MICA-TC",
  "TRAVEL RULE": "FATF-REC16",
  "FATF RECOMMENDATION 16": "FATF-REC16",
  "MAURITIUS ADEQUACY": "MU-GDPR-ADEQUACY",
};

/**
 * Resolves a regulation name to its canonical registry key,
 * handling aliases and case-insensitive matching.
 */
function resolveRegulationKey(regulation: string): string | null {
  const upper = regulation.trim().toUpperCase();
  if (REGULATION_REGISTRY.has(regulation)) return regulation;
  if (REGULATION_REGISTRY.has(upper)) return upper;

  for (const [key] of REGULATION_REGISTRY) {
    if (key.toUpperCase() === upper) return key;
  }

  const aliasKey = REGULATION_ALIASES[upper];
  if (aliasKey && REGULATION_REGISTRY.has(aliasKey)) return aliasKey;

  return null;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Validates whether a specific citation is a real, valid reference
 * for the given regulation. Catches hallucinated article numbers
 * (e.g. "GDPR Article 150" would be flagged as invalid).
 *
 * @param regulation - The regulation identifier (e.g. "GDPR", "SOC2")
 * @param articleCode - The article/section reference (e.g. "Art. 5", "CC6.1")
 * @returns true if the citation appears valid, false otherwise
 */
export function isValidCitation(regulation: string, articleCode: string): boolean {
  const key = resolveRegulationKey(regulation);
  if (!key) {
    logger.warn(`[regulationRegistry] Unknown regulation: ${regulation}`);
    return false;
  }

  const entry = REGULATION_REGISTRY.get(key)!;

  if (entry.validate) {
    const result = entry.validate(articleCode);
    if (!result) {
      logger.debug(`[regulationRegistry] Invalid citation: ${regulation} ${articleCode}`);
    }
    return result;
  }

  for (const pattern of entry.validPatterns) {
    const regex = new RegExp(pattern.source, pattern.flags);
    if (regex.test(articleCode)) return true;
  }

  return false;
}

/**
 * Extracts regulatory citations from a block of text using pattern matching.
 * Recognises diverse formats including "GDPR Article 5", "Art. 5",
 * "SOC 2 CC6.1", "45 CFR 164.308", "NIST SP 800-53 AC-1", etc.
 *
 * @param text - The text to scan for citations
 * @returns Array of extracted citations with positions
 */
export function extractCitations(text: string): ExtractedCitation[] {
  const citations: ExtractedCitation[] = [];
  const seen = new Set<string>();

  const patterns: { regulation: string; regex: RegExp; codeGroup?: number }[] = [
    {
      regulation: "GDPR",
      regex: /\bGDPR\s+Art(?:icle)?\.?\s*(\d{1,3}(?:\s*\(\d+\))*(?:\s*\([a-z]\))*)/gi,
    },
    { regulation: "GDPR", regex: /\bGDPR\s+Recital\s*(\d{1,3})/gi },

    { regulation: "CCPA", regex: /\b(?:CCPA|CPRA)\s+(?:Section|§|Sec\.?)\s*(1798\.\d{3})/gi },
    { regulation: "CCPA", regex: /\bSection\s*(1798\.\d{3})/gi },

    { regulation: "HIPAA", regex: /\bHIPAA\s+(?:§\s*)?(\d{2,3}\.\d{3})/gi },
    { regulation: "HIPAA", regex: /\b45\s*CFR\s*(?:§\s*)?(16[024]\.\d{3})/gi },

    { regulation: "SOC2", regex: /\bSOC\s*2\s+(CC[1-9](?:\.\d{1,2})?)/gi },
    { regulation: "SOC2", regex: /\b(CC[1-9](?:\.\d{1,2})?)/gi },
    { regulation: "SOC2", regex: /\b((?:A1|C1|PI1|P1)(?:\.\d{1,2})?)/gi },

    {
      regulation: "ISO27001",
      regex: /\bISO\s*27001\s+(?:Annex\s*)?A\.(\d{1,2}(?:\.\d{1,2}(?:\.\d{1,2})?)?)/gi,
    },
    { regulation: "ISO27001", regex: /\bAnnex\s*A\.(\d{1,2}(?:\.\d{1,2}(?:\.\d{1,2})?)?)/gi },

    { regulation: "MiCA", regex: /\bMiCA\s+Art(?:icle)?\.?\s*(\d{1,3})/gi },

    { regulation: "DORA", regex: /\bDORA\s+Art(?:icle)?\.?\s*(\d{1,3})/gi },

    {
      regulation: "NIS2",
      regex: /\bNIS\s*2\s+Art(?:icle)?\.?\s*(\d{1,2}(?:\.\d{1,2})?(?:\s*\([a-z]\))*)/gi,
    },

    { regulation: "EU_AI_Act", regex: /\b(?:EU\s*)?AI\s*Act\s+Art(?:icle)?\.?\s*(\d{1,3})/gi },
    { regulation: "EU_AI_Act", regex: /\b(?:EU\s*)?AI\s*Act\s+Recital\s*(\d{1,3})/gi },

    {
      regulation: "PCI-DSS",
      regex: /\bPCI[\s-]*DSS\s+Req(?:uirement)?\.?\s*(\d{1,2}(?:\.\d{1,2}(?:\.\d{1,2})?)?)/gi,
    },
    {
      regulation: "PCI-DSS",
      regex: /\bReq(?:uirement)?\s+(\d{1,2}(?:\.\d{1,2}(?:\.\d{1,2})?)?)/gi,
    },

    { regulation: "NIST_CSF", regex: /\bNIST\s+CSF\s+((ID|PR|DE|RS|RC)\.[A-Z]{2}(?:-\d{1,2})?)/gi },
    { regulation: "NIST_CSF", regex: /\b((ID|PR|DE|RS|RC)\.[A-Z]{2}-\d{1,2})/gi },

    {
      regulation: "NIST_800_53",
      regex:
        /\bNIST\s+(?:SP\s*)?800-53\s+((AC|AT|AU|CA|CM|CP|IA|IR|MA|MP|PE|PL|PM|PS|PT|RA|SA|SC|SI|SR)-\d{1,2}(?:\(\d{1,2}\))?)/gi,
    },
    {
      regulation: "NIST_800_53",
      regex:
        /\b((AC|AT|AU|CA|CM|CP|IA|IR|MA|MP|PE|PL|PM|PS|PT|RA|SA|SC|SI|SR)-\d{1,2}(?:\(\d{1,2}\))?)/gi,
    },

    { regulation: "LGPD", regex: /\bLGPD\s+Art(?:icle|igo)?\.?\s*(\d{1,2})/gi },

    { regulation: "PIPEDA", regex: /\bPIPEDA\s+Principle\s*(\d{1,2})/gi },

    { regulation: "PDPA", regex: /\bPDPA\s+(?:Section|Part)\s*(\d{1,3})/gi },

    { regulation: "APPI", regex: /\bAPPI\s+Art(?:icle)?\.?\s*(\d{1,3})/gi },

    { regulation: "POPIA", regex: /\bPOPIA\s+(?:Section|§)\s*(\d{1,3})/gi },

    { regulation: "NDPA", regex: /\bNDPA\s+(?:Section|§|Sec\.?)\s*(\d{1,3})/gi },
    { regulation: "NDPA", regex: /\bNDPR\s+(?:Section|§|Sec\.?)\s*(\d{1,3})/gi },
    { regulation: "KE-DPA", regex: /\bKeny(?:a|an)\s+DPA\s+(?:Section|§)\s*(\d{1,3})/gi },
    { regulation: "GH-DPA", regex: /\bGhan(?:a|aian)\s+DPA\s+(?:Section|§)\s*(\d{1,3})/gi },
    { regulation: "ZA-FSCA", regex: /\bFSCA\s+(?:Section|Notice|§)\s*(\d{1,4})/gi },

    // Africa–EU Bridge citations
    {
      regulation: "MU-VAITOS",
      regex: /\b(?:VAITOS|Mauritius\s+FSC)\s+(?:Section|§|Sec\.?|Rule)\s*(\d{1,3})/gi,
    },
    { regulation: "MICA-TC", regex: /\bMiCA\s+Art(?:icle)?\.?\s*(6[0-1])(?:\s*\(\d+\))?/gi },
    { regulation: "MICA-TC", regex: /\bMiCA\s+(?:third.country|Article\s*60|Article\s*61)/gi },
    { regulation: "FATF-REC16", regex: /\bFATF\s+(?:Recommendation|R\.?)\s*16/gi },

    // Generic "Art. N" or "Article N" when preceded by a known regulation name
    {
      regulation: "__generic__",
      regex:
        /\b(GDPR|MiCA|DORA|NIS2|LGPD|APPI)\s+Art(?:icle)?\.?\s*(\d{1,3}(?:\s*\(\d+\))*(?:\s*\([a-z]\))*)/gi,
    },
  ];

  for (const { regulation, regex } of patterns) {
    if (regulation === "__generic__") continue;
    const re = new RegExp(regex.source, regex.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const rawMatch = match[0];
      const articleCode = match[1] || rawMatch;
      const dedupeKey = `${regulation}:${articleCode.replace(/\s+/g, "")}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      citations.push({
        regulation,
        articleCode: articleCode.trim(),
        rawMatch,
        startIndex: match.index,
      });
    }
  }

  logger.debug(
    `[regulationRegistry] Extracted ${citations.length} citations from text (${text.length} chars)`,
  );
  return citations;
}

/**
 * Returns the list of all regulation keys known to the registry.
 */
export function getKnownRegulations(): string[] {
  return Array.from(REGULATION_REGISTRY.keys());
}

/**
 * Returns the registry entry metadata and valid patterns for a regulation.
 *
 * @param regulation - The regulation identifier (e.g. "GDPR")
 * @returns An object with name, description and maxArticleNum or null
 */
export function getArticlesForRegulation(
  regulation: string,
): { name: string; description: string; maxArticleNum?: number } | null {
  const key = resolveRegulationKey(regulation);
  if (!key) {
    logger.warn(`[regulationRegistry] Unknown regulation requested: ${regulation}`);
    return null;
  }
  const entry = REGULATION_REGISTRY.get(key)!;
  return {
    name: entry.name,
    description: entry.description,
    maxArticleNum: entry.maxArticleNum,
  };
}

/**
 * Batch-validates an array of extracted citations and returns only
 * those that are invalid / potentially hallucinated.
 *
 * @param citations - Array of extracted citations to validate
 * @returns Array of invalid citations
 */
export function findInvalidCitations(citations: ExtractedCitation[]): ExtractedCitation[] {
  return citations.filter((c) => !isValidCitation(c.regulation, c.articleCode));
}

/**
 * Convenience function: extracts citations from text and validates them
 * in one step. Returns an object with valid and invalid lists.
 */
export function validateTextCitations(text: string): {
  valid: ExtractedCitation[];
  invalid: ExtractedCitation[];
  total: number;
} {
  const all = extractCitations(text);
  const valid: ExtractedCitation[] = [];
  const invalid: ExtractedCitation[] = [];

  for (const c of all) {
    if (isValidCitation(c.regulation, c.articleCode)) {
      valid.push(c);
    } else {
      invalid.push(c);
    }
  }

  if (invalid.length > 0) {
    logger.warn(
      `[regulationRegistry] Found ${invalid.length} potentially hallucinated citation(s): ${invalid.map((c) => `${c.regulation} ${c.articleCode}`).join(", ")}`,
    );
  }

  return { valid, invalid, total: all.length };
}
