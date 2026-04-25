import {
  REGULATORY_FRAMEWORKS,
  CONTROL_MAPPINGS as REG_CONTROL_MAPPINGS,
  type Framework as RegFramework,
  type ControlMapping as RegControlMapping,
} from "@shared/regulatoryData";

export type Jurisdiction =
  | "GDPR"
  | "MiCA"
  | "DORA"
  | "EU_AI_Act"
  | "POPIA"
  | "NDPA"
  | "Kenya_DPA"
  | "ISO_27001"
  | "NIST"
  | "GLBA"
  | "HIPAA"
  | "SOC2"
  | "CCPA"
  | "ISO_27701"
  | "VASP_Licensing"
  | "Travel_Rule"
  | "GH_DPA"
  | "NG_SEC_VASP"
  | "ZA_FSCA"
  | "MU_VAITOS"
  | "MiCA_Third_Country"
  | "US_EU_Africa_Mesh";
export type Region = "EU" | "Africa" | "US" | "International";
export type SovereigntyZone =
  | "eu-west"
  | "eu-central"
  | "africa-west"
  | "africa-east"
  | "africa-south"
  | "us-east"
  | "us-west"
  | "international";
export type FrameworkStatus = "current" | "amended" | "superseded" | "invalidated";

const REG_ID_TO_JURISDICTION: Record<string, Jurisdiction> = {
  gdpr: "GDPR",
  mica: "MiCA",
  dora: "DORA",
  eu_ai_act: "EU_AI_Act",
  "za-popia": "POPIA",
  "ng-ndpa": "NDPA",
  "ke-dpa": "Kenya_DPA",
  iso27001: "ISO_27001",
  hipaa: "HIPAA",
  soc2: "SOC2",
  ccpa: "CCPA",
  iso27701: "ISO_27701",
  vasp_licensing: "VASP_Licensing",
  travel_rule: "Travel_Rule",
  "gh-dpa": "GH_DPA",
  "ng-sec-vasp": "NG_SEC_VASP",
  "za-fsca": "ZA_FSCA",
  "mu-vaitos": "MU_VAITOS",
  "mica-third-country": "MiCA_Third_Country",
  "us-eu-africa-mesh": "US_EU_Africa_Mesh",
};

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

export type KMSProvider =
  | "aws_kms"
  | "azure_key_vault"
  | "hashicorp_vault"
  | "gcp_kms"
  | "platform_managed";
export type KeyStatus = "active" | "rotating" | "expired" | "revoked" | "destroyed";

