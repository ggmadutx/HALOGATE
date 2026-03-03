import { getTotalControlCount, getControlStats, getAllControlsFlat, ALL_CONTROLS } from "./index";

const MINIMUM_REQUIRED_CONTROLS = 1318;
const EXPECTED_FRAMEWORKS = 18;

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

function runTests(): TestResult[] {
  const results: TestResult[] = [];

  const totalCount = getTotalControlCount();
  results.push({
    name: "Minimum control count",
    passed: totalCount >= MINIMUM_REQUIRED_CONTROLS,
    message: `Expected >= ${MINIMUM_REQUIRED_CONTROLS}, got ${totalCount}`,
  });

  const frameworkCount = Object.keys(ALL_CONTROLS).length;
  results.push({
    name: "Framework count",
    passed: frameworkCount === EXPECTED_FRAMEWORKS,
    message: `Expected ${EXPECTED_FRAMEWORKS} frameworks, got ${frameworkCount}`,
  });

  const stats = getControlStats();
  const emptyFrameworks = stats.filter(s => s.count === 0);
  results.push({
    name: "No empty frameworks",
    passed: emptyFrameworks.length === 0,
    message: emptyFrameworks.length === 0 
      ? "All frameworks have controls" 
      : `Empty frameworks: ${emptyFrameworks.map(f => f.framework).join(", ")}`,
  });

  const allControls = getAllControlsFlat();
  const controlsWithMissingFields = allControls.filter(c => 
    !c.id || !c.name || !c.description || !c.objective || !c.category || !c.domain
  );
  results.push({
    name: "All controls have required fields",
    passed: controlsWithMissingFields.length === 0,
    message: controlsWithMissingFields.length === 0 
      ? "All controls have required fields" 
      : `${controlsWithMissingFields.length} controls missing required fields`,
  });

  const uniqueIds = new Set(allControls.map(c => c.id));
  results.push({
    name: "All control IDs are unique",
    passed: uniqueIds.size === allControls.length,
    message: uniqueIds.size === allControls.length 
      ? "All IDs unique" 
      : `${allControls.length - uniqueIds.size} duplicate IDs found`,
  });

  const expectedBreakdown: Record<string, number> = {
    "SOC2": 146,
    "ISO27001": 133,
    "GDPR": 153,
    "HIPAA": 142,
    "MiCA": 39,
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
    const actual = ALL_CONTROLS[framework]?.length || 0;
    results.push({
      name: `${framework} control count`,
      passed: actual === expectedCount,
      message: `Expected ${expectedCount}, got ${actual}`,
    });
  }

  return results;
}

function main() {
  console.log("\n=== Controls Library Regression Tests ===\n");
  
  const results = runTests();
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  
  for (const result of results) {
    const icon = result.passed ? "[PASS]" : "[FAIL]";
    console.log(`${icon} ${result.name}: ${result.message}`);
  }
  
  console.log(`\n=== Results: ${passed} passed, ${failed} failed ===\n`);
  
  if (failed > 0) {
    process.exit(1);
  }
}

main();
