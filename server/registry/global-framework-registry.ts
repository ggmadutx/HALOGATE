/**
 * Global Framework Registry — Cross-Border Mapping
 *
 * Links equivalent compliance control areas between the three primary
 * Halogate jurisdictions: US (Texas TCDPA), Nigeria (NDPA 2023), and
 * EU (GDPR + MiCA). Used by the Griot evaluateGlobalPosture pathway
 * to translate "satisfies Control X in Texas" into "also satisfies
 * Control Y in Nigeria and Control Z in the EU".
 *
 * 2026 anchor dates this map respects:
 *   - TCDPA universal opt-out signal recognition: 2026-01-01 (§ 541.055)
 *   - MiCA full applicability across EU: 2024-12-30 (CASP transition window
 *     ends 2026-07-01 in most member states)
 *   - NDPA 2023 enforcement matured under NDPC General Application & Implementation
 *     Directive (GAID) 2025
 */

export type Jurisdiction = "US-TX" | "NG" | "EU";

export interface CrossBorderControl {
  /** Stable area key used by the Griot to align evidence across jurisdictions */
  area: string;
  /** Human-readable label */
  label: string;
  /** Per-jurisdiction citations */
  mappings: Record<
    Jurisdiction,
    {
      framework: string;
      controlId: string;
      citation: string;
      summary: string;
    }
  >;
  /**
   * Cross-jurisdictional notes — where the requirements diverge in a way
   * that matters for evidence reuse. The Griot must surface these as
   * "Conflict Notes" rather than silently assume equivalence.
   */
  divergence?: string;
}

export const CROSS_BORDER_MAP: CrossBorderControl[] = [
  {
    area: "data-minimization",
    label: "Data Minimization",
    mappings: {
      "US-TX": {
        framework: "US-TX-TCDPA",
        controlId: "tcdpa-002",
        citation: "Tex. Bus. & Com. Code § 541.101(a)(1)",
        summary:
          "Limit collection to what is adequate, relevant, and reasonably necessary for the disclosed purpose.",
      },
      NG: {
        framework: "NG-NDPA",
        controlId: "ndpa-008",
        citation: "NDPA 2023 § 24(1)(b)",
        summary:
          "Process personal data adequately, relevantly, and limited to the minimum necessary for the specified purpose.",
      },
      EU: {
        framework: "GDPR",
        controlId: "GDPR-Art5.3",
        citation: "GDPR Article 5(1)(c)",
        summary:
          "Personal data shall be adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed.",
      },
    },
  },
  {
    area: "consumer-access-rights",
    label: "Consumer Right of Access and Response Window",
    mappings: {
      "US-TX": {
        framework: "US-TX-TCDPA",
        controlId: "tcdpa-003",
        citation: "Tex. Bus. & Com. Code § 541.052",
        summary:
          "Respond to a verifiable consumer request within 45 days; one 45-day extension permitted on notice.",
      },
      NG: {
        framework: "NG-NDPA",
        controlId: "ndpa-004",
        citation: "NDPA 2023 Part IV §§ 34–37",
        summary:
          "Respond to a data subject access request within 30 days, free of charge for the first request in any 12-month period.",
      },
      EU: {
        framework: "GDPR",
        controlId: "GDPR-Art12.3",
        citation: "GDPR Article 12(3)",
        summary:
          "Provide information on action taken within one month of the request; extendable by two further months for complex requests.",
      },
    },
    divergence:
      "Response windows are not equivalent — TCDPA is the most permissive (45+45 days), NDPA the strictest (30 days). Evidence proving a 45-day response in Texas does NOT prove NDPA compliance in Nigeria. Griot must flag.",
  },
  {
    area: "breach-notification",
    label: "Personal Data Breach Notification",
    mappings: {
      "US-TX": {
        framework: "US-TX-TCDPA",
        controlId: "tcdpa-007",
        citation: "Tex. Bus. & Com. Code § 521.053 (Texas Identity Theft Enforcement Act)",
        summary:
          "Notify affected Texans without unreasonable delay and not later than 60 days after discovery; notify the AG if 250+ residents are affected.",
      },
      NG: {
        framework: "NG-NDPA",
        controlId: "ndpa-006",
        citation: "NDPA 2023 § 40",
        summary:
          "Notify NDPC within 72 hours of becoming aware of a breach posing risk; notify affected data subjects without undue delay.",
      },
      EU: {
        framework: "GDPR",
        controlId: "GDPR-Art33.1",
        citation: "GDPR Articles 33–34",
        summary:
          "Notify the supervisory authority within 72 hours; notify data subjects without undue delay where high risk.",
      },
    },
    divergence:
      "TCDPA gives a 60-day outer limit but Texas business-and-commerce notification statute is 'without unreasonable delay.' NDPA and GDPR are 72-hour regulator notifications. A breach response runbook designed only for TCDPA timelines will fail NDPA and GDPR. Griot must demand the 72-hour playbook.",
  },
  {
    area: "lawful-basis-sensitive-data",
    label: "Sensitive Personal Data — Lawful Basis",
    mappings: {
      "US-TX": {
        framework: "US-TX-TCDPA",
        controlId: "tcdpa-005",
        citation: "Tex. Bus. & Com. Code § 541.101(b)",
        summary:
          "Opt-in consent required before processing sensitive personal data (defined to include race, religion, health, sex life, citizenship status, genetic/biometric data, precise geolocation, and data of a known child).",
      },
      NG: {
        framework: "NG-NDPA",
        controlId: "ndpa-002",
        citation: "NDPA 2023 § 30",
        summary:
          "Sensitive personal data may only be processed with explicit consent or where one of the listed conditions applies (vital interest, public interest, employment, etc.).",
      },
      EU: {
        framework: "GDPR",
        controlId: "GDPR-Art9.1",
        citation: "GDPR Article 9",
        summary:
          "Processing of special categories of personal data is prohibited unless one of the Article 9(2) conditions applies (explicit consent, employment, vital interest, etc.).",
      },
    },
  },
  {
    area: "dpia",
    label: "Risk / Data Protection Assessment",
    mappings: {
      "US-TX": {
        framework: "US-TX-TCDPA",
        controlId: "tcdpa-006",
        citation: "Tex. Bus. & Com. Code § 541.105",
        summary:
          "Data protection assessments required for targeted advertising, sale, certain profiling, sensitive data, and other heightened-risk processing; producible to the AG on request.",
      },
      NG: {
        framework: "NG-NDPA",
        controlId: "ndpa-005",
        citation: "NDPA 2023 § 29",
        summary:
          "DPIA required before processing likely to result in high risk to data subjects; consultation with NDPC required where residual risk is high.",
      },
      EU: {
        framework: "GDPR",
        controlId: "GDPR-Art35.1",
        citation: "GDPR Article 35",
        summary:
          "DPIA required for processing likely to result in a high risk; consultation with the supervisory authority required under Article 36 where residual risk is high.",
      },
    },
  },
  {
    area: "processor-contracts",
    label: "Processor / Sub-Processor Contracts",
    mappings: {
      "US-TX": {
        framework: "US-TX-TCDPA",
        controlId: "tcdpa-008",
        citation: "Tex. Bus. & Com. Code § 541.104",
        summary:
          "Written contract with each processor covering instructions, confidentiality, deletion/return, audit rights, sub-processor flow-down, and assistance with consumer rights.",
      },
      NG: {
        framework: "NG-NDPA",
        controlId: "ndpa-010",
        citation: "NDPA 2023 § 29",
        summary:
          "Data processing agreement required between controller and processor with confidentiality, security, and sub-processor controls.",
      },
      EU: {
        framework: "GDPR",
        controlId: "GDPR-Art28.3",
        citation: "GDPR Article 28",
        summary:
          "Article 28 contract required with mandatory minimum clauses including subject matter, duration, nature and purpose, type of personal data, controller obligations, and sub-processor authorisation.",
      },
    },
  },
  {
    area: "crypto-vasp-authorisation",
    label: "Crypto / Web3 Service Authorisation",
    mappings: {
      "US-TX": {
        framework: "US-STATE-MTL",
        controlId: "us-mtl-tx",
        citation: "Texas Finance Code Ch. 151 (Money Services Modernization Act)",
        summary:
          "Money transmitter license required from the Texas Department of Banking for virtual currency transmission to or from Texans; no de minimis exemption for virtual currency.",
      },
      NG: {
        framework: "VASP",
        controlId: "ng-sec-vasp",
        citation:
          "Nigeria SEC Rules on Issuance, Offering and Custody of Digital Assets (2022) and SEC Accelerated Regulatory Incubation Programme (ARIP, 2024)",
        summary:
          "Virtual Asset Service Providers must register with the Nigerian SEC; banks may now provide accounts to licensed VASPs following the December 2023 CBN circular.",
      },
      EU: {
        framework: "MiCA",
        controlId: "MiCA-Art59.1",
        citation: "MiCA Regulation (EU) 2023/1114 Articles 59–63",
        summary:
          "Crypto-Asset Service Provider authorisation required from a national competent authority; passportable across the EU. Transition window for incumbents closes mid-2026 in most member states.",
      },
    },
    divergence:
      "These are not equivalent licences — they are parallel obligations. A Texas MTL does not satisfy Nigerian SEC registration or EU MiCA authorisation. Griot must surface all three as separate workstreams for any tenant operating cross-border.",
  },
];