export interface BYOKConfig {
  provider: KMSProvider;
  keyId: string;
  keyVersion: number;
  keyAlgorithm: "AES-256-GCM" | "RSA-OAEP-256" | "RSA-OAEP" | "ECDSA-P384" | "ECDSA";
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

export const KMS_PROVIDER_META: Record<
  KMSProvider,
  { label: string; icon: string; region: string }
> = {
  aws_kms: { label: "AWS KMS", icon: "☁️", region: "AWS Cloud" },
  azure_key_vault: { label: "Azure Key Vault", icon: "🔷", region: "Azure Cloud" },
  hashicorp_vault: { label: "HashiCorp Vault", icon: "🔐", region: "Self-Hosted / Cloud" },
  gcp_kms: { label: "Google Cloud KMS", icon: "🌐", region: "GCP Cloud" },
  platform_managed: { label: "Platform Managed", icon: "🏢", region: "Griot Infrastructure" },
};

interface SovereigntyExtension {
  sovereigntyZones: SovereigntyZone[];
  dataResidencyRequired: boolean;
  flag: string;
  regions: Region[];
  versionOverride?: FrameworkVersion;
}

const SOVEREIGNTY_EXTENSIONS: Record<string, SovereigntyExtension> = {
  gdpr: {
    sovereigntyZones: ["eu-west", "eu-central"],
    dataResidencyRequired: true,
    flag: "🇪🇺",
    regions: ["EU"],
    versionOverride: {
      version: "2016/679 (consolidated 2024)",
      effectiveDate: "2018-05-25",
      status: "current",
      changelog: "Consolidated with AI Act cross-references (2024 amendment)",
      impactLevel: "none",
    },
  },
  mica: {
    sovereigntyZones: ["eu-west", "eu-central"],
    dataResidencyRequired: true,
    flag: "🇪🇺",
    regions: ["EU"],
    versionOverride: {
      version: "2023/1114 v1.0",
      effectiveDate: "2024-12-30",
      status: "current",
      changelog: "Full application including Title III-IV stablecoin provisions",
      impactLevel: "none",
    },
  },
  dora: {
    sovereigntyZones: ["eu-west", "eu-central"],
    dataResidencyRequired: true,
    flag: "🇪🇺",
    regions: ["EU"],
    versionOverride: {
      version: "2022/2554 v1.1",
      effectiveDate: "2025-01-17",
      status: "current",
      changelog:
        "RTS on ICT risk management framework (2025 update), TLPT mandatory for systemically important entities",
      impactLevel: "none",
    },
  },
  eu_ai_act: {
    sovereigntyZones: ["eu-west", "eu-central"],
    dataResidencyRequired: false,
    flag: "🇪🇺",
    regions: ["EU"],
    versionOverride: {
      version: "2024/1689 v1.0",
      effectiveDate: "2026-08-02",
      status: "current",
      changelog:
        "Phased enforcement: prohibited practices (Feb 2025), GPAI (Aug 2025), high-risk (Aug 2026)",
      impactLevel: "none",
    },
  },
  "za-popia": {
    sovereigntyZones: ["africa-south"],
    dataResidencyRequired: false,
    flag: "🇿🇦",
    regions: ["Africa"],
    versionOverride: {
      version: "Act 4 of 2013 (amended 2025)",
      effectiveDate: "2021-07-01",
      status: "current",
      changelog:
        "2025 Amendment: Enhanced cross-border transfer provisions, AI processing guidance",
      impactLevel: "low",
    },
  },
  "ng-ndpa": {
    sovereigntyZones: ["africa-west"],
    dataResidencyRequired: true,
    flag: "🇳🇬",
    regions: ["Africa"],
    versionOverride: {
      version: "2023 Act (NITDA IF 2025)",
      effectiveDate: "2023-06-12",
      status: "current",
      changelog:
        "NITDA Implementation Framework 2025: data localization categories clarified, DPO registration streamlined",
      impactLevel: "none",
    },
  },
  "ke-dpa": {
    sovereigntyZones: ["africa-east"],
    dataResidencyRequired: true,
    flag: "🇰🇪",
    regions: ["Africa"],
    versionOverride: {
      version: "No. 24 of 2019 (2026 regs)",
      effectiveDate: "2019-11-25",
      status: "current",
      changelog:
        "2026 Regulations: Data localization for government-adjacent data, cross-border transfer adequacy list expanded",
      impactLevel: "low",
    },
  },
  iso27001: {
    sovereigntyZones: [
      "eu-west",
      "eu-central",
      "us-east",
      "us-west",
      "africa-west",
      "africa-east",
      "africa-south",
      "international",
    ],
    dataResidencyRequired: false,
    flag: "🌐",
    regions: ["US", "International", "EU", "Africa"],
    versionOverride: {
      version: "2022 (Amd 1:2024)",
      effectiveDate: "2022-10-25",
      status: "current",
      changelog:
        "Amendment 1 (2024): Climate action controls added to Annex A. Transition deadline from 2013 version: Oct 2025",
      impactLevel: "none",
    },
  },
  hipaa: {
    sovereigntyZones: ["us-east", "us-west"],
    dataResidencyRequired: true,
    flag: "🇺🇸",
    regions: ["US"],
    versionOverride: {
      version: "HIPAA Security Rule 2025",
      effectiveDate: "2025-03-01",
      status: "current",
      changelog:
        "2025 Security Rule Update: MFA mandatory, encryption at rest required, 72-hour incident reporting, annual risk analysis",
      impactLevel: "none",
    },
  },
};

const REGION_TO_ENGINE_REGION: Record<string, Region> = {
  global: "International",
  us: "US",
  eu: "EU",
  uk: "International",
  africa: "Africa",
  "us-state": "US",
};

const REGION_TO_FLAG: Record<string, string> = {
  global: "🌐",
  us: "🇺🇸",
  eu: "🇪🇺",
  uk: "🇬🇧",
  africa: "🌍",
  "us-state": "🇺🇸",
};

function buildFrameworkMeta(fw: RegFramework, ext?: SovereigntyExtension): FrameworkMeta {
  const regions = ext?.regions ?? [REGION_TO_ENGINE_REGION[fw.region] ?? "International"];
  const flag = ext?.flag ?? REGION_TO_FLAG[fw.region] ?? "🌐";
  const version: FrameworkVersion = ext?.versionOverride ?? {
    version: fw.effectiveDate,
    effectiveDate: fw.effectiveDate,
    status: "current",
    changelog: fw.description.slice(0, 120),
    impactLevel: "none",
  };
  const sovereigntyZones: SovereigntyZone[] =
    ext?.sovereigntyZones ??
    (fw.region === "eu"
      ? ["eu-west", "eu-central"]
      : fw.region === "africa"
        ? ["africa-west", "africa-east", "africa-south"]
        : fw.region === "us" || fw.region === "us-state"
          ? ["us-east", "us-west"]
          : ["international"]);

  return {
    name: fw.name,
    regions,
    shortName: fw.shortName,
    flag,
    version,
    sovereigntyZones,
    dataResidencyRequired: ext?.dataResidencyRequired ?? false,
    supervisoryAuthority: fw.enforcementBody ?? "National Authorities",
  };
}

function buildFrameworkMetadataFromSSOT(): Record<Jurisdiction, FrameworkMeta> {
  const result: Partial<Record<Jurisdiction, FrameworkMeta>> = {};

  for (const fw of REGULATORY_FRAMEWORKS) {
    const jurisdiction = REG_ID_TO_JURISDICTION[fw.id];
    if (jurisdiction) {
      result[jurisdiction] = buildFrameworkMeta(fw, SOVEREIGNTY_EXTENSIONS[fw.id]);
    }
  }

  result.NIST = {
    name: "NIST Cybersecurity Framework",
    regions: ["US"],
    shortName: "NIST CSF",
    flag: "🇺🇸",
    version: {
      version: "CSF 2.0",
      effectiveDate: "2024-02-26",
      status: "current",
      changelog:
        "CSF 2.0: Added 'Govern' function, expanded supply chain risk management, small business profiles",
      impactLevel: "none",
    },
    sovereigntyZones: ["us-east", "us-west"],
    dataResidencyRequired: false,
    supervisoryAuthority: "NIST (advisory, non-regulatory)",
  };

  result.GLBA = {
    name: "Gramm-Leach-Bliley Act",
    regions: ["US"],
    shortName: "GLBA",
    flag: "🇺🇸",
    version: {
      version: "Safeguards Rule 2023 (amended 2025)",
      effectiveDate: "2023-06-09",
      status: "current",
      changelog:
        "2025 Amendment: Encryption requirements strengthened, incident response plan mandatory, qualified individual designation required",
      impactLevel: "none",
    },
    sovereigntyZones: ["us-east", "us-west"],
    dataResidencyRequired: false,
    supervisoryAuthority: "FTC / OCC / FDIC / SEC",
  };

  return result as Record<Jurisdiction, FrameworkMeta>;
}

export const FRAMEWORK_METADATA: Record<Jurisdiction, FrameworkMeta> =
  buildFrameworkMetadataFromSSOT();

export const SOVEREIGNTY_ZONES: Record<
  SovereigntyZone,
  { label: string; awsRegions: string[]; complianceRegime: string }
> = {
  "eu-west": {
    label: "EU West (Ireland/Frankfurt)",
    awsRegions: ["eu-west-1", "eu-central-1"],
    complianceRegime: "GDPR + Schrems II",
  },
  "eu-central": {
    label: "EU Central (Frankfurt/Paris)",
    awsRegions: ["eu-central-1", "eu-west-3"],
    complianceRegime: "GDPR + DORA",
  },
  "africa-west": {
    label: "Africa West (Lagos)",
    awsRegions: ["af-south-1"],
    complianceRegime: "NDPA + data localization",
  },
  "africa-east": {
    label: "Africa East (Nairobi)",
    awsRegions: ["af-south-1", "me-south-1"],
    complianceRegime: "Kenya DPA §48-50",
  },
  "africa-south": {
    label: "Africa South (Cape Town)",
    awsRegions: ["af-south-1"],
    complianceRegime: "POPIA §72",
  },
  "us-east": {
    label: "US East (Virginia)",
    awsRegions: ["us-east-1", "us-east-2"],
    complianceRegime: "GLBA + State Laws",
  },
  "us-west": {
    label: "US West (Oregon)",
    awsRegions: ["us-west-2"],
    complianceRegime: "CCPA/CPRA + GLBA",
  },
  international: {
    label: "International (Multi-region)",
    awsRegions: ["eu-west-1", "us-east-1", "af-south-1"],
    complianceRegime: "ISO 27001 (region-agnostic)",
  },
};

export const REGULATORY_ALERTS: RegulatoryAlert[] = [
  {
    id: "RA-2026-001",
    framework: "GDPR",
    alertType: "court_ruling",
    title: "CJEU Ruling C-446/25 — Automated Decision-Making in Financial Services",
    description:
      "The Court of Justice ruled that AI-based credit scoring constitutes 'solely automated decision-making' under Art. 22, requiring explicit consent and human review for all cross-border fintech operations.",
    impactLevel: "high",
    affectedCorridors: ["ng-eu", "us-eu"],
    previousStatus: "current",
    newStatus: "amended",
    dateIssued: "2026-02-18",
    actionRequired:
      "Re-verify all AI credit scoring systems against updated Art. 22 interpretation. Update consent flows for EU data subjects.",
    autoFlagBehavior: "green_to_yellow",
  },
  {
    id: "RA-2026-002",
    framework: "NDPA",
    alertType: "enforcement_action",
    title: "NDPC Enforcement Notice EN-2026-014 — Cross-Border Transfer Penalties",
    description:
      "NDPC issued first significant fine (₦500M) for unauthorized cross-border data transfer without NITDA whitelist approval. Sets precedent for strict enforcement of §43 requirements.",
    impactLevel: "medium",
    affectedCorridors: ["ng-eu"],
    previousStatus: "current",
    newStatus: "current",
    dateIssued: "2026-01-30",
    actionRequired:
      "Verify NITDA whitelist approval status for all active data transfers. Accelerate SCC execution timeline.",
    autoFlagBehavior: "no_change",
  },
  {
    id: "RA-2026-003",
    framework: "DORA",
    alertType: "version_update",
    title: "DORA RTS Update — ICT Concentration Risk Thresholds",
    description:
      "ESAs published updated RTS lowering ICT concentration risk thresholds from 30% to 20% for critical functions. All financial entities must reassess third-party ICT provider concentration by Q3 2026.",
    impactLevel: "high",
    affectedCorridors: ["us-eu"],
    previousStatus: "current",
    newStatus: "amended",
    dateIssued: "2026-03-01",
    actionRequired:
      "Reassess all critical ICT third-party provider concentration ratios against new 20% threshold. Update exit strategies.",
    autoFlagBehavior: "green_to_yellow",
  },
];

export function getFrameworkAlerts(framework: Jurisdiction): RegulatoryAlert[] {
  return REGULATORY_ALERTS.filter((a) => a.framework === framework);
}

export function getCorridorAlerts(corridorId: string): RegulatoryAlert[] {
  return REGULATORY_ALERTS.filter((a) => a.affectedCorridors.includes(corridorId));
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

const MAPPING_STRENGTH_TO_RELATIONSHIP: Record<string, ControlMapping["relationship"]> = {
  full: "equivalent",
  partial: "overlapping",
  related: "overlapping",
  conflict: "conflicting",
  gap: "gap",
};

const STRENGTH_TO_VALIDATION: Record<string, LogicTrace["validation"]> = {
  full: "High Confidence",
  partial: "Medium Confidence",
  related: "Low Confidence",
  conflict: "Manual Review Required",
  gap: "Manual Review Required",
};

function buildLogicTrace(m: RegControlMapping): LogicTrace {
  const srcJurisdiction = REG_ID_TO_JURISDICTION[m.sourceFramework];
  const tgtJurisdiction = REG_ID_TO_JURISDICTION[m.targetFramework];
  const srcLabel = srcJurisdiction
    ? (FRAMEWORK_METADATA[srcJurisdiction]?.shortName ?? m.sourceFramework)
    : m.sourceFramework;
  const tgtLabel = tgtJurisdiction
    ? (FRAMEWORK_METADATA[tgtJurisdiction]?.shortName ?? m.targetFramework)
    : m.targetFramework;
  const validation = STRENGTH_TO_VALIDATION[m.mappingStrength] ?? "Medium Confidence";

  return {
    sourceRef: `${srcLabel} ${m.sourceControlId} (${m.sourceControlName})`,
    commonality: m.sourceControlName,
    targetRef: `${tgtLabel} ${m.targetControlId} (${m.targetControlName})`,
    validation,
    chain: `[${srcLabel} ${m.sourceControlId}] -> [Commonality: ${m.sourceControlName}] -> [${tgtLabel} ${m.targetControlId}] -> [Validation: ${validation}${m.notes ? ` — ${m.notes}` : ""}]`,
  };
}

function buildControlMappingsFromSSOT(): ControlMapping[] {
  const result: ControlMapping[] = [];
  let idx = 1;

  for (const m of REG_CONTROL_MAPPINGS) {
    const sourceJurisdiction = REG_ID_TO_JURISDICTION[m.sourceFramework];
    const targetJurisdiction = REG_ID_TO_JURISDICTION[m.targetFramework];
    if (!sourceJurisdiction || !targetJurisdiction) continue;

    const relationship = MAPPING_STRENGTH_TO_RELATIONSHIP[m.mappingStrength] ?? "overlapping";

    result.push({
      controlId: `cb-${String(idx).padStart(3, "0")}`,
      controlName: m.sourceControlName,
      sourceFramework: sourceJurisdiction,
      sourceRef: m.sourceControlId,
      targetFramework: targetJurisdiction,
      targetRef: m.targetControlId,
      relationship,
      conflictDetail: m.mappingStrength === "conflict" ? m.notes : undefined,
      bridgeNote:
        m.notes ??
        `${m.sourceControlName} maps from ${sourceJurisdiction} to ${targetJurisdiction} with ${m.mappingStrength} alignment.`,
      evidenceReusable: m.mappingStrength === "full" || m.mappingStrength === "partial",
      logicTrace: buildLogicTrace(m),
    });
    idx++;
  }

  return result;
}

export const CONTROL_MAPPINGS: ControlMapping[] = buildControlMappingsFromSSOT();

function getFrameworksForRegion(region: Region): Jurisdiction[] {
  return Object.entries(FRAMEWORK_METADATA)
    .filter(([_, m]) => m.regions.includes(region))
    .map(([k]) => k as Jurisdiction);
}

export function getCorridorMappings(source: Region, target: Region): ControlMapping[] {
  const sourceFrameworks = getFrameworksForRegion(source);
  const targetFrameworks = getFrameworksForRegion(target);
  return CONTROL_MAPPINGS.filter(
    (m) =>
      (sourceFrameworks.includes(m.sourceFramework) &&
        targetFrameworks.includes(m.targetFramework)) ||
      (targetFrameworks.includes(m.sourceFramework) &&
        sourceFrameworks.includes(m.targetFramework)),
  );
}

export function getCorridorSummary(
  source: Region,
  target: Region,
  sourceCode?: string,
  targetCode?: string,
): CorridorSummary {
  const mappings = getCorridorMappings(source, target);
  const equivalentCount = mappings.filter((m) => m.relationship === "equivalent").length;
  const overlappingCount = mappings.filter((m) => m.relationship === "overlapping").length;
  const conflictingCount = mappings.filter((m) => m.relationship === "conflicting").length;
  const gapCount = mappings.filter((m) => m.relationship === "gap").length;

  const strategy =
    sourceCode && targetCode ? getBridgeStrategyByCountries(sourceCode, targetCode) : null;
  const complexity =
    strategy?.complexity ??
    (conflictingCount + gapCount > 4 ? "high" : conflictingCount + gapCount > 2 ? "medium" : "low");
  const estimatedWeeks =
    strategy?.estimatedWeeks ?? (complexity === "high" ? 16 : complexity === "medium" ? 10 : 6);

  return {
    sourceRegion: source,
    targetRegion: target,
    corridorName: strategy?.label ?? `${source} → ${target} Corridor`,
    description:
      strategy?.description ??
      `Cross-border compliance bridge mapping between ${source} and ${target} regulatory frameworks.`,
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

export function getFrameworkMappings(framework: Jurisdiction): ControlMapping[] {
  return CONTROL_MAPPINGS.filter(
    (m) => m.sourceFramework === framework || m.targetFramework === framework,
  );
}

export interface JurisdictionCountry {
  code: string;
  name: string;
  flag: string;
  region: Region;
  frameworks: Jurisdiction[];
}

export const JURISDICTION_COUNTRIES: JurisdictionCountry[] = [
  {
    code: "NG",
    name: "Nigeria",
    flag: "🇳🇬",
    region: "Africa",
    frameworks: ["NDPA", "NG_SEC_VASP"],
  },
  {
    code: "ZA",
    name: "South Africa",
    flag: "🇿🇦",
    region: "Africa",
    frameworks: ["POPIA", "ZA_FSCA"],
  },
  { code: "KE", name: "Kenya", flag: "🇰🇪", region: "Africa", frameworks: ["Kenya_DPA"] },
  { code: "GH", name: "Ghana", flag: "🇬🇭", region: "Africa", frameworks: ["GH_DPA"] },
  { code: "MU", name: "Mauritius", flag: "🇲🇺", region: "Africa", frameworks: ["MU_VAITOS"] },
  {
    code: "DE",
    name: "Germany",
    flag: "🇩🇪",
    region: "EU",
    frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "ISO_27701", "VASP_Licensing", "Travel_Rule"],
  },
  {
    code: "FR",
    name: "France",
    flag: "🇫🇷",
    region: "EU",
    frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "VASP_Licensing", "Travel_Rule"],
  },
  {
    code: "IE",
    name: "Ireland",
    flag: "🇮🇪",
    region: "EU",
    frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "VASP_Licensing"],
  },
  {
    code: "NL",
    name: "Netherlands",
    flag: "🇳🇱",
    region: "EU",
    frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "VASP_Licensing"],
  },
  {
    code: "LU",
    name: "Luxembourg",
    flag: "🇱🇺",
    region: "EU",
    frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "VASP_Licensing"],
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    region: "US",
    frameworks: ["NIST", "GLBA", "HIPAA", "CCPA", "SOC2", "ISO_27001"],
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    region: "International",
    frameworks: ["ISO_27001", "Travel_Rule"],
  },
];

