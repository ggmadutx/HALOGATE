import { JurisdictionNode } from './types';

/** 
 * Jurisdiction Nodes 
 * 
 * Defines the core jurisdictions in the Africa-EU-US mesh.
 */
export const JURISDICTION_NODES: JurisdictionNode[] = [
  // ── US ────────────────────────────────────────────────────────────────────
  {
    id: 'US',
    name: 'United States',
    shortName: 'US',
    region: 'us',
    regulatoryBodies: ['SEC', 'FinCEN', 'CFTC', 'OCC', 'NYDFS', 'Federal Reserve'],
    availableLicences: ['broker_dealer', 'mlt', 'banking'],
    euRelationship: {
      type: 'mou',
      notes: 'SEC-ESMA MoU on cross-border supervisory cooperation; no formal MiCA equivalence decision yet. US firms cannot passport into EU without MiCA CASP authorisation.'
    },
    usRelationship: {
      type: 'none',
      notes: 'Home jurisdiction.'
    },
    bridgeRole: 'us_gateway',
    strategicValue: 'Largest capital markets in the world. EU-licensed CASPs want US distribution. US firms need EU licensing pathway via African bridges or direct MiCA authorisation.',
    frameworks: ['US-SEC', 'US-FINCEN', 'US-CFTC', 'US-OCC', 'NY-BITLICENSE', 'US-STATE-MTL', 'US-GENIUS', 'AML-KYC', 'TravelRule'],
  },

  // ── EU (as a whole) ───────────────────────────────────────────────────────
  {
    id: 'EU',
    name: 'European Union',
    shortName: 'EU',
    region: 'eu',
    regulatoryBodies: ['ESMA', 'EBA', 'National Competent Authorities (27 NCAs)'],
    availableLicences: ['casp', 'payment', 'banking', 'emi'],
    euRelationship: {
      type: 'member',
      notes: 'Home jurisdiction. MiCA CASP authorisation in one member state passports across all 27.'
    },
    usRelationship: {
      type: 'mou',
      notes: 'SEC-ESMA MoU; no formal crypto equivalence. EU CASPs can serve US institutional clients under Regulation S and reverse solicitation.'
    },
    bridgeRole: 'none',
    strategicValue: 'MiCA CASP licence passports across 27 EU member states. EU is the target market for US and African firms. EU firms want US marketing reach.',
    frameworks: ['MiCA', 'DORA', 'GDPR', 'MiFID II', 'AML-KYC', 'TravelRule'],
  },

  // ── Mauritius (PRIMARY BRIDGE) ────────────────────────────────────────────
  {
    id: 'MU',
    name: 'Mauritius',
    shortName: 'Mauritius',
    region: 'africa',
    regulatoryBodies: ['Financial Services Commission (FSC)', 'Bank of Mauritius (BoM)'],
    availableLicences: ['vasp', 'payment', 'banking'],
    euRelationship: {
      type: 'adequacy',
      notes: 'EU GDPR adequacy decision in force — data flows freely EU↔Mauritius. FSC has bilateral regulatory cooperation agreements with multiple EU NCAs. VAITOS Act 2021 structurally aligned with MiCA principles. Mauritius is actively seeking formal MiCA equivalence recognition from ESMA.'
    },
    usRelationship: {
      type: 'iosco',
      notes: 'Mauritius FSC is IOSCO member (signatory to IOSCO MMoU). Bilateral Investment Treaty with the US. FATF-compliant AML/CFT framework. English-speaking, common-law jurisdiction familiar to US counsel.'
    },
    bridgeRole: 'primary_bridge',
    strategicValue: 'THE prime bridge jurisdiction. GDPR adequacy + VAITOS Act aligned with MiCA + IOSCO membership + English common law + strategic Indian Ocean location. A US firm partnering with or establishing a Mauritius FSC-licensed VASP gains the most credible pathway to EU market presence through an African licence.',
    frameworks: ['MU-VAITOS', 'AML-KYC', 'TravelRule', 'GDPR'],
  },

  // ── South Africa ──────────────────────────────────────────────────────────
  {
    id: 'ZA',
    name: 'South Africa',
    shortName: 'South Africa',
    region: 'africa',
    regulatoryBodies: ['FSCA', 'SARB', 'FIC', 'Information Regulator'],
    availableLicences: ['vasp', 'payment', 'banking', 'broker_dealer'],
    euRelationship: {
      type: 'mou',
      notes: 'FSCA has regulatory engagement with ESMA. South Africa is FSB member (G20), providing credibility with EU regulators. FSCA crypto licensing framework aligns with MiCA prudential requirements. EU-SA Investment Framework agreement. POPIA is GDPR-equivalent (not formal adequacy but functionally aligned).'
    },
    usRelationship: {
      type: 'iosco',
      notes: 'FSCA is IOSCO member. US-SA bilateral trade relations. G20 membership. SEC MoU with FSCA. Most developed capital market in Africa — institutional US investors are familiar with SA financial infrastructure.'
    },
    bridgeRole: 'primary_bridge',
    strategicValue: 'Africa\'s most developed financial market. FSCA CASP licensing aligns with MiCA Article 62 prudential requirements. US firms see South Africa as a credible, institutional-grade bridge. South African firms gain US notoriety through Halogate\'s network. G20 / FSB membership provides international standing.',
    frameworks: ['ZA-FSCA', 'ZA-POPIA', 'AML-KYC', 'TravelRule'],
  },

  // ── Kenya ─────────────────────────────────────────────────────────────────
  {
    id: 'KE',
    name: 'Kenya',
    shortName: 'Kenya',
    region: 'africa',
    regulatoryBodies: ['Capital Markets Authority (CMA)', 'Central Bank of Kenya (CBK)', 'ODPC'],
    availableLicences: ['vasp', 'payment'],
    euRelationship: {
      type: 'mou',
      notes: 'Kenya DPA 2019 closely mirrors GDPR data subject rights and breach notification. CMA has MoU with multiple EU regulators. Kenya VASP Act 2025 introduces dual-regulator oversight (CBK + CMA) mirroring EU\'s dual-authority approach under MiCA/DORA.'
    },
    usRelationship: {
      type: 'iosco',
      notes: 'CMA is IOSCO member. FATF-compliant. Kenya is a regional fintech hub — Silicon Savannah attracts US tech investment. Bilateral trade framework with US. English common law jurisdiction.'
    },
    bridgeRole: 'secondary_bridge',
    strategicValue: 'East Africa\'s fintech hub. Kenya VASP Act 2025 dual-regulator structure (CBK + CMA) parallels EU\'s approach. GDPR-equivalent data protection. Growing institutional interest from US and EU investors. US firms can use Kenya VASP licence as East Africa entry + stepping stone toward EU presence.',
    frameworks: ['KE-VASP', 'KE-DPA', 'AML-KYC', 'TravelRule'],
  },

  // ── Nigeria ───────────────────────────────────────────────────────────────
  {
    id: 'NG',
    name: 'Nigeria',
    shortName: 'Nigeria',
    region: 'africa',
    regulatoryBodies: ['SEC Nigeria', 'CBN', 'NFIU', 'NDPC'],
    availableLicences: ['vasp', 'payment', 'banking'],
    euRelationship: {
      type: 'mou',
      notes: 'NDPA 2023 is structurally equivalent to GDPR (breach notification, DPIA, data subject rights). SEC Nigeria has regulatory cooperation with IOSCO members. Nigeria is Africa\'s largest economy — EU firms want Nigerian market access; Nigerian firms want EU credibility.'
    },
    usRelationship: {
      type: 'iosco',
      notes: 'SEC Nigeria is IOSCO member. NFIU is Egmont Group member (financial intelligence sharing). Nigeria has significant diaspora investment from US. US investors are active in Nigerian fintech (Flutterwave, Interswitch, etc.).'
    },
    bridgeRole: 'secondary_bridge',
    strategicValue: 'Africa\'s largest economy and crypto market. Nigeria SEC VASP/ARIP licensing creates regulatory credibility. NDPA 2023 GDPR-alignment eases EU data-sharing. For US firms, Nigeria provides enormous West Africa market access. Nigerian firms listed on Halogate gain significant US institutional visibility.',
    frameworks: ['NG-SEC-VASP', 'NG-NDPA', 'AML-KYC', 'TravelRule', 'NG-AI-Commission'],
  },

  // ── Rwanda ────────────────────────────────────────────────────────────────
  {
    id: 'RW',
    name: 'Rwanda',
    shortName: 'Rwanda',
    region: 'africa',
    regulatoryBodies: ['National Bank of Rwanda (BNR)', 'Rwanda Finance Limited (RFL)', 'Capital Market Authority'],
    availableLicences: ['vasp', 'payment'],
    euRelationship: {
      type: 'mou',
      notes: 'Rwanda Finance Limited actively seeks EU regulatory partnerships. Kigali International Financial Centre (KIFC) modelled on Mauritius and Singapore. Rwanda has bilateral investment treaties with multiple EU member states. English common law jurisdiction.'
    },
    usRelationship: {
      type: 'mou',
      notes: 'US-Rwanda Trade and Investment Framework. FATF-aligned AML. Rwanda is actively attracting US fintech investment through KIFC incentives.'
    },
    bridgeRole: 'secondary_bridge',
    strategicValue: 'Emerging as Africa\'s most innovation-friendly regulatory jurisdiction. KIFC offering competitive VASP licensing. EU bilateral investment treaties. Pro-business regulatory environment. Good stepping stone for firms that want a clean, emerging-market African licence.',
    frameworks: ['AML-KYC', 'TravelRule'],
  },
];
