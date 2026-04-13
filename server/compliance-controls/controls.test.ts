import { describe, it, expect } from "vitest";
import { getTotalControlCount, getControlStats, getAllControlsFlat, ALL_CONTROLS } from "./index";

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
