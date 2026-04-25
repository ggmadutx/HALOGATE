/**
 * Jurisdiction Mesh / Topology
 *
 * Models the three-way market connectivity between:
 *   US  ←──────────────────────────────────────────────────────→  EU
 *    ↑                                                              ↑
 *    └──────────────────── AFRICA (Bridge) ────────────────────────┘
 *
 * The strategic insight:
 *   - US firms want EU market presence but lack MiCA licensing knowledge
 *   - EU firms want US distribution reach
 *   - African jurisdictions (Mauritius, SA, Kenya) have EU-equivalent or
 *     EU-recognised licensing frameworks that US firms can leverage
 *   - Africa gains US institutional visibility and notoriety
 *   - Halogate is the compliance infrastructure enabling all three directions
 *
 * EU licensing (MiCA CASP authorisation) is the universal connector:
 *   US → Africa bridge jurisdiction → MiCA-equivalent licence → EU market
 *   EU → US via Regulation S / reverse solicitation / partnership
 *   Africa → US notoriety via Halogate network + institutional connections
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type JurisdictionRegion = "us" | "eu" | "africa" | "global";

export type LicenceCategory =
  | "vasp" // Virtual Asset Service Provider
  | "casp" // Crypto-Asset Service Provider (MiCA term)
  | "payment" // Payment institution / e-money
  | "banking" // Banking / OCC / national bank
  | "broker_dealer" // SEC broker-dealer / ATS
  | "mlt" // Money / digital-asset transmitter
  | "emi"; // E-money institution

export type EdgeType =
  | "equivalence" // Regulator formally recognises the other's licence as equivalent
  | "passporting" // Authorisation in one jurisdiction extends to another
  | "mou" // Memorandum of Understanding / information-sharing agreement
  | "market_access" // Pathway to access the target market (may require additional steps)
  | "gdpr_adequacy" // EU Commission adequacy decision (data flows freely)
  | "fatf_alignment" // Jurisdiction is FATF-compliant / grey / black listed
  | "bridge_partnership" // Commercial partnership using bridge licence
  | "afcfta_alignment" // AfCFTA regulatory alignment
  | "africa_eu_corridor"; // Strategic Africa-EU regulatory bridge channel

export type EdgeStrength = "direct" | "strong" | "moderate" | "nascent";

export type BridgeRole =
  | "primary_bridge" // Key jurisdictions US firms should target for EU access
  | "secondary_bridge" // Alternative bridges with more friction
  | "us_gateway" // Jurisdictions that ease Africa/EU firms entering US
  | "africa_gateway" // Primary African gateways for international market ingress
  | "eu_gateway" // Primary EU hubs for third-country firm landing
  | "none";

/** A jurisdiction (country or region) in the mesh */
export interface JurisdictionNode {
  id: string;
  name: string;
  shortName: string;
  region: JurisdictionRegion;
  regulatoryBodies: string[];
  availableLicences: LicenceCategory[];
  euRelationship: {
    type: "member" | "adequacy" | "equivalent" | "mou" | "none";
    notes: string;
  };
  usRelationship: {
    type: "treaty" | "mou" | "iosco" | "fatf" | "none";
    notes: string;
  };
  bridgeRole: BridgeRole;
  /** Why this jurisdiction is strategically valuable in the mesh */
  strategicValue: string;
  /** Compliance frameworks applicable to this jurisdiction */
  frameworks: string[];
}

/** A directed relationship between two jurisdictions */
export interface LicensingEdge {
  id: string;
  fromJurisdiction: string;
  toJurisdiction: string;
  edgeType: EdgeType;
  strength: EdgeStrength;
  direction: "unidirectional" | "bidirectional";
  /** Legal/regulatory basis for this relationship */
  legalBasis: string;
  /** Requirements to activate this pathway */
  requirements: string[];
  /** Known friction points or limitations */
  limitations: string[];
  notes: string;
}

/** A complete, step-by-step market access pathway */
export interface MarketAccessPathway {
  id: string;
  name: string;
  description: string;
  originRegion: JurisdictionRegion;
  targetMarket: string;
  /** The bridge jurisdiction(s) used, if any */
  bridgeJurisdictions: string[];
  /** Strategic rationale — the "why" */
  rationale: string;
  steps: {
    order: number;
    title: string;
    description: string;
    jurisdiction: string;
    framework: string;
    estimatedWeeks: number;
    halogate_module: string;
  }[];
  totalEstimatedWeeks: number;
  complexity: "low" | "medium" | "high";
  /** What each party gains */
  valueProposition: {
    originFirm: string;
    bridgeFirm?: string;
    targetMarket: string;
    halogate: string;
  };
}

// ---------------------------------------------------------------------------
// Jurisdiction Nodes
// ---------------------------------------------------------------------------

