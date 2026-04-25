/**
 * Client-side Jurisdiction Mesh library
 *
 * Provides the US-EU-Africa topology data, pathway recommendations,
 * and display utilities for the Global Market Access UI.
 */

// ---------------------------------------------------------------------------
// Types (mirrored from server for client use)
// ---------------------------------------------------------------------------

export type JurisdictionRegion = "us" | "eu" | "africa" | "global";
export type EdgeStrength = "direct" | "strong" | "moderate" | "nascent";
export type BridgeRole = "primary_bridge" | "secondary_bridge" | "us_gateway" | "none";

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
  fatfStatus: "compliant" | "grey" | "black";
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
  complexity: "low" | "medium" | "high";
  description: string;
  rationale: string;
  valueForOriginFirm: string;
  valueForBridgeFirm?: string;
  valueForTargetMarket: string;
  valueForGriot: string;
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
  direction: "unidirectional" | "bidirectional";
  legalBasis: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Jurisdiction Display Data
// ---------------------------------------------------------------------------

export const JURISDICTION_DISPLAY: JurisdictionDisplay[] = [
  {
    id: "US",
    name: "United States",
    shortName: "US",
    flag: "🇺🇸",
    region: "us",
    bridgeRole: "us_gateway",
    euRelationshipType: "MoU",
    euRelationshipNote:
      "SEC-ESMA supervisory MoU. No MiCA equivalence decision. US firms need EU entity or African bridge for EU market access.",
    gdprAdequacy: false,
    fatfStatus: "compliant",
    strategicValue:
      "Largest capital markets. Wants EU distribution via MiCA. EU CASPs want US marketing reach. GENIUS Act (2025) establishing federal stablecoin framework.",
    frameworks: ["US-SEC", "US-FINCEN", "US-CFTC", "US-GENIUS", "NY-BITLICENSE"],
    color: "#3B82F6",
  },
  {
    id: "EU",
    name: "European Union",
    shortName: "EU",
    flag: "🇪🇺",
    region: "eu",
    bridgeRole: "none",
    euRelationshipType: "Home",
    euRelationshipNote:
      "MiCA fully in force (Dec 2024). 130+ CASP authorisations issued across 27 member states. DORA operational resilience deadline March 2026. EU AI Act phased enforcement through August 2026.",
    gdprAdequacy: true,
    fatfStatus: "compliant",
    strategicValue:
      "MiCA is the universal connector. 130+ CASPs licensed. DORA ICT resilience mandatory for financial entities from March 2026. EU AI Act enforcement begins August 2026. Target market for US and African firms.",
    frameworks: ["MiCA", "DORA", "GDPR", "EU-AI-Act"],
    color: "#8B5CF6",
  },
  {
    id: "MU",
    name: "Mauritius",
    shortName: "Mauritius",
    flag: "🇲🇺",
    region: "africa",
    bridgeRole: "primary_bridge",
    euRelationshipType: "GDPR Adequacy + MoU",
    euRelationshipNote:
      "EU GDPR adequacy decision in force. FSC bilateral MoU with EU NCAs (AMF, BaFin, MFSA). ESMA equivalence negotiations advanced — formal decision expected H2 2026.",
    gdprAdequacy: true,
    fatfStatus: "compliant",
    strategicValue:
      "PRIMARY BRIDGE: GDPR adequacy + VAITOS aligned with MiCA + IOSCO + English common law. Best path for US firms to EU. ESMA equivalence expected H2 2026.",
    frameworks: ["MU-VAITOS", "AML-KYC", "TravelRule", "GDPR"],
    color: "#10B981",
  },
  {
    id: "ZA",
    name: "South Africa",
    shortName: "S. Africa",
    flag: "🇿🇦",
    region: "africa",
    bridgeRole: "primary_bridge",
    euRelationshipType: "MoU (G20/FSB)",
    euRelationshipNote:
      "FSCA engaged with ESMA. G20 + FSB membership provides institutional credibility. 138+ CASP licences issued. POPIA April 2025 amendment strengthens cross-border transfer safeguards (SCCs required).",
    gdprAdequacy: false,
    fatfStatus: "compliant",
    strategicValue:
      "Africa's most developed market. 138+ CASP licences issued by FSCA. FATF grey list removed February 2025 — banking relationships restored. POPIA April 2025 amendment aligns cross-border transfer provisions closer to GDPR Chapter V. Best for institutional-grade operators.",
    frameworks: ["ZA-FSCA", "ZA-POPIA", "AML-KYC", "TravelRule"],
    color: "#F59E0B",
  },
  {
    id: "KE",
    name: "Kenya",
    shortName: "Kenya",
    flag: "🇰🇪",
    region: "africa",
    bridgeRole: "secondary_bridge",
    euRelationshipType: "MoU",
    euRelationshipNote:
      "CMA has MoUs with EU regulators. Kenya DPA 2019 mirrors GDPR. VASP Act 2025 introduced dual-regulator oversight (CBK + CMA). Capital Markets (Virtual Asset Service Providers) Regulations active.",
    gdprAdequacy: false,
    fatfStatus: "compliant",
    strategicValue:
      "East Africa fintech hub. VASP Act 2025 dual-regulator (CBK + CMA) mirrors EU. Capital Markets VASP Regulations now active. ODPC actively enforcing Kenya DPA with cross-border transfer guidelines issued. Growing US institutional interest.",
    frameworks: ["KE-VASP", "KE-DPA", "AML-KYC", "TravelRule"],
    color: "#EF4444",
  },
  {
    id: "NG",
    name: "Nigeria",
    shortName: "Nigeria",
    flag: "🇳🇬",
    region: "africa",
    bridgeRole: "secondary_bridge",
    euRelationshipType: "MoU (IOSCO)",
    euRelationshipNote:
      "SEC Nigeria is IOSCO member. NDPA 2023 (amended 2024) is GDPR-equivalent. NDPC General Application and Implementation Directive (GAID) effective September 2025. NDPC fined Meta $220M — active enforcement.",
    gdprAdequacy: false,
    fatfStatus: "grey",
    strategicValue:
      "Africa's largest economy. SEC VASP/ARIP licensing framework active. NDPC GAID (Sep 2025) provides sector-specific compliance rules. NDPC probing 1,368+ organisations for compliance. FATF grey list — mutual evaluation expected 2026.",
    frameworks: ["NG-SEC-VASP", "NG-NDPA", "NG-GAID", "AML-KYC", "TravelRule"],
    color: "#06B6D4",
  },
  {
    id: "RW",
    name: "Rwanda",
    shortName: "Rwanda",
    flag: "🇷🇼",
    region: "africa",
    bridgeRole: "secondary_bridge",
    euRelationshipType: "MoU",
    euRelationshipNote:
      "Rwanda Finance Limited actively seeks EU regulatory partnerships. KIFC modelled on Mauritius and Singapore. Bilateral investment treaties with EU member states.",
    gdprAdequacy: false,
    fatfStatus: "compliant",
    strategicValue:
      "Emerging innovation-friendly regulatory hub. Kigali International Financial Centre (KIFC) offering competitive VASP licensing. EU bilateral investment treaties. Pro-business regulatory environment.",
    frameworks: ["RW-KIFC", "AML-KYC", "TravelRule"],
    color: "#A855F7",
  },
];

