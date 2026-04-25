/**
 * Regulation Registry Seed
 *
 * Populates DB-backed regulation registry tables from the in-memory
 * REGULATION_REGISTRY and REGULATION_ALIASES in regulationRegistry.ts.
 *
 * At runtime the application still uses the fast in-memory Map for lookups
 * (no network round-trip per citation check). The DB tables serve:
 *   - Admin UI visibility into the registry
 *   - RLS-controlled access for org-level customisation in the future
 *   - Audit trail for registry changes
 *   - Foundation for future dynamic registry loading
 *
 * All inserts use onConflictDoNothing() for idempotency.
 */

import { db } from "../db";
import {
  regulationRegistryEntries,
  regulationArticleRanges,
  regulationValidationPatterns,
  regulationAliases,
} from "../../shared/schema";
import { logger } from "../logger";

// ---------------------------------------------------------------------------
// Static registry data
// (Mirrors REGULATION_REGISTRY + REGULATION_ALIASES from regulationRegistry.ts
//  without importing the Map directly — seed files should be self-contained.)
// ---------------------------------------------------------------------------

interface RegistrySeedEntry {
  code: string;
  name: string;
  description: string;
  maxArticleNum?: number;
  jurisdiction: string;
  category: string;
  articleRanges?: { articleType: string; minNum: number; maxNum: number; description?: string }[];
  patterns: {
    patternSource: string;
    patternFlags: string;
    patternType: "extract" | "validate";
    description?: string;
    priority?: number;
  }[];
  aliases?: string[];
}