export const JURISDICTION_NODES: JurisdictionNode[] = [
  // ── US ────────────────────────────────────────────────────────────────────
  {
    id: "US",
    name: "United States",
    shortName: "US",
    region: "us",
    regulatoryBodies: ["SEC", "FinCEN", "CFTC", "OCC", "NYDFS", "Federal Reserve"],
    availableLicences: ["broker_dealer", "mlt", "banking"],
    euRelationship: {
      type: "mou",
      notes:
        "SEC-ESMA MoU on cross-border supervisory cooperation; no formal MiCA equivalence decision yet. US firms cannot passport into EU without MiCA CASP authorisation.",
    },
    usRelationship: {
      type: "none",
      notes: "Home jurisdiction.",
    },
    bridgeRole: "us_gateway",
    strategicValue:
      "Largest capital markets in the world. EU-licensed CASPs want US distribution. US firms need EU licensing pathway via African bridges or direct MiCA authorisation.",
    frameworks: [
      "US-SEC",
      "US-FINCEN",
      "US-CFTC",
      "US-OCC",
      "NY-BITLICENSE",
      "US-STATE-MTL",
      "US-GENIUS",
      "AML-KYC",
      "TravelRule",
    ],
  },

  // ── EU (as a whole) ───────────────────────────────────────────────────────
  {
    id: "EU",
    name: "European Union",
    shortName: "EU",
    region: "eu",
    regulatoryBodies: ["ESMA", "EBA", "National Competent Authorities (27 NCAs)"],
    availableLicences: ["casp", "payment", "banking", "emi"],
    euRelationship: {
      type: "member",
      notes:
        "Home jurisdiction. MiCA CASP authorisation in one member state passports across all 27.",
    },
    usRelationship: {
      type: "mou",
      notes:
        "SEC-ESMA MoU; no formal crypto equivalence. EU CASPs can serve US institutional clients under Regulation S and reverse solicitation.",
    },
    bridgeRole: "none",
    strategicValue:
      "MiCA fully in force since December 2024 — 130+ CASP authorisations issued. DORA operational resilience mandatory from March 2026. EU AI Act phased enforcement through August 2026. Target market for US and African firms.",
    frameworks: ["MiCA", "DORA", "GDPR", "EU-AI-Act", "MiFID II", "AML-KYC", "TravelRule"],
  },

  // ── Mauritius (PRIMARY BRIDGE) ────────────────────────────────────────────
  {
    id: "MU",
    name: "Mauritius",
    shortName: "Mauritius",
    region: "africa",
    regulatoryBodies: ["Financial Services Commission (FSC)", "Bank of Mauritius (BoM)"],
    availableLicences: ["vasp", "payment", "banking"],
    euRelationship: {
      type: "adequacy",
      notes:
        "EU GDPR adequacy decision in force — data flows freely EU↔Mauritius. FSC has bilateral regulatory cooperation agreements with multiple EU NCAs. VAITOS Act 2021 structurally aligned with MiCA principles. Mauritius is actively seeking formal MiCA equivalence recognition from ESMA.",
    },
    usRelationship: {
      type: "iosco",
      notes:
        "Mauritius FSC is IOSCO member (signatory to IOSCO MMoU). Bilateral Investment Treaty with the US. FATF-compliant AML/CFT framework. English-speaking, common-law jurisdiction familiar to US counsel.",
    },
    bridgeRole: "africa_gateway",
    strategicValue:
      "Primary African Gateway to the EU (MiFID/MiCA Alignment Zone). THE prime bridge jurisdiction. GDPR adequacy + VAITOS Act aligned with MiCA + IOSCO membership + English common law + strategic Indian Ocean location.",
    frameworks: ["MU-VAITOS", "AML-KYC", "TravelRule", "GDPR"],
  },

  // ── South Africa ──────────────────────────────────────────────────────────
  {
    id: "ZA",
    name: "South Africa",
    shortName: "South Africa",
    region: "africa",
    regulatoryBodies: ["FSCA", "SARB", "FIC", "Information Regulator"],
    availableLicences: ["vasp", "payment", "banking", "broker_dealer"],
    euRelationship: {
      type: "mou",
      notes:
        "FSCA has regulatory engagement with ESMA. South Africa is FSB member (G20), providing credibility with EU regulators. FSCA crypto licensing framework aligns with MiCA prudential requirements. EU-SA Investment Framework agreement. POPIA is GDPR-equivalent (not formal adequacy but functionally aligned).",
    },
    usRelationship: {
      type: "iosco",
      notes:
        "FSCA is IOSCO member. US-SA bilateral trade relations. G20 membership. SEC MoU with FSCA. Most developed capital market in Africa — institutional US investors are familiar with SA financial infrastructure.",
    },
    bridgeRole: "primary_bridge",
    strategicValue:
      "Africa's most developed financial market. 138+ CASP licences issued by FSCA. FATF grey list removed February 2025 — banking relationships restored. POPIA April 2025 amendment strengthens cross-border transfer safeguards, aligning closer to GDPR Chapter V. G20/FSB membership provides institutional standing.",
    frameworks: ["ZA-FSCA", "ZA-POPIA", "AML-KYC", "TravelRule"],
  },

  // ── Kenya ─────────────────────────────────────────────────────────────────
  {
    id: "KE",
    name: "Kenya",
    shortName: "Kenya",
    region: "africa",
    regulatoryBodies: ["Capital Markets Authority (CMA)", "Central Bank of Kenya (CBK)", "ODPC"],
    availableLicences: ["vasp", "payment"],
    euRelationship: {
      type: "mou",
      notes:
        "Kenya DPA 2019 closely mirrors GDPR data subject rights and breach notification. CMA has MoU with multiple EU regulators. Kenya VASP Act 2025 introduces dual-regulator oversight (CBK + CMA) mirroring EU's dual-authority approach under MiCA/DORA.",
    },
    usRelationship: {
      type: "iosco",
      notes:
        "CMA is IOSCO member. FATF-compliant. Kenya is a regional fintech hub — Silicon Savannah attracts US tech investment. Bilateral trade framework with US. English common law jurisdiction.",
    },
    bridgeRole: "secondary_bridge",
    strategicValue:
      "East Africa's fintech hub. VASP Act 2025 dual-regulator (CBK + CMA) now active with Capital Markets VASP Regulations in force. ODPC actively enforcing Kenya DPA with cross-border transfer guidelines issued. Growing institutional interest from US and EU investors.",
    frameworks: ["KE-VASP", "KE-DPA", "AML-KYC", "TravelRule"],
  },

  // ── Nigeria ───────────────────────────────────────────────────────────────
  {
    id: "NG",
    name: "Nigeria",
    shortName: "Nigeria",
    region: "africa",
    regulatoryBodies: ["SEC Nigeria", "CBN", "NFIU", "NDPC"],
    availableLicences: ["vasp", "payment", "banking"],
    euRelationship: {
      type: "mou",
      notes:
        "NDPA 2023 is structurally equivalent to GDPR (breach notification, DPIA, data subject rights). SEC Nigeria has regulatory cooperation with IOSCO members. Nigeria is Africa's largest economy — EU firms want Nigerian market access; Nigerian firms want EU credibility.",
    },
    usRelationship: {
      type: "iosco",
      notes:
        "SEC Nigeria is IOSCO member. NFIU is Egmont Group member (financial intelligence sharing). Nigeria has significant diaspora investment from US. US investors are active in Nigerian fintech (Flutterwave, Interswitch, etc.).",
    },
    bridgeRole: "secondary_bridge",
    strategicValue:
      "Africa's largest economy and crypto market. SEC VASP/ARIP licensing active. NDPC General Application and Implementation Directive (GAID) effective September 2025 — sector-specific compliance rules. NDPC fined Meta $220M and probing 1,368+ organisations. FATF mutual evaluation expected 2026.",
    frameworks: ["NG-SEC-VASP", "NG-NDPA", "NG-GAID", "AML-KYC", "TravelRule", "NG-AI-Commission"],
  },

  // ── Rwanda ────────────────────────────────────────────────────────────────
  {
    id: "RW",
    name: "Rwanda",
    shortName: "Rwanda",
    region: "africa",
    regulatoryBodies: [
      "National Bank of Rwanda (BNR)",
      "Rwanda Finance Limited (RFL)",
      "Capital Market Authority",
    ],
    availableLicences: ["vasp", "payment"],
    euRelationship: {
      type: "mou",
      notes:
        "Rwanda Finance Limited actively seeks EU regulatory partnerships. Kigali International Financial Centre (KIFC) modelled on Mauritius and Singapore. Rwanda has bilateral investment treaties with multiple EU member states. English common law jurisdiction.",
    },
    usRelationship: {
      type: "mou",
      notes:
        "US-Rwanda Trade and Investment Framework. FATF-aligned AML. Rwanda is actively attracting US fintech investment through KIFC incentives.",
    },
    bridgeRole: "secondary_bridge",
    strategicValue:
      "Emerging as Africa's most innovation-friendly regulatory jurisdiction. KIFC offering competitive VASP licensing. EU bilateral investment treaties. Pro-business regulatory environment. Good stepping stone for firms that want a clean, emerging market African licence.",
    frameworks: ["RW-KIFC", "AML-KYC", "TravelRule"],
  },

  // ── Germany (EU GATEWAY) ──────────────────────────────────────────────────
  {
    id: "DE",
    name: "Germany",
    shortName: "Germany",
    region: "eu",
    regulatoryBodies: ["BaFin", "Deutsche Bundesbank"],
    availableLicences: ["casp", "banking", "payment"],
    euRelationship: {
      type: "member",
      notes:
        "Core EU member state. BaFin is a gold-standard NCA for MiCA CASP authorisation. Advanced regulatory clarity via Crypto Custody Licence (Kryptoverwahrgeschäft).",
    },
    usRelationship: {
      type: "iosco",
      notes:
        "BaFin is IOSCO member. Strong US-Germany regulatory cooperation (MoU). Largest economy in EU.",
    },
    bridgeRole: "eu_gateway",
    strategicValue:
      "Primary EU hub for African and US digital asset ingress. Gold-standard BaFin oversight provides institutional notoriety. MiCA Article 60 recognition via BaFin is the high-prestige pathway.",
    frameworks: ["MiCA", "DORA", "GDPR", "AML-KYC", "TravelRule"],
  },
];