// ---------------------------------------------------------------------------
// Pathway Summaries
// ---------------------------------------------------------------------------

export const PATHWAY_SUMMARIES: PathwaySummary[] = [
  {
    id: "US-EU-MAURITIUS-BRIDGE",
    name: "US → EU via Mauritius",
    originRegion: "us",
    targetMarket: "EU (27 member states)",
    bridgeJurisdictions: ["MU"],
    totalEstimatedWeeks: 48,
    complexity: "medium",
    description:
      "Partner with or establish a Mauritius FSC-licensed VASP, then apply for MiCA Article 60 third-country EU recognition.",
    rationale:
      "Mauritius GDPR adequacy + VAITOS-MiCA alignment + IOSCO membership = fastest, most credible Africa→EU path for US firms.",
    valueForOriginFirm:
      "EU market presence without building EU subsidiary. Lower cost, faster than direct MiCA authorisation.",
    valueForBridgeFirm: "US technology partner + US distribution network + higher AUM.",
    valueForTargetMarket:
      "EU institutional clients gain US-grade technology with MiCA-compliant protection.",
    valueForGriot:
      "Manages US (FinCEN/SEC) + Mauritius (VAITOS) + EU (MiCA/DORA/GDPR) compliance in one platform.",
    stepCount: 5,
  },
  {
    id: "US-EU-SOUTH-AFRICA-BRIDGE",
    name: "US → EU via South Africa",
    originRegion: "us",
    targetMarket: "EU (institutional clients)",
    bridgeJurisdictions: ["ZA"],
    totalEstimatedWeeks: 48,
    complexity: "high",
    description:
      "Partner with South Africa FSCA-licensed CASP to access EU institutional markets under MiCA Article 60, leveraging G20/FSB standing.",
    rationale:
      "South Africa G20/FSB membership provides institutional credibility with EU regulators. Best for institutional-grade operators.",
    valueForOriginFirm: "EU institutional market access via G20-recognised African partner.",
    valueForBridgeFirm: "US technology partner + international standing + access to Griot network.",
    valueForTargetMarket:
      "EU institutional investors gain African market liquidity and US technology.",
    valueForGriot: "Manages US + SA (FSCA/POPIA/FIC) + EU (MiCA/GDPR) compliance.",
    stepCount: 4,
  },
  {
    id: "EU-US-MARKETING",
    name: "EU CASP → US Market",
    originRegion: "eu",
    targetMarket: "US (institutional first)",
    bridgeJurisdictions: [],
    totalEstimatedWeeks: 8,
    complexity: "low",
    description:
      "MiCA-authorised EU CASP gains US institutional visibility through Griot network + FinCEN MSB registration + Regulation S programme.",
    rationale:
      "EU MiCA credibility is increasingly valued by US institutional investors. FinCEN MSB enables compliant US onboarding.",
    valueForOriginFirm:
      "US market visibility and institutional distribution without full SEC broker-dealer registration.",
    valueForTargetMarket: "US institutional investors access MiCA-compliant EU crypto services.",
    valueForGriot:
      "Connects EU MiCA CASPs with US institutional investors and African bridge partners.",
    stepCount: 4,
  },
  {
    id: "AFRICA-US-NOTORIETY",
    name: "Africa → US Visibility",
    originRegion: "africa",
    targetMarket: "US (institutional + bridge partner enquiries)",
    bridgeJurisdictions: [],
    totalEstimatedWeeks: 23,
    complexity: "medium",
    description:
      "African VASP achieves MiCA-alignment certification via Griot, then lists as a verified EU-bridge partner available to US firms.",
    rationale:
      "US firms actively seek pre-vetted African bridge partners. African VASPs with Griot MiCA-alignment badge command partnership premiums.",
    valueForOriginFirm:
      "US institutional recognition + premium valuations as EU licensing bridge + partnership enquiries.",
    valueForTargetMarket: "US firms gain pre-vetted, compliance-verified African bridge partners.",
    valueForGriot:
      "Revenue from both sides: African VASP compliance management + US firm compliance management.",
    stepCount: 4,
  },
  {
    id: "NIGERIA-EU-EXPANSION",
    name: "Nigeria → EU via Compliance Bridge",
    originRegion: "africa",
    targetMarket: "EU (MiCA-regulated markets)",
    bridgeJurisdictions: ["MU"],
    totalEstimatedWeeks: 36,
    complexity: "high",
    description:
      "Nigerian fintech or VASP achieves NDPA/GAID compliance, partners with Mauritius FSC-licensed entity, then applies for MiCA Article 60 recognition for EU market access.",
    rationale:
      "Nigerian firms have product-market fit in Africa's largest market. NDPA GAID compliance + Mauritius bridge provides credible EU path. Griot manages all three frameworks.",
    valueForOriginFirm:
      "EU market access from Africa's largest economy. International credibility via MiCA alignment. Premium partner valuations.",
    valueForBridgeFirm:
      "Nigerian market access + technology partnership + Griot compliance platform.",
    valueForTargetMarket:
      "EU institutional investors gain access to Africa's largest fintech ecosystem via regulated, MiCA-compliant pathway.",
    valueForGriot:
      "Manages NG (SEC/NDPA/GAID) + MU (VAITOS) + EU (MiCA/GDPR) in one platform. Revenue from cross-border corridor.",
    stepCount: 5,
  },
  {
    id: "INTRA-AFRICA-EXPANSION",
    name: "Intra-Africa Multi-Jurisdiction",
    originRegion: "africa",
    targetMarket: "Pan-African (NG + ZA + KE)",
    bridgeJurisdictions: [],
    totalEstimatedWeeks: 16,
    complexity: "medium",
    description:
      "Fintech operating in one African market expands to others (e.g., Nigeria → South Africa → Kenya). Griot maps overlapping NDPA/POPIA/Kenya DPA requirements and identifies shared controls.",
    rationale:
      "African fintechs expanding regionally face 3+ different data protection laws and VASP licensing requirements. Griot shows exactly what overlaps and what's additive per market.",
    valueForOriginFirm:
      "Single platform for NDPA + POPIA + Kenya DPA. Identify shared controls that satisfy multiple frameworks. Faster expansion with pre-mapped requirements.",
    valueForTargetMarket: "Regulated fintech entry with proper compliance from day one.",
    valueForGriot:
      "Multi-market subscription. Cross-framework control mapping demonstrates platform value.",
    stepCount: 4,
  },
];

