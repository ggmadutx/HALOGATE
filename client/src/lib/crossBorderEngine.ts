export type Jurisdiction = "GDPR" | "MiCA" | "DORA" | "EU_AI_Act" | "POPIA" | "NDPA" | "Kenya_DPA" | "ISO_27001";
export type Region = "EU" | "Africa" | "US" | "International";

export interface ControlMapping {
  controlId: string;
  controlName: string;
  sourceFramework: Jurisdiction;
  sourceRef: string;
  targetFramework: Jurisdiction;
  targetRef: string;
  relationship: "equivalent" | "overlapping" | "conflicting" | "gap";
  conflictDetail?: string;
  bridgeNote: string;
  evidenceReusable: boolean;
}

export interface CorridorSummary {
  sourceRegion: Region;
  targetRegion: Region;
  corridorName: string;
  description: string;
  sourceFrameworks: Jurisdiction[];
  targetFrameworks: Jurisdiction[];
  totalMappings: number;
  equivalentCount: number;
  overlappingCount: number;
  conflictingCount: number;
  gapCount: number;
  estimatedWeeks: number;
  complexity: "low" | "medium" | "high";
}

export const FRAMEWORK_METADATA: Record<Jurisdiction, { name: string; region: Region; shortName: string; flag: string }> = {
  GDPR: { name: "General Data Protection Regulation", region: "EU", shortName: "GDPR", flag: "🇪🇺" },
  MiCA: { name: "Markets in Crypto-Assets Regulation", region: "EU", shortName: "MiCA", flag: "🇪🇺" },
  DORA: { name: "Digital Operational Resilience Act", region: "EU", shortName: "DORA", flag: "🇪🇺" },
  EU_AI_Act: { name: "EU Artificial Intelligence Act", region: "EU", shortName: "EU AI Act", flag: "🇪🇺" },
  POPIA: { name: "Protection of Personal Information Act", region: "Africa", shortName: "POPIA", flag: "🇿🇦" },
  NDPA: { name: "Nigeria Data Protection Act", region: "Africa", shortName: "NDPA", flag: "🇳🇬" },
  Kenya_DPA: { name: "Kenya Data Protection Act", region: "Africa", shortName: "Kenya DPA", flag: "🇰🇪" },
  ISO_27001: { name: "ISO/IEC 27001:2022", region: "International", shortName: "ISO 27001", flag: "🌐" },
};

