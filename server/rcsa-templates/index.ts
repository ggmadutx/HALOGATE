import { DAO_GOVERNANCE_RCSA_CONTROLS } from "./dao-governance-rcsa";
import { EMERGING_RCSA_CONTROLS } from "./emerging-rcsa";
import { FINANCIAL_RCSA_CONTROLS } from "./financial-rcsa";
import { GDPR_PRIVACY_RCSA_CONTROLS } from "./gdpr-privacy-rcsa";
import { HIPAA_RCSA_CONTROLS } from "./hipaa-rcsa";
import { ISO27001_RCSA_CONTROLS } from "./iso27001-rcsa";
import { ISO_27701_RCSA_CONTROLS } from "./iso27701-rcsa";
import NIST_CSF_RCSA_CONTROLS from "./nist-csf-rcsa";
import { NFT_MARKETPLACE_RCSA_CONTROLS } from "./nft-marketplace-rcsa";
import { PCI_DSS_RCSA_CONTROLS } from "./pci-dss-rcsa";
import { REGIONAL_VASP_RCSA_CONTROLS } from "./regional-vasp-rcsa";
import { SMART_CONTRACT_RCSA_CONTROLS } from "./smart-contract-rcsa";
import { SOC2_RCSA_CONTROLS } from "./soc2-rcsa";
import { STABLECOIN_RCSA_CONTROLS } from "./stablecoin-rcsa";
import { TRAVEL_RULE_RCSA_CONTROLS } from "./travel-rule-rcsa";
import { REGIONAL_AFRICA_RCSA_CONTROLS } from "./regional-africa-rcsa";
import { VASP_READINESS_RCSA_CONTROLS } from "./vasp-readiness-rcsa";

export const ALL_RCSA_CONTROLS = [
  ...DAO_GOVERNANCE_RCSA_CONTROLS,
  ...EMERGING_RCSA_CONTROLS,
  ...FINANCIAL_RCSA_CONTROLS,
  ...GDPR_PRIVACY_RCSA_CONTROLS,
  ...HIPAA_RCSA_CONTROLS,
  ...ISO27001_RCSA_CONTROLS,
  ...ISO_27701_RCSA_CONTROLS,
  ...NFT_MARKETPLACE_RCSA_CONTROLS,
  ...NIST_CSF_RCSA_CONTROLS,
  ...PCI_DSS_RCSA_CONTROLS,
  ...REGIONAL_VASP_RCSA_CONTROLS,
  ...SMART_CONTRACT_RCSA_CONTROLS,
  ...SOC2_RCSA_CONTROLS,
  ...STABLECOIN_RCSA_CONTROLS,
  ...TRAVEL_RULE_RCSA_CONTROLS,
  ...REGIONAL_AFRICA_RCSA_CONTROLS,
  ...VASP_READINESS_RCSA_CONTROLS,
];

export function getRCSAControlsByFramework(framework: string) {
  return ALL_RCSA_CONTROLS.filter((c) => c.framework.toLowerCase() === framework.toLowerCase());
}

export function getRCSAControlById(id: string) {
  return ALL_RCSA_CONTROLS.find((c) => c.controlId === id);
}

export function getRCSAStats() {
  const stats = {
    byFramework: {} as Record<string, number>,
    byType: {} as Record<string, number>,
    byPriority: {} as Record<string, number>,
    riskLevels: {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    },
  };

  ALL_RCSA_CONTROLS.forEach((control) => {
    // Framework stats
    stats.byFramework[control.framework] = (stats.byFramework[control.framework] || 0) + 1;

    // Type stats
    stats.byType[control.controlType] = (stats.byType[control.controlType] || 0) + 1;

    // Priority stats
    stats.byPriority[control.priority] = (stats.byPriority[control.priority] || 0) + 1;

    // Risk levels based on residual risk score (likelihood * impact)
    const score = control.riskScoring.residualLikelihood * control.riskScoring.residualImpact;
    if (score <= 5) stats.riskLevels.low++;
    else if (score <= 10) stats.riskLevels.medium++;
    else if (score <= 15) stats.riskLevels.high++;
    else stats.riskLevels.critical++;
  });

  return stats;
}

export function getRCSAFrameworks() {
  const frameworks = new Map<string, number>();
  ALL_RCSA_CONTROLS.forEach((c) => {
    frameworks.set(c.framework, (frameworks.get(c.framework) || 0) + 1);
  });
  return Array.from(frameworks.entries()).map(([name, count]) => ({ name, count }));
}

export function getHighRiskRCSAControls() {
  return ALL_RCSA_CONTROLS.filter(
    (c) => c.riskScoring.residualLikelihood * c.riskScoring.residualImpact > 12,
  );
}

export function getRCSAControlsByRegulation(regulation: string) {
  return ALL_RCSA_CONTROLS.filter(
    (c) =>
      c.framework.toLowerCase().includes(regulation.toLowerCase()) ||
      c.controlId.toLowerCase().includes(regulation.toLowerCase()),
  );
}
