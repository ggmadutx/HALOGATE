import { ControlDefinition, FRAMEWORKS, FrameworkDefinition } from "./types";
import { SOC2_CONTROLS } from "./us/soc2";
import { ISO27001_CONTROLS } from "./eu/iso27001";
import { GDPR_CONTROLS } from "./eu/gdpr";
import { HIPAA_CONTROLS } from "./us/hipaa";
import { MICA_CONTROLS } from "./eu/mica";
import { DORA_CONTROLS } from "./eu/dora";
import { PCI_DSS_CONTROLS } from "./pci-dss";
import { NIST_CSF_CONTROLS } from "./us/nist-csf";
import { CCPA_CONTROLS } from "./us/ccpa";
import { ISO27701_CONTROLS } from "./eu/iso27701";
import { VASP_CONTROLS } from "./vasp";
import { TRAVEL_RULE_CONTROLS } from "./travel-rule";
import { CRYPTO_SHRED_CONTROLS } from "./crypto-shred";
import { SMART_CONTRACT_CONTROLS } from "./smart-contract";
import { DAO_GOV_CONTROLS } from "./dao-gov";
import { STABLECOIN_CONTROLS } from "./stablecoin";
import { DEFI_CONTROLS } from "./defi";
import { AML_KYC_CONTROLS } from "./aml-kyc";
import {
  SINGAPORE_MAS_CONTROLS,
  SINGAPORE_PDPA_CONTROLS,
  UAE_VARA_CONTROLS,
  ADGM_FSRA_CONTROLS,
  ALL_APAC_MENA_CONTROLS,
  APAC_MENA_CONTROL_SUMMARY,
  getSingaporeMASControls,
  getSingaporePDPAControls,
  getUAEVARAControls,
  getUAEADGMControls,
  getSingaporeControls,
  getUAEControls,
  getAllAPACMENAControls,
} from "./apac-mena-frameworks";
import {
  HONG_KONG_SFC_CONTROLS,
  HONG_KONG_PDPO_CONTROLS,
  JAPAN_FSA_CONTROLS,
  JAPAN_APPI_CONTROLS,
  ALL_ASIA_CONTROLS,
  ASIA_CONTROL_SUMMARY,
} from "./asia-frameworks";
import {
  SOUTH_KOREA_PIPA_CONTROLS,
  KOREA_FSC_CONTROLS,
  AUSTRALIA_PRIVACY_CONTROLS,
  AUSTRALIA_ASIC_CONTROLS,
  ALL_KOREA_CONTROLS,
  ALL_AUSTRALIA_CONTROLS,
  ALL_KOREA_AUSTRALIA_CONTROLS,
  KOREA_AUSTRALIA_CONTROL_SUMMARY,
} from "./korea-australia-frameworks";
import {
  HONG_KONG_SFC_TIER2_CONTROLS,
  HONG_KONG_PDPO_TIER2_CONTROLS,
  JAPAN_FSA_TIER2_CONTROLS,
  JAPAN_APPI_TIER2_CONTROLS,
  SOUTH_KOREA_PIPA_TIER2_CONTROLS,
  getHongKongSFCControls,
  getHongKongPDPOControls,
  getJapanFSAControls,
  getJapanAPPIControls,
  getSouthKoreaPIPAControls,
  getHongKongControls,
  getJapanControls,
  getAllAPACTier2Controls,
  APAC_TIER2_CONTROL_SUMMARY,
} from "./apac-tier2-frameworks";
import {
  australiaASICControls,
  australiaPrivacyActControls,
  chinaPIPLControls,
  indiaDPDPAControls,
  thailandPDPAControls,
  getAustraliaASICControls,
  getAustraliaPrivacyActControls,
  getChinaPIPLControls,
  getIndiaDPDPAControls,
  getThailandPDPAControls,
  getAustraliaControls,
  getAllAPACTier3Controls,
  APAC_TIER3_CONTROL_SUMMARY,
} from "./apac-tier3-frameworks";
import {
  nzPrivacyActControls,
  mexicoLfpdpppControls,
  nzLatamControls,
  getNzLatamControlCount,
} from "./nz-latam-frameworks";
import {
  SEC_CONTROLS,
  FINCEN_CONTROLS,
  CFTC_CONTROLS,
  OCC_CONTROLS,
  BITLICENSE_CONTROLS,
  STATE_MTL_CONTROLS,
  ALL_US_REGULATORY_CONTROLS,
  US_REGULATORY_CONTROL_SUMMARY,
} from "./us/us-regulatory-frameworks";
import {
  NIGERIA_NDPA_CONTROLS,
  KENYA_DPA_CONTROLS,
  GHANA_DPA_CONTROLS,
  NIGERIA_SEC_VASP_CONTROLS,
  KENYA_VASP_CONTROLS,
  SOUTH_AFRICA_FSCA_CONTROLS,
  AU_AI_STRATEGY_CONTROLS,
  NIGERIA_AI_COMMISSION_CONTROLS,
  ALL_AFRICA_CONTROLS,
  AFRICA_CONTROL_SUMMARY,
} from "./africa/africa-frameworks";
import {
  MAURITIUS_VAITOS_CONTROLS,
  MICA_THIRD_COUNTRY_CONTROLS,
  CROSS_BORDER_DATA_BRIDGE_CONTROLS,
  ALL_AFRICA_EU_BRIDGE_CONTROLS,
  AFRICA_EU_BRIDGE_SUMMARY,
  getBridgeControlsByJurisdiction,
  getCriticalEUAccessControls,
} from "./africa/africa-eu-bridge";
import {
  JURISDICTION_NODES,
  LICENSING_EDGES,
  MARKET_ACCESS_PATHWAYS,
  getPathwaysByOrigin,
  getEdgesBetween,
  getPrimaryBridges,
  getAllBridges,
  getRecommendedUSToEUPathway,
  getJurisdictionById,
  getMeshSummary,
} from "./jurisdiction-mesh";
import {
  NIST_800_57_CONTROLS,
  OCC_INTERPRETIVE_LETTER_CONTROLS,
  CFR_PART_9_CONTROLS,
  OCC_CUSTODY_HANDBOOK_CONTROLS,
  OCC_HEIGHTENED_STANDARDS_CONTROLS,
  US_CONSUMER_COMPLIANCE_CONTROLS,
  OCC_SAFETY_SOUNDNESS_DA_CONTROLS,
  ALL_OCC_BANKING_CONTROLS,
  OCC_BANKING_CONTROL_SUMMARY,
} from "./us/occ-banking-frameworks";
import {
  US_TX_TCDPA_CONTROLS,
  US_GENIUS_CONTROLS,
  GLOBAL_MESH_CONTROLS,
} from "./us/us-pending-frameworks";

