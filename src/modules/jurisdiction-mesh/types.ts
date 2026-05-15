/**
 * Jurisdiction Mesh / Topology Types
 * 
 * Part of HALOGATE V1 — Africa-EU-US Cross-Border Regulatory Mesh
 */

export interface ComplianceControl {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: string;
  framework: string;
  domain: string;
  implementationGuidance?: string;
  testingProcedure?: string;
  evidenceRequired?: string[];
}

export type JurisdictionRegion = 'us' | 'eu' | 'africa' | 'global';

export type LicenceCategory =
  | 'vasp'          // Virtual Asset Service Provider
  | 'casp'          // Crypto-Asset Service Provider (MiCA term)
  | 'payment'       // Payment institution / e-money
  | 'banking'       // Banking / OCC / national bank
  | 'broker_dealer' // SEC broker-dealer / ATS
  | 'mlt'           // Money / digital-asset transmitter
  | 'emi';          // E-money institution

export type EdgeType =
  | 'equivalence'         // Regulator formally recognises the other's licence as equivalent
  | 'passporting'         // Authorisation in one jurisdiction extends to another
  | 'mou'                 // Memorandum of Understanding / information-sharing agreement
  | 'market_access'       // Pathway to access the target market (may require additional steps)
  | 'gdpr_adequacy'       // EU Commission adequacy decision (data flows freely)
  | 'fatf_alignment'      // Jurisdiction is FATF-compliant / grey / black listed
  | 'bridge_partnership'; // Commercial partnership using bridge licence

export type EdgeStrength = 'direct' | 'strong' | 'moderate' | 'nascent';

export type BridgeRole =
  | 'primary_bridge'   // Key jurisdictions US firms should target for EU access
  | 'secondary_bridge' // Alternative bridges with more friction
  | 'us_gateway'       // Jurisdictions that ease Africa/EU firms entering US
  | 'none';

/** A jurisdiction (country or region) in the mesh */
export interface JurisdictionNode {
  id: string;
  name: string;
  shortName: string;
  region: JurisdictionRegion;
  regulatoryBodies: string[];
  availableLicences: LicenceCategory[];
  euRelationship: {
    type: 'member' | 'adequacy' | 'equivalent' | 'mou' | 'none';
    notes: string;
  };
  usRelationship: {
    type: 'treaty' | 'mou' | 'iosco' | 'fatf' | 'none';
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
  direction: 'unidirectional' | 'bidirectional';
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
  complexity: 'low' | 'medium' | 'high';
  /** What each party gains */
  valueProposition: {
    originFirm: string;
    bridgeFirm?: string;
    targetMarket: string;
    halogate: string;
  };
}