export const CONTROL_MAPPINGS: ControlMapping[] = [
  { controlId: "cb-001", controlName: "Lawful Basis for Processing", sourceFramework: "GDPR", sourceRef: "Art. 6", targetFramework: "POPIA", targetRef: "§9-12", relationship: "overlapping", bridgeNote: "POPIA mirrors GDPR's 6 lawful bases but adds 'legitimate interest' nuances specific to South African constitutional law. Evidence from GDPR Art. 6 assessment covers ~85% of POPIA requirements.", evidenceReusable: true },
  { controlId: "cb-002", controlName: "Lawful Basis for Processing", sourceFramework: "GDPR", sourceRef: "Art. 6", targetFramework: "NDPA", targetRef: "§25-27", relationship: "overlapping", bridgeNote: "NDPA §25 aligns with GDPR lawful bases but requires additional NITDA registration. GDPR documentation reusable with Nigeria-specific addendum.", evidenceReusable: true },
  { controlId: "cb-003", controlName: "Lawful Basis for Processing", sourceFramework: "GDPR", sourceRef: "Art. 6", targetFramework: "Kenya_DPA", targetRef: "§28-30", relationship: "equivalent", bridgeNote: "Kenya DPA §28-30 directly modeled on GDPR Art. 6. Evidence fully transferable. ODPC guidance confirms equivalence.", evidenceReusable: true },
  { controlId: "cb-004", controlName: "Data Subject Rights", sourceFramework: "GDPR", sourceRef: "Art. 15-22", targetFramework: "POPIA", targetRef: "§23-25", relationship: "overlapping", bridgeNote: "POPIA provides similar rights (access, rectification, deletion) but lacks GDPR's right to data portability (Art. 20). Gap requires POPIA-specific handling.", evidenceReusable: true },
  { controlId: "cb-005", controlName: "Data Subject Rights", sourceFramework: "GDPR", sourceRef: "Art. 15-22", targetFramework: "NDPA", targetRef: "§34-38", relationship: "overlapping", bridgeNote: "NDPA provides data subject rights including access, rectification, and erasure. Right to object mechanism differs — NDPA requires written objection to NITDA.", evidenceReusable: true },
  { controlId: "cb-006", controlName: "Cross-Border Data Transfers", sourceFramework: "GDPR", sourceRef: "Art. 44-49", targetFramework: "POPIA", targetRef: "§72", relationship: "conflicting", conflictDetail: "POPIA §72 requires Information Regulator approval for cross-border transfers. No mutual adequacy decision exists between EU and South Africa. Both SCCs and binding corporate rules needed — cannot rely on GDPR SCCs alone.", bridgeNote: "Dual SCC framework required: EU SCCs + POPIA §72 approval. This is the primary friction point in the EU-Africa corridor.", evidenceReusable: false },
  { controlId: "cb-007", controlName: "Cross-Border Data Transfers", sourceFramework: "GDPR", sourceRef: "Art. 44-49", targetFramework: "NDPA", targetRef: "§43-44", relationship: "conflicting", conflictDetail: "NDPA §43 requires NITDA whitelist approval for cross-border transfers. Nigeria has no EU adequacy decision. Data localization requirements under NDPA Implementation Framework 2023 may require local storage.", bridgeNote: "NITDA transfer approval process is separate from GDPR SCCs. Data localization requirements create the sharpest conflict in the corridor.", evidenceReusable: false },
  { controlId: "cb-008", controlName: "Cross-Border Data Transfers", sourceFramework: "GDPR", sourceRef: "Art. 44-49", targetFramework: "Kenya_DPA", targetRef: "§48-50", relationship: "overlapping", bridgeNote: "Kenya DPA §48-50 transfer provisions are GDPR-aligned. ODPC recognizes EU SCCs as adequate safeguard. Simpler bridge than POPIA/NDPA routes.", evidenceReusable: true },
  { controlId: "cb-009", controlName: "Breach Notification", sourceFramework: "GDPR", sourceRef: "Art. 33-34", targetFramework: "POPIA", targetRef: "§22", relationship: "conflicting", conflictDetail: "GDPR: 72 hours to supervisory authority. POPIA: 'as soon as reasonably possible' (no specific timeframe) to Information Regulator AND data subjects simultaneously. Dual notification timelines create operational complexity.", bridgeNote: "Must maintain two parallel notification workflows. POPIA notification goes to both regulator and data subjects immediately, while GDPR separates SA notification (72h) from data subject notification (undue delay).", evidenceReusable: false },
  { controlId: "cb-010", controlName: "Breach Notification", sourceFramework: "GDPR", sourceRef: "Art. 33-34", targetFramework: "NDPA", targetRef: "§38-40", relationship: "overlapping", bridgeNote: "NDPA §38 requires 72-hour notification to NITDA, aligning with GDPR. However, NITDA may impose additional investigation requirements before data subject notification.", evidenceReusable: true },
  { controlId: "cb-011", controlName: "DPO Appointment", sourceFramework: "GDPR", sourceRef: "Art. 37-39", targetFramework: "POPIA", targetRef: "§55-56", relationship: "equivalent", bridgeNote: "POPIA's Information Officer role is functionally equivalent to GDPR's DPO. Registration with Information Regulator required. GDPR DPO documentation directly applicable.", evidenceReusable: true },
  { controlId: "cb-012", controlName: "DPO Appointment", sourceFramework: "GDPR", sourceRef: "Art. 37-39", targetFramework: "NDPA", targetRef: "§31", relationship: "overlapping", bridgeNote: "NDPA §31 requires a Data Protection Officer but with NITDA-specific registration requirements. Qualifications and independence requirements align with GDPR.", evidenceReusable: true },
  { controlId: "cb-013", controlName: "Crypto-Asset Custody", sourceFramework: "MiCA", sourceRef: "Art. 11", targetFramework: "POPIA", targetRef: "§19", relationship: "gap", bridgeNote: "POPIA has no crypto-specific custody provisions. MiCA Art. 11 safekeeping requirements have no African equivalent. Gap requires bespoke security policy bridging MiCA custody with POPIA general security measures.", evidenceReusable: false },
  { controlId: "cb-014", controlName: "ICT Resilience Testing", sourceFramework: "DORA", sourceRef: "Art. 24-27", targetFramework: "POPIA", targetRef: "§19", relationship: "gap", bridgeNote: "DORA mandates threat-led penetration testing (TLPT) and advanced resilience testing. No African data protection law requires equivalent ICT resilience testing. ISO 27001 A.8.8 bridges this gap partially.", evidenceReusable: false },
  { controlId: "cb-015", controlName: "AI Risk Classification", sourceFramework: "EU_AI_Act", sourceRef: "Art. 6-7", targetFramework: "NDPA", targetRef: "§25(c)", relationship: "gap", bridgeNote: "EU AI Act's 4-tier risk classification system has no equivalent in any African data protection framework. Companies operating in both jurisdictions must apply EU AI Act classification globally as the higher standard.", evidenceReusable: false },
  { controlId: "cb-016", controlName: "Security of Processing", sourceFramework: "GDPR", sourceRef: "Art. 32", targetFramework: "ISO_27001", targetRef: "A.8.24", relationship: "equivalent", bridgeNote: "ISO 27001 Annex A controls provide comprehensive implementation guidance for GDPR Art. 32 'appropriate technical and organizational measures.' ISO certification is the strongest evidence for Art. 32 compliance.", evidenceReusable: true },
  { controlId: "cb-017", controlName: "Vendor Management", sourceFramework: "DORA", sourceRef: "Art. 28-30", targetFramework: "ISO_27001", targetRef: "A.5.19-5.23", relationship: "overlapping", bridgeNote: "DORA ICT third-party risk management requirements are stricter than ISO 27001 supplier controls. DORA evidence satisfies ISO, but not vice versa. Must apply DORA as the higher standard.", evidenceReusable: true },
  { controlId: "cb-018", controlName: "Record Keeping", sourceFramework: "MiCA", sourceRef: "Art. 68", targetFramework: "GDPR", targetRef: "Art. 30", relationship: "overlapping", bridgeNote: "Both require records of processing/transactions. MiCA Art. 68 mandates 5-year minimum retention for CASP records, while GDPR Art. 5(1)(e) demands storage limitation. Conflict requires legal basis analysis for extended retention.", evidenceReusable: true },
];

