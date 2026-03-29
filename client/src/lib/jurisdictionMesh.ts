/**
 * Client-side Jurisdiction Mesh library
 *
 * Provides the US-EU-Africa topology data, pathway recommendations,
 * and display utilities for the Global Market Access UI.
 */

// ---------------------------------------------------------------------------
// Types (mirrored from server for client use)
// ---------------------------------------------------------------------------

export type JurisdictionRegion = 'us' | 'eu' | 'africa' | 'global';
export type EdgeStrength = 'direct' | 'strong' | 'moderate' | 'nascent';
export type BridgeRole = 'primary_bridge' | 'secondary_bridge' | 'us_gateway' | 'none';

export interface JurisdictionDisplay {
  id: string;
  name: string;
  shortName: string;
  flag: string;
  region: JurisdictionRegion;
  bridgeRole: BridgeRole;
  euRelationshipType: string;
  euRelationshipNote: string;
  gdprAdequacy: boolean;
  fatfStatus: 'compliant' | 'grey' | 'black';
  strategicValue: string;
  frameworks: string[];
  color: string; // for topology visualization
}

export interface PathwaySummary {
  id: string;
  name: string;
  originRegion: JurisdictionRegion;
  targetMarket: string;
  bridgeJurisdictions: string[];
  totalEstimatedWeeks: number;
  complexity: 'low' | 'medium' | 'high';
  description: string;
  rationale: string;
  valueForOriginFirm: string;
  valueForBridgeFirm?: string;
  valueForTargetMarket: string;
  valueForHalogate: string;
  stepCount: number;
}