export * from "./types";

export interface FrameworkControls {
  framework: FrameworkDefinition;
  controls: ControlDefinition[];
}

export const ALL_CONTROLS: Record<string, ControlDefinition[]> = {
  "SOC2": SOC2_CONTROLS,
  "ISO27001": ISO27001_CONTROLS,
  "GDPR": GDPR_CONTROLS,
  "HIPAA": HIPAA_CONTROLS,
  "MiCA": MICA_CONTROLS,
  "DORA": DORA_CONTROLS,
  "PCI-DSS": PCI_DSS_CONTROLS,
  "NIST-CSF": NIST_CSF_CONTROLS,
  "CCPA": CCPA_CONTROLS,
  "ISO27701": ISO27701_CONTROLS,
  "VASP": VASP_CONTROLS,
  "TravelRule": TRAVEL_RULE_CONTROLS,
  "CryptoShred": CRYPTO_SHRED_CONTROLS,
  "SmartContract": SMART_CONTRACT_CONTROLS,
  "DAOGov": DAO_GOV_CONTROLS,
  "Stablecoin": STABLECOIN_CONTROLS,
  "DeFi": DEFI_CONTROLS,
  "AML-KYC": AML_KYC_CONTROLS,
  "MAS-PSA": SINGAPORE_MAS_CONTROLS as unknown as ControlDefinition[],
  "SG-PDPA": SINGAPORE_PDPA_CONTROLS as unknown as ControlDefinition[],
  "UAE-VARA": UAE_VARA_CONTROLS as unknown as ControlDefinition[],
  "ADGM-FSRA": ADGM_FSRA_CONTROLS as unknown as ControlDefinition[],
  "HK-SFC": HONG_KONG_SFC_CONTROLS as unknown as ControlDefinition[],
  "HK-PDPO": HONG_KONG_PDPO_CONTROLS as unknown as ControlDefinition[],
  "JP-FSA": JAPAN_FSA_CONTROLS as unknown as ControlDefinition[],
  "JP-APPI": JAPAN_APPI_CONTROLS as unknown as ControlDefinition[],
  "KR-PIPA": SOUTH_KOREA_PIPA_CONTROLS as unknown as ControlDefinition[],
  "KR-FSC": KOREA_FSC_CONTROLS as unknown as ControlDefinition[],
  "AU-Privacy": AUSTRALIA_PRIVACY_CONTROLS as unknown as ControlDefinition[],
  "AU-ASIC": AUSTRALIA_ASIC_CONTROLS as unknown as ControlDefinition[],
  "AU-ASIC-T3": australiaASICControls as unknown as ControlDefinition[],
  "AU-PrivacyAct-T3": australiaPrivacyActControls as unknown as ControlDefinition[],
  "CN-PIPL": chinaPIPLControls as unknown as ControlDefinition[],
  "IN-DPDPA": indiaDPDPAControls as unknown as ControlDefinition[],
  "TH-PDPA": thailandPDPAControls as unknown as ControlDefinition[],
  "NZ-PrivacyAct": nzPrivacyActControls as unknown as ControlDefinition[],
  "MX-LFPDPPP": mexicoLfpdpppControls as unknown as ControlDefinition[],
  "US-SEC": SEC_CONTROLS as unknown as ControlDefinition[],
  "US-FINCEN": FINCEN_CONTROLS as unknown as ControlDefinition[],
  "US-CFTC": CFTC_CONTROLS as unknown as ControlDefinition[],
  "US-OCC": OCC_CONTROLS as unknown as ControlDefinition[],
  "NY-BITLICENSE": BITLICENSE_CONTROLS as unknown as ControlDefinition[],
  "US-STATE-MTL": STATE_MTL_CONTROLS as unknown as ControlDefinition[],
  "NIST-800-57": NIST_800_57_CONTROLS as unknown as ControlDefinition[],
  "OCC-IL": OCC_INTERPRETIVE_LETTER_CONTROLS as unknown as ControlDefinition[],
  "OCC-CFR9": CFR_PART_9_CONTROLS as unknown as ControlDefinition[],
  "OCC-Custody-HB": OCC_CUSTODY_HANDBOOK_CONTROLS as unknown as ControlDefinition[],
  "OCC-Heightened": OCC_HEIGHTENED_STANDARDS_CONTROLS as unknown as ControlDefinition[],
  "US-Consumer": US_CONSUMER_COMPLIANCE_CONTROLS as unknown as ControlDefinition[],
  "OCC-SSDA": OCC_SAFETY_SOUNDNESS_DA_CONTROLS as unknown as ControlDefinition[],
  "NG-NDPA": NIGERIA_NDPA_CONTROLS as unknown as ControlDefinition[],
  "KE-DPA": KENYA_DPA_CONTROLS as unknown as ControlDefinition[],
  "GH-DPA": GHANA_DPA_CONTROLS as unknown as ControlDefinition[],
  "NG-SEC-VASP": NIGERIA_SEC_VASP_CONTROLS as unknown as ControlDefinition[],
  "KE-VASP": KENYA_VASP_CONTROLS as unknown as ControlDefinition[],
  "ZA-FSCA": SOUTH_AFRICA_FSCA_CONTROLS as unknown as ControlDefinition[],
  "AU-AI-Strategy": AU_AI_STRATEGY_CONTROLS as unknown as ControlDefinition[],
  "NG-AI-Commission": NIGERIA_AI_COMMISSION_CONTROLS as unknown as ControlDefinition[],
  // Africa–EU Bridge & Jurisdiction Mesh
  "MU-VAITOS": MAURITIUS_VAITOS_CONTROLS as unknown as ControlDefinition[],
  "MICA-TC": MICA_THIRD_COUNTRY_CONTROLS as unknown as ControlDefinition[],
  "BRIDGE-DATA": CROSS_BORDER_DATA_BRIDGE_CONTROLS as unknown as ControlDefinition[],
  // US pending frameworks (previously metadata-only stubs)
  "US-TX-TCDPA": US_TX_TCDPA_CONTROLS,
  "US-GENIUS": US_GENIUS_CONTROLS,
  "GLOBAL-MESH": GLOBAL_MESH_CONTROLS,
};