const REGISTRY_SEED: RegistrySeedEntry[] = [
  {
    code: "GDPR",
    name: "General Data Protection Regulation",
    description: "EU data protection regulation with Articles 1-99 and Recitals 1-173",
    maxArticleNum: 99,
    jurisdiction: "European Union",
    category: "privacy",
    articleRanges: [
      { articleType: "article", minNum: 1, maxNum: 99, description: "Main articles" },
      { articleType: "recital", minNum: 1, maxNum: 173, description: "Recitals" },
    ],
    patterns: [
      {
        patternSource: "\\bArt(?:icle)?\\.?\\s*(\\d{1,3})(?:\\s*\\(\\d+\\))*(?:\\s*\\([a-z]\\))*",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
      {
        patternSource: "\\bRecital\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 2,
      },
      {
        patternSource:
          "\\bGDPR\\s+Art(?:icle)?\\.?\\s*(\\d{1,3}(?:\\s*\\(\\d+\\))*(?:\\s*\\([a-z\\]))*)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["CPRA"],
  },
  {
    code: "CCPA",
    name: "California Consumer Privacy Act / CPRA",
    description: "California privacy law, Sections 1798.100-1798.199",
    jurisdiction: "United States — California",
    category: "privacy",
    articleRanges: [
      {
        articleType: "section",
        minNum: 100,
        maxNum: 199,
        description: "Cal. Civ. Code sections (1798.xxx suffix)",
      },
    ],
    patterns: [
      {
        patternSource: "\\b(?:Section|§|Sec\\.?)\\s*1798\\.(\\d{3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\b1798\\.(\\d{3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["CPRA", "CCPA CPRA"],
  },
  {
    code: "HIPAA",
    name: "Health Insurance Portability and Accountability Act",
    description: "US health data regulation – 45 CFR Parts 160, 162, 164",
    jurisdiction: "United States",
    category: "healthcare",
    articleRanges: [
      { articleType: "section", minNum: 302, maxNum: 534, description: "45 CFR 164.xxx sections" },
    ],
    patterns: [
      {
        patternSource: "\\b(?:45\\s*CFR\\s*)?(?:§\\s*)?164\\.(\\d{3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\bPart\\s*(160|162|164)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
  },
  {
    code: "SOC2",
    name: "SOC 2 Trust Services Criteria",
    description: "AICPA SOC 2 criteria: CC1-CC9, A1, C1, PI1, P1",
    jurisdiction: "United States",
    category: "security",
    patterns: [
      {
        patternSource: "\\bCC([1-9])(?:\\.(\\d{1,2}))?",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\b(A1|C1|PI1|P1)(?:\\.(\\d{1,2}))?",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["SOC 2", "SOC2 TYPE II", "SOC 2 TYPE II"],
  },
  {
    code: "ISO27001",
    name: "ISO/IEC 27001 Information Security",
    description: "Annex A controls A.5-A.18 (2013) / A.5-A.8 (2022)",
    jurisdiction: "Global",
    category: "security",
    articleRanges: [
      { articleType: "annex", minNum: 5, maxNum: 18, description: "Annex A controls" },
    ],
    patterns: [
      {
        patternSource: "\\b(?:Annex\\s*)?A\\.(\\d{1,2})(?:\\.(\\d{1,2})(?:\\.(\\d{1,2}))?)?",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["ISO 27001", "ISO/IEC 27001"],
  },
  {
    code: "MiCA",
    name: "Markets in Crypto-Assets Regulation",
    description: "EU crypto regulation with Articles 1-149",
    maxArticleNum: 149,
    jurisdiction: "European Union",
    category: "crypto",
    articleRanges: [
      { articleType: "article", minNum: 1, maxNum: 149, description: "Main articles" },
    ],
    patterns: [
      {
        patternSource: "\\bMiCA\\s+Art(?:icle)?\\.?\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\bArt(?:icle)?\\.?\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["MICA", "MARKETS IN CRYPTO-ASSETS"],
  },
  {
    code: "DORA",
    name: "Digital Operational Resilience Act",
    description: "EU ICT resilience regulation with Articles 1-56",
    maxArticleNum: 56,
    jurisdiction: "European Union",
    category: "security",
    articleRanges: [{ articleType: "article", minNum: 1, maxNum: 56 }],
    patterns: [
      {
        patternSource: "\\bDORA\\s+Art(?:icle)?\\.?\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "NIS2",
    name: "NIS 2 Directive",
    description: "EU network and information security directive, Articles 1-46",
    maxArticleNum: 46,
    jurisdiction: "European Union",
    category: "security",
    articleRanges: [{ articleType: "article", minNum: 1, maxNum: 46 }],
    patterns: [
      {
        patternSource:
          "\\bNIS\\s*2\\s+Art(?:icle)?\\.?\\s*(\\d{1,2}(?:\\.\\d{1,2})?(?:\\s*\\([a-z]\\))*)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["NIS 2"],
  },
  {
    code: "EU_AI_Act",
    name: "EU Artificial Intelligence Act",
    description: "EU AI regulation with Articles 1-85 and Recitals",
    maxArticleNum: 85,
    jurisdiction: "European Union",
    category: "ai",
    articleRanges: [{ articleType: "article", minNum: 1, maxNum: 85 }],
    patterns: [
      {
        patternSource: "\\b(?:EU\\s*)?AI\\s*Act\\s+Art(?:icle)?\\.?\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\b(?:EU\\s*)?AI\\s*Act\\s+Recital\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["EU AI ACT", "AI ACT"],
  },
  {
    code: "PCI-DSS",
    name: "Payment Card Industry Data Security Standard",
    description: "PCI DSS Requirements 1-12",
    jurisdiction: "Global",
    category: "financial",
    articleRanges: [{ articleType: "requirement", minNum: 1, maxNum: 12 }],
    patterns: [
      {
        patternSource:
          "\\bPCI[\\s-]*DSS\\s+Req(?:uirement)?\\.?\\s*(\\d{1,2}(?:\\.\\d{1,2}(?:\\.\\d{1,2})?)?)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["PCI DSS", "PCIDSS", "PCI-DSS V4"],
  },
  {
    code: "NIST_CSF",
    name: "NIST Cybersecurity Framework",
    description: "NIST CSF categories: ID, PR, DE, RS, RC",
    jurisdiction: "United States",
    category: "security",
    patterns: [
      {
        patternSource: "\\bNIST\\s+CSF\\s+((ID|PR|DE|RS|RC)\\.[A-Z]{2}(?:-\\d{1,2})?)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\b((ID|PR|DE|RS|RC)\\.[A-Z]{2}-\\d{1,2})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["NIST CSF", "NIST CYBERSECURITY FRAMEWORK"],
  },
  {
    code: "NIST_800_53",
    name: "NIST SP 800-53 Security Controls",
    description:
      "NIST 800-53 control families: AC, AT, AU, CA, CM, CP, IA, IR, MA, MP, PE, PL, PM, PS, PT, RA, SA, SC, SI, SR",
    jurisdiction: "United States",
    category: "security",
    patterns: [
      {
        patternSource:
          "\\bNIST\\s+(?:SP\\s*)?800-53\\s+((AC|AT|AU|CA|CM|CP|IA|IR|MA|MP|PE|PL|PM|PS|PT|RA|SA|SC|SI|SR)-\\d{1,2}(?:\\(\\d{1,2}\\))?)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["NIST 800-53", "NIST SP 800-53", "NIST SP800-53"],
  },
  {
    code: "LGPD",
    name: "Lei Geral de Proteção de Dados (Brazil)",
    description: "Brazilian data protection law with Articles 1-65",
    maxArticleNum: 65,
    jurisdiction: "Brazil",
    category: "privacy",
    articleRanges: [{ articleType: "article", minNum: 1, maxNum: 65 }],
    patterns: [
      {
        patternSource: "\\bLGPD\\s+Art(?:icle|igo)?\\.?\\s*(\\d{1,2})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "PIPEDA",
    name: "Personal Information Protection and Electronic Documents Act (Canada)",
    description: "Canadian privacy law with Principles 1-10",
    jurisdiction: "Canada",
    category: "privacy",
    articleRanges: [{ articleType: "principle", minNum: 1, maxNum: 10 }],
    patterns: [
      {
        patternSource: "\\bPIPEDA\\s+Principle\\s*(\\d{1,2})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "PDPA",
    name: "Personal Data Protection Act (Singapore)",
    description: "Singapore data protection act – Sections and Parts",
    jurisdiction: "Singapore",
    category: "privacy",
    patterns: [
      {
        patternSource: "\\bPDPA\\s+(?:Section|Part)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "APPI",
    name: "Act on the Protection of Personal Information (Japan)",
    description: "Japanese data protection law – Articles 1-185",
    maxArticleNum: 185,
    jurisdiction: "Japan",
    category: "privacy",
    articleRanges: [{ articleType: "article", minNum: 1, maxNum: 185 }],
    patterns: [
      {
        patternSource: "\\bAPPI\\s+Art(?:icle)?\\.?\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "POPIA",
    name: "Protection of Personal Information Act (South Africa)",
    description: "South African data protection law – Sections 1-115",
    jurisdiction: "South Africa",
    category: "privacy",
    articleRanges: [{ articleType: "section", minNum: 1, maxNum: 115 }],
    patterns: [
      {
        patternSource: "\\bPOPIA\\s+(?:Section|§)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "NDPA",
    name: "Nigeria Data Protection Act 2023",
    description: "Nigerian data protection law – Sections 1-64",
    maxArticleNum: 64,
    jurisdiction: "Nigeria",
    category: "privacy",
    articleRanges: [{ articleType: "section", minNum: 1, maxNum: 64 }],
    patterns: [
      {
        patternSource: "\\bNDPA\\s+(?:Section|§|Sec\\.?)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\bNDPR\\s+(?:Section|§|Sec\\.?)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["NDPR", "NIGERIA DATA PROTECTION ACT"],
  },
  {
    code: "KE-DPA",
    name: "Kenya Data Protection Act 2019",
    description: "Kenyan data protection law – Sections 1-72",
    maxArticleNum: 72,
    jurisdiction: "Kenya",
    category: "privacy",
    articleRanges: [{ articleType: "section", minNum: 1, maxNum: 72 }],
    patterns: [
      {
        patternSource: "\\bKeny(?:a|an)\\s+DPA\\s+(?:Section|§)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["KENYA DPA", "KENYA DATA PROTECTION ACT"],
  },
  {
    code: "GH-DPA",
    name: "Ghana Data Protection Act 2012 (Act 843)",
    description: "Ghanaian data protection law – Sections 1-64",
    maxArticleNum: 64,
    jurisdiction: "Ghana",
    category: "privacy",
    articleRanges: [{ articleType: "section", minNum: 1, maxNum: 64 }],
    patterns: [
      {
        patternSource: "\\bGhan(?:a|aian)\\s+DPA\\s+(?:Section|§)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["GHANA DPA", "GHANA DATA PROTECTION ACT"],
  },
  {
    code: "NG-SEC-VASP",
    name: "Nigeria SEC VASP/ARIP Licensing",
    description: "SEC Nigeria virtual asset service provider regulations under ISA 2025",
    jurisdiction: "Nigeria",
    category: "crypto",
    patterns: [
      {
        patternSource: "\\b(?:Rule|Regulation|Sec\\.?|Section)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "KE-VASP",
    name: "Kenya VASP Act 2025",
    description: "Kenya virtual asset service provider regulation under CBK/CMA dual oversight",
    jurisdiction: "Kenya",
    category: "crypto",
    patterns: [
      {
        patternSource: "\\b(?:Section|§|Sec\\.?)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
  },
  {
    code: "ZA-FSCA",
    name: "South Africa FSCA Crypto Asset Licensing",
    description: "FSCA regulation of crypto assets under General Notice 1350 and FAIS Act",
    jurisdiction: "South Africa",
    category: "crypto",
    patterns: [
      {
        patternSource: "\\bFSCA\\s+(?:Section|Notice|§)\\s*(\\d{1,4})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["FSCA"],
  },
  {
    code: "AU-AI-Strategy",
    name: "AU Continental AI Strategy",
    description: "African Union Continental AI Strategy endorsed July 2024",
    jurisdiction: "African Union",
    category: "ai",
    patterns: [
      {
        patternSource: "\\b(?:Principle|Pillar|Goal|Section)\\s*(\\d{1,2})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["AU AI STRATEGY", "AFRICAN UNION AI"],
  },
  {
    code: "NG-AI-Commission",
    name: "Nigeria AI Commission Bill (Senate Bill 731)",
    description:
      "Nigerian AI governance bill – passed Senate committee review 2025; advancing through legislative process as of Q1 2026. Expected enactment 2026.",
    jurisdiction: "Nigeria",
    category: "ai",
    patterns: [
      {
        patternSource: "\\b(?:Section|§|Sec\\.?)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["NIGERIA AI COMMISSION"],
  },
  // ── Africa-EU Bridge & Jurisdiction Mesh ──────────────────────────────────
  {
    code: "MU-VAITOS",
    name: "Mauritius VAITOS Act 2021 (Financial Services Commission)",
    description:
      "Mauritius Virtual Asset and Initial Token Offering Services Act 2021. EU GDPR adequacy decision holder, primary Africa→EU bridge jurisdiction.",
    maxArticleNum: 60,
    jurisdiction: "Mauritius",
    category: "crypto",
    articleRanges: [{ articleType: "section", minNum: 1, maxNum: 60 }],
    patterns: [
      {
        patternSource: "\\b(?:VAITOS|Mauritius\\s+FSC)\\s+(?:Section|§|Sec\\.?|Rule)\\s*(\\d{1,3})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\b(?:Rule|Regulation|FSC\\s*Notice)\\s*(\\d{1,4})",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["VAITOS", "MAURITIUS VAITOS", "MAURITIUS FSC", "MU VAITOS"],
  },
  {
    code: "MICA-TC",
    name: "MiCA Third-Country Access (Articles 59-61)",
    description: "EU MiCA third-country firm access framework – Articles 59-61",
    maxArticleNum: 61,
    jurisdiction: "European Union",
    category: "crypto",
    articleRanges: [{ articleType: "article", minNum: 59, maxNum: 61 }],
    patterns: [
      {
        patternSource: "\\bMiCA\\s+Art(?:icle)?\\.?\\s*(6[0-1])(?:\\s*\\(\\d+\\))?",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      {
        patternSource: "\\bMiCA\\s+(?:third.country|Article\\s*60|Article\\s*61)",
        patternFlags: "gi",
        patternType: "extract",
        priority: 1,
      },
    ],
    aliases: ["MICA THIRD COUNTRY", "MICA ARTICLE 60", "THIRD COUNTRY CASP"],
  },
  {
    code: "MU-GDPR-ADEQUACY",
    name: "EU Commission GDPR Adequacy Decision — Mauritius",
    description:
      "EU Commission adequacy decision for Mauritius (2018, confirmed 2023). Enables free EU↔Mauritius personal data flows without SCCs.",
    jurisdiction: "Mauritius / European Union",
    category: "privacy",
    patterns: [
      {
        patternSource:
          "\\b(?:Adequacy\\s*Decision|Commission\\s*Decision)\\s*(2018\\/[\\d]+|2023\\/[\\d]+)?",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
    ],
    aliases: ["MAURITIUS ADEQUACY"],
  },
  {
    code: "FATF-REC16",
    name: "FATF Recommendation 16 — Travel Rule",
    description:
      "FATF Recommendation 16 on wire transfer rules for virtual asset transfers, applicable across US (FinCEN), EU (MiCA/TFR), and African jurisdictions.",
    jurisdiction: "Global",
    category: "aml",
    patterns: [
      {
        patternSource: "\\b(?:Recommendation|Rec\\.?)\\s*16",
        patternFlags: "gi",
        patternType: "extract",
        priority: 0,
      },
      { patternSource: "\\bR\\.?16", patternFlags: "gi", patternType: "extract", priority: 1 },
    ],
    aliases: ["TRAVEL RULE", "FATF RECOMMENDATION 16"],
  },
];

// ---------------------------------------------------------------------------
// Seed Functions
// ---------------------------------------------------------------------------

export async function seedRegulationRegistryEntries() {
  logger.info("  📖 Seeding regulation registry entries...");

  const rows = REGISTRY_SEED.map((entry) => ({
    code: entry.code,
    name: entry.name,
    description: entry.description,
    maxArticleNum: entry.maxArticleNum ?? null,
    jurisdiction: entry.jurisdiction,
    category: entry.category,
    isActive: true,
  }));

  await db.insert(regulationRegistryEntries).values(rows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${rows.length} regulation registry entries`);
}

export async function seedRegulationArticleRanges() {
  logger.info("  📏 Seeding regulation article ranges...");

  const rows = REGISTRY_SEED.flatMap((entry) =>
    (entry.articleRanges ?? []).map((range) => ({
      registryCode: entry.code,
      articleType: range.articleType,
      minNum: range.minNum,
      maxNum: range.maxNum,
      description: range.description ?? null,
    })),
  );

  if (rows.length > 0) {
    await db.insert(regulationArticleRanges).values(rows).onConflictDoNothing();
  }
  logger.info(`  ✅ Seeded ${rows.length} article ranges`);
}

export async function seedRegulationValidationPatterns() {
  logger.info("  🔍 Seeding regulation validation patterns...");

  const rows = REGISTRY_SEED.flatMap((entry) =>
    entry.patterns.map((p) => ({
      registryCode: entry.code,
      patternType: p.patternType,
      patternSource: p.patternSource,
      patternFlags: p.patternFlags,
      description: p.description ?? null,
      priority: p.priority ?? 0,
    })),
  );

  await db.insert(regulationValidationPatterns).values(rows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${rows.length} validation patterns`);
}

export async function seedRegulationAliases() {
  logger.info("  🏷️  Seeding regulation aliases...");

  const rows = REGISTRY_SEED.flatMap((entry) =>
    (entry.aliases ?? []).map((alias) => ({
      registryCode: entry.code,
      alias: alias.toUpperCase(),
    })),
  );

  if (rows.length > 0) {
    await db.insert(regulationAliases).values(rows).onConflictDoNothing();
  }
  logger.info(`  ✅ Seeded ${rows.length} aliases`);
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

export async function seedRegulationRegistry() {
  logger.info("\n📋 Phase 16: Regulation Citation Registry");
  logger.info("─────────────────────────────────────────────────────────────");
  await seedRegulationRegistryEntries();
  await seedRegulationArticleRanges();
  await seedRegulationValidationPatterns();
  await seedRegulationAliases();
  logger.info("  ✅ Regulation registry seeded successfully");
}