export function getCorridorMappings(source: Region, target: Region): ControlMapping[] {
  const sourceFrameworks = Object.entries(FRAMEWORK_METADATA).filter(([_, m]) => m.region === source).map(([k]) => k as Jurisdiction);
  const targetFrameworks = Object.entries(FRAMEWORK_METADATA).filter(([_, m]) => m.region === target).map(([k]) => k as Jurisdiction);
  return CONTROL_MAPPINGS.filter(m =>
    (sourceFrameworks.includes(m.sourceFramework) && targetFrameworks.includes(m.targetFramework)) ||
    (targetFrameworks.includes(m.sourceFramework) && sourceFrameworks.includes(m.targetFramework))
  );
}

export function getCorridorSummary(source: Region, target: Region): CorridorSummary {
  const mappings = getCorridorMappings(source, target);
  const equivalentCount = mappings.filter(m => m.relationship === "equivalent").length;
  const overlappingCount = mappings.filter(m => m.relationship === "overlapping").length;
  const conflictingCount = mappings.filter(m => m.relationship === "conflicting").length;
  const gapCount = mappings.filter(m => m.relationship === "gap").length;
  const complexity = conflictingCount + gapCount > 4 ? "high" : conflictingCount + gapCount > 2 ? "medium" : "low";
  const estimatedWeeks = complexity === "high" ? 16 : complexity === "medium" ? 10 : 6;

  return {
    sourceRegion: source,
    targetRegion: target,
    corridorName: `${source} → ${target} Corridor`,
    description: `Cross-border compliance bridge mapping between ${source} and ${target} regulatory frameworks.`,
    sourceFrameworks: Object.entries(FRAMEWORK_METADATA).filter(([_, m]) => m.region === source).map(([k]) => k as Jurisdiction),
    targetFrameworks: Object.entries(FRAMEWORK_METADATA).filter(([_, m]) => m.region === target).map(([k]) => k as Jurisdiction),
    totalMappings: mappings.length,
    equivalentCount,
    overlappingCount,
    conflictingCount,
    gapCount,
    estimatedWeeks,
    complexity,
  };
}

export function getFrameworkMappings(framework: Jurisdiction): ControlMapping[] {
  return CONTROL_MAPPINGS.filter(m => m.sourceFramework === framework || m.targetFramework === framework);
}