// ---------------------------------------------------------------------------
// Mesh Edge Summaries (for topology visualization)
// ---------------------------------------------------------------------------

export const MESH_EDGES: MeshEdgeDisplay[] = [
  {
    id: "MU-EU-GDPR",
    fromId: "MU",
    toId: "EU",
    fromName: "Mauritius",
    toName: "EU",
    edgeType: "GDPR Adequacy",
    strength: "direct",
    direction: "bidirectional",
    legalBasis: "EU Commission Adequacy Decision (2018, confirmed 2023)",
    notes: "Free EU↔Mauritius data flows. No SCCs required.",
  },
  {
    id: "MU-EU-MICA",
    fromId: "MU",
    toId: "EU",
    fromName: "Mauritius",
    toName: "EU",
    edgeType: "MiCA Equivalence (pending)",
    strength: "strong",
    direction: "unidirectional",
    legalBasis: "VAITOS Act 2021 + MiCA Article 60 third-country pathway",
    notes:
      "VAITOS controls align with MiCA. Formal ESMA equivalence negotiations advanced as of Q1 2026 — formal decision expected H2 2026.",
  },
  {
    id: "ZA-EU-FSB",
    fromId: "ZA",
    toId: "EU",
    fromName: "South Africa",
    toName: "EU",
    edgeType: "MoU (G20/FSB/IOSCO)",
    strength: "moderate",
    direction: "bidirectional",
    legalBasis: "FSCA-ESMA engagement + G20/FSB membership",
    notes:
      "G20 standing provides institutional credibility. Removed from FATF grey list February 2025 — friction points resolving through 2026.",
  },
  {
    id: "US-EU-DIRECT",
    fromId: "US",
    toId: "EU",
    fromName: "US",
    toName: "EU",
    edgeType: "MiCA Direct (hard path)",
    strength: "nascent",
    direction: "unidirectional",
    legalBasis: "MiCA Articles 59-61 (requires EU legal entity)",
    notes: "12-24 month process. EU entity required. High barrier.",
  },
  {
    id: "US-MU-BRIDGE",
    fromId: "US",
    toId: "MU",
    fromName: "US",
    toName: "Mauritius",
    edgeType: "Bridge Partnership",
    strength: "strong",
    direction: "unidirectional",
    legalBasis: "IOSCO MMoU + US-Mauritius BIT + commercial partnership",
    notes: "US firm provides tech/liquidity; Mauritius entity holds regulatory licence.",
  },
  {
    id: "EU-US-REGS",
    fromId: "EU",
    toId: "US",
    fromName: "EU",
    toName: "US",
    edgeType: "Reg S + FinCEN MSB",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "SEC Regulation S + FinCEN MSB (31 CFR 1022)",
    notes: "EU CASPs can serve US institutional clients + FinCEN MSB for US customer funds.",
  },
  {
    id: "KE-EU-VASP",
    fromId: "KE",
    toId: "EU",
    fromName: "Kenya",
    toName: "EU",
    edgeType: "VASP Act → MiCA Art. 60",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "Kenya VASP Act 2025 + MiCA Article 60 third-country pathway",
    notes:
      "Dual-regulator (CBK + CMA) structure mirrors EU approach. VASP Regulations active. East Africa entry + EU stepping stone.",
  },
  {
    id: "NG-EU-NDPA",
    fromId: "NG",
    toId: "EU",
    fromName: "Nigeria",
    toName: "EU",
    edgeType: "NDPA/GAID → GDPR alignment",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "NDPA 2023 + GAID (Sep 2025) + SEC Nigeria VASP licensing",
    notes:
      "NDPA GDPR-equivalent. GAID provides sector-specific rules. SEC VASP/ARIP licensing active. Largest African crypto market by volume.",
  },
  {
    id: "NG-US-CORRIDOR",
    fromId: "NG",
    toId: "US",
    fromName: "Nigeria",
    toName: "US",
    edgeType: "Diaspora Investment Corridor",
    strength: "moderate",
    direction: "bidirectional",
    legalBasis: "IOSCO MMoU + Egmont Group (NFIU) + bilateral trade",
    notes:
      "Major diaspora investment flows. US VCs active in Nigerian fintech (Flutterwave, Interswitch). West Africa market access.",
  },
  {
    id: "ZA-NG-INTRA",
    fromId: "ZA",
    toId: "NG",
    fromName: "South Africa",
    toName: "Nigeria",
    edgeType: "Intra-Africa Corridor",
    strength: "strong",
    direction: "bidirectional",
    legalBasis: "AfCFTA + POPIA-NDPA cross-border data transfer provisions",
    notes:
      "Largest intra-Africa fintech corridor. POPIA and NDPA both GDPR-equivalent — mutual recognition pathway.",
  },
];

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