export interface MeshEdgeDisplay {
  id: string;
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  edgeType: string;
  strength: EdgeStrength;
  direction: 'unidirectional' | 'bidirectional';
  legalBasis: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Jurisdiction Display Data
// ---------------------------------------------------------------------------

export const JURISDICTION_DISPLAY: JurisdictionDisplay[] = [
  {
    id: 'US',
    name: 'United States',
    shortName: 'US',
    flag: '🇺🇸',
    region: 'us',
    bridgeRole: 'us_gateway',
    euRelationshipType: 'MoU',
    euRelationshipNote: 'SEC-ESMA supervisory MoU. No MiCA equivalence decision. US firms need EU entity or African bridge for EU market access.',
    gdprAdequacy: false,
    fatfStatus: 'compliant',
    strategicValue: 'Largest capital markets. Wants EU distribution via MiCA. EU CASPs want US marketing reach.',
    frameworks: ['US-SEC', 'US-FINCEN', 'US-CFTC', 'US-GENIUS', 'NY-BITLICENSE'],
    color: '#3B82F6', // blue
  },
  {
    id: 'EU',
    name: 'European Union',
    shortName: 'EU',
    flag: '🇪🇺',
    region: 'eu',
    bridgeRole: 'none',
    euRelationshipType: 'Home',
    euRelationshipNote: 'MiCA CASP authorisation passports across all 27 EU member states.',
    gdprAdequacy: true,
    fatfStatus: 'compliant',
    strategicValue: 'MiCA is the universal connector. EU-licensed CASPs can passport across 27 states. Target market for US and African firms.',
    frameworks: ['MiCA', 'DORA', 'GDPR'],
    color: '#8B5CF6', // purple
  },
  {
    id: 'MU',
    name: 'Mauritius',
    shortName: 'Mauritius',
    flag: '🇲🇺',
    region: 'africa',
    bridgeRole: 'primary_bridge',
    euRelationshipType: 'GDPR Adequacy + MoU',
    euRelationshipNote: 'EU GDPR adequacy decision in force. FSC bilateral MoU with EU NCAs (AMF, BaFin, MFSA). Pursuing formal ESMA equivalence.',
    gdprAdequacy: true,
    fatfStatus: 'compliant',
    strategicValue: 'PRIMARY BRIDGE: GDPR adequacy + VAITOS aligned with MiCA + IOSCO + English common law. Best path for US firms to EU.',
    frameworks: ['MU-VAITOS', 'AML-KYC', 'TravelRule', 'GDPR'],
    color: '#10B981', // emerald
  },
  {
    id: 'ZA',
    name: 'South Africa',
    shortName: 'South Africa',
    flag: '🇿🇦',
    region: 'africa',
    bridgeRole: 'primary_bridge',
    euRelationshipType: 'MoU (G20/FSB)',
    euRelationshipNote: 'FSCA engaged with ESMA. G20 + FSB membership provides institutional credibility. POPIA aligns with GDPR (SCCs required).',
    gdprAdequacy: false,
    fatfStatus: 'compliant',
    strategicValue: 'Africa\'s most developed market. G20/FSB credibility with EU institutions. FATF grey list removed February 2025 — banking relationships restoring. Best for institutional-grade operators.',
    frameworks: ['ZA-FSCA', 'ZA-POPIA', 'AML-KYC', 'TravelRule'],
    color: '#F59E0B', // amber
  },
  {
    id: 'KE',
    name: 'Kenya',
    shortName: 'Kenya',
    flag: '🇰🇪',
    region: 'africa',
    bridgeRole: 'secondary_bridge',
    euRelationshipType: 'MoU',
    euRelationshipNote: 'CMA has MoUs with EU regulators. Kenya DPA 2019 mirrors GDPR. VASP Act 2025 dual-regulator mirrors EU approach.',
    gdprAdequacy: false,
    fatfStatus: 'compliant',
    strategicValue: 'East Africa fintech hub. Dual-regulator VASP model mirrors EU. Growing US institutional interest.',
    frameworks: ['KE-VASP', 'KE-DPA', 'AML-KYC'],
    color: '#EF4444', // red
  },
  {
    id: 'NG',
    name: 'Nigeria',
    shortName: 'Nigeria',
    flag: '🇳🇬',
    region: 'africa',
    bridgeRole: 'secondary_bridge',
    euRelationshipType: 'MoU (IOSCO)',
    euRelationshipNote: 'SEC Nigeria is IOSCO member. NDPA 2023 is GDPR-equivalent. Largest African economy.',
    gdprAdequacy: false,
    fatfStatus: 'grey',
    strategicValue: 'Africa\'s largest economy. SEC VASP licensing. NDPA GDPR-alignment. Major US diaspora investment flows. FATF grey list (Jun 2023) — remediation in progress; expected review 2026.',
    frameworks: ['NG-SEC-VASP', 'NG-NDPA', 'AML-KYC'],
    color: '#06B6D4', // cyan
  },
];

// ---------------------------------------------------------------------------
// Pathway Summaries
// ---------------------------------------------------------------------------

export const PATHWAY_SUMMARIES: PathwaySummary[] = [
  {
    id: 'US-EU-MAURITIUS-BRIDGE',
    name: 'US → EU via Mauritius',
    originRegion: 'us',
    targetMarket: 'EU (27 member states)',
    bridgeJurisdictions: ['MU'],
    totalEstimatedWeeks: 48,
    complexity: 'medium',
    description: 'Partner with or establish a Mauritius FSC-licensed VASP, then apply for MiCA Article 60 third-country EU recognition.',
    rationale: 'Mauritius GDPR adequacy + VAITOS-MiCA alignment + IOSCO membership = fastest, most credible Africa→EU path for US firms.',
    valueForOriginFirm: 'EU market presence without building EU subsidiary. Lower cost, faster than direct MiCA authorisation.',
    valueForBridgeFirm: 'US technology partner + US distribution network + higher AUM.',
    valueForTargetMarket: 'EU institutional clients gain US-grade technology with MiCA-compliant protection.',
    valueForHalogate: 'Manages US (FinCEN/SEC) + Mauritius (VAITOS) + EU (MiCA/DORA/GDPR) compliance in one platform.',
    stepCount: 5,
  },
  {
    id: 'US-EU-SOUTH-AFRICA-BRIDGE',
    name: 'US → EU via South Africa',
    originRegion: 'us',
    targetMarket: 'EU (institutional clients)',
    bridgeJurisdictions: ['ZA'],
    totalEstimatedWeeks: 48,
    complexity: 'high',
    description: 'Partner with South Africa FSCA-licensed CASP to access EU institutional markets under MiCA Article 60, leveraging G20/FSB standing.',
    rationale: 'South Africa G20/FSB membership provides institutional credibility with EU regulators. Best for institutional-grade operators.',
    valueForOriginFirm: 'EU institutional market access via G20-recognised African partner.',
    valueForBridgeFirm: 'US technology partner + international standing + access to Halogate network.',
    valueForTargetMarket: 'EU institutional investors gain African market liquidity and US technology.',
    valueForHalogate: 'Manages US + SA (FSCA/POPIA/FIC) + EU (MiCA/GDPR) compliance.',
    stepCount: 4,
  },
  {
    id: 'EU-US-MARKETING',
    name: 'EU CASP → US Market',
    originRegion: 'eu',
    targetMarket: 'US (institutional first)',
    bridgeJurisdictions: [],
    totalEstimatedWeeks: 8,
    complexity: 'low',
    description: 'MiCA-authorised EU CASP gains US institutional visibility through Halogate network + FinCEN MSB registration + Regulation S programme.',
    rationale: 'EU MiCA credibility is increasingly valued by US institutional investors. FinCEN MSB enables compliant US onboarding.',
    valueForOriginFirm: 'US market visibility and institutional distribution without full SEC broker-dealer registration.',
    valueForTargetMarket: 'US institutional investors access MiCA-compliant EU crypto services.',
    valueForHalogate: 'Connects EU MiCA CASPs with US institutional investors and African bridge partners.',
    stepCount: 4,
  },
  {
    id: 'AFRICA-US-NOTORIETY',
    name: 'Africa → US Visibility',
    originRegion: 'africa',
    targetMarket: 'US (institutional + bridge partner enquiries)',
    bridgeJurisdictions: [],
    totalEstimatedWeeks: 23,
    complexity: 'medium',
    description: 'African VASP achieves MiCA-alignment certification via Halogate, then lists as a verified EU-bridge partner available to US firms.',
    rationale: 'US firms actively seek pre-vetted African bridge partners. African VASPs with Halogate MiCA-alignment badge command partnership premiums.',
    valueForOriginFirm: 'US institutional recognition + premium valuations as EU licensing bridge + partnership enquiries.',
    valueForTargetMarket: 'US firms gain pre-vetted, compliance-verified African bridge partners.',
    valueForHalogate: 'Revenue from both sides: African VASP compliance management + US firm compliance management.',
    stepCount: 4,
  },
];

// ---------------------------------------------------------------------------
// Mesh Edge Summaries (for topology visualization)
// ---------------------------------------------------------------------------

export const MESH_EDGES: MeshEdgeDisplay[] = [
  {
    id: 'MU-EU-GDPR',
    fromId: 'MU',
    toId: 'EU',
    fromName: 'Mauritius',
    toName: 'EU',
    edgeType: 'GDPR Adequacy',
    strength: 'direct',
    direction: 'bidirectional',
    legalBasis: 'EU Commission Adequacy Decision (2018, confirmed 2023)',
    notes: 'Free EU↔Mauritius data flows. No SCCs required.',
  },
  {
    id: 'MU-EU-MICA',
    fromId: 'MU',
    toId: 'EU',
    fromName: 'Mauritius',
    toName: 'EU',
    edgeType: 'MiCA Equivalence (pending)',
    strength: 'strong',
    direction: 'unidirectional',
    legalBasis: 'VAITOS Act 2021 + MiCA Article 60 third-country pathway',
    notes: 'VAITOS controls align with MiCA. Formal ESMA equivalence negotiations advanced as of Q1 2026 — formal decision expected H2 2026.',
  },
  {
    id: 'ZA-EU-FSB',
    fromId: 'ZA',
    toId: 'EU',
    fromName: 'South Africa',
    toName: 'EU',
    edgeType: 'MoU (G20/FSB/IOSCO)',
    strength: 'moderate',
    direction: 'bidirectional',
    legalBasis: 'FSCA-ESMA engagement + G20/FSB membership',
    notes: 'G20 standing provides institutional credibility. Removed from FATF grey list February 2025 — friction points resolving through 2026.',
  },
  {
    id: 'US-EU-DIRECT',
    fromId: 'US',
    toId: 'EU',
    fromName: 'US',
    toName: 'EU',
    edgeType: 'MiCA Direct (hard path)',
    strength: 'nascent',
    direction: 'unidirectional',
    legalBasis: 'MiCA Articles 59-61 (requires EU legal entity)',
    notes: '12-24 month process. EU entity required. High barrier.',
  },
  {
    id: 'US-MU-BRIDGE',
    fromId: 'US',
    toId: 'MU',
    fromName: 'US',
    toName: 'Mauritius',
    edgeType: 'Bridge Partnership',
    strength: 'strong',
    direction: 'unidirectional',
    legalBasis: 'IOSCO MMoU + US-Mauritius BIT + commercial partnership',
    notes: 'US firm provides tech/liquidity; Mauritius entity holds regulatory licence.',
  },
  {
    id: 'EU-US-REGS',
    fromId: 'EU',
    toId: 'US',
    fromName: 'EU',
    toName: 'US',
    edgeType: 'Reg S + FinCEN MSB',
    strength: 'moderate',
    direction: 'unidirectional',
    legalBasis: 'SEC Regulation S + FinCEN MSB (31 CFR 1022)',
    notes: 'EU CASPs can serve US institutional clients + FinCEN MSB for US customer funds.',
  },
];

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

export function getJurisdictionDisplay(id: string): JurisdictionDisplay | undefined {
  return JURISDICTION_DISPLAY.find(j => j.id === id);
}

export function getPrimaryBridgeJurisdictions(): JurisdictionDisplay[] {
  return JURISDICTION_DISPLAY.filter(j => j.bridgeRole === 'primary_bridge');
}

export function getPathwaysByOrigin(region: JurisdictionRegion): PathwaySummary[] {
  return PATHWAY_SUMMARIES.filter(p => p.originRegion === region);
}

export function getPathwayById(id: string): PathwaySummary | undefined {
  return PATHWAY_SUMMARIES.find(p => p.id === id);
}

export function getEdgesForJurisdiction(jurisdictionId: string): MeshEdgeDisplay[] {
  return MESH_EDGES.filter(e => e.fromId === jurisdictionId || e.toId === jurisdictionId);
}

export function getComplexityColor(complexity: 'low' | 'medium' | 'high'): string {
  return { low: 'green', medium: 'yellow', high: 'red' }[complexity];
}

export function getStrengthColor(strength: EdgeStrength): string {
  return {
    direct: '#10B981',
    strong: '#3B82F6',
    moderate: '#F59E0B',
    nascent: '#9CA3AF',
  }[strength];
}

export function getRegionLabel(region: JurisdictionRegion): string {
  return {
    us: 'United States',
    eu: 'European Union',
    africa: 'Africa',
    global: 'Global',
  }[region];
}

/** The three-way mesh value proposition */
export const MESH_VALUE_PROPOSITION = {
  us: {
    headline: 'US → EU Market Access',
    description: 'Access EU markets via African bridge jurisdictions (Mauritius, South Africa) without building an EU subsidiary. MiCA Article 60 third-country registration through a Mauritius FSC-licensed partner.',
    callToAction: 'Find Your EU Bridge',
  },
  eu: {
    headline: 'EU → US Distribution',
    description: 'MiCA-authorised CASPs gain US institutional market visibility through Halogate\'s network. FinCEN MSB registration handled in one platform alongside your MiCA compliance.',
    callToAction: 'Access US Markets',
  },
  africa: {
    headline: 'Africa → Global Recognition',
    description: 'African VASPs with Halogate\'s MiCA-alignment certification become sought-after EU bridge partners for US firms, commanding higher valuations and attracting international capital.',
    callToAction: 'Get MiCA-Aligned',
  },
  halogate: {
    headline: 'One Platform, Three Markets',
    description: 'Halogate is the only compliance platform purpose-built for the US-EU-Africa triangle. Manage FinCEN, MiCA, DORA, GDPR, VAITOS, and African VASP frameworks in a single dashboard.',
    callToAction: 'Start Global Compliance',
  },
};