// ---------------------------------------------------------------------------
// Licensing Edges
// ---------------------------------------------------------------------------

export const LICENSING_EDGES: LicensingEdge[] = [
  // ── Mauritius → EU ────────────────────────────────────────────────────────
  {
    id: "MU-EU-GDPR-ADEQUACY",
    fromJurisdiction: "MU",
    toJurisdiction: "EU",
    edgeType: "gdpr_adequacy",
    strength: "direct",
    direction: "bidirectional",
    legalBasis: "EU Commission Adequacy Decision — Mauritius (2018, confirmed 2023)",
    requirements: [
      "Mauritius entity must comply with the Data Protection Act 2017",
      "FSC registration",
      "DPO appointment per Mauritius DPA",
    ],
    limitations: ["Data adequacy covers personal data only, not financial data sovereignty"],
    notes:
      "Data flows freely EU↔Mauritius without SCCs. Critical for EU firms operating Mauritius branches and vice versa.",
  },
  {
    id: "MU-EU-VAITOS-MICA",
    fromJurisdiction: "MU",
    toJurisdiction: "EU",
    edgeType: "equivalence",
    strength: "strong",
    direction: "unidirectional",
    legalBasis:
      "Mauritius VAITOS Act 2021 (FSC) + EU MiCA Article 60 third-country equivalence pathway",
    requirements: [
      "Mauritius FSC VASP/CASP licence in good standing",
      "Compliance with VAITOS Act AML/CFT requirements",
      "Capital adequacy aligned with MiCA Article 62",
      "Application to relevant EU NCA under MiCA Article 60",
      "ESMA registration on third-country CASP register",
    ],
    limitations: [
      "Formal ESMA equivalence decision for Mauritius still pending (negotiations advanced as of Q1 2026; formal decision expected H2 2026)",
      "Until equivalence decision, third-country CASP rules apply (Article 60)",
      "Eligible only for professional/institutional clients initially",
    ],
    notes:
      "STRONGEST African bridge to EU. Mauritius has advanced MiCA equivalence negotiations with ESMA as of early 2026 — formal decision expected H2 2026. FSC-licensed CASPs can apply to EU NCAs for third-country recognition under MiCA Article 60 now, ahead of formal equivalence.",
  },
  {
    id: "MU-EU-NCA-MOU",
    fromJurisdiction: "MU",
    toJurisdiction: "EU",
    edgeType: "mou",
    strength: "strong",
    direction: "bidirectional",
    legalBasis:
      "FSC Mauritius bilateral regulatory cooperation agreements with EU NCAs (France AMF, Germany BaFin, Malta MFSA)",
    requirements: ["FSC licence", "Notification to relevant NCA"],
    limitations: [
      "MoU does not grant automatic market access — it facilitates supervisory cooperation and information sharing",
    ],
    notes:
      "Operational supervisory cooperation. Enables faster NCA review of Mauritius-licensed firms seeking EU authorisation.",
  },

  // ── South Africa → EU ─────────────────────────────────────────────────────
  {
    id: "ZA-EU-FSCA-MICA",
    fromJurisdiction: "ZA",
    toJurisdiction: "EU",
    edgeType: "equivalence",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "FSCA CASP licence + MiCA Article 60 third-country pathway + FSB/IOSCO standing",
    requirements: [
      "Valid FSCA FAIS Category I licence for crypto assets",
      "FIC Act AML/CFT compliance",
      "Capital adequacy equivalent to MiCA Article 62",
      "Application to EU NCA under MiCA Article 60",
      "Professional indemnity insurance covering EU territories",
    ],
    limitations: [
      "No formal ESMA equivalence decision for South Africa yet",
      "POPIA not GDPR-adequate (additional data transfer mechanisms required)",
      "More regulatory friction than Mauritius path",
    ],
    notes:
      "South Africa G20/FSB membership gives FSCA-licensed firms strong credibility with EU regulators. Most viable for institutional-grade operators.",
  },

  // ── Kenya → EU ────────────────────────────────────────────────────────────
  {
    id: "KE-EU-VASP-MICA",
    fromJurisdiction: "KE",
    toJurisdiction: "EU",
    edgeType: "market_access",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "Kenya VASP Act 2025 + MiCA Article 60 third-country pathway",
    requirements: [
      "Kenya CMA/CBK dual-regulator VASP licence",
      "FATF-compliant AML/CFT programme",
      "Capital adequacy assessment relative to MiCA Article 62",
      "Application to EU NCA under MiCA Article 60",
    ],
    limitations: [
      "Implementation phase (VASP Act 2025 launched February 2025; CMA/CBK dual-oversight now active as of 2026)",
      "Smaller financial sector than South Africa or Mauritius",
      "Kenya DPA not formally GDPR-adequate (SCCs required for EU data transfers)",
    ],
    notes:
      "Best for East Africa-focused firms expanding to EU. The dual-regulator model mirrors EU approach, easing NCA review.",
  },

  // ── US → EU (direct — the hard path) ─────────────────────────────────────
  {
    id: "US-EU-DIRECT-MICA",
    fromJurisdiction: "US",
    toJurisdiction: "EU",
    edgeType: "market_access",
    strength: "nascent",
    direction: "unidirectional",
    legalBasis: "MiCA Articles 59-61 (authorisation, passporting, third-country access)",
    requirements: [
      "Establish EU legal entity (subsidiary or branch)",
      "Apply for MiCA CASP authorisation with home-member-state NCA",
      "Minimum capital per MiCA Article 62",
      "Full governance, risk management, compliance functions in EU",
      "Appoint EU-qualified management body",
      "DORA ICT resilience programme",
      "EU AML/CFT programme per 6AMLD",
    ],
    limitations: [
      "EU legal entity required — no US firm can operate directly without it",
      "Typically 12-24 months for NCA review",
      "Significant operational cost of EU subsidiary",
      "Must comply with all MiCA, DORA, GDPR, AML requirements simultaneously",
    ],
    notes:
      'The "go direct" path for US firms with sufficient resources. High barrier, but grants full EU passport across all 27 member states. Halogate prepares firms end-to-end.',
  },

  // ── US → EU via Africa Bridge ─────────────────────────────────────────────
  {
    id: "US-MU-EU-BRIDGE",
    fromJurisdiction: "US",
    toJurisdiction: "EU",
    edgeType: "bridge_partnership",
    strength: "strong",
    direction: "unidirectional",
    legalBasis:
      "Partnership / acquisition of Mauritius FSC-licensed VASP + MiCA Article 60 third-country pathway",
    requirements: [
      "Partner with or establish a Mauritius FSC-licensed entity",
      "Mauritius VAITOS Act compliance",
      "Joint application for MiCA Article 60 third-country recognition",
      "US firm provides technology/liquidity; Mauritius entity provides regulatory wrapper",
      "Profit-sharing / licensing arrangement structured by counsel",
    ],
    limitations: [
      "Requires genuine Mauritius operations (not just a shell)",
      "US firm still needs FinCEN MSB for US-side operations",
      "Legal structuring complexity (US SEC + FSC + MiCA three-way compliance)",
    ],
    notes:
      "THE RECOMMENDED PATH for mid-market US crypto firms. Lower cost than going direct. Mauritius provides the EU licensing bridge. Halogate manages compliance for all three jurisdictions in one platform.",
  },
  {
    id: "US-ZA-EU-BRIDGE",
    fromJurisdiction: "US",
    toJurisdiction: "EU",
    edgeType: "bridge_partnership",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "Partnership with South Africa FSCA-licensed CASP + MiCA Article 60",
    requirements: [
      "Partner with South Africa FSCA FAIS-licensed entity",
      "Joint MiCA Article 60 third-country application",
      "Shared AML/CFT programme covering US (FinCEN) + SA (FIC) + EU (6AMLD)",
    ],
    limitations: [
      "SA POPIA + GDPR requires separate data transfer mechanisms",
      "More complex three-way regulatory programme than Mauritius path",
    ],
    notes:
      "Preferred for US firms with existing African institutional relationships or South Africa operations. SA's G20 standing provides institutional credibility.",
  },

  // ── EU → US ───────────────────────────────────────────────────────────────
  {
    id: "EU-US-REGULATION-S",
    fromJurisdiction: "EU",
    toJurisdiction: "US",
    edgeType: "market_access",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "SEC Regulation S (17 CFR 230.901-905) — offshore transactions to non-US persons",
    requirements: [
      "Transactions occur outside the US",
      "No directed selling efforts in the US",
      "Investor not a US person (as defined under Reg S)",
      "Compliance with applicable non-US securities laws",
    ],
    limitations: [
      "Cannot solicit US retail investors",
      "Restricted securities have lockup periods",
      "Does not cover crypto commodities (CFTC jurisdiction)",
    ],
    notes:
      "EU MiCA-licensed CASPs can engage US institutional investors under Reg S without SEC registration. Limited to offshore/non-US persons.",
  },
  {
    id: "EU-US-REVERSE-SOL",
    fromJurisdiction: "EU",
    toJurisdiction: "US",
    edgeType: "market_access",
    strength: "moderate",
    direction: "unidirectional",
    legalBasis: "MiCA Article 61 (reverse solicitation) + SEC no-action relief principles",
    requirements: [
      "Client initiates the relationship (not EU firm soliciting)",
      "No advertising, marketing, or cold outreach to US persons",
      "Document evidence that client approached the EU firm first",
      "Services provided exclusively at client initiative",
    ],
    limitations: [
      "Very narrow carve-out — cannot be used systematically",
      "One marketing email to a US person invalidates the exemption for that client",
      "US SEC may still require registration if serving US clients at scale",
    ],
    notes:
      "Allows EU MiCA-licensed CASPs to serve US clients who approach them first, without SEC registration. Halogate documents and tracks reverse solicitation compliance.",
  },
  {
    id: "EU-US-FINCEN-MSB",
    fromJurisdiction: "EU",
    toJurisdiction: "US",
    edgeType: "market_access",
    strength: "strong",
    direction: "unidirectional",
    legalBasis:
      "FinCEN MSB Registration (31 CFR 1022) — required for any foreign firm transmitting money to/from US",
    requirements: [
      "FinCEN MSB registration (Form 107)",
      "AML/BSA programme meeting 31 CFR 1022.210",
      "CIP/CDD/EDD for US customers",
      "SAR filing capability",
      "OFAC sanctions screening",
      "Travel Rule compliance for US-side transfers",
    ],
    limitations: [
      "MSB registration does not replace SEC broker-dealer or CFTC registration for securities/derivatives",
      "State money transmitter licences may also be required (50-state patchwork)",
      "NY BitLicense required for NY retail customers",
    ],
    notes:
      "Minimum requirement for any EU CASP wanting to accept US customer funds. Halogate tracks both MiCA and FinCEN obligations in one dashboard.",
  },

  // ── Africa → US ───────────────────────────────────────────────────────────
  {
    id: "AF-US-IOSCO",
    fromJurisdiction: "MU",
    toJurisdiction: "US",
    edgeType: "mou",
    strength: "moderate",
    direction: "bidirectional",
    legalBasis: "IOSCO Multilateral Memorandum of Understanding (MMoU) — supervisory cooperation",
    requirements: [
      "Jurisdiction must be IOSCO MMoU signatory",
      "Regulatory cooperation on enforcement actions",
      "Information sharing on investigations",
    ],
    limitations: [
      "IOSCO MMoU facilitates cooperation, does not grant market access",
      "US SEC still requires registration for US market services",
    ],
    notes:
      "IOSCO membership (Mauritius, South Africa, Kenya, Nigeria) signals regulatory credibility to US institutional investors. Supports Halogate's Africa→US visibility mission.",
  },

  // ── FATF alignment edges (universal) ─────────────────────────────────────
  {
    id: "MU-FATF",
    fromJurisdiction: "MU",
    toJurisdiction: "EU",
    edgeType: "fatf_alignment",
    strength: "strong",
    direction: "bidirectional",
    legalBasis: "FATF Mutual Evaluation — Mauritius (removed from grey list 2021)",
    requirements: ["FATF-compliant AML/CFT programme", "Travel Rule implementation"],
    limitations: ["FATF compliance is necessary but not sufficient for EU market access"],
    notes:
      "Mauritius was removed from FATF grey list in 2021, restoring EU banking relationships. Critical for Trust & Credibility.",
  },
  {
    id: "ZA-FATF",
    fromJurisdiction: "ZA",
    toJurisdiction: "EU",
    edgeType: "fatf_alignment",
    strength: "strong",
    direction: "bidirectional",
    legalBasis:
      "FATF Mutual Evaluation — South Africa removed from grey list February 2025 after successfully completing FATF action plan",
    requirements: [
      "Maintain FATF-compliant AML/CFT programme (FIC Act)",
      "Travel Rule implementation per FICA amendments",
      "Continued FSCA/FIC supervisory cooperation with FATF",
    ],
    limitations: [
      "POPIA is not GDPR-adequate — EU-SA data transfers still require Article 46 SCCs",
      "SA banking sector still rebuilding correspondent relationships post-grey list (ongoing in 2026)",
    ],
    notes:
      "South Africa was removed from the FATF grey list in February 2025 after completing its action plan. FSCA and FIC successfully addressed all FATF recommendations. Banking friction points are progressively resolving through 2026. This substantially strengthens the ZA→EU bridge pathway.",
  },

  // ── Africa → EU Corridor (The Bridge) ─────────────────────────────────────
  {
    id: "MU-DE-AFRICA-EU-CORRIDOR",
    fromJurisdiction: "MU",
    toJurisdiction: "DE",
    edgeType: "africa_eu_corridor",
    strength: "strong",
    direction: "bidirectional",
    legalBasis: "MoU / Halogate Managed Pathway — FSMA (MU) to BaFin (DE) Regulatory Bridge",
    requirements: [
      "Mauritius FSC VASP licence",
      "BaFin MiCA Article 60 notification",
      "Halogate Forensic State certification",
    ],
    limitations: ["Requires institutional-grade forensic attestations"],
    notes:
      "Strategic corridor for African CASP ingress to EU markets. BaFin serves as the primary EU landing point.",
  },
];

