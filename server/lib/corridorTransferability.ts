/**
 * Server-side corridor transferability rules for bidirectional compliance programs.
 *
 * When an African company targets EU/US frameworks (or vice-versa), these rules
 * identify which controls are already satisfied by their existing posture so the
 * generated program focuses only on gaps — not a full rebuild.
 */

export interface SharedControlRule {
  pattern: string; // case-insensitive substring match against control name/title
  transferability: "full" | "partial";
  note: string;
}

export interface CriticalGap {
  pattern: string; // substring match indicating this needs net-new work
  severity: "critical" | "high" | "medium";
  description: string;
}

export interface CorridorTransferability {
  corridorId: string;
  sourceFrameworks: string[]; // frameworks the org already holds
  targetFrameworks: string[]; // frameworks the org is building toward
  overlapPercent: number;
  description: string;
  sharedControls: SharedControlRule[];
  criticalGaps: CriticalGap[];
}

export const CORRIDOR_RULES: CorridorTransferability[] = [
  {
    corridorId: "ng-eu",
    sourceFrameworks: ["NG-NDPA", "NDPA"],
    targetFrameworks: ["GDPR", "MiCA", "DORA"],
    overlapPercent: 70,
    description:
      "High-overlap corridor between NDPA and GDPR with critical gaps in AI classification and data sovereignty.",
    sharedControls: [
      {
        pattern: "Data Protection Officer",
        transferability: "partial",
        note: "Both require DPO appointment. NITDA registration differs from EU supervisory authority notification. Same individual can serve both roles with dual registration.",
      },
      {
        pattern: "Records of Processing",
        transferability: "full",
        note: "NDPA RoPA requirements closely modelled on GDPR. Existing GDPR RoPA templates fully transferable — add NITDA-specific fields.",
      },
      {
        pattern: "Data Protection Impact Assessment",
        transferability: "full",
        note: "NDPA §29 DPIA mirrors GDPR Art. 35 structure and methodology.",
      },
      {
        pattern: "DPIA",
        transferability: "full",
        note: "NDPA §29 DPIA mirrors GDPR Art. 35.",
      },
      {
        pattern: "Lawful Basis",
        transferability: "partial",
        note: "Six lawful bases align closely. 'Legitimate interest' balance test has cultural nuance differences. Evidence ~85% reusable.",
      },
      {
        pattern: "Data Subject Rights",
        transferability: "partial",
        note: "Access, rectification, erasure rights align. NDPA right-to-object requires written submission to NITDA — different UX flow.",
      },
      {
        pattern: "Breach Notification",
        transferability: "partial",
        note: "Both require 72-hour notification. NITDA may impose additional investigation before data subject notification.",
      },
      {
        pattern: "Privacy Policy",
        transferability: "partial",
        note: "Core disclosures align. Add EU representative contact and adequacy mechanism statement.",
      },
      {
        pattern: "Consent",
        transferability: "partial",
        note: "Consent standard aligns (opt-in). Add GDPR withdrawal mechanism documentation if not present.",
      },
    ],
    criticalGaps: [
      {
        pattern: "AI Risk Classification",
        severity: "critical",
        description:
          "EU AI Act 4-tier risk classification has no NDPA equivalent. Must classify all AI systems by EU risk tier.",
      },
      {
        pattern: "Data Sovereignty",
        severity: "critical",
        description:
          "No mutual adequacy decision between Nigeria and EU. Dual SCC framework required — GDPR SCCs alone insufficient.",
      },
      {
        pattern: "Standard Contractual Clauses",
        severity: "high",
        description:
          "GDPR SCCs + NDPA-specific transfer impact assessment required for all cross-border data flows.",
      },
    ],
  },
  {
    corridorId: "za-eu",
    sourceFrameworks: ["POPIA", "ZA-FSCA"],
    targetFrameworks: ["GDPR", "MiCA"],
    overlapPercent: 75,
    description:
      "POPIA is explicitly modelled on GDPR — highest overlap of any African framework toward EU.",
    sharedControls: [
      {
        pattern: "Data Protection Officer",
        transferability: "full",
        note: "POPIA Information Officer maps directly to GDPR DPO. Same individual can serve both roles.",
      },
      {
        pattern: "Records of Processing",
        transferability: "full",
        note: "POPIA §22 record-keeping mirrors GDPR Art. 30 fully.",
      },
      {
        pattern: "Data Protection Impact Assessment",
        transferability: "full",
        note: "POPIA DPIA requirement maps directly to GDPR Art. 35.",
      },
      {
        pattern: "Lawful Basis",
        transferability: "full",
        note: "POPIA conditions for processing map to GDPR lawful bases 1:1.",
      },
      {
        pattern: "Data Subject Rights",
        transferability: "partial",
        note: "Rights align closely. Add GDPR portability right — POPIA does not mandate data portability.",
      },
      {
        pattern: "Breach Notification",
        transferability: "full",
        note: "Both require notification to regulator and data subjects. Timelines differ slightly.",
      },
      {
        pattern: "Consent",
        transferability: "full",
        note: "Consent standards align directly. POPIA consent mechanism fully transferable.",
      },
    ],
    criticalGaps: [
      {
        pattern: "Data Portability",
        severity: "high",
        description:
          "GDPR Art. 20 data portability right has no POPIA equivalent. New capability required.",
      },
      {
        pattern: "EU Representative",
        severity: "high",
        description:
          "If processing EU residents' data without EU establishment, must appoint EU representative under GDPR Art. 27.",
      },
    ],
  },
  {
    corridorId: "ke-eu",
    sourceFrameworks: ["KE-DPA", "Kenya_DPA"],
    targetFrameworks: ["GDPR", "MiCA"],
    overlapPercent: 65,
    description:
      "Kenya DPA modelled on GDPR with localization requirements creating additional transfer gaps.",
    sharedControls: [
      {
        pattern: "Data Protection Officer",
        transferability: "partial",
        note: "Kenya DPO registration with ODPC differs from EU supervisory authority notification.",
      },
      {
        pattern: "Data Subject Rights",
        transferability: "partial",
        note: "Access, rectification, erasure rights align. Kenya requires written requests to ODPC for some rights.",
      },
      {
        pattern: "Breach Notification",
        transferability: "partial",
        note: "Both have 72-hour notification windows. Kenya DPA §43 aligns with GDPR Art. 33.",
      },
      {
        pattern: "Consent",
        transferability: "partial",
        note: "Kenya opt-in consent standard aligns with GDPR. Add withdrawal mechanism documentation.",
      },
      {
        pattern: "Privacy Policy",
        transferability: "partial",
        note: "Core disclosures align. Add adequacy mechanism statement for EU transfers.",
      },
    ],
    criticalGaps: [
      {
        pattern: "Data Sovereignty",
        severity: "critical",
        description:
          "Kenya data localization requirements conflict with EU transfer mechanisms. Dual framework required.",
      },
      {
        pattern: "Standard Contractual Clauses",
        severity: "high",
        description:
          "GDPR SCCs required for EU data flows alongside Kenya-specific transfer rules.",
      },
    ],
  },
  {
    corridorId: "us-eu",
    sourceFrameworks: ["HIPAA", "NIST-CSF", "SOC2"],
    targetFrameworks: ["GDPR", "DORA", "MiCA"],
    overlapPercent: 60,
    description:
      "Security controls align well via NIST-ISO mapping. Privacy philosophy gap (sector vs. comprehensive) is significant.",
    sharedControls: [
      {
        pattern: "Encryption",
        transferability: "full",
        note: "NIST/HIPAA encryption (AES-256, TLS 1.3) exceeds EU minimums. Evidence directly transferable.",
      },
      {
        pattern: "Multi-Factor Authentication",
        transferability: "full",
        note: "NIST AAL2/AAL3 maps cleanly to DORA strong authentication requirements.",
      },
      {
        pattern: "Access Control",
        transferability: "full",
        note: "RBAC/ABAC under HIPAA/NIST satisfies ISO and DORA access control. Documentation format may need translation.",
      },
      {
        pattern: "Incident Response",
        transferability: "partial",
        note: "US incident plans must add 72-hour EU notification trigger and DORA ICT-specific incident classification.",
      },
      {
        pattern: "Vendor Risk",
        transferability: "partial",
        note: "NIST supply chain framework covers ~70% of DORA third-party requirements. Gap: exit strategy documentation.",
      },
      {
        pattern: "Risk Assessment",
        transferability: "partial",
        note: "HIPAA Risk Analysis methodology aligns with GDPR Art. 32 approach. Documentation transferable with additions.",
      },
      {
        pattern: "Audit Log",
        transferability: "full",
        note: "HIPAA audit controls satisfy GDPR Art. 5(2) accountability and DORA logging requirements.",
      },
      {
        pattern: "Business Continuity",
        transferability: "partial",
        note: "HIPAA contingency plan covers core BCP/DRP. DORA adds ICT resilience testing and recovery time objectives.",
      },
    ],
    criticalGaps: [
      {
        pattern: "Data Subject Rights",
        severity: "critical",
        description:
          "HIPAA patient rights are narrower than GDPR. Must implement portability, erasure, and processing restriction rights.",
      },
      {
        pattern: "Lawful Basis",
        severity: "critical",
        description:
          "US frameworks do not use lawful basis concept. Must document legal basis for each processing activity.",
      },
      {
        pattern: "Data Protection Officer",
        severity: "high",
        description:
          "DPO appointment required under GDPR Art. 37 for certain processing activities. No equivalent in US frameworks.",
      },
    ],
  },
  {
    corridorId: "hipaa-soc2",
    sourceFrameworks: ["HIPAA"],
    targetFrameworks: ["SOC2"],
    overlapPercent: 65,
    description:
      "HIPAA technical and administrative safeguards substantially cover SOC2 Common Criteria security controls.",
    sharedControls: [
      {
        pattern: "Access Control",
        transferability: "full",
        note: "HIPAA §164.312 access controls map directly to SOC2 CC6.1-CC6.3.",
      },
      {
        pattern: "Audit",
        transferability: "full",
        note: "HIPAA audit controls (§164.312(b)) satisfy SOC2 CC7.2 monitoring requirements.",
      },
      {
        pattern: "Encryption",
        transferability: "full",
        note: "HIPAA encryption requirements meet SOC2 CC6.1 logical access controls.",
      },
      {
        pattern: "Incident Response",
        transferability: "partial",
        note: "HIPAA incident procedures (§164.308(a)(6)) cover SOC2 CC7.3-CC7.4 core requirements.",
      },
      {
        pattern: "Risk Assessment",
        transferability: "full",
        note: "HIPAA Risk Analysis (§164.308(a)(1)) maps to SOC2 CC3.1-CC3.4 risk assessment criteria.",
      },
      {
        pattern: "Business Continuity",
        transferability: "partial",
        note: "HIPAA contingency plan (§164.308(a)(7)) maps to SOC2 A1.2 availability commitments.",
      },
      {
        pattern: "Vendor",
        transferability: "partial",
        note: "HIPAA Business Associate Agreements cover SOC2 CC9.2 third-party management framework.",
      },
      {
        pattern: "Security Awareness",
        transferability: "full",
        note: "HIPAA workforce training (§164.308(a)(5)) satisfies SOC2 CC1.4 training requirements.",
      },
    ],
    criticalGaps: [
      {
        pattern: "Change Management",
        severity: "high",
        description:
          "SOC2 CC8.1 change management is not required by HIPAA. Formal change control process needed.",
      },
      {
        pattern: "Availability",
        severity: "medium",
        description:
          "HIPAA does not define availability SLOs. SOC2 A1.1-A1.3 criteria require documented uptime commitments.",
      },
    ],
  },
  {
    corridorId: "soc2-iso",
    sourceFrameworks: ["SOC2"],
    targetFrameworks: ["ISO27001"],
    overlapPercent: 75,
    description:
      "SOC2 Common Criteria align strongly with ISO 27001 Annex A controls — highest US-to-ISO overlap.",
    sharedControls: [
      {
        pattern: "Access Control",
        transferability: "full",
        note: "SOC2 CC6 access controls map to ISO 27001 A.9 access control domain.",
      },
      {
        pattern: "Risk Assessment",
        transferability: "full",
        note: "SOC2 CC3 risk assessment maps to ISO 27001 clause 6.1 and A.8.2.",
      },
      {
        pattern: "Incident Response",
        transferability: "full",
        note: "SOC2 CC7.3-CC7.4 maps to ISO 27001 A.16 incident management.",
      },
      {
        pattern: "Change Management",
        transferability: "full",
        note: "SOC2 CC8.1 maps to ISO 27001 A.12.1.2 change management.",
      },
      {
        pattern: "Vendor",
        transferability: "partial",
        note: "SOC2 CC9.2 vendor management maps to ISO 27001 A.15 supplier relationships. ISO requires formal policy.",
      },
      {
        pattern: "Audit",
        transferability: "full",
        note: "SOC2 CC7.2 monitoring maps to ISO 27001 A.12.4 logging and monitoring.",
      },
      {
        pattern: "Business Continuity",
        transferability: "full",
        note: "SOC2 A1.2 maps to ISO 27001 A.17 information security aspects of BCM.",
      },
      {
        pattern: "Encryption",
        transferability: "full",
        note: "SOC2 CC6.1 encryption maps to ISO 27001 A.10 cryptography.",
      },
    ],
    criticalGaps: [
      {
        pattern: "Internal Audit",
        severity: "high",
        description:
          "ISO 27001 clause 9.2 requires a formal internal audit programme. SOC2 does not prescribe this.",
      },
      {
        pattern: "Management Review",
        severity: "medium",
        description: "ISO 27001 clause 9.3 management review has no direct SOC2 equivalent.",
      },
      {
        pattern: "Statement of Applicability",
        severity: "high",
        description:
          "ISO 27001 requires a formal SoA documenting which Annex A controls are applicable and why.",
      },
    ],
  },
];

