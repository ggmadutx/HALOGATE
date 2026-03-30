export type Jurisdiction = "GDPR" | "MiCA" | "DORA" | "EU_AI_Act" | "POPIA" | "NDPA" | "Kenya_DPA" | "ISO_27001" | "NIST" | "GLBA" | "HIPAA";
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

export const FRAMEWORK_METADATA: Record<Jurisdiction, { name: string; regions: Region[]; shortName: string; flag: string }> = {
  GDPR: { name: "General Data Protection Regulation", regions: ["EU"], shortName: "GDPR", flag: "🇪🇺" },
  MiCA: { name: "Markets in Crypto-Assets Regulation", regions: ["EU"], shortName: "MiCA", flag: "🇪🇺" },
  DORA: { name: "Digital Operational Resilience Act", regions: ["EU"], shortName: "DORA", flag: "🇪🇺" },
  EU_AI_Act: { name: "EU Artificial Intelligence Act", regions: ["EU"], shortName: "EU AI Act", flag: "🇪🇺" },
  POPIA: { name: "Protection of Personal Information Act", regions: ["Africa"], shortName: "POPIA", flag: "🇿🇦" },
  NDPA: { name: "Nigeria Data Protection Act", regions: ["Africa"], shortName: "NDPA", flag: "🇳🇬" },
  Kenya_DPA: { name: "Kenya Data Protection Act", regions: ["Africa"], shortName: "Kenya DPA", flag: "🇰🇪" },
  ISO_27001: { name: "ISO/IEC 27001:2022", regions: ["US", "International", "EU", "Africa"], shortName: "ISO 27001", flag: "🌐" },
  NIST: { name: "NIST Cybersecurity Framework", regions: ["US"], shortName: "NIST CSF", flag: "🇺🇸" },
  GLBA: { name: "Gramm-Leach-Bliley Act", regions: ["US"], shortName: "GLBA", flag: "🇺🇸" },
  HIPAA: { name: "Health Insurance Portability Act", regions: ["US"], shortName: "HIPAA", flag: "🇺🇸" },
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

function getFrameworksForRegion(region: Region): Jurisdiction[] {
  return Object.entries(FRAMEWORK_METADATA).filter(([_, m]) => m.regions.includes(region)).map(([k]) => k as Jurisdiction);
}

export function getCorridorMappings(source: Region, target: Region): ControlMapping[] {
  const sourceFrameworks = getFrameworksForRegion(source);
  const targetFrameworks = getFrameworksForRegion(target);
  return CONTROL_MAPPINGS.filter(m =>
    (sourceFrameworks.includes(m.sourceFramework) && targetFrameworks.includes(m.targetFramework)) ||
    (targetFrameworks.includes(m.sourceFramework) && sourceFrameworks.includes(m.targetFramework))
  );
}

export function getCorridorSummary(source: Region, target: Region, sourceCode?: string, targetCode?: string): CorridorSummary {
  const mappings = getCorridorMappings(source, target);
  const equivalentCount = mappings.filter(m => m.relationship === "equivalent").length;
  const overlappingCount = mappings.filter(m => m.relationship === "overlapping").length;
  const conflictingCount = mappings.filter(m => m.relationship === "conflicting").length;
  const gapCount = mappings.filter(m => m.relationship === "gap").length;

  const strategy = sourceCode && targetCode ? getBridgeStrategyByCountries(sourceCode, targetCode) : null;
  const complexity = strategy?.complexity ?? (conflictingCount + gapCount > 4 ? "high" : conflictingCount + gapCount > 2 ? "medium" : "low");
  const estimatedWeeks = strategy?.estimatedWeeks ?? (complexity === "high" ? 16 : complexity === "medium" ? 10 : 6);

  return {
    sourceRegion: source,
    targetRegion: target,
    corridorName: strategy?.label ?? `${source} → ${target} Corridor`,
    description: strategy?.description ?? `Cross-border compliance bridge mapping between ${source} and ${target} regulatory frameworks.`,
    sourceFrameworks: getFrameworksForRegion(source),
    targetFrameworks: getFrameworksForRegion(target),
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

export interface JurisdictionCountry {
  code: string;
  name: string;
  flag: string;
  region: Region;
  frameworks: Jurisdiction[];
}

export const JURISDICTION_COUNTRIES: JurisdictionCountry[] = [
  { code: "NG", name: "Nigeria", flag: "🇳🇬", region: "Africa", frameworks: ["NDPA"] },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", region: "Africa", frameworks: ["POPIA"] },
  { code: "KE", name: "Kenya", flag: "🇰🇪", region: "Africa", frameworks: ["Kenya_DPA"] },
  { code: "DE", name: "Germany", flag: "🇩🇪", region: "EU", frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act"] },
  { code: "FR", name: "France", flag: "🇫🇷", region: "EU", frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act"] },
  { code: "IE", name: "Ireland", flag: "🇮🇪", region: "EU", frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act"] },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", region: "EU", frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act"] },
  { code: "LU", name: "Luxembourg", flag: "🇱🇺", region: "EU", frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act"] },
  { code: "US", name: "United States", flag: "🇺🇸", region: "US", frameworks: ["NIST", "GLBA", "ISO_27001"] },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", region: "International", frameworks: ["ISO_27001"] },
];

export type CapabilityRelevance = {
  id: string;
  name: string;
  regions: Region[];
  frameworks: Jurisdiction[];
  sidebarId?: string;
};

export const CAPABILITY_RELEVANCE: CapabilityRelevance[] = [
  { id: "dsar", name: "DSAR Management", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA", "Kenya_DPA"], sidebarId: "dsar" },
  { id: "consent", name: "Consent Hub", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA"], sidebarId: "consent" },
  { id: "data-inventory", name: "Data Inventory", regions: ["EU", "Africa", "International"], frameworks: ["GDPR", "NDPA", "ISO_27001"], sidebarId: "data-inventory" },
  { id: "pia", name: "Privacy Assessments", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA"], sidebarId: "pia" },
  { id: "ropa", name: "RoPA Generator", regions: ["EU"], frameworks: ["GDPR"], sidebarId: "ropa" },
  { id: "privacy-notices", name: "Privacy Notices", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA"], sidebarId: "privacy-notices" },
  { id: "whistleblower", name: "Whistleblower Channel", regions: ["EU", "US"], frameworks: ["GDPR", "ISO_27001"], sidebarId: "whistleblower" },
  { id: "incidents", name: "Incidents & Breach", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "Kenya_DPA", "DORA", "ISO_27001"], sidebarId: "incidents" },
  { id: "vendor-mgmt", name: "Vendor Management", regions: ["EU", "International"], frameworks: ["DORA", "ISO_27001", "GDPR"], sidebarId: "vendor-mgmt" },
  { id: "travel-rule", name: "Travel Rule (FATF)", regions: ["EU", "US", "International"], frameworks: ["MiCA", "ISO_27001"], sidebarId: "travel-rule" },
  { id: "defi-compliance", name: "DeFi Compliance", regions: ["EU"], frameworks: ["MiCA", "DORA"], sidebarId: "defi-compliance" },
  { id: "cross-border-bridge", name: "Cross-Border Bridge", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "Kenya_DPA", "MiCA", "DORA", "EU_AI_Act", "ISO_27001"], sidebarId: "cross-border-bridge" },
  { id: "market-access", name: "Jurisdiction Mesh", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "MiCA", "DORA", "POPIA", "NDPA"], sidebarId: "market-access" },
  { id: "mica", name: "MiCA & DORA", regions: ["EU"], frameworks: ["MiCA", "DORA"], sidebarId: "mica" },
  { id: "regulatory-intel", name: "Regulatory Intel", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "POPIA", "NDPA"], sidebarId: "regulatory-intel" },
  { id: "policies", name: "Policy Library", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001"], sidebarId: "policies" },
  { id: "ai-governance", name: "AI Governance", regions: ["EU"], frameworks: ["EU_AI_Act"], sidebarId: "ai-governance" },
  { id: "training", name: "Training Portal", regions: ["EU", "Africa", "US", "International"], frameworks: ["ISO_27001"], sidebarId: "training" },
  { id: "evidence-hub", name: "Evidence & Audit", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001", "DORA"], sidebarId: "evidence-hub" },
  { id: "certification-hub", name: "Certifications", regions: ["International"], frameworks: ["ISO_27001"], sidebarId: "certification-hub" },
  { id: "gap-analysis", name: "Gap Analysis", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001"], sidebarId: "gap-analysis" },
  { id: "reports", name: "Reports & Analytics", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001", "DORA"], sidebarId: "reports" },
  { id: "executive-dashboard", name: "Executive View", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001"], sidebarId: "executive-dashboard" },
  { id: "command-center", name: "Command Center", regions: ["EU", "Africa", "US", "International"], frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001", "DORA", "MiCA"], sidebarId: "command-center" },
  { id: "strategic-resilience", name: "Strategic Resilience", regions: ["EU"], frameworks: ["DORA", "EU_AI_Act"], sidebarId: "strategic-resilience" },
  { id: "ai-verification", name: "AI Verification", regions: ["EU", "International"], frameworks: ["EU_AI_Act", "ISO_27001"], sidebarId: "ai-verification" },
  { id: "rcsa", name: "RCSA", regions: ["EU", "International"], frameworks: ["ISO_27001", "DORA"], sidebarId: "rcsa" },
  { id: "retention-schedules", name: "Retention Schedules", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA"], sidebarId: "retention-schedules" },
  { id: "legal-basis", name: "Legal Basis", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA"], sidebarId: "legal-basis" },
  { id: "privacy-complaints", name: "Complaint Tracking", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA", "NDPA"], sidebarId: "privacy-complaints" },
  { id: "crypto-shredding", name: "Crypto-Shredding", regions: ["EU", "Africa"], frameworks: ["GDPR", "POPIA"], sidebarId: "crypto-shredding" },
  { id: "data-sovereignty", name: "Data Sovereignty", regions: ["Africa", "EU"], frameworks: ["NDPA", "POPIA", "GDPR"], sidebarId: "data-inventory" },
];

export function getRelevantCapabilities(source: Region, target: Region): CapabilityRelevance[] {
  const sourceFrameworks = getFrameworksForRegion(source);
  const targetFrameworks = getFrameworksForRegion(target);
  const corridorFrameworks = new Set([...sourceFrameworks, ...targetFrameworks]);

  return CAPABILITY_RELEVANCE.filter(cap =>
    cap.frameworks.some(f => corridorFrameworks.has(f)) &&
    (cap.regions.includes(source) || cap.regions.includes(target))
  );
}

export function getRelevantSidebarIds(source: Region, target: Region): Set<string> {
  const relevant = getRelevantCapabilities(source, target);
  return new Set(relevant.filter(c => c.sidebarId).map(c => c.sidebarId!));
}

export function getCorridorCommonality(source: Region, target: Region, sourceCode?: string, targetCode?: string): number {
  if (sourceCode && targetCode) {
    const strategy = getBridgeStrategyByCountries(sourceCode, targetCode);
    if (strategy) return strategy.overlapPercent;
  }
  const mappings = getCorridorMappings(source, target);
  if (mappings.length === 0) return 0;
  const reusable = mappings.filter(m => m.relationship === "equivalent" || m.relationship === "overlapping").length;
  return Math.round((reusable / mappings.length) * 100);
}

export function getCorridorGapControls(source: Region, target: Region, sourceCode?: string, targetCode?: string): number {
  if (sourceCode && targetCode) {
    const strategy = getBridgeStrategyByCountries(sourceCode, targetCode);
    if (strategy) return strategy.criticalGaps.length;
  }
  const mappings = getCorridorMappings(source, target);
  return mappings.filter(m => m.relationship === "gap" || m.relationship === "conflicting").length;
}

export interface SharedControl {
  controlName: string;
  sourceRef: string;
  targetRef: string;
  transferability: "full" | "partial" | "documentation-only";
  note: string;
}

export interface CriticalGap {
  id: string;
  gapName: string;
  severity: "critical" | "high" | "medium";
  sourceFramework: string;
  targetFramework: string;
  description: string;
  automatedAction: string;
  suggestedToolIds: string[];
}

export interface RegulatoryCorridor {
  id: string;
  sourceRegion: Region;
  targetRegion: Region;
  sourceCountryCodes: string[];
  targetCountryCodes: string[];
  label: string;
  description: string;
  overlapPercent: number;
  sharedControls: SharedControl[];
  criticalGaps: CriticalGap[];
  suggestedToolIds: string[];
  primaryFocusAreas: string[];
  estimatedWeeks: number;
  complexity: "low" | "medium" | "high";
}

export const BRIDGE_CORRIDORS: RegulatoryCorridor[] = [
  {
    id: "ng-eu",
    sourceRegion: "Africa",
    targetRegion: "EU",
    sourceCountryCodes: ["NG"],
    targetCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    label: "Nigeria (NDPA) → EU (GDPR / AI Act)",
    description: "High-overlap corridor between NDPA and GDPR with critical gaps in AI classification and data sovereignty.",
    overlapPercent: 70,
    sharedControls: [
      { controlName: "Data Protection Officer (DPO)", sourceRef: "NDPA §31", targetRef: "GDPR Art. 37-39", transferability: "partial", note: "Both require DPO appointment. NITDA registration differs from EU supervisory authority notification. Same individual can serve both roles with dual registration." },
      { controlName: "Records of Processing (RoPA)", sourceRef: "NDPA §28", targetRef: "GDPR Art. 30", transferability: "full", note: "NDPA RoPA requirements closely modeled on GDPR. Existing GDPR RoPA templates fully transferable — add NITDA-specific fields." },
      { controlName: "Data Protection Impact Assessment (DPIA)", sourceRef: "NDPA §29", targetRef: "GDPR Art. 35", transferability: "full", note: "NDPA §29 DPIA requirement mirrors GDPR Art. 35 structure. GDPR DPIA methodology and documentation directly applicable." },
      { controlName: "Lawful Basis for Processing", sourceRef: "NDPA §25-27", targetRef: "GDPR Art. 6", transferability: "partial", note: "Six lawful bases align closely. 'Legitimate interest' balance test has cultural nuance differences. Evidence ~85% reusable." },
      { controlName: "Data Subject Rights", sourceRef: "NDPA §34-38", targetRef: "GDPR Art. 15-22", transferability: "partial", note: "Access, rectification, erasure rights align. NDPA right-to-object requires written submission to NITDA — different UX flow." },
      { controlName: "Breach Notification", sourceRef: "NDPA §38-40", targetRef: "GDPR Art. 33-34", transferability: "partial", note: "Both require 72-hour notification. NITDA may impose additional investigation before data subject notification." },
    ],
    criticalGaps: [
      { id: "ng-eu-1", gapName: "AI Risk Classification (EU AI Act)", severity: "critical", sourceFramework: "NDPA", targetFramework: "EU_AI_Act", description: "EU AI Act's 4-tier risk classification (Unacceptable → Minimal) and Quality Management Systems for high-risk AI have no equivalent in NDPA. Companies using AI for credit scoring, identity verification, or AML must classify and document all AI systems under EU rules.", automatedAction: "Trigger AI Registry to classify all AI systems by EU risk tier. Auto-generate QMS documentation templates.", suggestedToolIds: ["ai-governance", "ai-verification"] },
      { id: "ng-eu-2", gapName: "Data Sovereignty & Transfer Adequacy", severity: "critical", sourceFramework: "NDPA", targetFramework: "GDPR", description: "NDPA §43 requires NITDA whitelist approval for outbound transfers. No mutual adequacy decision between Nigeria and EU. Dual SCC framework required — GDPR SCCs alone insufficient. NDPA data localization for certain categories adds friction.", automatedAction: "Generate dual-SCC templates. Flag data flows requiring NITDA whitelist approval. Activate Sovereignty Monitor.", suggestedToolIds: ["cross-border-bridge", "data-sovereignty", "policies"] },
      { id: "ng-eu-3", gapName: "SCC Generator for Cross-Border Transfers", severity: "high", sourceFramework: "NDPA", targetFramework: "GDPR", description: "Standard Contractual Clauses must be executed for both jurisdictions. GDPR Module 1-4 SCCs + NDPA-specific transfer impact assessment. Data flow mapping must identify all cross-border touchpoints.", automatedAction: "Auto-generate SCC documents with pre-filled clauses for Nigeria-EU data flows.", suggestedToolIds: ["policies", "cross-border-bridge", "data-inventory"] },
    ],
    suggestedToolIds: ["ai-governance", "ai-verification", "cross-border-bridge", "data-sovereignty", "policies", "pia", "ropa", "dsar"],
    primaryFocusAreas: ["AI Classification & QMS", "Dual SCC Framework", "NITDA Whitelist Compliance", "Data Localization Mapping"],
    estimatedWeeks: 10,
    complexity: "medium",
  },
  {
    id: "us-eu",
    sourceRegion: "US",
    targetRegion: "EU",
    sourceCountryCodes: ["US"],
    targetCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    label: "US (NIST / State Laws) → EU (GDPR / DORA)",
    description: "Moderate-overlap corridor. Security controls align well via NIST-ISO mapping but privacy philosophy gap is significant. DORA ICT resilience requirements are the sharpest delta.",
    overlapPercent: 60,
    sharedControls: [
      { controlName: "Encryption Standards", sourceRef: "NIST SP 800-175B", targetRef: "GDPR Art. 32 / ISO 27001 A.8.24", transferability: "full", note: "NIST encryption guidance (AES-256, TLS 1.3) exceeds EU minimums. Evidence directly transferable. FIPS 140-2 validated modules satisfy DORA Art. 9." },
      { controlName: "Multi-Factor Authentication", sourceRef: "NIST SP 800-63B", targetRef: "DORA Art. 9(4)(d)", transferability: "full", note: "NIST AAL2/AAL3 authenticator levels map cleanly to DORA strong authentication requirements. No gap." },
      { controlName: "Access Control", sourceRef: "NIST SP 800-53 AC", targetRef: "ISO 27001 A.5.15-5.18", transferability: "full", note: "RBAC/ABAC implementations under NIST satisfy ISO and DORA access control requirements. Documentation format may need translation." },
      { controlName: "Incident Response", sourceRef: "NIST SP 800-61r2", targetRef: "GDPR Art. 33 / DORA Art. 17", transferability: "partial", note: "US incident response plans must add 72-hour EU notification trigger and DORA ICT-specific incident classification. Structure is compatible, timing requirements differ." },
      { controlName: "Vendor Risk Management", sourceRef: "NIST SP 800-161", targetRef: "DORA Art. 28-30", transferability: "partial", note: "NIST supply chain risk framework covers ~70% of DORA third-party requirements. Gap: DORA mandates contract-level ICT risk clauses and exit strategy documentation." },
    ],
    criticalGaps: [
      { id: "us-eu-1", gapName: "DORA ICT Resilience Testing", severity: "critical", sourceFramework: "NIST", targetFramework: "DORA", description: "DORA mandates Threat-Led Penetration Testing (TLPT), advanced scenario testing, and ICT third-party concentration risk assessment. Most US companies lack structured TLPT programs and DORA-specific third-party stress testing. 2026 enforcement deadline makes this urgent.", automatedAction: "Activate Resilience Simulator. Generate TLPT test plan. Map third-party ICT concentration risk.", suggestedToolIds: ["strategic-resilience", "mica", "vendor-mgmt", "rcsa"] },
      { id: "us-eu-2", gapName: "GDPR Data Minimization vs US Notice-and-Choice", severity: "critical", sourceFramework: "NIST", targetFramework: "GDPR", description: "GDPR's data minimization principle (Art. 5(1)(c)) fundamentally conflicts with US 'collect-and-notify' model. US companies must implement purpose limitation, storage limitation, and automated data purging — concepts absent from NIST and most state privacy laws.", automatedAction: "Trigger Purge Automation. Map all data stores to retention schedules. Generate minimization impact assessment.", suggestedToolIds: ["retention-schedules", "data-inventory", "crypto-shredding", "pia"] },
      { id: "us-eu-3", gapName: "Privacy Rights Infrastructure", severity: "high", sourceFramework: "GLBA", targetFramework: "GDPR", description: "GDPR data subject rights (access, portability, erasure, objection) far exceed US sectoral requirements. GLBA/CCPA provide limited opt-out rights. Full DSAR workflow with 30-day response SLA must be built from scratch for EU operations.", automatedAction: "Deploy DSAR Management module. Configure automated response workflows and SLA monitoring.", suggestedToolIds: ["dsar", "consent", "privacy-notices"] },
      { id: "us-eu-4", gapName: "ICT Third-Party Exit Strategy", severity: "high", sourceFramework: "NIST", targetFramework: "DORA", description: "DORA Art. 28 requires documented exit strategies for all critical ICT third-party providers. US vendor management frameworks rarely include structured exit plans or concentration risk limits.", automatedAction: "Generate exit strategy templates for critical vendors. Map ICT concentration risk.", suggestedToolIds: ["vendor-mgmt", "strategic-resilience"] },
    ],
    suggestedToolIds: ["strategic-resilience", "mica", "vendor-mgmt", "rcsa", "retention-schedules", "data-inventory", "crypto-shredding", "pia", "dsar", "consent", "privacy-notices"],
    primaryFocusAreas: ["DORA Resilience Testing (TLPT)", "Data Minimization & Purge Automation", "DSAR Workflow Build-Out", "ICT Exit Strategy Documentation"],
    estimatedWeeks: 16,
    complexity: "high",
  },
  {
    id: "ke-us",
    sourceRegion: "Africa",
    targetRegion: "US",
    sourceCountryCodes: ["KE"],
    targetCountryCodes: ["US"],
    label: "Kenya (DPA) → US (Fintech / Privacy)",
    description: "Lowest-overlap corridor. Basic consent and breach notification align, but US sector-specific rules (GLBA, HIPAA) and Kenya's data localization requirements create a significant build-from-scratch delta.",
    overlapPercent: 50,
    sharedControls: [
      { controlName: "Consent for Processing", sourceRef: "Kenya DPA §32", targetRef: "GLBA §502(b)", transferability: "partial", note: "Both require informed consent for data collection. Kenya DPA consent is opt-in (GDPR-style), US GLBA allows opt-out for non-affiliates. Consent UX must support both models." },
      { controlName: "Breach Notification", sourceRef: "Kenya DPA §43", targetRef: "State breach laws (50 states)", transferability: "partial", note: "Kenya DPA requires 72-hour notification to ODPC. US has 50 different state breach notification laws with varying timelines (24h-90 days). Dual workflow needed." },
      { controlName: "Security Safeguards", sourceRef: "Kenya DPA §41", targetRef: "GLBA Safeguards Rule", transferability: "partial", note: "Both require 'appropriate' security measures. Kenya DPA §41 aligns with GDPR Art. 32 language. GLBA Safeguards Rule is more prescriptive on risk assessment methodology." },
    ],
    criticalGaps: [
      { id: "ke-us-1", gapName: "Kenya Data Localization Requirements", severity: "critical", sourceFramework: "Kenya_DPA", targetFramework: "GLBA", description: "Kenya's 2021/2026 regulations favor local data storage for public sector and certain financial data. US companies must prove 'Equivalent Safeguards' under §48-50 to export data from Kenya. ODPC approval process required for cross-border transfers of government-related data.", automatedAction: "Activate Sovereignty Monitor. Map data residency requirements. Generate ODPC transfer approval documentation.", suggestedToolIds: ["data-sovereignty", "cross-border-bridge", "data-inventory"] },
      { id: "ke-us-2", gapName: "US Sector-Specific Rules (GLBA / HIPAA)", severity: "critical", sourceFramework: "Kenya_DPA", targetFramework: "GLBA", description: "Kenya DPA is a general-purpose data protection law. US fintech operations require GLBA compliance (Safeguards Rule, Privacy Rule, Pretexting Rule). Healthcare data touching requires HIPAA. No equivalent sector-specific rules exist in Kenya — entire compliance layer must be built.", automatedAction: "Trigger Industry-Specific Policy Synthesizer. Generate GLBA Safeguards Rule compliance package. Map data categories to US sectoral requirements.", suggestedToolIds: ["policies", "gap-analysis", "pia"] },
      { id: "ke-us-3", gapName: "Equivalent Safeguards Certification", severity: "high", sourceFramework: "Kenya_DPA", targetFramework: "NIST", description: "Kenya DPA §48-50 requires demonstration of 'equivalent safeguards' in the destination country before cross-border transfers. No US-Kenya adequacy agreement exists. Companies must build a custom safeguards case using NIST CSF alignment + contractual protections.", automatedAction: "Generate safeguards equivalency report mapping NIST CSF to Kenya DPA requirements.", suggestedToolIds: ["cross-border-bridge", "certification-hub", "policies"] },
      { id: "ke-us-4", gapName: "State Privacy Law Patchwork", severity: "high", sourceFramework: "Kenya_DPA", targetFramework: "NIST", description: "US has no federal privacy law. CCPA/CPRA (California), VCDPA (Virginia), CPA (Colorado), and 15+ state laws create a patchwork. Kenya companies entering the US must comply with all applicable state laws, not just one federal standard.", automatedAction: "Map operations to applicable state privacy laws. Generate multi-state compliance matrix.", suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"] },
    ],
    suggestedToolIds: ["data-sovereignty", "cross-border-bridge", "data-inventory", "policies", "gap-analysis", "pia", "regulatory-intel", "certification-hub", "incidents"],
    primaryFocusAreas: ["Data Localization & Sovereignty", "GLBA/HIPAA Compliance Build-Out", "Equivalent Safeguards Documentation", "Multi-State Privacy Mapping"],
    estimatedWeeks: 14,
    complexity: "high",
  },
];

export function getBridgeStrategy(source: Region, target: Region): RegulatoryCorridor | null {
  return BRIDGE_CORRIDORS.find(c =>
    (c.sourceRegion === source && c.targetRegion === target) ||
    (c.sourceRegion === target && c.targetRegion === source)
  ) || null;
}

export function getBridgeStrategyByCountries(sourceCode: string, targetCode: string): RegulatoryCorridor | null {
  return BRIDGE_CORRIDORS.find(c =>
    (c.sourceCountryCodes.includes(sourceCode) && c.targetCountryCodes.includes(targetCode)) ||
    (c.sourceCountryCodes.includes(targetCode) && c.targetCountryCodes.includes(sourceCode))
  ) || null;
}
