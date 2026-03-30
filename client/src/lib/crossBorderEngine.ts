export type Jurisdiction = "GDPR" | "MiCA" | "DORA" | "EU_AI_Act" | "POPIA" | "NDPA" | "Kenya_DPA" | "ISO_27001" | "NIST" | "GLBA" | "HIPAA";
export type Region = "EU" | "Africa" | "US" | "International";
export type SovereigntyZone = "eu-west" | "eu-central" | "africa-west" | "africa-east" | "africa-south" | "us-east" | "us-west" | "international";
export type FrameworkStatus = "current" | "amended" | "superseded" | "invalidated";

export interface LogicTrace {
  sourceRef: string;
  commonality: string;
  targetRef: string;
  validation: "High Confidence" | "Medium Confidence" | "Low Confidence" | "Manual Review Required";
  chain: string;
}

export function formatLogicTrace(trace: LogicTrace): string {
  return `[${trace.sourceRef}] -> [Commonality: ${trace.commonality}] -> [${trace.targetRef}] -> [Validation: ${trace.validation}]`;
}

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
  logicTrace: LogicTrace;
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

export interface FrameworkVersion {
  version: string;
  effectiveDate: string;
  status: FrameworkStatus;
  changelog: string;
  impactLevel: "none" | "low" | "medium" | "high" | "critical";
  previousVersion?: string;
  invalidatedBy?: string;
}

export interface RegulatoryAlert {
  id: string;
  framework: Jurisdiction;
  alertType: "version_update" | "court_ruling" | "adequacy_change" | "enforcement_action";
  title: string;
  description: string;
  impactLevel: "low" | "medium" | "high" | "critical";
  affectedCorridors: string[];
  previousStatus: FrameworkStatus;
  newStatus: FrameworkStatus;
  dateIssued: string;
  actionRequired: string;
  autoFlagBehavior: "green_to_yellow" | "yellow_to_red" | "no_change";
}

export interface FrameworkMeta {
  name: string;
  regions: Region[];
  shortName: string;
  flag: string;
  version: FrameworkVersion;
  sovereigntyZones: SovereigntyZone[];
  dataResidencyRequired: boolean;
  supervisoryAuthority: string;
}

export type KMSProvider = "aws_kms" | "azure_key_vault" | "hashicorp_vault" | "gcp_kms" | "platform_managed";
export type KeyStatus = "active" | "rotating" | "expired" | "revoked" | "destroyed";

export interface BYOKConfig {
  provider: KMSProvider;
  keyId: string;
  keyVersion: number;
  keyAlgorithm: "AES-256-GCM" | "RSA-OAEP-256" | "ECDSA-P384";
  region: SovereigntyZone;
  status: KeyStatus;
  lastHeartbeat: string;
  heartbeatIntervalMs: number;
  rotationScheduleDays: number;
  nextRotation: string;
  createdAt: string;
  wrapsDataKey: boolean;
}

export interface KeyHeartbeat {
  keyId: string;
  provider: KMSProvider;
  status: "healthy" | "degraded" | "unreachable";
  lastCheck: string;
  latencyMs: number;
  keyVersion: number;
  encryptionVerified: boolean;
  decryptionGrantActive: boolean;
}

export interface TenantIsolationProof {
  tenantId: string;
  corridorId: string;
  isolationLevel: "schema" | "row_level" | "database";
  rlsPolicyActive: boolean;
  crossTenantQueryBlocked: boolean;
  dataResidencyCompliant: boolean;
  sovereigntyZone: SovereigntyZone;
  lastVerified: string;
  verificationMethod: "automated_scan" | "manual_audit" | "continuous_monitor";
}

export interface EncryptionEnvelope {
  documentId: string;
  dataKeyEncrypted: string;
  masterKeyId: string;
  masterKeyVersion: number;
  provider: KMSProvider;
  algorithm: string;
  iv: string;
  authTag: string;
  encryptedAt: string;
  sovereigntyZone: SovereigntyZone;
}

export const KMS_PROVIDER_META: Record<KMSProvider, { label: string; icon: string; region: string }> = {
  aws_kms: { label: "AWS KMS", icon: "☁️", region: "AWS Cloud" },
  azure_key_vault: { label: "Azure Key Vault", icon: "🔷", region: "Azure Cloud" },
  hashicorp_vault: { label: "HashiCorp Vault", icon: "🔐", region: "Self-Hosted / Cloud" },
  gcp_kms: { label: "Google Cloud KMS", icon: "🌐", region: "GCP Cloud" },
  platform_managed: { label: "Platform Managed", icon: "🏢", region: "Halogate Infrastructure" },
};