export function getJurisdictionDisplay(id: string): JurisdictionDisplay | undefined {
  return JURISDICTION_DISPLAY.find((j) => j.id === id);
}

export function getPrimaryBridgeJurisdictions(): JurisdictionDisplay[] {
  return JURISDICTION_DISPLAY.filter((j) => j.bridgeRole === "primary_bridge");
}

export function getPathwaysByOrigin(region: JurisdictionRegion): PathwaySummary[] {
  return PATHWAY_SUMMARIES.filter((p) => p.originRegion === region);
}

export function getPathwayById(id: string): PathwaySummary | undefined {
  return PATHWAY_SUMMARIES.find((p) => p.id === id);
}

export function getEdgesForJurisdiction(jurisdictionId: string): MeshEdgeDisplay[] {
  return MESH_EDGES.filter((e) => e.fromId === jurisdictionId || e.toId === jurisdictionId);
}

export function getComplexityColor(complexity: "low" | "medium" | "high"): string {
  return { low: "green", medium: "yellow", high: "red" }[complexity];
}

export function getStrengthColor(strength: EdgeStrength): string {
  return {
    direct: "#10B981",
    strong: "#3B82F6",
    moderate: "#F59E0B",
    nascent: "#9CA3AF",
  }[strength];
}

export function getRegionLabel(region: JurisdictionRegion): string {
  return {
    us: "United States",
    eu: "European Union",
    africa: "Africa",
    global: "Global",
  }[region];
}

