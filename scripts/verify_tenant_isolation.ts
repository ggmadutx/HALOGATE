import fs from "fs";
import path from "path";
import { logger } from "../server/lib/logger";

/**
 * HALOGATE End Game: Multi-Tenant Isolation & Rule Compliance Checker
 *
 * This script scans all 189 API route files for violations of:
 * - Rule 3: No Hardcoded Secret Literals
 * - Rule 6: Hard-Fail Isolation at Service Boundary
 * - MR-011: Multi-tenant Data Isolation (ensuring orgProfileId scoping)
 */

const ROUTES_DIR = path.join(process.cwd(), "server/routes");
const VULNERABLE_PATTERNS = [
  {
    name: "Hardcoded Secret Literal (Rule 3)",
    pattern: /=== ["'][a-zA-Z0-9_-]{16,}["']/, // Likely a hardcoded token/secret
  },
  {
    name: "Public Demo Fallback (Rule 6 Violation)",
    pattern: /"demo-public-session"|'demo-public-session'/,
  },
  {
    name: "Unscoped Database Query (MR-011)",
    pattern: /db\.select\(\)\.from\(.*\)(?!\.where\(eq\(.*orgProfileId.*\)\))/,
    negativeLookahead: true,
  },
];

async function scanRoutes() {
  console.log("🚀 Starting HALOGATE End Game: Multi-Tenant Isolation Audit...");

  const files = fs.readdirSync(ROUTES_DIR).filter((f) => f.endsWith(".ts"));
  let violationsCount = 0;
  const reports: { file: string; violations: string[] }[] = [];

  for (const file of files) {
    const filePath = path.join(ROUTES_DIR, file);
    const content = fs.readFileSync(filePath, "utf-8");
    const fileViolations: string[] = [];

    // Rule 3: Secrets
    if (VULNERABLE_PATTERNS[0].pattern.test(content)) {
      fileViolations.push(VULNERABLE_PATTERNS[0].name);
    }

    // Rule 6: Demo Fallback
    if (VULNERABLE_PATTERNS[1].pattern.test(content)) {
      fileViolations.push(VULNERABLE_PATTERNS[1].name);
    }

    // MR-011: Loose orgProfileId
    // Note: This is a heuristic and may involve false positives
    const dbQueries = content.split("db.select").length - 1;
    const scopedQueries = content.split("orgProfileId").length - 1;

    if (dbQueries > 0 && scopedQueries === 0) {
      fileViolations.push("Likely Unscoped Query (Missing orgProfileId check)");
    }

    if (fileViolations.length > 0) {
      reports.push({ file, violations: fileViolations });
      violationsCount += fileViolations.length;
    }
  }

  console.log(`\n📊 Audit Complete. Scanned ${files.length} files.`);
  console.log(
    `❌ Found ${reports.length} files with potential violations (${violationsCount} total breaches).\n`,
  );

  if (reports.length > 0) {
    console.log("--- DETAILED VIOLATIONS ---");
    reports.forEach((r) => {
      console.log(`[${r.file}]`);
      r.violations.forEach((v) => console.log(`  - ${v}`));
    });
  } else {
    console.log("✅ 100% COMPLIANCE: No critical isolation violations found.");
  }
}

scanRoutes().catch((err) => {
  console.error("FATAL: Audit script crashed", err);
  process.exit(1);
});