const ZONE_TO_PROVIDER_REGION: Record<SovereigntyZone, { aws: string; azure: string; gcp: string }> = {
  "eu-west": { aws: "eu-west-1", azure: "westeurope", gcp: "europe-west1" },
  "eu-central": { aws: "eu-central-1", azure: "germanywestcentral", gcp: "europe-west3" },
  "africa-west": { aws: "af-south-1", azure: "southafricanorth", gcp: "africa-south1" },
  "africa-east": { aws: "af-south-1", azure: "southafricanorth", gcp: "africa-south1" },
  "us-east": { aws: "us-east-1", azure: "eastus", gcp: "us-east1" },
  "us-west": { aws: "us-west-2", azure: "westus2", gcp: "us-west1" },
  "apac-southeast": { aws: "ap-southeast-1", azure: "southeastasia", gcp: "asia-southeast1" },
  "international": { aws: "us-east-1", azure: "eastus", gcp: "us-east1" },
};

function formatKeyId(provider: KMSProvider, zone: SovereigntyZone, corridorId: string): string {
  const suffix = corridorId + "-master-" + Math.random().toString(36).slice(2, 10);
  const regions = ZONE_TO_PROVIDER_REGION[zone] || ZONE_TO_PROVIDER_REGION["international"];
  switch (provider) {
    case "aws_kms":
      return `arn:aws:kms:${regions.aws}:123456789012:key/${suffix}`;
    case "azure_key_vault":
      return `https://halogate-${corridorId}.vault.azure.net/keys/${suffix}`;
    case "gcp_kms":
      return `projects/halogate/locations/${regions.gcp}/keyRings/${corridorId}/cryptoKeys/${suffix}`;
    case "hashicorp_vault":
      return `transit/keys/${corridorId}/${suffix}`;
    default:
      return `platform://halogate/keys/${suffix}`;
  }
}

export function generateDemoBYOKConfig(corridorId: string, zone: SovereigntyZone): BYOKConfig {
  const now = new Date();
  const nextRotation = new Date(now.getTime() + 30 * 24 * 3600000);
  const providers: Record<string, KMSProvider> = {
    "ng-eu": "aws_kms",
    "us-eu": "azure_key_vault",
    "ke-us": "aws_kms",
  };
  const provider = providers[corridorId] || "aws_kms";
  return {
    provider,
    keyId: formatKeyId(provider, zone, corridorId),
    keyVersion: 3,
    keyAlgorithm: "AES-256-GCM",
    region: zone,
    status: "active",
    lastHeartbeat: new Date(now.getTime() - 45000).toISOString(),
    heartbeatIntervalMs: 60000,
    rotationScheduleDays: 90,
    nextRotation: nextRotation.toISOString(),
    createdAt: new Date(now.getTime() - 60 * 24 * 3600000).toISOString(),
    wrapsDataKey: true,
  };
}

export function generateDemoKeyHeartbeat(config: BYOKConfig): KeyHeartbeat {
  const isActive = config.status === "active";
  return {
    keyId: config.keyId,
    provider: config.provider,
    status: isActive ? "healthy" : "degraded",
    lastCheck: config.lastHeartbeat,
    latencyMs: 12 + Math.floor(Math.random() * 18),
    keyVersion: config.keyVersion,
    encryptionVerified: isActive,
    decryptionGrantActive: isActive,
  };
}

export function generateDemoTenantIsolation(corridorId: string, zone: SovereigntyZone): TenantIsolationProof {
  return {
    tenantId: "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca",
    corridorId,
    isolationLevel: "row_level",
    rlsPolicyActive: true,
    crossTenantQueryBlocked: true,
    dataResidencyCompliant: true,
    sovereigntyZone: zone,
    lastVerified: new Date(Date.now() - 3600000).toISOString(),
    verificationMethod: "continuous_monitor",
  };
}