// ---------------------------------------------------------------------------
// Market Access Pathways
// ---------------------------------------------------------------------------

export const MARKET_ACCESS_PATHWAYS: MarketAccessPathway[] = [
  // ── PATH 1: US → EU via Mauritius (Recommended) ───────────────────────────
  {
    id: "US-EU-MAURITIUS-BRIDGE",
    name: "US → EU via Mauritius Bridge",
    description:
      "A US crypto firm establishes or partners with a Mauritius FSC-licensed VASP to access the EU market under MiCA Article 60 third-country recognition, with Halogate managing compliance across all three jurisdictions.",
    originRegion: "us",
    targetMarket: "EU (all 27 member states via MiCA passporting)",
    bridgeJurisdictions: ["MU"],
    rationale:
      "Mauritius holds a GDPR adequacy decision, has VAITOS Act controls aligned with MiCA, is IOSCO-member, uses English common law, and is actively negotiating formal ESMA equivalence. It is the fastest, most credible African bridge to EU market for US firms.",
    steps: [
      {
        order: 1,
        title: "US Baseline Compliance",
        description:
          "Ensure FinCEN MSB registration, AML/BSA programme, and any applicable state MTL are in place for US operations.",
        jurisdiction: "US",
        framework: "US-FINCEN",
        estimatedWeeks: 4,
        halogate_module: "Blockchain Hub → US Regulatory",
      },
      {
        order: 2,
        title: "Mauritius FSC VASP Licence",
        description:
          "Establish Mauritius entity and apply for FSC Virtual Asset licence under VAITOS Act 2021. Requires: registered office, local director, capital adequacy, AML programme, and cybersecurity controls.",
        jurisdiction: "MU",
        framework: "MU-VAITOS",
        estimatedWeeks: 12,
        halogate_module: "MiCA & DORA → Africa Bridge Compliance",
      },
      {
        order: 3,
        title: "MiCA-Alignment of Mauritius Entity",
        description:
          "Align the Mauritius entity's governance, prudential, and operational controls with MiCA Article 62-79 requirements to facilitate EU NCA review under Article 60.",
        jurisdiction: "MU",
        framework: "MiCA",
        estimatedWeeks: 8,
        halogate_module: "MiCA & DORA → CASP Compliance",
      },
      {
        order: 4,
        title: "MiCA Article 60 Third-Country Application",
        description:
          "Apply to the target EU member state NCA for recognition as a third-country CASP under MiCA Article 60. Register with ESMA. Provide full compliance documentation via Halogate.",
        jurisdiction: "EU",
        framework: "MiCA",
        estimatedWeeks: 24,
        halogate_module: "MiCA & DORA → Third-Country Access",
      },
      {
        order: 5,
        title: "EU Operations + US Marketing",
        description:
          "Begin EU operations under MiCA Article 60 third-country recognition. EU clients serviced by Mauritius entity. US firm provides technology, liquidity, and US marketing. Both firms listed on Halogate network for cross-referrals.",
        jurisdiction: "EU",
        framework: "MiCA",
        estimatedWeeks: 0,
        halogate_module: "Global Market Access → Network Directory",
      },
    ],
    totalEstimatedWeeks: 48,
    complexity: "medium",
    valueProposition: {
      originFirm:
        "US firm gains EU market presence and institutional credibility without building EU subsidiary from scratch.",
      bridgeFirm:
        "Mauritius entity gains US technology partner, US distribution network, and increased AUM.",
      targetMarket:
        "EU clients gain access to US-grade technology and liquidity with MiCA-compliant protection.",
      halogate:
        "Manages compliance across US (FinCEN/SEC), Mauritius (VAITOS), and EU (MiCA/DORA/GDPR) in one platform.",
    },
  },

  // ── PATH 2: US → EU via South Africa ─────────────────────────────────────
  {
    id: "US-EU-SOUTH-AFRICA-BRIDGE",
    name: "US → EU via South Africa Bridge",
    description:
      "A US firm partners with a South Africa FSCA-licensed CASP to access EU institutional markets under MiCA Article 60, leveraging South Africa's G20/FSB standing.",
    originRegion: "us",
    targetMarket: "EU (institutional clients, professional investors)",
    bridgeJurisdictions: ["ZA"],
    rationale:
      "South Africa's G20 and FSB membership provides credibility with EU institutional investors. FSCA CASP licensing aligns with MiCA prudential standards. Best for firms targeting European institutional asset managers rather than retail.",
    steps: [
      {
        order: 1,
        title: "US Baseline + FATF AML",
        description:
          "Establish FinCEN MSB, OFAC screening, and Travel Rule compliance as baseline.",
        jurisdiction: "US",
        framework: "US-FINCEN",
        estimatedWeeks: 4,
        halogate_module: "Blockchain Hub → AML/CFT",
      },
      {
        order: 2,
        title: "South Africa FSCA FAIS Licence",
        description:
          "Apply for FSCA FAIS Category I licence for crypto assets. Requires Key Individual RE examination, capital adequacy (ZAR 1M+), professional indemnity insurance, FIC Act compliance.",
        jurisdiction: "ZA",
        framework: "ZA-FSCA",
        estimatedWeeks: 16,
        halogate_module: "MiCA & DORA → Africa Bridge Compliance",
      },
      {
        order: 3,
        title: "POPIA + GDPR Data Bridge",
        description:
          "Establish Standard Contractual Clauses for EU↔SA data transfers (POPIA not GDPR-adequate). Align POPIA compliance with GDPR requirements for EU customer data.",
        jurisdiction: "ZA",
        framework: "ZA-POPIA",
        estimatedWeeks: 4,
        halogate_module: "Privacy & Data → Cross-Border Transfers",
      },
      {
        order: 4,
        title: "MiCA Article 60 Third-Country Application",
        description:
          "Apply to EU NCA for third-country CASP recognition, presenting FSCA licence and G20/FSB regulatory standing as key credibility factors.",
        jurisdiction: "EU",
        framework: "MiCA",
        estimatedWeeks: 24,
        halogate_module: "MiCA & DORA → Third-Country Access",
      },
    ],
    totalEstimatedWeeks: 48,
    complexity: "high",
    valueProposition: {
      originFirm: "US firm accesses EU institutional markets via a G20-recognised African partner.",
      bridgeFirm: "South African CASP gains US technology partner and international standing.",
      targetMarket:
        "EU institutional investors gain access to African market liquidity and US technology.",
      halogate:
        "Manages US (FinCEN/SEC), SA (FSCA/POPIA/FIC), and EU (MiCA/GDPR) compliance holistically.",
    },
  },

  // ── PATH 3: EU → US Marketing ─────────────────────────────────────────────
  {
    id: "EU-US-MARKETING",
    name: "EU CASP → US Market Visibility",
    description:
      "A MiCA-authorised EU CASP gains US market presence through Halogate's network, Regulation S institutional access, and FinCEN MSB registration for US customer onboarding.",
    originRegion: "eu",
    targetMarket: "US (institutional first, retail second)",
    bridgeJurisdictions: [],
    rationale:
      "EU firms have MiCA credibility that US institutional investors increasingly respect. FinCEN MSB registration allows compliant US onboarding. Halogate's US network provides distribution reach that EU firms lack.",
    steps: [
      {
        order: 1,
        title: "MiCA CASP Authorisation",
        description:
          "Ensure MiCA CASP authorisation is in place and all whitepaper, governance, and prudential requirements are met.",
        jurisdiction: "EU",
        framework: "MiCA",
        estimatedWeeks: 0,
        halogate_module: "MiCA & DORA → CASP Compliance",
      },
      {
        order: 2,
        title: "FinCEN MSB Registration",
        description:
          "Register with FinCEN as a Money Services Business. Implement AML/BSA programme, CIP, SAR, CTR, OFAC screening for US customers.",
        jurisdiction: "US",
        framework: "US-FINCEN",
        estimatedWeeks: 4,
        halogate_module: "Blockchain Hub → FinCEN MSB",
      },
      {
        order: 3,
        title: "Regulation S Institutional Programme",
        description:
          "Structure services to qualify for Reg S exemption for non-US persons. Implement documented procedures for US person exclusion and offshore transaction requirements.",
        jurisdiction: "US",
        framework: "US-SEC",
        estimatedWeeks: 3,
        halogate_module: "Blockchain Hub → US-SEC Compliance",
      },
      {
        order: 4,
        title: "Halogate Network Listing",
        description:
          "List on Halogate's Global Market Access directory as an EU MiCA-authorised CASP seeking US distribution. US institutional investors and African bridge partners are notified.",
        jurisdiction: "EU",
        framework: "MiCA",
        estimatedWeeks: 1,
        halogate_module: "Global Market Access → Network Directory",
      },
    ],
    totalEstimatedWeeks: 8,
    complexity: "low",
    valueProposition: {
      originFirm:
        "EU CASP gains US market visibility and institutional distribution without SEC broker-dealer registration.",
      targetMarket: "US institutional investors gain access to MiCA-compliant EU crypto services.",
      halogate:
        "Connects EU MiCA-authorised CASPs with US institutional investors and African bridge partners.",
    },
  },

  // ── PATH 4: Africa → US Notoriety ─────────────────────────────────────────
  {
    id: "AFRICA-US-NOTORIETY",
    name: "African VASP → US Market Visibility",
    description:
      "An African VASP (Mauritius, South Africa, Kenya, Nigeria) gains US institutional visibility and potential US partnership through Halogate's network, demonstrating MiCA-alignment and FATF compliance.",
    originRegion: "africa",
    targetMarket: "US (institutional investors and US crypto firms seeking African bridge)",
    bridgeJurisdictions: [],
    rationale:
      "US firms actively seek credible African VASPs to serve as EU licensing bridges. African VASPs with strong compliance programmes command partnership premiums. Halogate connects them directly.",
    steps: [
      {
        order: 1,
        title: "African Jurisdiction Compliance",
        description:
          "Obtain and maintain VASP/CASP licence in home jurisdiction (Mauritius VAITOS, FSCA FAIS, Kenya VASP, Nigeria SEC ARIP).",
        jurisdiction: "MU",
        framework: "MU-VAITOS",
        estimatedWeeks: 12,
        halogate_module: "MiCA & DORA → Africa Bridge Compliance",
      },
      {
        order: 2,
        title: "MiCA Alignment Certification",
        description:
          "Complete Halogate's MiCA alignment assessment to demonstrate that home-jurisdiction controls meet MiCA Article 60 equivalence standards. Achieve Halogate MiCA-Aligned badge.",
        jurisdiction: "MU",
        framework: "MiCA",
        estimatedWeeks: 6,
        halogate_module: "MiCA & DORA → MiCA Alignment",
      },
      {
        order: 3,
        title: "FATF AML/CFT Verification",
        description:
          "Demonstrate FATF Travel Rule, CDD/EDD, and SAR filing compliance to US institutional standards (OFAC-aligned sanctions screening).",
        jurisdiction: "MU",
        framework: "AML-KYC",
        estimatedWeeks: 4,
        halogate_module: "Blockchain Hub → Travel Rule",
      },
      {
        order: 4,
        title: "Halogate Global Market Access Listing",
        description:
          "List on Halogate's Bridge Partner Directory as a MiCA-aligned African VASP available for US partnership. Visible to US firms seeking EU bridge partnerships.",
        jurisdiction: "MU",
        framework: "MU-VAITOS",
        estimatedWeeks: 1,
        halogate_module: "Global Market Access → Bridge Partner Directory",
      },
    ],
    totalEstimatedWeeks: 23,
    complexity: "medium",
    valueProposition: {
      originFirm:
        "African VASP gains US institutional recognition, partnership enquiries, and premium valuation as a verified EU-bridge entity.",
      bridgeFirm: undefined,
      targetMarket: "US firms gain pre-vetted, compliance-verified African bridge partners.",
      halogate:
        "Earns fees from both sides of the bridge: African VASP compliance management + US firm compliance management.",
    },
  },
];