export function getFrameworksForJurisdictions(
  ids: string[],
): { jurisdictionId: string; jurisdictionName: string; flag: string; frameworks: string[] }[] {
  return ids
    .map((id) => {
      const j = JURISDICTION_DISPLAY.find((jd) => jd.id === id);
      if (!j) return null;
      return {
        jurisdictionId: j.id,
        jurisdictionName: j.name,
        flag: j.flag,
        frameworks: j.frameworks,
      };
    })
    .filter(Boolean) as {
    jurisdictionId: string;
    jurisdictionName: string;
    flag: string;
    frameworks: string[];
  }[];
}

export function getOverlappingFrameworks(ids: string[]): string[] {
  const selected = ids
    .map((id) => JURISDICTION_DISPLAY.find((j) => j.id === id))
    .filter(Boolean) as JurisdictionDisplay[];
  if (selected.length < 2) return [];
  const frameworkSets = selected.map((j) => new Set(j.frameworks));
  const first = frameworkSets[0];
  return [...first].filter((f) => frameworkSets.every((s) => s.has(f)));
}

export function getApplicablePathways(ids: string[]): PathwaySummary[] {
  const idSet = new Set(ids);
  const selectedRegions = new Set(
    ids
      .map((id) => JURISDICTION_DISPLAY.find((j) => j.id === id)?.region)
      .filter(Boolean) as JurisdictionRegion[],
  );

  return PATHWAY_SUMMARIES.filter((p) => {
    if (p.bridgeJurisdictions.some((bj) => idSet.has(bj))) return true;

    const originMatch =
      p.originRegion === "us"
        ? idSet.has("US")
        : p.originRegion === "eu"
          ? idSet.has("EU")
          : p.originRegion === "africa"
            ? ids.some((id) => JURISDICTION_DISPLAY.find((j) => j.id === id)?.region === "africa")
            : false;

    const targetMatch = p.targetMarket.includes("EU")
      ? idSet.has("EU") || selectedRegions.has("eu")
      : p.targetMarket.includes("US")
        ? idSet.has("US") || selectedRegions.has("us")
        : p.targetMarket.includes("Pan-African") || p.targetMarket.includes("Africa")
          ? selectedRegions.has("africa")
          : false;

    if (originMatch && targetMatch) return true;

    if (p.id === "INTRA-AFRICA-EXPANSION") {
      const africaCount = ids.filter(
        (id) => JURISDICTION_DISPLAY.find((j) => j.id === id)?.region === "africa",
      ).length;
      return africaCount >= 2;
    }

    if (p.id === "NIGERIA-EU-EXPANSION") {
      return idSet.has("NG") && (idSet.has("EU") || idSet.has("MU"));
    }

    return false;
  });
}

