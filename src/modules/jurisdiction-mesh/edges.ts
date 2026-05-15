import { LicensingEdge } from './types';

/** 
 * Licensing Edges 
 * 
 * Defines the regulatory relationships between jurisdictions in the mesh.
 */
export const LICENSING_EDGES: LicensingEdge[] = [
  // ── Mauritius → EU ────────────────────────────────────────────────────────
  {
    id: 'MU-EU-GDPR-ADEQUACY',
    fromJurisdiction: 'MU',
    toJurisdiction: 'EU',
    edgeType: 'gdpr_adequacy',
    strength: 'direct',
    direction: 'bidirectional',
    legalBasis: 'EU Commission Adequacy Decision — Mauritius (2018, confirmed 2023)',
    requirements: [
      'Mauritius entity must comply with the Data Protection Act 2017',
      'FSC registration',
      'DPO appointment per Mauritius DPA'
    ],
    limitations: ['Data adequacy covers personal data only, not financial data sovereignty'],
    notes: 'Data flows freely EU↔Mauritius without SCCs. Critical for EU firms operating Mauritius branches and vice versa.',
  },
  {
    id: 'MU-EU-VAITOS-MICA',
    fromJurisdiction: 'MU',
    toJurisdiction: 'EU',
    edgeType: 'equivalence',
    strength: 'strong',
    direction: 'unidirectional',
    legalBasis: 'Mauritius VAITOS Act 2021 (FSC) + EU MiCA Article 60 third-country equivalence pathway',
    requirements: [
      'Mauritius FSC VASP/CASP licence in good standing',
      'Compliance with VAITOS Act AML/CFT requirements',
      'Capital adequacy aligned with MiCA Article 62',
      'Application to relevant EU NCA under MiCA Article 60',
      'ESMA registration on third-country CASP register'
    ],
    limitations: [
      'Formal ESMA equivalence decision for Mauritius still pending (negotiations advanced as of Q1 2026; formal decision expected H2 2026)',
      'Until equivalence decision, third-country CASP rules apply (Article 60)',
      'Eligible only for professional/institutional clients initially'
    ],
    notes: 'STRONGEST African bridge to EU. Mauritius has advanced MiCA equivalence negotiations with ESMA as of early 2026 — formal decision expected H2 2026. FSC-licensed CASPs can apply to EU NCAs for third-country recognition under MiCA Article 60 now, ahead of formal equivalence.',
  },
  {
    id: 'MU-EU-NCA-MOU',
    fromJurisdiction: 'MU',
    toJurisdiction: 'EU',
    edgeType: 'mou',
    strength: 'strong',
    direction: 'bidirectional',
    legalBasis: 'FSC Mauritius bilateral regulatory cooperation agreements with EU NCAs (France AMF, Germany BaFin, Malta MFSA)',
    requirements: ['FSC licence', 'Notification to relevant NCA'],
    limitations: ['MoU does not grant automatic market access — it facilitates supervisory cooperation and information sharing'],
    notes: 'Operational supervisory cooperation. Enables faster NCA review of Mauritius-licensed firms seeking EU authorisation.',
  },

  // ── South Africa → EU ─────────────────────────────────────────────────────
  {
    id: 'ZA-EU-FSCA-MICA',
    fromJurisdiction: 'ZA',
    toJurisdiction: 'EU',
    edgeType: 'equivalence',
    strength: 'moderate',
    direction: 'unidirectional',
    legalBasis: 'FSCA CASP licence + MiCA Article 60 third-country pathway + FSB/IOSCO standing',
    requirements: [
      'Valid FSCA FAIS Category I licence for crypto assets',
      'FIC Act AML/CFT compliance',
      'Capital adequacy equivalent to MiCA Article 62',
      'Application to EU NCA under MiCA Article 60',
      'Professional indemnity insurance covering EU territories'
    ],
    limitations: [
      'No formal ESMA equivalence decision for South Africa yet',
      'POPIA not GDPR-adequate (additional data transfer mechanisms required)',
      'More regulatory friction than Mauritius path'
    ],
    notes: 'South Africa G20/FSB membership gives FSCA-licensed firms strong credibility with EU regulators. Most viable for institutional-grade operators.',
  },

  // ── Kenya → EU ────────────────────────────────────────────────────────────
  {
    id: 'KE-EU-VASP-MICA',
    fromJurisdiction: 'KE',
    toJurisdiction: 'EU',
    edgeType: 'market_access',
    strength: 'moderate',
    direction: 'unidirectional',
    legalBasis: 'Kenya VASP Act 2025 + MiCA Article 60 third-country pathway',
    requirements: [
      'Kenya CMA/CBK dual-regulator VASP licence',
      'FATF-compliant AML/CFT programme',
      'Capital adequacy assessment relative to MiCA Article 62',
      'Application to EU NCA under MiCA Article 60'
    ],
    limitations: [
      'Implementation phase (VASP Act 2025 launched February 2025; CMA/CBK dual-oversight now active as of 2026)',
      'Smaller financial sector than South Africa or Mauritius',
      'Kenya DPA not formally GDPR-adequate (SCCs required for EU data transfers)'
    ],
    notes: 'Best for East Africa-focused firms expanding to EU. The dual-regulator model mirrors EU approach, easing NCA review.',
  },

  // ── US → EU (direct — the hard path) ─────────────────────────────────────
  {
    id: 'US-EU-DIRECT-MICA',
    fromJurisdiction: 'US',
    toJurisdiction: 'EU',
    edgeType: 'market_access',
    strength: 'nascent',
    direction: 'unidirectional',
    legalBasis: 'MiCA Articles 59-61 (authorisation, passporting, third-country access)',
    requirements: [
      'Establish EU legal entity (subsidiary or branch)',
      'Apply for MiCA CASP authorisation with home-member-state NCA',
      'Minimum capital per MiCA Article 62',
      'Full governance, risk management, compliance functions in EU',
      'Appoint EU-qualified management body',
      'DORA ICT resilience programme',
      'EU AML/CFT programme per 6AMLD'
    ],
    limitations: [
      'EU legal entity required — no US firm can operate directly without it',
      'Typically 12-24 months for NCA review',
      'Significant operational cost of EU subsidiary',
      'Must comply with all MiCA, DORA, GDPR, AML requirements simultaneously'
    ],
    notes: 'The "go direct" path for US firms with sufficient resources. High barrier, but grants full EU passport across all 27 member states. Halogate prepares firms end-to-end.',
  },

  // ── US → EU via Africa Bridge ─────────────────────────────────────────────
  {
    id: 'US-MU-EU-BRIDGE',
    fromJurisdiction: 'US',
    toJurisdiction: 'EU',
    edgeType: 'bridge_partnership',
    strength: 'strong',
    direction: 'unidirectional',
    legalBasis: 'Partnership / acquisition of Mauritius FSC-licensed VASP + MiCA Article 60 third-country pathway',
    requirements: [
      'Partner with or establish a Mauritius FSC-licensed entity',
      'Mauritius VAITOS Act compliance',
      'Joint application for MiCA Article 60 third-country recognition',
      'US firm provides technology/liquidity; Mauritius entity provides regulatory wrapper',
      'Profit-sharing / licensing arrangement structured by counsel'
    ],
    limitations: [
      'Requires genuine Mauritius operations (not just a shell)',
      'US firm still needs FinCEN MSB for US-side operations',
      'Legal structuring complexity (US SEC + FSC + MiCA three-way compliance)'
    ],
    notes: 'THE RECOMMENDED PATH for mid-market US crypto firms. Lower cost than going direct. Mauritius provides the EU licensing bridge. Halogate manages compliance for all three jurisdictions in one platform.',
  },
  {
    id: 'US-ZA-EU-BRIDGE',
    fromJurisdiction: 'US',
    toJurisdiction: 'EU',
    edgeType: 'bridge_partnership',
    strength: 'moderate',
    direction: 'unidirectional',
    legalBasis: 'Partnership with South Africa FSCA-licensed CASP + MiCA Article 60',
    requirements: [
      'Partner with South Africa FSCA FAIS-licensed entity',
      'Joint MiCA Article 60 third-country application',
      'Shared AML/CFT programme covering US (FinCEN) + SA (FIC) + EU (6AMLD)'
    ],
    limitations: [
      'SA POPIA + GDPR requires separate data transfer mechanisms',
      'More complex three-way regulatory programme than Mauritius path'
    ],
    notes: 'Preferred for US firms with existing African institutional relationships or South Africa operations. SA\'s G20 standing provides institutional credibility.',
  },

  // ── EU → US ───────────────────────────────────────────────────────────────
  {
    id: 'EU-US-REGULATION-S',
    fromJurisdiction: 'EU',
    toJurisdiction: 'US',
    edgeType: 'market_access',
    strength: 'moderate',
    direction: 'unidirectional',
    legalBasis: 'SEC Regulation S (17 CFR 230.901-905) — offshore transactions to non-US persons',
    requirements: [
      'Transactions occur outside the US',
      'No directed selling efforts in the US',
      'Investor not a US person (as defined under Reg S)',
      'Compliance with applicable non-US securities laws'
    ],
    limitations: [
      'Cannot solicit US retail investors',
      'Restricted securities have lockup periods',
      'Does not cover crypto commodities (CFTC jurisdiction)'
    ],
    notes: 'EU MiCA-licensed CASPs can engage US institutional investors under Reg S without SEC registration. Limited to offshore/non-US persons.',
  },
  {
    id: 'EU-US-REVERSE-SOL',
    fromJurisdiction: 'EU',
    toJurisdiction: 'US',
    edgeType: 'market_access',
    strength: 'moderate',
    direction: 'unidirectional',
    legalBasis: 'MiCA Article 61 (reverse solicitation) + SEC no-action relief principles',
    requirements: [
      'Client initiates the relationship (not EU firm soliciting)',
      'No advertising, marketing, or cold outreach to US persons',
      'Document evidence that client approached the EU firm first',
      'Services provided exclusively at client initiative'
    ],
    limitations: [
      'Very narrow carve-out — cannot be used systematically',
      'One marketing email to a US person invalidates the exemption for that client',
      'US SEC may still require registration if serving US clients at scale'
    ],
    notes: 'Allows EU MiCA-licensed CASPs to serve US clients who approach them first, without SEC registration. Halogate documents and tracks reverse solicitation compliance.',
  },
  {
    id: 'EU-US-FINCEN-MSB',
    fromJurisdiction: 'EU',
    toJurisdiction: 'US',
    edgeType: 'market_access',
    strength: 'strong',
    direction: 'unidirectional',
    legalBasis: 'FinCEN MSB Registration (31 CFR 1022) — required for any foreign firm transmitting money to/from US',
    requirements: [
      'FinCEN MSB registration (Form 107)',
      'AML/BSA programme meeting 31 CFR 1022.210',
      'CIP/CDD/EDD for US customers',
      'SAR filing capability',
      'OFAC sanctions screening',
      'Travel Rule compliance for US-side transfers'
    ],
    limitations: [
      'MSB registration does not replace SEC broker-dealer or CFTC registration for securities/derivatives',
      'State money transmitter licences may also be required (50-state patchwork)',
      'NY BitLicense required for NY retail customers'
    ],
    notes: 'Minimum requirement for any EU CASP wanting to accept US customer funds. Halogate tracks both MiCA and FinCEN obligations in one dashboard.',
  },

  // ── Africa → US ───────────────────────────────────────────────────────────
  {
    id: 'AF-US-IOSCO',
    fromJurisdiction: 'MU',
    toJurisdiction: 'US',
    edgeType: 'mou',
    strength: 'moderate',
    direction: 'bidirectional',
    legalBasis: 'IOSCO Multilateral Memorandum of Understanding (MMoU) — supervisory cooperation',
    requirements: [
      'Jurisdiction must be IOSCO MMoU signatory',
      'Regulatory cooperation on enforcement actions',
      'Information sharing on investigations'
    ],
    limitations: [
      'IOSCO MMoU facilitates cooperation, does not grant market access',
      'US SEC still requires registration for US market services'
    ],
    notes: 'IOSCO membership (Mauritius, South Africa, Kenya, Nigeria) signals regulatory credibility to US institutional investors. Supports Halogate\'s Africa→US visibility mission.',
  },

  // ── FATF alignment edges (universal) ─────────────────────────────────────
  {
    id: 'MU-FATF',
    fromJurisdiction: 'MU',
    toJurisdiction: 'EU',
    edgeType: 'fatf_alignment',
    strength: 'strong',
    direction: 'bidirectional',
    legalBasis: 'FATF Mutual Evaluation — Mauritius (removed from grey list 2021)',
    requirements: ['FATF-compliant AML/CFT programme', 'Travel Rule implementation'],
    limitations: ['FATF compliance is necessary but not sufficient for EU market access'],
    notes: 'Mauritius was removed from FATF grey list in 2021, restoring EU banking relationships. Critical for Trust & Credibility.',
  },
  {
    id: 'ZA-FATF',
    fromJurisdiction: 'ZA',
    toJurisdiction: 'EU',
    edgeType: 'fatf_alignment',
    strength: 'strong',
    direction: 'bidirectional',
    legalBasis: 'FATF Mutual Evaluation — South Africa removed from grey list February 2025 after successfully completing FATF action plan',
    requirements: [
      'Maintain FATF-compliant AML/CFT programme (FIC Act)',
      'Travel Rule implementation per FICA amendments',
      'Continued FSCA/FIC supervisory cooperation with FATF'
    ],
    limitations: [
      'POPIA is not GDPR-adequate — EU-SA data transfers still require Article 46 SCCs',
      'SA banking sector still rebuilding correspondent relationships post-grey list (ongoing in 2026)'
    ],
    notes: 'South Africa was removed from the FATF grey list in February 2025 after completing its action plan. FSCA and FIC successfully addressed all FATF recommendations. Banking friction points are progressively resolving through 2026. This substantially strengthens the ZA→EU bridge pathway.',
  },
];