// ---------------------------------------------------------------------------
// Helper Functions
// ---------------------------------------------------------------------------

/** Get all pathways for a given origin region */
export function getPathwaysByOrigin(originRegion: JurisdictionRegion): MarketAccessPathway[] {
  return MARKET_ACCESS_PATHWAYS.filter((p) => p.originRegion === originRegion);
}

/** Get all edges connecting two jurisdictions */
export function getEdgesBetween(fromId: string, toId: string): LicensingEdge[] {
  return LICENSING_EDGES.filter(
    (e) =>
      (e.fromJurisdiction === fromId && e.toJurisdiction === toId) ||
      (e.direction === "bidirectional" &&
        e.fromJurisdiction === toId &&
        e.toJurisdiction === fromId),
  );
}

/** Get all primary bridge jurisdictions */
export function getPrimaryBridges(): JurisdictionNode[] {
  return JURISDICTION_NODES.filter((n) => n.bridgeRole === "primary_bridge");
}

/** Get all bridge jurisdictions (primary + secondary) */
export function getAllBridges(): JurisdictionNode[] {
  return JURISDICTION_NODES.filter(
    (n) => n.bridgeRole === "primary_bridge" || n.bridgeRole === "secondary_bridge",
  );
}

/** Get the recommended pathway for a US firm seeking EU market access */
export function getRecommendedUSToEUPathway(): MarketAccessPathway {
  return MARKET_ACCESS_PATHWAYS.find((p) => p.id === "US-EU-MAURITIUS-BRIDGE")!;
}

/** Get a jurisdiction node by ID */
export function getJurisdictionById(id: string): JurisdictionNode | undefined {
  return JURISDICTION_NODES.find((n) => n.id === id);
}

/** Get the mesh summary for display */
export function getMeshSummary() {
  return {
    totalJurisdictions: JURISDICTION_NODES.length,
    primaryBridges: getPrimaryBridges().map((n) => n.name),
    totalEdges: LICENSING_EDGES.length,
    totalPathways: MARKET_ACCESS_PATHWAYS.length,
    threeWayValue: {
      us: "EU market access via African bridge jurisdiction (MiCA Article 60)",
      eu: "US marketing distribution + African market access through Halogate network",
      africa: "US institutional notoriety + premium valuations as EU licensing bridges",
      halogate: "The compliance infrastructure connecting all three markets",
    },
  };
}