export const FRAMEWORK_METADATA: Record<Jurisdiction, FrameworkMeta> = {
  GDPR: { name: "General Data Protection Regulation", regions: ["EU"], shortName: "GDPR", flag: "🇪🇺", version: { version: "2016/679 (consolidated 2024)", effectiveDate: "2018-05-25", status: "current", changelog: "Consolidated with AI Act cross-references (2024 amendment)", impactLevel: "none" }, sovereigntyZones: ["eu-west", "eu-central"], dataResidencyRequired: true, supervisoryAuthority: "EDPB / National DPAs" },
  MiCA: { name: "Markets in Crypto-Assets Regulation", regions: ["EU"], shortName: "MiCA", flag: "🇪🇺", version: { version: "2023/1114 v1.0", effectiveDate: "2024-12-30", status: "current", changelog: "Full application including Title III-IV stablecoin provisions", impactLevel: "none" }, sovereigntyZones: ["eu-west", "eu-central"], dataResidencyRequired: true, supervisoryAuthority: "EBA / ESMA / National NCAs" },
  DORA: { name: "Digital Operational Resilience Act", regions: ["EU"], shortName: "DORA", flag: "🇪🇺", version: { version: "2022/2554 v1.1", effectiveDate: "2025-01-17", status: "current", changelog: "RTS on ICT risk management framework (2025 update), TLPT mandatory for systemically important entities", impactLevel: "none" }, sovereigntyZones: ["eu-west", "eu-central"], dataResidencyRequired: true, supervisoryAuthority: "ESAs (EBA/EIOPA/ESMA)" },
  EU_AI_Act: { name: "EU Artificial Intelligence Act", regions: ["EU"], shortName: "EU AI Act", flag: "🇪🇺", version: { version: "2024/1689 v1.0", effectiveDate: "2026-08-02", status: "current", changelog: "Phased enforcement: prohibited practices (Feb 2025), GPAI (Aug 2025), high-risk (Aug 2026)", impactLevel: "none" }, sovereigntyZones: ["eu-west", "eu-central"], dataResidencyRequired: false, supervisoryAuthority: "EU AI Office / National Market Surveillance" },
  POPIA: { name: "Protection of Personal Information Act", regions: ["Africa"], shortName: "POPIA", flag: "🇿🇦", version: { version: "Act 4 of 2013 (amended 2025)", effectiveDate: "2021-07-01", status: "current", changelog: "2025 Amendment: Enhanced cross-border transfer provisions, AI processing guidance", impactLevel: "low" }, sovereigntyZones: ["africa-south"], dataResidencyRequired: false, supervisoryAuthority: "Information Regulator (South Africa)" },
  NDPA: { name: "Nigeria Data Protection Act", regions: ["Africa"], shortName: "NDPA", flag: "🇳🇬", version: { version: "2023 Act (NITDA IF 2025)", effectiveDate: "2023-06-12", status: "current", changelog: "NITDA Implementation Framework 2025: data localization categories clarified, DPO registration streamlined", impactLevel: "none" }, sovereigntyZones: ["africa-west"], dataResidencyRequired: true, supervisoryAuthority: "NDPC (Nigeria Data Protection Commission)" },
  Kenya_DPA: { name: "Kenya Data Protection Act", regions: ["Africa"], shortName: "Kenya DPA", flag: "🇰🇪", version: { version: "No. 24 of 2019 (2026 regs)", effectiveDate: "2019-11-25", status: "current", changelog: "2026 Regulations: Data localization for government-adjacent data, cross-border transfer adequacy list expanded", impactLevel: "low" }, sovereigntyZones: ["africa-east"], dataResidencyRequired: true, supervisoryAuthority: "ODPC (Office of Data Protection Commissioner)" },
  ISO_27001: { name: "ISO/IEC 27001:2022", regions: ["US", "International", "EU", "Africa"], shortName: "ISO 27001", flag: "🌐", version: { version: "2022 (Amd 1:2024)", effectiveDate: "2022-10-25", status: "current", changelog: "Amendment 1 (2024): Climate action controls added to Annex A. Transition deadline from 2013 version: Oct 2025", impactLevel: "none" }, sovereigntyZones: ["eu-west", "eu-central", "us-east", "us-west", "africa-west", "africa-east", "africa-south", "international"], dataResidencyRequired: false, supervisoryAuthority: "Accredited Certification Bodies" },
  NIST: { name: "NIST Cybersecurity Framework", regions: ["US"], shortName: "NIST CSF", flag: "🇺🇸", version: { version: "CSF 2.0", effectiveDate: "2024-02-26", status: "current", changelog: "CSF 2.0: Added 'Govern' function, expanded supply chain risk management, small business profiles", impactLevel: "none" }, sovereigntyZones: ["us-east", "us-west"], dataResidencyRequired: false, supervisoryAuthority: "NIST (advisory, non-regulatory)" },
  GLBA: { name: "Gramm-Leach-Bliley Act", regions: ["US"], shortName: "GLBA", flag: "🇺🇸", version: { version: "Safeguards Rule 2023 (amended 2025)", effectiveDate: "2023-06-09", status: "current", changelog: "2025 Amendment: Encryption requirements strengthened, incident response plan mandatory, qualified individual designation required", impactLevel: "none" }, sovereigntyZones: ["us-east", "us-west"], dataResidencyRequired: false, supervisoryAuthority: "FTC / OCC / FDIC / SEC" },
  HIPAA: { name: "Health Insurance Portability Act", regions: ["US"], shortName: "HIPAA", flag: "🇺🇸", version: { version: "HIPAA Security Rule 2025", effectiveDate: "2025-03-01", status: "current", changelog: "2025 Security Rule Update: MFA mandatory, encryption at rest required, 72-hour incident reporting, annual risk analysis", impactLevel: "none" }, sovereigntyZones: ["us-east", "us-west"], dataResidencyRequired: true, supervisoryAuthority: "HHS OCR" },
};