export type CapabilityRelevance = {
  id: string;
  name: string;
  regions: Region[];
  frameworks: Jurisdiction[];
  sidebarId?: string;
};

export const CAPABILITY_RELEVANCE: CapabilityRelevance[] = [
  {
    id: "dsar",
    name: "DSAR Management",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA", "Kenya_DPA"],
    sidebarId: "dsar",
  },
  {
    id: "consent",
    name: "Consent Hub",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA"],
    sidebarId: "consent",
  },
  {
    id: "data-inventory",
    name: "Data Inventory",
    regions: ["EU", "Africa", "International"],
    frameworks: ["GDPR", "NDPA", "ISO_27001"],
    sidebarId: "data-inventory",
  },
  {
    id: "pia",
    name: "Privacy Assessments",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA"],
    sidebarId: "pia",
  },
  { id: "ropa", name: "RoPA Generator", regions: ["EU"], frameworks: ["GDPR"], sidebarId: "ropa" },
  {
    id: "privacy-notices",
    name: "Privacy Notices",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA"],
    sidebarId: "privacy-notices",
  },
  {
    id: "whistleblower",
    name: "Whistleblower Channel",
    regions: ["EU", "US"],
    frameworks: ["GDPR", "ISO_27001"],
    sidebarId: "whistleblower",
  },
  {
    id: "incidents",
    name: "Incidents & Breach",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "Kenya_DPA", "DORA", "ISO_27001"],
    sidebarId: "incidents",
  },
  {
    id: "vendor-mgmt",
    name: "Vendor Management",
    regions: ["EU", "International"],
    frameworks: ["DORA", "ISO_27001", "GDPR"],
    sidebarId: "vendor-mgmt",
  },
  {
    id: "travel-rule",
    name: "Travel Rule (FATF)",
    regions: ["EU", "US", "International"],
    frameworks: ["MiCA", "ISO_27001"],
    sidebarId: "travel-rule",
  },
  {
    id: "defi-compliance",
    name: "DeFi Compliance",
    regions: ["EU"],
    frameworks: ["MiCA", "DORA"],
    sidebarId: "defi-compliance",
  },
  {
    id: "cross-border-bridge",
    name: "Cross-Border Bridge",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "Kenya_DPA", "MiCA", "DORA", "EU_AI_Act", "ISO_27001"],
    sidebarId: "cross-border-bridge",
  },
  {
    id: "market-access",
    name: "Jurisdiction Mesh",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "MiCA", "DORA", "POPIA", "NDPA"],
    sidebarId: "market-access",
  },
  {
    id: "mica",
    name: "MiCA & DORA",
    regions: ["EU"],
    frameworks: ["MiCA", "DORA"],
    sidebarId: "mica",
  },
  {
    id: "regulatory-intel",
    name: "Regulatory Intel",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "MiCA", "DORA", "EU_AI_Act", "POPIA", "NDPA"],
    sidebarId: "regulatory-intel",
  },
  {
    id: "policies",
    name: "Policy Library",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001"],
    sidebarId: "policies",
  },
  {
    id: "ai-governance",
    name: "AI Governance",
    regions: ["EU"],
    frameworks: ["EU_AI_Act"],
    sidebarId: "ai-governance",
  },
  {
    id: "training",
    name: "Training Portal",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["ISO_27001"],
    sidebarId: "training",
  },
  {
    id: "evidence-hub",
    name: "Evidence & Audit",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001", "DORA"],
    sidebarId: "evidence-hub",
  },
  {
    id: "certification-hub",
    name: "Certifications",
    regions: ["International"],
    frameworks: ["ISO_27001"],
    sidebarId: "certification-hub",
  },
  {
    id: "gap-analysis",
    name: "Gap Analysis",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001"],
    sidebarId: "gap-analysis",
  },
  {
    id: "reports",
    name: "Reports & Analytics",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001", "DORA"],
    sidebarId: "reports",
  },
  {
    id: "executive-dashboard",
    name: "Executive View",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001"],
    sidebarId: "executive-dashboard",
  },
  {
    id: "command-center",
    name: "Command Center",
    regions: ["EU", "Africa", "US", "International"],
    frameworks: ["GDPR", "POPIA", "NDPA", "ISO_27001", "DORA", "MiCA"],
    sidebarId: "command-center",
  },
  {
    id: "strategic-resilience",
    name: "Strategic Resilience",
    regions: ["EU"],
    frameworks: ["DORA", "EU_AI_Act"],
    sidebarId: "strategic-resilience",
  },
  {
    id: "ai-verification",
    name: "AI Verification",
    regions: ["EU", "International"],
    frameworks: ["EU_AI_Act", "ISO_27001"],
    sidebarId: "ai-verification",
  },
  {
    id: "rcsa",
    name: "RCSA",
    regions: ["EU", "International"],
    frameworks: ["ISO_27001", "DORA"],
    sidebarId: "rcsa",
  },
  {
    id: "retention-schedules",
    name: "Retention Schedules",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA"],
    sidebarId: "retention-schedules",
  },
  {
    id: "legal-basis",
    name: "Legal Basis",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA"],
    sidebarId: "legal-basis",
  },
  {
    id: "privacy-complaints",
    name: "Complaint Tracking",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA", "NDPA"],
    sidebarId: "privacy-complaints",
  },
  {
    id: "crypto-shredding",
    name: "Crypto-Shredding",
    regions: ["EU", "Africa"],
    frameworks: ["GDPR", "POPIA"],
    sidebarId: "crypto-shredding",
  },
  {
    id: "data-sovereignty",
    name: "Data Sovereignty",
    regions: ["Africa", "EU"],
    frameworks: ["NDPA", "POPIA", "GDPR"],
    sidebarId: "data-inventory",
  },
];

export function getRelevantCapabilities(source: Region, target: Region): CapabilityRelevance[] {
  const sourceFrameworks = getFrameworksForRegion(source);
  const targetFrameworks = getFrameworksForRegion(target);
  const corridorFrameworks = new Set([...sourceFrameworks, ...targetFrameworks]);

  return CAPABILITY_RELEVANCE.filter(
    (cap) =>
      cap.frameworks.some((f) => corridorFrameworks.has(f)) &&
      (cap.regions.includes(source) || cap.regions.includes(target)),
  );
}

export function getRelevantSidebarIds(source: Region, target: Region): Set<string> {
  const relevant = getRelevantCapabilities(source, target);
  return new Set(relevant.filter((c) => c.sidebarId).map((c) => c.sidebarId!));
}

export function getCorridorCommonality(
  source: Region,
  target: Region,
  sourceCode?: string,
  targetCode?: string,
): number {
  if (sourceCode && targetCode) {
    const strategy = getBridgeStrategyByCountries(sourceCode, targetCode);
    if (strategy) return strategy.overlapPercent;
  }
  const mappings = getCorridorMappings(source, target);
  if (mappings.length === 0) return 0;
  const reusable = mappings.filter(
    (m) => m.relationship === "equivalent" || m.relationship === "overlapping",
  ).length;
  return Math.round((reusable / mappings.length) * 100);
}

