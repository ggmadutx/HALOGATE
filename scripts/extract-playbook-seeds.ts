/**
 * Extracts the 13 `seed*Scenario` functions (lines 670-2799) from
 * server/storage/complianceStorage.ts into server/storage/playbookScenarioSeeds.ts.
 *
 * The originals are replaced with `export { ... } from './playbookScenarioSeeds'`
 * re-exports so existing imports keep working.
 *
 * Idempotent — exits if the target file already exists.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";

const SRC = "server/storage/complianceStorage.ts";
const DST = "server/storage/playbookScenarioSeeds.ts";

if (existsSync(DST)) {
  console.log(`[extract-seeds] SKIP: ${DST} already exists`);
  process.exit(0);
}

const src = readFileSync(SRC, "utf8");
const lines = src.split("\n");

const startIdx = lines.findIndex((l) =>
  /^export async function seedChainLinkageScenario/.test(l),
);
const endMarkerIdx = lines.findIndex((l) =>
  /^export async function getConsentRecords/.test(l),
);

if (startIdx === -1 || endMarkerIdx === -1) {
  console.error("[extract-seeds] could not locate seed boundaries");
  process.exit(1);
}

// Extract block (everything from seedChainLinkageScenario up to but not
// including getConsentRecords).
let blockEnd = endMarkerIdx - 1;
while (blockEnd > startIdx && lines[blockEnd].trim() === "") blockEnd--;
const block = lines.slice(startIdx, blockEnd + 1).join("\n");

// Pull the names of all extracted exports for the re-export shim.
const seedNames = [
  ...block.matchAll(/^export async function (seed\w+)/gm),
].map((m) => m[1]);

const dstFile = `/**
 * Playbook scenario seed fixtures.
 *
 * Extracted from server/storage/complianceStorage.ts to keep the storage
 * module focused on CRUD. Each function below is a long-form scripted seed
 * for a compliance playbook scenario (chain linkage, consent gate, breach
 * response, privacy analytics, M&A due diligence, employee privacy, smart
 * contract privacy, DeFi compliance, post-quantum, agentic AI, TradFi
 * on-ramp, ZKP-KYC, DSAR automation).
 *
 * Re-exported from complianceStorage so existing imports keep working.
 */
import { db } from "../db";
import {
  playbookScenarios,
  playbookPhases,
  playbookMilestones,
  playbookActionItems,
  playbookChangeLog,
  type PlaybookScenario,
} from "@shared/schema";
import { eq } from "drizzle-orm";

${block}
`;

writeFileSync(DST, dstFile, "utf8");
console.log(`[extract-seeds] wrote ${DST} (${seedNames.length} seeds)`);

// Replace original block with a re-export shim.
const shim = `// [MOVED to ./playbookScenarioSeeds — re-exported below for back-compat]
export {
${seedNames.map((n) => `  ${n},`).join("\n")}
} from "./playbookScenarioSeeds";`;

const newLines = [...lines];
newLines.splice(startIdx, blockEnd - startIdx + 1, shim);
writeFileSync(SRC, newLines.join("\n"), "utf8");
console.log(`[extract-seeds] rewrote ${SRC}: -${blockEnd - startIdx} lines`);