export function getAllControlsFlat(): ControlDefinition[] {
  return Object.values(ALL_CONTROLS).flat();
}

export function getControlsByFramework(frameworkId: string): ControlDefinition[] {
  return ALL_CONTROLS[frameworkId] || [];
}

export function getFrameworksWithControls(): FrameworkControls[] {
  return Object.entries(ALL_CONTROLS).map(([id, controls]) => ({
    framework: FRAMEWORKS[id] || { id, name: id, description: "" },
    controls,
  }));
}

export function getTotalControlCount(): number {
  return getAllControlsFlat().length;
}

export function getControlStats(): { framework: string; count: number }[] {
  return Object.entries(ALL_CONTROLS).map(([framework, controls]) => ({
    framework,
    count: controls.length,
  }));
}

export {
  SOC2_CONTROLS,
  ISO27001_CONTROLS,
  GDPR_CONTROLS,
  HIPAA_CONTROLS,
  MICA_CONTROLS,
  DORA_CONTROLS,
  PCI_DSS_CONTROLS,
  NIST_CSF_CONTROLS,
  CCPA_CONTROLS,
  ISO27701_CONTROLS,
  VASP_CONTROLS,
  TRAVEL_RULE_CONTROLS,
  CRYPTO_SHRED_CONTROLS,
  SMART_CONTRACT_CONTROLS,
  DAO_GOV_CONTROLS,
  STABLECOIN_CONTROLS,
  DEFI_CONTROLS,
  AML_KYC_CONTROLS,
  SINGAPORE_MAS_CONTROLS,
  SINGAPORE_PDPA_CONTROLS,
  UAE_VARA_CONTROLS,
  ADGM_FSRA_CONTROLS,
  ALL_APAC_MENA_CONTROLS,
  APAC_MENA_CONTROL_SUMMARY,
  getSingaporeMASControls,
  getSingaporePDPAControls,
  getUAEVARAControls,
  getUAEADGMControls,
  getSingaporeControls,
  getUAEControls,
  getAllAPACMENAControls,
  HONG_KONG_SFC_CONTROLS,
  HONG_KONG_PDPO_CONTROLS,
  JAPAN_FSA_CONTROLS,
  JAPAN_APPI_CONTROLS,
  ALL_ASIA_CONTROLS,
  ASIA_CONTROL_SUMMARY,
  SOUTH_KOREA_PIPA_CONTROLS,
  KOREA_FSC_CONTROLS,
  AUSTRALIA_PRIVACY_CONTROLS,
  AUSTRALIA_ASIC_CONTROLS,
  ALL_KOREA_CONTROLS,
  ALL_AUSTRALIA_CONTROLS,
  ALL_KOREA_AUSTRALIA_CONTROLS,
  KOREA_AUSTRALIA_CONTROL_SUMMARY,
  HONG_KONG_SFC_TIER2_CONTROLS,
  HONG_KONG_PDPO_TIER2_CONTROLS,
  JAPAN_FSA_TIER2_CONTROLS,
  JAPAN_APPI_TIER2_CONTROLS,
  SOUTH_KOREA_PIPA_TIER2_CONTROLS,
  getHongKongSFCControls,
  getHongKongPDPOControls,
  getJapanFSAControls,
  getJapanAPPIControls,
  getSouthKoreaPIPAControls,
  getHongKongControls,
  getJapanControls,
  getAllAPACTier2Controls,
  APAC_TIER2_CONTROL_SUMMARY,
  australiaASICControls,
  australiaPrivacyActControls,
  chinaPIPLControls,
  indiaDPDPAControls,
  thailandPDPAControls,
  getAustraliaASICControls,
  getAustraliaPrivacyActControls,
  getChinaPIPLControls,
  getIndiaDPDPAControls,
  getThailandPDPAControls,
  getAustraliaControls,
  getAllAPACTier3Controls,
  APAC_TIER3_CONTROL_SUMMARY,
  nzPrivacyActControls,
  mexicoLfpdpppControls,
  nzLatamControls,
  getNzLatamControlCount,
  SEC_CONTROLS,
  FINCEN_CONTROLS,
  CFTC_CONTROLS,
  OCC_CONTROLS,
  BITLICENSE_CONTROLS,
  STATE_MTL_CONTROLS,
  ALL_US_REGULATORY_CONTROLS,
  US_REGULATORY_CONTROL_SUMMARY,
  NIST_800_57_CONTROLS,
  OCC_INTERPRETIVE_LETTER_CONTROLS,
  CFR_PART_9_CONTROLS,
  OCC_CUSTODY_HANDBOOK_CONTROLS,
  OCC_HEIGHTENED_STANDARDS_CONTROLS,
  US_CONSUMER_COMPLIANCE_CONTROLS,
  OCC_SAFETY_SOUNDNESS_DA_CONTROLS,
  ALL_OCC_BANKING_CONTROLS,
  OCC_BANKING_CONTROL_SUMMARY,
  NIGERIA_NDPA_CONTROLS,
  KENYA_DPA_CONTROLS,
  GHANA_DPA_CONTROLS,
  NIGERIA_SEC_VASP_CONTROLS,
  KENYA_VASP_CONTROLS,
  SOUTH_AFRICA_FSCA_CONTROLS,
  AU_AI_STRATEGY_CONTROLS,
  NIGERIA_AI_COMMISSION_CONTROLS,
  ALL_AFRICA_CONTROLS,
  AFRICA_CONTROL_SUMMARY,
  // Africa–EU Bridge
  MAURITIUS_VAITOS_CONTROLS,
  MICA_THIRD_COUNTRY_CONTROLS,
  CROSS_BORDER_DATA_BRIDGE_CONTROLS,
  ALL_AFRICA_EU_BRIDGE_CONTROLS,
  AFRICA_EU_BRIDGE_SUMMARY,
  getBridgeControlsByJurisdiction,
  getCriticalEUAccessControls,
  // Jurisdiction Mesh
  JURISDICTION_NODES,
  LICENSING_EDGES,
  MARKET_ACCESS_PATHWAYS,
  getPathwaysByOrigin,
  getEdgesBetween,
  getPrimaryBridges,
  getAllBridges,
  getRecommendedUSToEUPathway,
  getJurisdictionById,
  getMeshSummary,
  // US pending frameworks
  US_TX_TCDPA_CONTROLS,
  US_GENIUS_CONTROLS,
  GLOBAL_MESH_CONTROLS,
};