export function getCorridorGapControls(
  source: Region,
  target: Region,
  sourceCode?: string,
  targetCode?: string,
): number {
  if (sourceCode && targetCode) {
    const strategy = getBridgeStrategyByCountries(sourceCode, targetCode);
    if (strategy) return strategy.criticalGaps.length;
  }
  const mappings = getCorridorMappings(source, target);
  return mappings.filter((m) => m.relationship === "gap" || m.relationship === "conflicting")
    .length;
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
    description:
      "High-overlap corridor between NDPA and GDPR with critical gaps in AI classification and data sovereignty.",
    overlapPercent: 70,
    sharedControls: [
      {
        controlName: "Data Protection Officer (DPO)",
        sourceRef: "NDPA §31",
        targetRef: "GDPR Art. 37-39",
        transferability: "partial",
        note: "Both require DPO appointment. NITDA registration differs from EU supervisory authority notification. Same individual can serve both roles with dual registration.",
      },
      {
        controlName: "Records of Processing (RoPA)",
        sourceRef: "NDPA §28",
        targetRef: "GDPR Art. 30",
        transferability: "full",
        note: "NDPA RoPA requirements closely modeled on GDPR. Existing GDPR RoPA templates fully transferable — add NITDA-specific fields.",
      },
      {
        controlName: "Data Protection Impact Assessment (DPIA)",
        sourceRef: "NDPA §29",
        targetRef: "GDPR Art. 35",
        transferability: "full",
        note: "NDPA §29 DPIA requirement mirrors GDPR Art. 35 structure. GDPR DPIA methodology and documentation directly applicable.",
      },
      {
        controlName: "Lawful Basis for Processing",
        sourceRef: "NDPA §25-27",
        targetRef: "GDPR Art. 6",
        transferability: "partial",
        note: "Six lawful bases align closely. 'Legitimate interest' balance test has cultural nuance differences. Evidence ~85% reusable.",
      },
      {
        controlName: "Data Subject Rights",
        sourceRef: "NDPA §34-38",
        targetRef: "GDPR Art. 15-22",
        transferability: "partial",
        note: "Access, rectification, erasure rights align. NDPA right-to-object requires written submission to NITDA — different UX flow.",
      },
      {
        controlName: "Breach Notification",
        sourceRef: "NDPA §38-40",
        targetRef: "GDPR Art. 33-34",
        transferability: "partial",
        note: "Both require 72-hour notification. NITDA may impose additional investigation before data subject notification.",
      },
    ],
    criticalGaps: [
      {
        id: "ng-eu-1",
        gapName: "AI Risk Classification (EU AI Act)",
        severity: "critical",
        sourceFramework: "NDPA",
        targetFramework: "EU_AI_Act",
        description:
          "EU AI Act's 4-tier risk classification (Unacceptable → Minimal) and Quality Management Systems for high-risk AI have no equivalent in NDPA. Companies using AI for credit scoring, identity verification, or AML must classify and document all AI systems under EU rules.",
        automatedAction:
          "Trigger AI Registry to classify all AI systems by EU risk tier. Auto-generate QMS documentation templates.",
        suggestedToolIds: ["ai-governance", "ai-verification"],
      },
      {
        id: "ng-eu-2",
        gapName: "Data Sovereignty & Transfer Adequacy",
        severity: "critical",
        sourceFramework: "NDPA",
        targetFramework: "GDPR",
        description:
          "NDPA §43 requires NITDA whitelist approval for outbound transfers. No mutual adequacy decision between Nigeria and EU. Dual SCC framework required — GDPR SCCs alone insufficient. NDPA data localization for certain categories adds friction.",
        automatedAction:
          "Generate dual-SCC templates. Flag data flows requiring NITDA whitelist approval. Activate Sovereignty Monitor.",
        suggestedToolIds: ["cross-border-bridge", "data-sovereignty", "policies"],
      },
      {
        id: "ng-eu-3",
        gapName: "SCC Generator for Cross-Border Transfers",
        severity: "high",
        sourceFramework: "NDPA",
        targetFramework: "GDPR",
        description:
          "Standard Contractual Clauses must be executed for both jurisdictions. GDPR Module 1-4 SCCs + NDPA-specific transfer impact assessment. Data flow mapping must identify all cross-border touchpoints.",
        automatedAction:
          "Auto-generate SCC documents with pre-filled clauses for Nigeria-EU data flows.",
        suggestedToolIds: ["policies", "cross-border-bridge", "data-inventory"],
      },
    ],
    suggestedToolIds: [
      "ai-governance",
      "ai-verification",
      "cross-border-bridge",
      "data-sovereignty",
      "policies",
      "pia",
      "ropa",
      "dsar",
    ],
    primaryFocusAreas: [
      "AI Classification & QMS",
      "Dual SCC Framework",
      "NITDA Whitelist Compliance",
      "Data Localization Mapping",
    ],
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
    description:
      "Moderate-overlap corridor. Security controls align well via NIST-ISO mapping but privacy philosophy gap is significant. DORA ICT resilience requirements are the sharpest delta.",
    overlapPercent: 60,
    sharedControls: [
      {
        controlName: "Encryption Standards",
        sourceRef: "NIST SP 800-175B",
        targetRef: "GDPR Art. 32 / ISO 27001 A.8.24",
        transferability: "full",
        note: "NIST encryption guidance (AES-256, TLS 1.3) exceeds EU minimums. Evidence directly transferable. FIPS 140-2 validated modules satisfy DORA Art. 9.",
      },
      {
        controlName: "Multi-Factor Authentication",
        sourceRef: "NIST SP 800-63B",
        targetRef: "DORA Art. 9(4)(d)",
        transferability: "full",
        note: "NIST AAL2/AAL3 authenticator levels map cleanly to DORA strong authentication requirements. No gap.",
      },
      {
        controlName: "Access Control",
        sourceRef: "NIST SP 800-53 AC",
        targetRef: "ISO 27001 A.5.15-5.18",
        transferability: "full",
        note: "RBAC/ABAC implementations under NIST satisfy ISO and DORA access control requirements. Documentation format may need translation.",
      },
      {
        controlName: "Incident Response",
        sourceRef: "NIST SP 800-61r2",
        targetRef: "GDPR Art. 33 / DORA Art. 17",
        transferability: "partial",
        note: "US incident response plans must add 72-hour EU notification trigger and DORA ICT-specific incident classification. Structure is compatible, timing requirements differ.",
      },
      {
        controlName: "Vendor Risk Management",
        sourceRef: "NIST SP 800-161",
        targetRef: "DORA Art. 28-30",
        transferability: "partial",
        note: "NIST supply chain risk framework covers ~70% of DORA third-party requirements. Gap: DORA mandates contract-level ICT risk clauses and exit strategy documentation.",
      },
    ],
    criticalGaps: [
      {
        id: "us-eu-1",
        gapName: "DORA ICT Resilience Testing",
        severity: "critical",
        sourceFramework: "NIST",
        targetFramework: "DORA",
        description:
          "DORA mandates Threat-Led Penetration Testing (TLPT), advanced scenario testing, and ICT third-party concentration risk assessment. Most US companies lack structured TLPT programs and DORA-specific third-party stress testing. 2026 enforcement deadline makes this urgent.",
        automatedAction:
          "Activate Resilience Simulator. Generate TLPT test plan. Map third-party ICT concentration risk.",
        suggestedToolIds: ["strategic-resilience", "mica", "vendor-mgmt", "rcsa"],
      },
      {
        id: "us-eu-2",
        gapName: "GDPR Data Minimization vs US Notice-and-Choice",
        severity: "critical",
        sourceFramework: "NIST",
        targetFramework: "GDPR",
        description:
          "GDPR's data minimization principle (Art. 5(1)(c)) fundamentally conflicts with US 'collect-and-notify' model. US companies must implement purpose limitation, storage limitation, and automated data purging — concepts absent from NIST and most state privacy laws.",
        automatedAction:
          "Trigger Purge Automation. Map all data stores to retention schedules. Generate minimization impact assessment.",
        suggestedToolIds: ["retention-schedules", "data-inventory", "crypto-shredding", "pia"],
      },
      {
        id: "us-eu-3",
        gapName: "Privacy Rights Infrastructure",
        severity: "high",
        sourceFramework: "GLBA",
        targetFramework: "GDPR",
        description:
          "GDPR data subject rights (access, portability, erasure, objection) far exceed US sectoral requirements. GLBA/CCPA provide limited opt-out rights. Full DSAR workflow with 30-day response SLA must be built from scratch for EU operations.",
        automatedAction:
          "Deploy DSAR Management module. Configure automated response workflows and SLA monitoring.",
        suggestedToolIds: ["dsar", "consent", "privacy-notices"],
      },
      {
        id: "us-eu-4",
        gapName: "ICT Third-Party Exit Strategy",
        severity: "high",
        sourceFramework: "NIST",
        targetFramework: "DORA",
        description:
          "DORA Art. 28 requires documented exit strategies for all critical ICT third-party providers. US vendor management frameworks rarely include structured exit plans or concentration risk limits.",
        automatedAction:
          "Generate exit strategy templates for critical vendors. Map ICT concentration risk.",
        suggestedToolIds: ["vendor-mgmt", "strategic-resilience"],
      },
    ],
    suggestedToolIds: [
      "strategic-resilience",
      "mica",
      "vendor-mgmt",
      "rcsa",
      "retention-schedules",
      "data-inventory",
      "crypto-shredding",
      "pia",
      "dsar",
      "consent",
      "privacy-notices",
    ],
    primaryFocusAreas: [
      "DORA Resilience Testing (TLPT)",
      "Data Minimization & Purge Automation",
      "DSAR Workflow Build-Out",
      "ICT Exit Strategy Documentation",
    ],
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
    description:
      "Lowest-overlap corridor. Basic consent and breach notification align, but US sector-specific rules (GLBA, HIPAA) and Kenya's data localization requirements create a significant build-from-scratch delta.",
    overlapPercent: 50,
    sharedControls: [
      {
        controlName: "Consent for Processing",
        sourceRef: "Kenya DPA §32",
        targetRef: "GLBA §502(b)",
        transferability: "partial",
        note: "Both require informed consent for data collection. Kenya DPA consent is opt-in (GDPR-style), US GLBA allows opt-out for non-affiliates. Consent UX must support both models.",
      },
      {
        controlName: "Breach Notification",
        sourceRef: "Kenya DPA §43",
        targetRef: "State breach laws (50 states)",
        transferability: "partial",
        note: "Kenya DPA requires 72-hour notification to ODPC. US has 50 different state breach notification laws with varying timelines (24h-90 days). Dual workflow needed.",
      },
      {
        controlName: "Security Safeguards",
        sourceRef: "Kenya DPA §41",
        targetRef: "GLBA Safeguards Rule",
        transferability: "partial",
        note: "Both require 'appropriate' security measures. Kenya DPA §41 aligns with GDPR Art. 32 language. GLBA Safeguards Rule is more prescriptive on risk assessment methodology.",
      },
    ],
    criticalGaps: [
      {
        id: "ke-us-1",
        gapName: "Kenya Data Localization Requirements",
        severity: "critical",
        sourceFramework: "Kenya_DPA",
        targetFramework: "GLBA",
        description:
          "Kenya's 2021/2026 regulations favor local data storage for public sector and certain financial data. US companies must prove 'Equivalent Safeguards' under §48-50 to export data from Kenya. ODPC approval process required for cross-border transfers of government-related data.",
        automatedAction:
          "Activate Sovereignty Monitor. Map data residency requirements. Generate ODPC transfer approval documentation.",
        suggestedToolIds: ["data-sovereignty", "cross-border-bridge", "data-inventory"],
      },
      {
        id: "ke-us-2",
        gapName: "US Sector-Specific Rules (GLBA / HIPAA)",
        severity: "critical",
        sourceFramework: "Kenya_DPA",
        targetFramework: "GLBA",
        description:
          "Kenya DPA is a general-purpose data protection law. US fintech operations require GLBA compliance (Safeguards Rule, Privacy Rule, Pretexting Rule). Healthcare data touching requires HIPAA. No equivalent sector-specific rules exist in Kenya — entire compliance layer must be built.",
        automatedAction:
          "Trigger Industry-Specific Policy Synthesizer. Generate GLBA Safeguards Rule compliance package. Map data categories to US sectoral requirements.",
        suggestedToolIds: ["policies", "gap-analysis", "pia"],
      },
      {
        id: "ke-us-3",
        gapName: "Equivalent Safeguards Certification",
        severity: "high",
        sourceFramework: "Kenya_DPA",
        targetFramework: "NIST",
        description:
          "Kenya DPA §48-50 requires demonstration of 'equivalent safeguards' in the destination country before cross-border transfers. No US-Kenya adequacy agreement exists. Companies must build a custom safeguards case using NIST CSF alignment + contractual protections.",
        automatedAction:
          "Generate safeguards equivalency report mapping NIST CSF to Kenya DPA requirements.",
        suggestedToolIds: ["cross-border-bridge", "certification-hub", "policies"],
      },
      {
        id: "ke-us-4",
        gapName: "State Privacy Law Patchwork",
        severity: "high",
        sourceFramework: "Kenya_DPA",
        targetFramework: "NIST",
        description:
          "US has no federal privacy law. CCPA/CPRA (California), VCDPA (Virginia), CPA (Colorado), and 15+ state laws create a patchwork. Kenya companies entering the US must comply with all applicable state laws, not just one federal standard.",
        automatedAction:
          "Map operations to applicable state privacy laws. Generate multi-state compliance matrix.",
        suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"],
      },
    ],
    suggestedToolIds: [
      "data-sovereignty",
      "cross-border-bridge",
      "data-inventory",
      "policies",
      "gap-analysis",
      "pia",
      "regulatory-intel",
      "certification-hub",
      "incidents",
    ],
    primaryFocusAreas: [
      "Data Localization & Sovereignty",
      "GLBA/HIPAA Compliance Build-Out",
      "Equivalent Safeguards Documentation",
      "Multi-State Privacy Mapping",
    ],
    estimatedWeeks: 14,
    complexity: "high",
  },
  {
    id: "ng-us",
    sourceRegion: "Africa",
    targetRegion: "US",
    sourceCountryCodes: ["NG"],
    targetCountryCodes: ["US"],
    label: "Nigeria (NDPA / SEC VASP) → US (FinCEN / SEC / CFTC)",
    description:
      "Crypto-focused corridor. Nigerian SEC VASP registration provides a foundation, but US requires FinCEN MSB registration, state MTLs, and potential SEC/CFTC dual registration depending on asset classification.",
    overlapPercent: 45,
    sharedControls: [
      {
        controlName: "AML/KYC Program",
        sourceRef: "NG-SEC VASP Rules §5",
        targetRef: "31 CFR 1022.210 (BSA)",
        transferability: "partial",
        note: "Both mandate AML programs with CDD. Nigerian rules follow FATF Recommendations; US BSA requires SAR filing, CTR thresholds ($10K), and FinCEN registration. Core KYC procedures ~70% transferable.",
      },
      {
        controlName: "Data Protection Officer",
        sourceRef: "NDPA §31",
        targetRef: "GLBA Privacy Rule / CCPA",
        transferability: "partial",
        note: "NDPA mandates DPO appointment. US has no federal DPO requirement but GLBA requires designated privacy officer. Existing DPO role transferable with expanded US regulatory scope.",
      },
      {
        controlName: "Transaction Monitoring",
        sourceRef: "NG-SEC VASP §7",
        targetRef: "FinCEN BSA §5318(h)",
        transferability: "partial",
        note: "Both require suspicious transaction monitoring. US thresholds differ (CTR >$10K, SAR filing). Nigerian monitoring framework covers ~60% of US requirements.",
      },
      {
        controlName: "Record Keeping",
        sourceRef: "NDPA §28 / NG-SEC §12",
        targetRef: "BSA §5326 / GLBA",
        transferability: "full",
        note: "Both require 5-year minimum record retention. US BSA requires specific CTR/SAR records. NDPA RoPA satisfies documentation baseline.",
      },
    ],
    criticalGaps: [
      {
        id: "ng-us-1",
        gapName: "FinCEN MSB Registration & State MTLs",
        severity: "critical",
        sourceFramework: "NG_SEC_VASP",
        targetFramework: "NIST",
        description:
          "US requires federal FinCEN Money Services Business registration plus individual state Money Transmitter Licenses. No reciprocity with Nigerian SEC registration. Each state has separate application, bonding, and net worth requirements. NY BitLicense is a separate intensive process.",
        automatedAction:
          "Generate state-by-state MTL compliance matrix. Map bonding requirements. Create FinCEN registration package.",
        suggestedToolIds: ["regulatory-intel", "policies", "gap-analysis"],
      },
      {
        id: "ng-us-2",
        gapName: "SEC/CFTC Asset Classification",
        severity: "critical",
        sourceFramework: "NG_SEC_VASP",
        targetFramework: "NIST",
        description:
          "US requires classification of each digital asset as security (SEC) or commodity (CFTC) under the Howey Test and CLARITY Act. Nigerian SEC treats all virtual assets uniformly. Misclassification carries severe US enforcement risk.",
        automatedAction:
          "Trigger Asset Classification Engine. Map token taxonomy to SEC/CFTC categories. Generate Howey Test analysis per asset.",
        suggestedToolIds: ["gap-analysis", "policies", "regulatory-intel"],
      },
      {
        id: "ng-us-3",
        gapName: "US State Privacy Patchwork",
        severity: "high",
        sourceFramework: "NDPA",
        targetFramework: "CCPA",
        description:
          "NDPA is a single comprehensive national law. US has 15+ state privacy laws (CCPA, VCDPA, CPA, CTDPA) with different definitions, thresholds, and consumer rights. Multi-state compliance matrix required.",
        automatedAction:
          "Map operations to applicable state privacy laws. Generate multi-state compliance matrix with threshold analysis.",
        suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"],
      },
      {
        id: "ng-us-4",
        gapName: "OFAC Sanctions & Restricted Jurisdiction Screening",
        severity: "high",
        sourceFramework: "NG_SEC_VASP",
        targetFramework: "NIST",
        description:
          "US OFAC sanctions compliance is strict and not reciprocal with Nigerian screening. SDN list screening, secondary sanctions risk, and transaction blocking procedures must be implemented from scratch.",
        automatedAction:
          "Activate sanctions screening module. Configure OFAC SDN list integration. Generate compliance procedures.",
        suggestedToolIds: ["sanctions", "policies", "incidents"],
      },
    ],
    suggestedToolIds: [
      "regulatory-intel",
      "policies",
      "gap-analysis",
      "sanctions",
      "data-inventory",
      "cross-border-bridge",
    ],
    primaryFocusAreas: [
      "FinCEN/State MTL Registration",
      "SEC/CFTC Asset Classification",
      "Multi-State Privacy Compliance",
      "OFAC Sanctions Screening",
    ],
    estimatedWeeks: 20,
    complexity: "high",
  },
  {
    id: "za-eu",
    sourceRegion: "Africa",
    targetRegion: "EU",
    sourceCountryCodes: ["ZA"],
    targetCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    label: "South Africa (POPIA / FSCA) → EU (GDPR / MiCA)",
    description:
      "High-overlap privacy corridor. POPIA was modeled on GDPR, providing ~75% transferability on privacy controls. FSCA crypto regulation aligns with MiCA principles but lacks the granular CASP licensing structure.",
    overlapPercent: 75,
    sharedControls: [
      {
        controlName: "Information Officer / DPO",
        sourceRef: "POPIA §55-56",
        targetRef: "GDPR Art. 37-39",
        transferability: "full",
        note: "POPIA's Information Officer role maps directly to GDPR DPO. Registration with Information Regulator parallels EU supervisory authority notification. Same individual can hold both roles.",
      },
      {
        controlName: "Processing Conditions",
        sourceRef: "POPIA §8-12",
        targetRef: "GDPR Art. 5-6",
        transferability: "full",
        note: "POPIA's 8 conditions for lawful processing closely mirror GDPR's 6 lawful bases. Accountability, purpose limitation, and minimality principles align. Evidence ~90% reusable.",
      },
      {
        controlName: "Data Subject Rights",
        sourceRef: "POPIA §23-25",
        targetRef: "GDPR Art. 15-22",
        transferability: "partial",
        note: "Access, correction, deletion rights align closely. POPIA adds right to object to automated decision-making (§71) which maps to GDPR Art. 22. Minor procedural differences in timelines.",
      },
      {
        controlName: "Cross-Border Transfer Safeguards",
        sourceRef: "POPIA §72",
        targetRef: "GDPR Art. 46-49",
        transferability: "partial",
        note: "Both require adequate safeguards for international transfers. POPIA §72 adequacy assessment is less structured than GDPR adequacy decisions. Binding Corporate Rules concept applies in both.",
      },
      {
        controlName: "Security Safeguards",
        sourceRef: "POPIA §19",
        targetRef: "GDPR Art. 32",
        transferability: "full",
        note: "Both require appropriate technical and organizational measures. POPIA §19 language mirrors GDPR Art. 32. Risk-based approach to security implementation is identical.",
      },
      {
        controlName: "Breach Notification",
        sourceRef: "POPIA §22",
        targetRef: "GDPR Art. 33-34",
        transferability: "partial",
        note: "Both require notification 'as soon as reasonably possible.' POPIA doesn't specify 72-hour window like GDPR — add explicit 72-hour SLA for EU compliance.",
      },
    ],
    criticalGaps: [
      {
        id: "za-eu-1",
        gapName: "MiCA CASP Licensing",
        severity: "critical",
        sourceFramework: "ZA_FSCA",
        targetFramework: "MiCA",
        description:
          "FSCA Declaration 44 (2022) regulates crypto as financial product but doesn't require CASP-style licensing. MiCA mandates formal CASP authorization with governance arrangements, White Paper publication, and prudential requirements. Entire licensing package must be built.",
        automatedAction:
          "Generate MiCA CASP authorization package. Map FSCA Declaration 44 controls to MiCA equivalents. Create White Paper template.",
        suggestedToolIds: ["mica", "gap-analysis", "policies"],
      },
      {
        id: "za-eu-2",
        gapName: "DORA ICT Resilience Framework",
        severity: "critical",
        sourceFramework: "ZA_FSCA",
        targetFramework: "DORA",
        description:
          "South Africa lacks an equivalent to DORA's prescriptive ICT risk management framework. FSCA's operational resilience expectations are principles-based, not rules-based. TLPT, third-party ICT concentration risk, and digital operational resilience testing are not required under FSCA.",
        automatedAction:
          "Activate DORA compliance module. Generate ICT risk management framework. Schedule TLPT assessment.",
        suggestedToolIds: ["strategic-resilience", "vendor-mgmt", "rcsa"],
      },
      {
        id: "za-eu-3",
        gapName: "EU AI Act Classification",
        severity: "high",
        sourceFramework: "POPIA",
        targetFramework: "EU_AI_Act",
        description:
          "South Africa has no AI-specific regulation. POPIA §71 addresses automated decision-making but doesn't classify AI systems by risk. EU AI Act's 4-tier classification and conformity assessment requirements must be built from scratch.",
        automatedAction:
          "Deploy AI governance module. Classify all AI systems by EU risk tier. Generate conformity assessment documentation.",
        suggestedToolIds: ["ai-governance", "ai-verification", "policies"],
      },
    ],
    suggestedToolIds: [
      "mica",
      "gap-analysis",
      "policies",
      "strategic-resilience",
      "vendor-mgmt",
      "rcsa",
      "ai-governance",
      "ai-verification",
      "cross-border-bridge",
    ],
    primaryFocusAreas: [
      "MiCA CASP Authorization",
      "DORA Resilience Build-Out",
      "EU AI Act Classification",
      "72-Hour Breach SLA Addition",
    ],
    estimatedWeeks: 12,
    complexity: "medium",
  },
  {
    id: "za-us",
    sourceRegion: "Africa",
    targetRegion: "US",
    sourceCountryCodes: ["ZA"],
    targetCountryCodes: ["US"],
    label: "South Africa (POPIA / FSCA) → US (SEC / FinCEN)",
    description:
      "Moderate-overlap corridor. POPIA's GDPR-aligned privacy framework provides a strong baseline, but US sector-specific rules (GLBA, SEC, CFTC) and state-by-state licensing requirements create significant build requirements.",
    overlapPercent: 55,
    sharedControls: [
      {
        controlName: "Privacy Officer / Information Officer",
        sourceRef: "POPIA §55-56",
        targetRef: "GLBA Privacy Rule",
        transferability: "partial",
        note: "POPIA's mandatory Information Officer maps to GLBA's required privacy officer designation. Role scope differs — US adds SEC/CFTC regulatory liaison responsibilities.",
      },
      {
        controlName: "Security Safeguards",
        sourceRef: "POPIA §19",
        targetRef: "GLBA Safeguards Rule / NIST CSF",
        transferability: "full",
        note: "POPIA §19 security measures align with GLBA Safeguards Rule risk assessment methodology. NIST CSF framework exceeds both — implementing NIST satisfies POPIA and GLBA simultaneously.",
      },
      {
        controlName: "Record Retention",
        sourceRef: "POPIA §14 / FSCA",
        targetRef: "BSA §5326 / SEC Rule 17a-4",
        transferability: "partial",
        note: "POPIA requires retention only as long as necessary. US SEC Rule 17a-4 mandates 6-year retention for broker-dealers. BSA requires 5-year SAR/CTR retention. Longer US periods govern.",
      },
      {
        controlName: "Customer Due Diligence",
        sourceRef: "FICA §21",
        targetRef: "BSA CDD Rule",
        transferability: "partial",
        note: "South Africa's FICA (Financial Intelligence Centre Act) CDD requirements align with US BSA CDD Rule at ~65%. US requires beneficial ownership identification (CDD Final Rule) which FICA covers partially.",
      },
    ],
    criticalGaps: [
      {
        id: "za-us-1",
        gapName: "US Broker-Dealer / ATS Registration",
        severity: "critical",
        sourceFramework: "ZA_FSCA",
        targetFramework: "NIST",
        description:
          "FSCA authorization does not transfer to US. SEC requires separate broker-dealer registration or ATS notification (Form ATS-N). CFTC requires DCM/SEF registration for derivatives. Each carries capital, reporting, and examination requirements.",
        automatedAction:
          "Generate SEC/CFTC registration gap analysis. Map FSCA license scope to US equivalents. Create Form ATS-N preparation package.",
        suggestedToolIds: ["gap-analysis", "regulatory-intel", "policies"],
      },
      {
        id: "za-us-2",
        gapName: "State MTL Licensing Program",
        severity: "critical",
        sourceFramework: "ZA_FSCA",
        targetFramework: "NIST",
        description:
          "US requires state-by-state Money Transmitter Licenses in addition to FinCEN MSB registration. No reciprocity with FSCA. NMLS (Nationwide Multistate Licensing System) application process required. NY BitLicense is separate.",
        automatedAction:
          "Generate state MTL compliance matrix. Map surety bond and net worth requirements. Create NMLS application package.",
        suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"],
      },
      {
        id: "za-us-3",
        gapName: "OFAC Compliance Program",
        severity: "high",
        sourceFramework: "ZA_FSCA",
        targetFramework: "NIST",
        description:
          "South Africa's FIC sanctions screening differs from US OFAC requirements. SDN list screening, sectoral sanctions, and secondary sanctions risk assessment must be implemented. US enforcement is extraterritorial.",
        automatedAction:
          "Deploy OFAC screening module. Configure SDN list integration. Generate sanctions compliance procedures.",
        suggestedToolIds: ["sanctions", "policies", "incidents"],
      },
    ],
    suggestedToolIds: [
      "gap-analysis",
      "regulatory-intel",
      "policies",
      "sanctions",
      "cross-border-bridge",
    ],
    primaryFocusAreas: [
      "SEC/CFTC Registration",
      "State MTL Program",
      "OFAC Sanctions Compliance",
      "BSA Enhanced CDD",
    ],
    estimatedWeeks: 18,
    complexity: "high",
  },
  {
    id: "ke-eu",
    sourceRegion: "Africa",
    targetRegion: "EU",
    sourceCountryCodes: ["KE"],
    targetCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    label: "Kenya (DPA / VASP Act) → EU (GDPR / MiCA)",
    description:
      "Moderate-overlap corridor. Kenya DPA is GDPR-influenced (~65% aligned) but newer and less tested. Kenya VASP Act 2025 provides crypto framework but lacks MiCA's granular licensing structure.",
    overlapPercent: 60,
    sharedControls: [
      {
        controlName: "Data Protection Commissioner / DPO",
        sourceRef: "Kenya DPA §5 / §8",
        targetRef: "GDPR Art. 37-39",
        transferability: "partial",
        note: "Kenya DPA establishes ODPC (Office of Data Protection Commissioner). DPO role concept exists but not mandatory for all processors. Extend DPO appointment to cover GDPR scope.",
      },
      {
        controlName: "Data Protection Impact Assessment",
        sourceRef: "Kenya DPA §31",
        targetRef: "GDPR Art. 35",
        transferability: "full",
        note: "Kenya DPA §31 DPIA requirements closely mirror GDPR Art. 35 structure and methodology. GDPR DPIA templates and processes directly applicable.",
      },
      {
        controlName: "Consent Framework",
        sourceRef: "Kenya DPA §32-33",
        targetRef: "GDPR Art. 6-7",
        transferability: "partial",
        note: "Both use opt-in consent model. Kenya DPA consent requirements align with GDPR at ~80%. GDPR adds granular consent withdrawal mechanisms and consent records requirements.",
      },
      {
        controlName: "Breach Notification",
        sourceRef: "Kenya DPA §43",
        targetRef: "GDPR Art. 33-34",
        transferability: "partial",
        note: "Kenya DPA requires 72-hour notification to ODPC — aligns with GDPR Art. 33. Data subject notification requirements differ slightly in threshold and format.",
      },
    ],
    criticalGaps: [
      {
        id: "ke-eu-1",
        gapName: "MiCA CASP Authorization",
        severity: "critical",
        sourceFramework: "Kenya_DPA",
        targetFramework: "MiCA",
        description:
          "Kenya VASP Act 2025 requires CMA (Capital Markets Authority) registration but licensing scope is narrower than MiCA. MiCA CASP authorization requires White Paper, governance arrangements, prudential requirements (own funds), and market abuse prevention — none required under Kenya VASP Act.",
        automatedAction:
          "Generate MiCA CASP authorization package. Map Kenya CMA registration to MiCA equivalents. Create White Paper and governance documentation.",
        suggestedToolIds: ["mica", "gap-analysis", "policies"],
      },
      {
        id: "ke-eu-2",
        gapName: "DORA Digital Operational Resilience",
        severity: "critical",
        sourceFramework: "Kenya_DPA",
        targetFramework: "DORA",
        description:
          "Kenya has no equivalent to DORA's comprehensive ICT risk management framework. No TLPT requirements, no ICT third-party concentration risk limits, no mandatory incident classification taxonomy. Entire DORA compliance layer must be built.",
        automatedAction:
          "Activate DORA compliance module. Generate ICT risk management framework. Map third-party ICT dependencies.",
        suggestedToolIds: ["strategic-resilience", "vendor-mgmt", "rcsa"],
      },
      {
        id: "ke-eu-3",
        gapName: "Data Localization vs. GDPR Free Flow",
        severity: "high",
        sourceFramework: "Kenya_DPA",
        targetFramework: "GDPR",
        description:
          "Kenya DPA §48-50 impose data localization preferences with ODPC approval for cross-border transfers. GDPR's adequacy framework doesn't cover Kenya. Dual transfer mechanism (GDPR SCCs + Kenya ODPC approval) required for bidirectional data flows.",
        automatedAction:
          "Generate dual transfer impact assessment. Create SCC + ODPC approval documentation. Map data flows requiring dual authorization.",
        suggestedToolIds: ["cross-border-bridge", "data-sovereignty", "policies"],
      },
      {
        id: "ke-eu-4",
        gapName: "EU AI Act Classification",
        severity: "high",
        sourceFramework: "Kenya_DPA",
        targetFramework: "EU_AI_Act",
        description:
          "Kenya has no AI-specific legislation. EU AI Act requires risk classification, conformity assessment, and ongoing monitoring for high-risk AI systems. Entire AI governance framework must be built for EU operations.",
        automatedAction:
          "Deploy AI governance module. Classify AI systems by EU risk tier. Generate conformity documentation.",
        suggestedToolIds: ["ai-governance", "ai-verification", "policies"],
      },
    ],
    suggestedToolIds: [
      "mica",
      "gap-analysis",
      "policies",
      "strategic-resilience",
      "vendor-mgmt",
      "cross-border-bridge",
      "data-sovereignty",
      "ai-governance",
    ],
    primaryFocusAreas: [
      "MiCA CASP Licensing",
      "DORA Resilience Framework",
      "Dual Transfer Mechanisms",
      "EU AI Act Classification",
    ],
    estimatedWeeks: 14,
    complexity: "high",
  },
  {
    id: "mu-eu",
    sourceRegion: "Africa",
    targetRegion: "EU",
    sourceCountryCodes: ["MU"],
    targetCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    label: "Mauritius (VAITOS / DPA) → EU (MiCA / GDPR)",
    description:
      "Highest-overlap Africa-EU corridor. Mauritius has GDPR adequacy status and VAITOS is MiCA-aligned by design, making it the optimal bridge jurisdiction for African firms targeting the EU.",
    overlapPercent: 82,
    sharedControls: [
      {
        controlName: "Data Protection Framework",
        sourceRef: "MU DPA 2017 §3-28",
        targetRef: "GDPR Art. 5-11",
        transferability: "full",
        note: "Mauritius DPA 2017 was designed for GDPR adequacy. Processing principles, lawful bases, and data subject rights are structurally identical. Evidence fully reusable.",
      },
      {
        controlName: "VASP Licensing",
        sourceRef: "VAITOS §6-12",
        targetRef: "MiCA Art. 59-62",
        transferability: "partial",
        note: "VAITOS Class M/R licenses map to MiCA CASP categories. Governance, capital, and operational requirements align at ~75%. MiCA adds White Paper and market abuse prevention.",
      },
      {
        controlName: "AML/CFT Framework",
        sourceRef: "FIAMLA 2002 / VAITOS §15",
        targetRef: "AMLD6 / MiCA Art. 68",
        transferability: "full",
        note: "Mauritius FIAMLA and VAITOS AML requirements are FATF-compliant and map cleanly to EU AMLD6. Travel Rule compliance already implemented under VAITOS.",
      },
      {
        controlName: "Cross-Border Data Transfers",
        sourceRef: "MU DPA §36",
        targetRef: "GDPR Art. 45",
        transferability: "full",
        note: "Mauritius has EU GDPR adequacy status. Data flows between MU and EU require no SCCs or additional safeguards — strongest transfer mechanism available.",
      },
      {
        controlName: "Breach Notification",
        sourceRef: "MU DPA §29",
        targetRef: "GDPR Art. 33-34",
        transferability: "full",
        note: "Mauritius DPA breach notification aligned with GDPR 72-hour requirement. Same threshold, same procedure. Fully transferable.",
      },
    ],
    criticalGaps: [
      {
        id: "mu-eu-1",
        gapName: "MiCA White Paper & Market Abuse",
        severity: "high",
        sourceFramework: "MU_VAITOS",
        targetFramework: "MiCA",
        description:
          "VAITOS doesn't require a standardized crypto-asset White Paper or market abuse surveillance system. MiCA Art. 6 (White Paper) and Art. 91 (market manipulation detection) must be implemented. Governance and prudential requirements may need enhancement.",
        automatedAction:
          "Generate MiCA White Paper template. Deploy market abuse surveillance module. Enhance governance documentation.",
        suggestedToolIds: ["mica", "policies", "gap-analysis"],
      },
      {
        id: "mu-eu-2",
        gapName: "DORA ICT Resilience",
        severity: "high",
        sourceFramework: "MU_VAITOS",
        targetFramework: "DORA",
        description:
          "Mauritius FSC requires operational resilience but lacks DORA's prescriptive ICT risk framework. TLPT, digital operational resilience testing, and ICT third-party concentration risk assessment are not mandated.",
        automatedAction:
          "Build DORA ICT risk management framework. Schedule TLPT. Map third-party ICT concentration.",
        suggestedToolIds: ["strategic-resilience", "vendor-mgmt", "rcsa"],
      },
    ],
    suggestedToolIds: [
      "mica",
      "policies",
      "gap-analysis",
      "strategic-resilience",
      "vendor-mgmt",
      "rcsa",
      "cross-border-bridge",
    ],
    primaryFocusAreas: [
      "MiCA White Paper Compliance",
      "Market Abuse Surveillance",
      "DORA ICT Framework",
      "Enhanced Prudential Requirements",
    ],
    estimatedWeeks: 8,
    complexity: "low",
  },
  {
    id: "mu-us",
    sourceRegion: "Africa",
    targetRegion: "US",
    sourceCountryCodes: ["MU"],
    targetCountryCodes: ["US"],
    label: "Mauritius (VAITOS / DPA) → US (FinCEN / SEC)",
    description:
      "Strategic bridge corridor. Mauritius' well-regulated VAITOS framework provides strong institutional credibility for US market entry, but FinCEN MSB registration and SEC/CFTC classification requirements still apply fully.",
    overlapPercent: 50,
    sharedControls: [
      {
        controlName: "AML/CFT Program",
        sourceRef: "FIAMLA 2002 / VAITOS §15",
        targetRef: "31 CFR 1022.210 (BSA)",
        transferability: "partial",
        note: "Both follow FATF Recommendations. Mauritius FIAMLA AML program covers ~70% of BSA requirements. Gap: US CTR thresholds ($10K), SAR filing specifics, and FinCEN registration process.",
      },
      {
        controlName: "Travel Rule Compliance",
        sourceRef: "VAITOS §16",
        targetRef: "FinCEN Travel Rule (31 CFR 1010.410)",
        transferability: "partial",
        note: "Both implement FATF Travel Rule. VAITOS uses FATF R.16 threshold (USD 1,000). US threshold is $3,000. Messaging protocols may differ.",
      },
      {
        controlName: "Customer Due Diligence",
        sourceRef: "FIAMLA §17-18",
        targetRef: "BSA CDD Rule",
        transferability: "partial",
        note: "Mauritius CDD under FIAMLA aligns with US BSA CDD at ~65%. US beneficial ownership requirements (CDD Final Rule) add identification of 25%+ owners.",
      },
    ],
    criticalGaps: [
      {
        id: "mu-us-1",
        gapName: "FinCEN MSB Registration + State MTLs",
        severity: "critical",
        sourceFramework: "MU_VAITOS",
        targetFramework: "NIST",
        description:
          "VAITOS license provides no reciprocity with US licensing. Federal FinCEN MSB registration required plus state-by-state Money Transmitter Licenses. NY BitLicense separate. Each state has bonding, net worth, and examination requirements.",
        automatedAction:
          "Generate FinCEN MSB registration package. Create state MTL compliance matrix. Map bonding requirements.",
        suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"],
      },
      {
        id: "mu-us-2",
        gapName: "SEC/CFTC Digital Asset Classification",
        severity: "critical",
        sourceFramework: "MU_VAITOS",
        targetFramework: "NIST",
        description:
          "US requires each digital asset to be classified as security (SEC) or commodity (CFTC). VAITOS treats virtual assets as a single category. Howey Test analysis required per asset. CLARITY Act provisions may apply.",
        automatedAction:
          "Deploy asset classification engine. Run Howey Test analysis per token. Generate SEC/CFTC filing requirements.",
        suggestedToolIds: ["gap-analysis", "regulatory-intel", "policies"],
      },
      {
        id: "mu-us-3",
        gapName: "OFAC Sanctions Compliance",
        severity: "high",
        sourceFramework: "MU_VAITOS",
        targetFramework: "NIST",
        description:
          "US OFAC sanctions program is more extensive than Mauritius sanctions regime. SDN list screening, sectoral sanctions, and secondary sanctions risk must be implemented. Extraterritorial enforcement applies.",
        automatedAction:
          "Deploy OFAC screening module. Configure SDN list integration. Generate sanctions compliance program.",
        suggestedToolIds: ["sanctions", "policies", "incidents"],
      },
    ],
    suggestedToolIds: [
      "regulatory-intel",
      "gap-analysis",
      "policies",
      "sanctions",
      "cross-border-bridge",
    ],
    primaryFocusAreas: [
      "FinCEN/State MTL Registration",
      "SEC/CFTC Asset Classification",
      "OFAC Sanctions Program",
      "US-Specific BSA Enhancements",
    ],
    estimatedWeeks: 16,
    complexity: "high",
  },
  {
    id: "rw-eu",
    sourceRegion: "Africa",
    targetRegion: "EU",
    sourceCountryCodes: ["RW"],
    targetCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    label: "Rwanda (KIFC) → EU (MiCA / GDPR)",
    description:
      "Emerging corridor via Kigali International Financial Centre. Rwanda's Data Protection Law (2021) is GDPR-influenced. KIFC regulatory sandbox provides innovation-friendly framework but requires full MiCA build-out for EU entry.",
    overlapPercent: 55,
    sharedControls: [
      {
        controlName: "Data Protection Principles",
        sourceRef: "RW DPL 2021 §4-7",
        targetRef: "GDPR Art. 5",
        transferability: "partial",
        note: "Rwanda DPL processing principles modeled on GDPR. Purpose limitation, data minimization, and accuracy align. Some principles are less granular than GDPR requirements.",
      },
      {
        controlName: "Consent Framework",
        sourceRef: "RW DPL 2021 §9-11",
        targetRef: "GDPR Art. 6-7",
        transferability: "partial",
        note: "Rwanda DPL consent requirements align with GDPR opt-in model at ~70%. GDPR adds granular consent withdrawal, consent records, and children's consent provisions.",
      },
      {
        controlName: "Security Measures",
        sourceRef: "RW DPL 2021 §24",
        targetRef: "GDPR Art. 32",
        transferability: "partial",
        note: "Both require appropriate security measures. Rwanda DPL is less prescriptive than GDPR Art. 32 but principles align. Enhance documentation for GDPR compliance.",
      },
    ],
    criticalGaps: [
      {
        id: "rw-eu-1",
        gapName: "MiCA Full Licensing",
        severity: "critical",
        sourceFramework: "Kenya_DPA",
        targetFramework: "MiCA",
        description:
          "Rwanda's KIFC sandbox provides innovation framework but has no MiCA-equivalent CASP licensing. Full MiCA authorization package (White Paper, governance, prudential requirements, market abuse surveillance) must be built from scratch.",
        automatedAction:
          "Generate complete MiCA CASP authorization package. Build governance and prudential documentation.",
        suggestedToolIds: ["mica", "gap-analysis", "policies"],
      },
      {
        id: "rw-eu-2",
        gapName: "GDPR Adequacy Gap",
        severity: "critical",
        sourceFramework: "Kenya_DPA",
        targetFramework: "GDPR",
        description:
          "Rwanda does not have EU GDPR adequacy status. All data transfers require SCCs or BCRs. Transfer Impact Assessment (TIA) mandatory. This adds significant contractual overhead compared to Mauritius (which has adequacy).",
        automatedAction:
          "Generate SCC documentation. Create Transfer Impact Assessment templates. Map data flows requiring SCCs.",
        suggestedToolIds: ["cross-border-bridge", "data-sovereignty", "policies"],
      },
      {
        id: "rw-eu-3",
        gapName: "DORA ICT Framework",
        severity: "high",
        sourceFramework: "Kenya_DPA",
        targetFramework: "DORA",
        description:
          "Rwanda lacks DORA-equivalent ICT resilience requirements. KIFC operational resilience expectations are principles-based. Full DORA compliance build required.",
        automatedAction:
          "Build DORA ICT risk management framework. Deploy resilience testing program.",
        suggestedToolIds: ["strategic-resilience", "vendor-mgmt", "rcsa"],
      },
    ],
    suggestedToolIds: [
      "mica",
      "gap-analysis",
      "policies",
      "cross-border-bridge",
      "data-sovereignty",
      "strategic-resilience",
    ],
    primaryFocusAreas: [
      "MiCA Full Authorization",
      "GDPR SCC/TIA Build",
      "DORA Resilience Framework",
      "KIFC Sandbox Graduation",
    ],
    estimatedWeeks: 16,
    complexity: "high",
  },
  {
    id: "eu-us",
    sourceRegion: "EU",
    targetRegion: "US",
    sourceCountryCodes: ["DE", "FR", "IE", "NL", "LU"],
    targetCountryCodes: ["US"],
    label: "EU (MiCA / GDPR) → US (SEC / FinCEN / State)",
    description:
      "Transatlantic corridor. EU MiCA-licensed firms entering the US face an entirely different regulatory paradigm: federal/state split jurisdiction, SEC/CFTC asset classification, and 50-state privacy patchwork.",
    overlapPercent: 55,
    sharedControls: [
      {
        controlName: "AML/CFT Program",
        sourceRef: "AMLD6 / MiCA Art. 68",
        targetRef: "31 CFR 1022.210 (BSA)",
        transferability: "partial",
        note: "EU AMLD6 AML programs built on FATF Recommendations align with BSA at ~75%. Gap: US CTR reporting ($10K threshold), SAR filing procedures, and FinCEN-specific registration.",
      },
      {
        controlName: "Encryption & Security",
        sourceRef: "DORA Art. 9 / GDPR Art. 32",
        targetRef: "NIST SP 800-175B",
        transferability: "full",
        note: "DORA and GDPR encryption requirements are met or exceeded by NIST guidance. AES-256, TLS 1.3, FIPS 140-2 validated modules satisfy all three frameworks.",
      },
      {
        controlName: "Incident Response",
        sourceRef: "DORA Art. 17 / GDPR Art. 33",
        targetRef: "NIST SP 800-61r2",
        transferability: "partial",
        note: "EU incident response frameworks are more prescriptive than US. Adapt existing EU IRP to add US-specific SEC reporting, FinCEN SAR filing, and state breach notification requirements.",
      },
      {
        controlName: "Governance Framework",
        sourceRef: "MiCA Art. 62-63",
        targetRef: "SEC/CFTC Governance",
        transferability: "partial",
        note: "MiCA governance arrangements provide strong baseline. US requires additional board-level compliance committee, SEC reporting officer, and CFTC-specific compliance procedures.",
      },
    ],
    criticalGaps: [
      {
        id: "eu-us-1",
        gapName: "Federal/State Dual Licensing",
        severity: "critical",
        sourceFramework: "MiCA",
        targetFramework: "NIST",
        description:
          "MiCA provides single EU passport. US has no equivalent — requires FinCEN MSB + individual state MTLs + potential SEC broker-dealer or CFTC registration depending on asset types. Fundamentally different licensing architecture.",
        automatedAction:
          "Generate US licensing roadmap. Map MiCA CASP scope to required US federal and state licenses.",
        suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"],
      },
      {
        id: "eu-us-2",
        gapName: "Asset-by-Asset SEC/CFTC Classification",
        severity: "critical",
        sourceFramework: "MiCA",
        targetFramework: "NIST",
        description:
          "MiCA classifies crypto-assets into three categories (ART, EMT, other). US requires individual Howey Test analysis for each token to determine if it's a security (SEC) or commodity (CFTC). No category-based approach.",
        automatedAction:
          "Deploy Howey Test analysis engine. Map MiCA asset categories to SEC/CFTC classification per token.",
        suggestedToolIds: ["gap-analysis", "regulatory-intel", "policies"],
      },
      {
        id: "eu-us-3",
        gapName: "State Privacy Law Compliance",
        severity: "high",
        sourceFramework: "GDPR",
        targetFramework: "CCPA",
        description:
          "GDPR is comprehensive and uniform. US has 15+ state privacy laws with different definitions, thresholds, and exemptions. GDPR compliance covers ~60% of state law requirements but each state has unique provisions requiring individual compliance mapping.",
        automatedAction:
          "Generate multi-state privacy compliance matrix. Map GDPR controls to individual state law requirements.",
        suggestedToolIds: ["regulatory-intel", "gap-analysis", "policies"],
      },
    ],
    suggestedToolIds: [
      "regulatory-intel",
      "gap-analysis",
      "policies",
      "sanctions",
      "cross-border-bridge",
    ],
    primaryFocusAreas: [
      "US Licensing Architecture",
      "Per-Token Asset Classification",
      "Multi-State Privacy Mapping",
      "FinCEN/SEC Reporting",
    ],
    estimatedWeeks: 18,
    complexity: "high",
  },
];

export function getBridgeStrategy(source: Region, target: Region): RegulatoryCorridor | null {
  return (
    BRIDGE_CORRIDORS.find(
      (c) =>
        (c.sourceRegion === source && c.targetRegion === target) ||
        (c.sourceRegion === target && c.targetRegion === source),
    ) || null
  );
}

export function getBridgeStrategyByCountries(
  sourceCode: string,
  targetCode: string,
): RegulatoryCorridor | null {
  return (
    BRIDGE_CORRIDORS.find(
      (c) =>
        (c.sourceCountryCodes.includes(sourceCode) && c.targetCountryCodes.includes(targetCode)) ||
        (c.sourceCountryCodes.includes(targetCode) && c.targetCountryCodes.includes(sourceCode)),
    ) || null
  );
}