export const SOVEREIGNTY_ZONES: Record<SovereigntyZone, { label: string; awsRegions: string[]; complianceRegime: string }> = {
  "eu-west": { label: "EU West (Ireland/Frankfurt)", awsRegions: ["eu-west-1", "eu-central-1"], complianceRegime: "GDPR + Schrems II" },
  "eu-central": { label: "EU Central (Frankfurt/Paris)", awsRegions: ["eu-central-1", "eu-west-3"], complianceRegime: "GDPR + DORA" },
  "africa-west": { label: "Africa West (Lagos)", awsRegions: ["af-south-1"], complianceRegime: "NDPA + data localization" },
  "africa-east": { label: "Africa East (Nairobi)", awsRegions: ["af-south-1", "me-south-1"], complianceRegime: "Kenya DPA §48-50" },
  "africa-south": { label: "Africa South (Cape Town)", awsRegions: ["af-south-1"], complianceRegime: "POPIA §72" },
  "us-east": { label: "US East (Virginia)", awsRegions: ["us-east-1", "us-east-2"], complianceRegime: "GLBA + State Laws" },
  "us-west": { label: "US West (Oregon)", awsRegions: ["us-west-2"], complianceRegime: "CCPA/CPRA + GLBA" },
  "international": { label: "International (Multi-region)", awsRegions: ["eu-west-1", "us-east-1", "af-south-1"], complianceRegime: "ISO 27001 (region-agnostic)" },
};

export const REGULATORY_ALERTS: RegulatoryAlert[] = [
  {
    id: "RA-2026-001",
    framework: "GDPR",
    alertType: "court_ruling",
    title: "CJEU Ruling C-446/25 — Automated Decision-Making in Financial Services",
    description: "The Court of Justice ruled that AI-based credit scoring constitutes 'solely automated decision-making' under Art. 22, requiring explicit consent and human review for all cross-border fintech operations.",
    impactLevel: "high",
    affectedCorridors: ["ng-eu", "us-eu"],
    previousStatus: "current",
    newStatus: "amended",
    dateIssued: "2026-02-18",
    actionRequired: "Re-verify all AI credit scoring systems against updated Art. 22 interpretation. Update consent flows for EU data subjects.",
    autoFlagBehavior: "green_to_yellow",
  },
  {
    id: "RA-2026-002",
    framework: "NDPA",
    alertType: "enforcement_action",
    title: "NDPC Enforcement Notice EN-2026-014 — Cross-Border Transfer Penalties",
    description: "NDPC issued first significant fine (₦500M) for unauthorized cross-border data transfer without NITDA whitelist approval. Sets precedent for strict enforcement of §43 requirements.",
    impactLevel: "medium",
    affectedCorridors: ["ng-eu"],
    previousStatus: "current",
    newStatus: "current",
    dateIssued: "2026-01-30",
    actionRequired: "Verify NITDA whitelist approval status for all active data transfers. Accelerate SCC execution timeline.",
    autoFlagBehavior: "no_change",
  },
  {
    id: "RA-2026-003",
    framework: "DORA",
    alertType: "version_update",
    title: "DORA RTS Update — ICT Concentration Risk Thresholds",
    description: "ESAs published updated RTS lowering ICT concentration risk thresholds from 30% to 20% for critical functions. All financial entities must reassess third-party ICT provider concentration by Q3 2026.",
    impactLevel: "high",
    affectedCorridors: ["us-eu"],
    previousStatus: "current",
    newStatus: "amended",
    dateIssued: "2026-03-01",
    actionRequired: "Reassess all critical ICT third-party provider concentration ratios against new 20% threshold. Update exit strategies.",
    autoFlagBehavior: "green_to_yellow",
  },
];