/**
 * Find the best corridor rule for a given source/target pair.
 * Returns the first matching corridor or null.
 */
export function getCorridorRules(
  sourceFrameworks: string[],
  targetFramework: string,
): CorridorTransferability | null {
  const normalize = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const normTarget = normalize(targetFramework);
  for (const corridor of CORRIDOR_RULES) {
    const targetMatch = corridor.targetFrameworks.some(
      (t) => normalize(t) === normTarget || normTarget.includes(normalize(t)),
    );
    if (!targetMatch) continue;
    const sourceMatch = sourceFrameworks.some((s) =>
      corridor.sourceFrameworks.some((cs) => normalize(cs) === normalize(s)),
    );
    if (sourceMatch) return corridor;
  }
  return null;
}

/**
 * Returns true when the Mauritius VAITOS bridge (82% EU overlap, GDPR adequacy)
 * would shorten the compliance path.
 */
export function isMauritiusBridgeRecommended(
  sourceRegion: string,
  targetRegion: string,
  existingFrameworks: string[] = [],
  targetFrameworks: string[] = [],
): boolean {
  const africanIds = [
    "NG-NDPA",
    "NDPA",
    "KE-DPA",
    "Kenya_DPA",
    "GH-DPA",
    "GH_DPA",
    "ZA-FSCA",
    "POPIA",
    "NG-SEC-VASP",
    "KE-VASP",
    "MU-VAITOS",
  ];
  const euTargets = ["GDPR", "MiCA", "DORA"];

  // Recommend Mauritius if:
  // 1. Source is Africa and Target is EU
  // 2. Source is US and Target is EU (the "Article 60" path)
  const isCandidateCorridor =
    (sourceRegion === "Africa" && targetRegion === "EU") ||
    (sourceRegion === "US" && targetRegion === "EU");

  return (
    isCandidateCorridor &&
    (existingFrameworks.length === 0 || // Allow recommendation for new setups
      existingFrameworks.some((f) => africanIds.includes(f)) ||
      targetFrameworks.some((t) => euTargets.includes(t)))
  );
}
