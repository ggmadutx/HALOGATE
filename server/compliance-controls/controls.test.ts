import { describe, it, expect } from "vitest";
import { getTotalControlCount, getControlStats, getAllControlsFlat, ALL_CONTROLS, FRAMEWORKS } from "./index";

const MINIMUM_REQUIRED_CONTROLS = 1318;
const EXPECTED_FRAMEWORKS = 61;

describe("Controls Library Regression Tests", () => {
  it("should have at least the minimum required control count", () => {
    const totalCount = getTotalControlCount();
    expect(totalCount).toBeGreaterThanOrEqual(MINIMUM_REQUIRED_CONTROLS);
  });

  it("should have the expected number of frameworks", () => {
    const frameworkCount = Object.keys(ALL_CONTROLS).length;
    expect(frameworkCount).toBe(EXPECTED_FRAMEWORKS);
  });

  it("should not have any empty frameworks", () => {
    const stats = getControlStats();
    const emptyFrameworks = stats.filter(s => s.count === 0);
    expect(emptyFrameworks.length).toBe(0);
    if (emptyFrameworks.length > 0) {
      console.log(`Empty frameworks: ${emptyFrameworks.map(f => f.framework).join(", ")}`);
    }
  });

  it("should have all required fields on all controls", () => {
    const allControls = getAllControlsFlat();
    const controlsWithMissingFields = allControls.filter(c => 
      !c.id || !c.name || !c.description
    );
    expect(controlsWithMissingFields.length).toBe(0);
  });

  it("should have unique control IDs", () => {
    const allControls = getAllControlsFlat();
    const uniqueIds = new Set(allControls.map(c => c.id));
    expect(uniqueIds.size).toBe(allControls.length);
  });

  describe("Framework Registry Drift Detection", () => {
    // Frameworks present in ALL_CONTROLS that intentionally have no FRAMEWORKS metadata entry.
    // Add to this list only when you deliberately skip the metadata — never let it grow silently.
    const KNOWN_CONTROLS_WITHOUT_METADATA = new Set([
      "NZ-PrivacyAct", "MX-LFPDPPP",
      "NG-NDPA", "KE-DPA", "GH-DPA", "NG-SEC-VASP", "KE-VASP", "ZA-FSCA",
      "AU-AI-Strategy", "NG-AI-Commission",
      "BRIDGE-DATA",
    ]);

    // Frameworks present in FRAMEWORKS metadata that intentionally have no controls yet.
    // Add to this list only for frameworks that are planned but not yet implemented.
    const KNOWN_METADATA_WITHOUT_CONTROLS = new Set([
      "US-TX-TCDPA", "US-GENIUS", "GLOBAL-MESH",
    ]);

    it("every ALL_CONTROLS key should have a FRAMEWORKS metadata entry (or be in the known-missing list)", () => {
      const undocumented = Object.keys(ALL_CONTROLS)
        .filter(k => !FRAMEWORKS[k] && !KNOWN_CONTROLS_WITHOUT_METADATA.has(k));
      expect(
        undocumented,
        `New ALL_CONTROLS keys without FRAMEWORKS metadata — add to FRAMEWORKS in types.ts or to KNOWN_CONTROLS_WITHOUT_METADATA: ${undocumented.join(", ")}`,
      ).toHaveLength(0);
    });

    it("every FRAMEWORKS metadata entry should have controls in ALL_CONTROLS (or be in the known-missing list)", () => {
      const missingControls = Object.keys(FRAMEWORKS)
        .filter(k => !ALL_CONTROLS[k] && !KNOWN_METADATA_WITHOUT_CONTROLS.has(k));
      expect(
        missingControls,
        `FRAMEWORKS metadata entries without controls — add controls to ALL_CONTROLS in index.ts or to KNOWN_METADATA_WITHOUT_CONTROLS: ${missingControls.join(", ")}`,
      ).toHaveLength(0);
    });
  });

  describe("Framework Breakdown Verification", () => {
    const expectedBreakdown: Record<string, number> = {
      "SOC2": 146,
      "ISO27001": 133,
      "GDPR": 153,
      "HIPAA": 142,
      "MiCA": 48,
      "DORA": 41,
      "PCI-DSS": 146,
      "NIST-CSF": 157,
      "CCPA": 54,
      "ISO27701": 82,
      "VASP": 41,
      "TravelRule": 35,
      "CryptoShred": 35,
      "SmartContract": 39,
      "DAOGov": 29,
      "Stablecoin": 30,
      "DeFi": 41,
      "AML-KYC": 47,
    };

    for (const [framework, expectedCount] of Object.entries(expectedBreakdown)) {
      it(`should have ${expectedCount} controls for ${framework}`, () => {
        const actual = ALL_CONTROLS[framework]?.length || 0;
        expect(actual).toBe(expectedCount);
      });
    }
  });
});