/**
 * Resolve cross-border mappings for a given control ID in any jurisdiction.
 * Returns the full CrossBorderControl record if the control participates
 * in a known cross-border area, or null if it does not.
 */
export function lookupCrossBorderMapping(controlId: string): CrossBorderControl | null {
  for (const entry of CROSS_BORDER_MAP) {
    for (const j of Object.keys(entry.mappings) as Jurisdiction[]) {
      if (entry.mappings[j].controlId === controlId) return entry;
    }
  }
  return null;
}

/**
 * Compute a Jurisdiction Convergence score for a tenant based on which
 * cross-border areas they have evidence for in each of their declared
 * jurisdictions. Returns a 0-100 score representing the percentage of
 * cross-border areas where the tenant has at least one mapped control
 * satisfied per declared jurisdiction.
 *
 * Pure function — no DB access. Caller passes the satisfied-control set.
 */
export function computeJurisdictionConvergence(
  declaredJurisdictions: Jurisdiction[],
  satisfiedControlIds: Set<string>,
): { score: number; areas: { area: string; covered: Jurisdiction[]; missing: Jurisdiction[] }[] } {
  if (declaredJurisdictions.length === 0) return { score: 0, areas: [] };
  const areas = CROSS_BORDER_MAP.map((entry) => {
    const covered: Jurisdiction[] = [];
    const missing: Jurisdiction[] = [];
    for (const j of declaredJurisdictions) {
      const m = entry.mappings[j];
      if (m && satisfiedControlIds.has(m.controlId)) covered.push(j);
      else missing.push(j);
    }
    return { area: entry.area, covered, missing };
  });
  const totalRequired = areas.length * declaredJurisdictions.length;
  const totalCovered = areas.reduce((acc, a) => acc + a.covered.length, 0);
  const score = totalRequired === 0 ? 0 : Math.round((totalCovered / totalRequired) * 100);
  return { score, areas };
}