export function getFrameworkAlerts(framework: Jurisdiction): RegulatoryAlert[] {
  return REGULATORY_ALERTS.filter(a => a.framework === framework);
}

export function getCorridorAlerts(corridorId: string): RegulatoryAlert[] {
  return REGULATORY_ALERTS.filter(a => a.affectedCorridors.includes(corridorId));
}

export function getFrameworkVersion(framework: Jurisdiction): FrameworkVersion {
  return FRAMEWORK_METADATA[framework].version;
}

export function getSovereigntyZonesForRegion(region: Region): SovereigntyZone[] {
  const zones: SovereigntyZone[] = [];
  for (const [zoneId, zone] of Object.entries(SOVEREIGNTY_ZONES)) {
    const z = zoneId as SovereigntyZone;
    if (region === "EU" && (z === "eu-west" || z === "eu-central")) zones.push(z);
    if (region === "Africa" && z.startsWith("africa-")) zones.push(z);
    if (region === "US" && z.startsWith("us-")) zones.push(z);
    if (region === "International" && z === "international") zones.push(z);
  }
  return zones;
}

export const CONTROL_MAPPINGS: ControlMapping[] = [
  { controlId: "cb-001", controlName: "Lawful Basis for Processing", sourceFramework: "GDPR", sourceRef: "Art. 6", targetFramework: "POPIA", targetRef: "§9-12", relationship: "overlapping", bridgeNote: "POPIA mirrors GDPR's 6 lawful bases but adds 'legitimate interest' nuances specific to South African constitutional law. Evidence from GDPR Art. 6 assessment covers ~85% of POPIA requirements.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 6(1)(a-f)", commonality: "Lawful Processing Grounds", targetRef: "POPIA §9-12 (Conditions for Lawful Processing)", validation: "High Confidence", chain: "[GDPR Art. 6(1)(a-f)] -> [Commonality: Lawful Processing Grounds — 6 bases vs 8 conditions] -> [POPIA §9-12] -> [Validation: High Confidence — 85% overlap, legitimate interest nuance delta]" } },
  { controlId: "cb-002", controlName: "Lawful Basis for Processing", sourceFramework: "GDPR", sourceRef: "Art. 6", targetFramework: "NDPA", targetRef: "§25-27", relationship: "overlapping", bridgeNote: "NDPA §25 aligns with GDPR lawful bases but requires additional NITDA registration. GDPR documentation reusable with Nigeria-specific addendum.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 6(1)(a-f)", commonality: "Lawful Processing Grounds", targetRef: "NDPA §25-27 (Lawful Processing)", validation: "High Confidence", chain: "[GDPR Art. 6(1)(a-f)] -> [Commonality: Lawful Processing Grounds] -> [NDPA §25-27] -> [Validation: High Confidence — NITDA registration addendum required]" } },
  { controlId: "cb-003", controlName: "Lawful Basis for Processing", sourceFramework: "GDPR", sourceRef: "Art. 6", targetFramework: "Kenya_DPA", targetRef: "§28-30", relationship: "equivalent", bridgeNote: "Kenya DPA §28-30 directly modeled on GDPR Art. 6. Evidence fully transferable. ODPC guidance confirms equivalence.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 6(1)(a-f)", commonality: "Lawful Processing Grounds", targetRef: "Kenya DPA §28-30 (Processing Principles)", validation: "High Confidence", chain: "[GDPR Art. 6(1)(a-f)] -> [Commonality: Lawful Processing Grounds — direct legislative transplant] -> [Kenya DPA §28-30] -> [Validation: High Confidence — ODPC equivalence guidance confirms]" } },
  { controlId: "cb-004", controlName: "Data Subject Rights", sourceFramework: "GDPR", sourceRef: "Art. 15-22", targetFramework: "POPIA", targetRef: "§23-25", relationship: "overlapping", bridgeNote: "POPIA provides similar rights (access, rectification, deletion) but lacks GDPR's right to data portability (Art. 20). Gap requires POPIA-specific handling.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 15-22 (Individual Rights)", commonality: "Data Subject Access & Control Rights", targetRef: "POPIA §23-25 (Participation Rights)", validation: "Medium Confidence", chain: "[GDPR Art. 15-22] -> [Commonality: Data Subject Access & Control Rights] -> [POPIA §23-25] -> [Validation: Medium Confidence — portability right (Art. 20) absent in POPIA]" } },
  { controlId: "cb-005", controlName: "Data Subject Rights", sourceFramework: "GDPR", sourceRef: "Art. 15-22", targetFramework: "NDPA", targetRef: "§34-38", relationship: "overlapping", bridgeNote: "NDPA provides data subject rights including access, rectification, and erasure. Right to object mechanism differs — NDPA requires written objection to NITDA.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 15-22 (Individual Rights)", commonality: "Data Subject Access & Control Rights", targetRef: "NDPA §34-38 (Rights of Data Subjects)", validation: "Medium Confidence", chain: "[GDPR Art. 15-22] -> [Commonality: Data Subject Access & Control Rights] -> [NDPA §34-38] -> [Validation: Medium Confidence — objection mechanism differs (written to NITDA vs direct)]" } },
  { controlId: "cb-006", controlName: "Cross-Border Data Transfers", sourceFramework: "GDPR", sourceRef: "Art. 44-49", targetFramework: "POPIA", targetRef: "§72", relationship: "conflicting", conflictDetail: "POPIA §72 requires Information Regulator approval for cross-border transfers. No mutual adequacy decision exists between EU and South Africa. Both SCCs and binding corporate rules needed — cannot rely on GDPR SCCs alone.", bridgeNote: "Dual SCC framework required: EU SCCs + POPIA §72 approval. This is the primary friction point in the EU-Africa corridor.", evidenceReusable: false, logicTrace: { sourceRef: "GDPR Art. 44-49 (Transfer Safeguards)", commonality: "Cross-Border Transfer Mechanisms", targetRef: "POPIA §72 (Transborder Flows)", validation: "Low Confidence", chain: "[GDPR Art. 44-49] -> [Commonality: Cross-Border Transfer Mechanisms — both require safeguards] -> [POPIA §72] -> [Validation: Low Confidence — no mutual adequacy, dual SCC required, IR approval mandatory]" } },
  { controlId: "cb-007", controlName: "Cross-Border Data Transfers", sourceFramework: "GDPR", sourceRef: "Art. 44-49", targetFramework: "NDPA", targetRef: "§43-44", relationship: "conflicting", conflictDetail: "NDPA §43 requires NITDA whitelist approval for cross-border transfers. Nigeria has no EU adequacy decision. Data localization requirements under NDPA Implementation Framework 2023 may require local storage.", bridgeNote: "NITDA transfer approval process is separate from GDPR SCCs. Data localization requirements create the sharpest conflict in the corridor.", evidenceReusable: false, logicTrace: { sourceRef: "GDPR Art. 44-49 (Transfer Safeguards)", commonality: "Cross-Border Transfer Mechanisms", targetRef: "NDPA §43-44 (Transfer Restrictions)", validation: "Low Confidence", chain: "[GDPR Art. 44-49] -> [Commonality: Cross-Border Transfer Mechanisms] -> [NDPA §43-44] -> [Validation: Low Confidence — NITDA whitelist system incompatible with GDPR adequacy model, data localization conflict]" } },
  { controlId: "cb-008", controlName: "Cross-Border Data Transfers", sourceFramework: "GDPR", sourceRef: "Art. 44-49", targetFramework: "Kenya_DPA", targetRef: "§48-50", relationship: "overlapping", bridgeNote: "Kenya DPA §48-50 transfer provisions are GDPR-aligned. ODPC recognizes EU SCCs as adequate safeguard. Simpler bridge than POPIA/NDPA routes.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 44-49 (Transfer Safeguards)", commonality: "Cross-Border Transfer Mechanisms", targetRef: "Kenya DPA §48-50 (Transfer Provisions)", validation: "High Confidence", chain: "[GDPR Art. 44-49] -> [Commonality: Cross-Border Transfer Mechanisms — ODPC recognizes EU SCCs] -> [Kenya DPA §48-50] -> [Validation: High Confidence — GDPR-aligned transfer provisions]" } },
  { controlId: "cb-009", controlName: "Breach Notification", sourceFramework: "GDPR", sourceRef: "Art. 33-34", targetFramework: "POPIA", targetRef: "§22", relationship: "conflicting", conflictDetail: "GDPR: 72 hours to supervisory authority. POPIA: 'as soon as reasonably possible' (no specific timeframe) to Information Regulator AND data subjects simultaneously. Dual notification timelines create operational complexity.", bridgeNote: "Must maintain two parallel notification workflows. POPIA notification goes to both regulator and data subjects immediately, while GDPR separates SA notification (72h) from data subject notification (undue delay).", evidenceReusable: false, logicTrace: { sourceRef: "GDPR Art. 33-34 (Breach Notification)", commonality: "Breach Disclosure Obligations", targetRef: "POPIA §22 (Notification of Compromise)", validation: "Medium Confidence", chain: "[GDPR Art. 33-34] -> [Commonality: Breach Disclosure Obligations — both mandate notification] -> [POPIA §22] -> [Validation: Medium Confidence — timeline conflict (72h vs 'reasonably possible'), recipient mismatch (SA only vs SA+subjects)]" } },
  { controlId: "cb-010", controlName: "Breach Notification", sourceFramework: "GDPR", sourceRef: "Art. 33-34", targetFramework: "NDPA", targetRef: "§38-40", relationship: "overlapping", bridgeNote: "NDPA §38 requires 72-hour notification to NITDA, aligning with GDPR. However, NITDA may impose additional investigation requirements before data subject notification.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 33-34 (Breach Notification)", commonality: "Breach Disclosure Obligations", targetRef: "NDPA §38-40 (Security Compromise Notification)", validation: "High Confidence", chain: "[GDPR Art. 33-34] -> [Commonality: Breach Disclosure Obligations — aligned 72h timeline] -> [NDPA §38-40] -> [Validation: High Confidence — NITDA investigation requirement is additive, not conflicting]" } },
  { controlId: "cb-011", controlName: "DPO Appointment", sourceFramework: "GDPR", sourceRef: "Art. 37-39", targetFramework: "POPIA", targetRef: "§55-56", relationship: "equivalent", bridgeNote: "POPIA's Information Officer role is functionally equivalent to GDPR's DPO. Registration with Information Regulator required. GDPR DPO documentation directly applicable.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 37-39 (Data Protection Officer)", commonality: "Designated Privacy Officer", targetRef: "POPIA §55-56 (Information Officer)", validation: "High Confidence", chain: "[GDPR Art. 37-39] -> [Commonality: Designated Privacy Officer — same functional role] -> [POPIA §55-56] -> [Validation: High Confidence — GDPR DPO documentation directly applicable, dual registration only administrative delta]" } },
  { controlId: "cb-012", controlName: "DPO Appointment", sourceFramework: "GDPR", sourceRef: "Art. 37-39", targetFramework: "NDPA", targetRef: "§31", relationship: "overlapping", bridgeNote: "NDPA §31 requires a Data Protection Officer but with NITDA-specific registration requirements. Qualifications and independence requirements align with GDPR.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 37-39 (Data Protection Officer)", commonality: "Designated Privacy Officer", targetRef: "NDPA §31 (Data Protection Officer)", validation: "High Confidence", chain: "[GDPR Art. 37-39] -> [Commonality: Designated Privacy Officer] -> [NDPA §31] -> [Validation: High Confidence — NITDA registration is additive, qualifications and independence align]" } },
  { controlId: "cb-013", controlName: "Crypto-Asset Custody", sourceFramework: "MiCA", sourceRef: "Art. 11", targetFramework: "POPIA", targetRef: "§19", relationship: "gap", bridgeNote: "POPIA has no crypto-specific custody provisions. MiCA Art. 11 safekeeping requirements have no African equivalent. Gap requires bespoke security policy bridging MiCA custody with POPIA general security measures.", evidenceReusable: false, logicTrace: { sourceRef: "MiCA Art. 11 (Safekeeping of Clients' Funds)", commonality: "Asset Custody & Safekeeping", targetRef: "POPIA §19 (Security Safeguards — General)", validation: "Manual Review Required", chain: "[MiCA Art. 11] -> [Commonality: Asset Custody & Safekeeping — no crypto-specific equivalent] -> [POPIA §19 (general security)] -> [Validation: Manual Review Required — absolute gap, bespoke policy needed]" } },
  { controlId: "cb-014", controlName: "ICT Resilience Testing", sourceFramework: "DORA", sourceRef: "Art. 24-27", targetFramework: "POPIA", targetRef: "§19", relationship: "gap", bridgeNote: "DORA mandates threat-led penetration testing (TLPT) and advanced resilience testing. No African data protection law requires equivalent ICT resilience testing. ISO 27001 A.8.8 bridges this gap partially.", evidenceReusable: false, logicTrace: { sourceRef: "DORA Art. 24-27 (Digital Operational Resilience Testing)", commonality: "ICT Security Testing", targetRef: "POPIA §19 (Security Safeguards — General)", validation: "Manual Review Required", chain: "[DORA Art. 24-27] -> [Commonality: ICT Security Testing — TLPT has no African equivalent] -> [POPIA §19] -> [Validation: Manual Review Required — ISO 27001 A.8.8 partial bridge only]" } },
  { controlId: "cb-015", controlName: "AI Risk Classification", sourceFramework: "EU_AI_Act", sourceRef: "Art. 6-7", targetFramework: "NDPA", targetRef: "§25(c)", relationship: "gap", bridgeNote: "EU AI Act's 4-tier risk classification system has no equivalent in any African data protection framework. Companies operating in both jurisdictions must apply EU AI Act classification globally as the higher standard.", evidenceReusable: false, logicTrace: { sourceRef: "EU AI Act Art. 6-7 (Classification of High-Risk AI)", commonality: "AI Governance & Risk Tiering", targetRef: "NDPA §25(c) (Automated Processing — General)", validation: "Manual Review Required", chain: "[EU AI Act Art. 6-7] -> [Commonality: AI Governance & Risk Tiering — 4-tier system vs no equivalent] -> [NDPA §25(c)] -> [Validation: Manual Review Required — absolute gap, apply EU standard globally]" } },
  { controlId: "cb-016", controlName: "Security of Processing", sourceFramework: "GDPR", sourceRef: "Art. 32", targetFramework: "ISO_27001", targetRef: "A.8.24", relationship: "equivalent", bridgeNote: "ISO 27001 Annex A controls provide comprehensive implementation guidance for GDPR Art. 32 'appropriate technical and organizational measures.' ISO certification is the strongest evidence for Art. 32 compliance.", evidenceReusable: true, logicTrace: { sourceRef: "GDPR Art. 32 (Security of Processing)", commonality: "Technical Security Measures", targetRef: "ISO 27001 A.8.24 (Use of Cryptography)", validation: "High Confidence", chain: "[GDPR Art. 32(1)(a) Encryption] -> [Commonality: Technical Security Measures — 'state of the art' = ISO implementation guidance] -> [ISO 27001 A.8.24] -> [Validation: High Confidence — ISO certification is strongest Art. 32 evidence]" } },
  { controlId: "cb-017", controlName: "Vendor Management", sourceFramework: "DORA", sourceRef: "Art. 28-30", targetFramework: "ISO_27001", targetRef: "A.5.19-5.23", relationship: "overlapping", bridgeNote: "DORA ICT third-party risk management requirements are stricter than ISO 27001 supplier controls. DORA evidence satisfies ISO, but not vice versa. Must apply DORA as the higher standard.", evidenceReusable: true, logicTrace: { sourceRef: "DORA Art. 28-30 (ICT Third-Party Risk)", commonality: "Third-Party Risk Management", targetRef: "ISO 27001 A.5.19-5.23 (Supplier Relations)", validation: "Medium Confidence", chain: "[DORA Art. 28-30] -> [Commonality: Third-Party Risk Management — DORA stricter] -> [ISO 27001 A.5.19-5.23] -> [Validation: Medium Confidence — DORA supersedes ISO on ICT third-party, not vice versa]" } },
  { controlId: "cb-018", controlName: "Record Keeping", sourceFramework: "MiCA", sourceRef: "Art. 68", targetFramework: "GDPR", targetRef: "Art. 30", relationship: "overlapping", bridgeNote: "Both require records of processing/transactions. MiCA Art. 68 mandates 5-year minimum retention for CASP records, while GDPR Art. 5(1)(e) demands storage limitation. Conflict requires legal basis analysis for extended retention.", evidenceReusable: true, logicTrace: { sourceRef: "MiCA Art. 68 (Record Keeping — 5yr retention)", commonality: "Records of Processing / Transactions", targetRef: "GDPR Art. 30 + Art. 5(1)(e) (RoPA + Storage Limitation)", validation: "Medium Confidence", chain: "[MiCA Art. 68] -> [Commonality: Records of Processing / Transactions] -> [GDPR Art. 30 + Art. 5(1)(e)] -> [Validation: Medium Confidence — retention period conflict (5yr MiCA vs minimization GDPR), legal basis analysis needed]" } },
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