export function getEdgesBetweenJurisdictions(ids: string[]): MeshEdgeDisplay[] {
  const idSet = new Set(ids);
  return MESH_EDGES.filter((e) => idSet.has(e.fromId) || idSet.has(e.toId));
}

/** The three-way mesh value proposition */
export const MESH_VALUE_PROPOSITION = {
  us: {
    headline: "US → EU Market Access",
    description:
      "Access EU markets via African bridge jurisdictions (Mauritius, South Africa) without building an EU subsidiary. MiCA Article 60 third-country registration through a Mauritius FSC-licensed partner.",
    callToAction: "Find Your EU Bridge",
  },
  eu: {
    headline: "EU → US Distribution",
    description:
      "MiCA-authorised CASPs gain US institutional market visibility through Griot's network. FinCEN MSB registration handled in one platform alongside your MiCA compliance.",
    callToAction: "Access US Markets",
  },
  africa: {
    headline: "Africa → Global Recognition",
    description:
      "African VASPs with Griot's MiCA-alignment certification become sought-after EU bridge partners for US firms, commanding higher valuations and attracting international capital.",
    callToAction: "Get MiCA-Aligned",
  },
  halogate: {
    headline: "One Platform, Three Markets",
    description:
      "Griot is the only compliance platform purpose-built for the US-EU-Africa triangle. Manage FinCEN, MiCA, DORA, GDPR, VAITOS, and African VASP frameworks in a single dashboard.",
    callToAction: "Start Global Compliance",
  },
};
