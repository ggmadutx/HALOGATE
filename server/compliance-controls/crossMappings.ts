/**
 * Cross-Framework Control Mappings
 *
 * Pre-defined mappings between equivalent controls across compliance frameworks.
 * Split by region for maintainability — import from the sub-files when you only
 * need a specific region's mappings; import from here for the full combined set.
 *
 *   crossMappings/eu-core.ts           — SOC2/ISO/GDPR/HIPAA/PCI/NIST/MiCA/DORA
 *   crossMappings/africa.ts            — GDPR↔African laws, inter-Africa, AI governance
 *   crossMappings/us-eu-africa-mesh.ts — Mauritius bridge, MiCA↔US, jurisdiction mesh
 */

export interface CrossMapping {
  sourceFramework: string;
  sourceControlId: string;
  targetFramework: string;
  targetControlId: string;
  mappingStrength: 'strong' | 'moderate' | 'weak';
  notes?: string;
}

export { EU_CORE_MAPPINGS } from "./crossMappings/eu-core";
export { AFRICA_MAPPINGS } from "./crossMappings/africa";
export { US_EU_AFRICA_MESH_MAPPINGS } from "./crossMappings/us-eu-africa-mesh";

import { EU_CORE_MAPPINGS } from "./crossMappings/eu-core";
import { AFRICA_MAPPINGS } from "./crossMappings/africa";
import { US_EU_AFRICA_MESH_MAPPINGS } from "./crossMappings/us-eu-africa-mesh";

export const CROSS_MAPPINGS: CrossMapping[] = [
  ...EU_CORE_MAPPINGS,
  ...AFRICA_MAPPINGS,
  ...US_EU_AFRICA_MESH_MAPPINGS,
];

export function getMappingsForControl(controlId: string): CrossMapping[] {
  return CROSS_MAPPINGS.filter(m =>
    m.sourceControlId === controlId || m.targetControlId === controlId
  );
}

export function getMappingsBetweenFrameworks(
  sourceFramework: string,
  targetFramework: string,
): CrossMapping[] {
  return CROSS_MAPPINGS.filter(m =>
    (m.sourceFramework === sourceFramework && m.targetFramework === targetFramework) ||
    (m.sourceFramework === targetFramework && m.targetFramework === sourceFramework)
  );
}

export function getAllCrossMappings(): CrossMapping[] {
  return [...CROSS_MAPPINGS];
}

export function getMappingStats() {
  const frameworkPairs = new Map<string, number>();
  const frameworkCounts = new Map<string, number>();

  for (const mapping of CROSS_MAPPINGS) {
    const pairKey = [mapping.sourceFramework, mapping.targetFramework].sort().join('-');
    frameworkPairs.set(pairKey, (frameworkPairs.get(pairKey) || 0) + 1);
    frameworkCounts.set(mapping.sourceFramework, (frameworkCounts.get(mapping.sourceFramework) || 0) + 1);
    frameworkCounts.set(mapping.targetFramework, (frameworkCounts.get(mapping.targetFramework) || 0) + 1);
  }

  return {
    totalMappings: CROSS_MAPPINGS.length,
    strongMappings: CROSS_MAPPINGS.filter(m => m.mappingStrength === 'strong').length,
    moderateMappings: CROSS_MAPPINGS.filter(m => m.mappingStrength === 'moderate').length,
    weakMappings: CROSS_MAPPINGS.filter(m => m.mappingStrength === 'weak').length,
    frameworkPairCounts: Object.fromEntries(frameworkPairs),
    frameworkCounts: Object.fromEntries(frameworkCounts),
  };
}
