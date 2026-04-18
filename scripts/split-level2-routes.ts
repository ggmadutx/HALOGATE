/**
 * Splits server/routes/level2ComplianceAssessments.ts into 5 sub-modules.
 *
 * Source structure (5882 lines, indented inside registerLevel2ComplianceAssessmentRoutes):
 *   - PIA routes        (lines 28-540)
 *   - DPIA routes       (lines 541-1317)
 *   - Policies seed     (lines 1318-5545)  -- single huge handler
 *   - Destruction certs (lines 5546-5845)
 *   - Pricing inquiry   (lines 5846-end)
 *
 * Each sub-module is a standalone file exporting register*Routes(app) which
 * is then called from registerLevel2ComplianceAssessmentRoutes.
 *
 * Strategy: extract by (start, end) line ranges, build a sub-file with a
 * minimal import surface, replace the source range with a `// [MOVED ...]`
 * stub. Idempotent — refuses to overwrite existing files.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const ROOT = process.cwd();
const SRC = join(ROOT, "server/routes/level2ComplianceAssessments.ts");

interface RouteGroup {
  file: string;
  registerFn: string;
  description: string;
  startPattern: RegExp;
  endPattern?: RegExp; // defaults to next group's start
  // Helpers / consts that need to come along (line ranges within the source)
  preludeLineRange?: [number, number];
}

const GROUPS: RouteGroup[] = [
  {
    file: "server/routes/level2/piaRoutes.ts",
    registerFn: "registerPiaRoutes",
    description: "Privacy Impact Assessment (PIA) endpoints.",
    startPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/privacy-impact-assessments/,
    endPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/data-protection-impact-assessments/,
  },
  {
    file: "server/routes/level2/dpiaRoutes.ts",
    registerFn: "registerDpiaRoutes",
    description: "Data Protection Impact Assessment (DPIA) endpoints.",
    startPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/data-protection-impact-assessments/,
    endPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/policies\/seed/,
  },
  {
    file: "server/routes/level2/policiesSeedRoutes.ts",
    registerFn: "registerPoliciesSeedRoutes",
    description: "Policy seeding endpoint (large fixture-driven seeder).",
    startPattern: /^  app\.post\("\/api\/policies\/seed/,
    endPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/destruction-certificates/,
  },
  {
    file: "server/routes/level2/destructionCertificatesRoutes.ts",
    registerFn: "registerDestructionCertificatesRoutes",
    description: "Cryptographic destruction certificate endpoints.",
    startPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/destruction-certificates/,
    endPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/pricing/,
  },
  {
    file: "server/routes/level2/pricingRoutes.ts",
    registerFn: "registerPricingInquiryRoutes",
    description: "Public + admin pricing inquiry endpoints.",
    startPattern: /^  app\.(get|post|put|patch|delete)\("\/api\/pricing/,
    // ends at the closing `}` of registerLevel2ComplianceAssessmentRoutes
  },
];

interface Block {
  group: RouteGroup;
  start: number; // 0-indexed inclusive
  end: number;   // 0-indexed inclusive
}

function findBlocks(lines: string[]): Block[] {
  // Locate the first line matching each group's startPattern.
  const starts: { group: RouteGroup; line: number }[] = [];
  for (const group of GROUPS) {
    const idx = lines.findIndex((l) => group.startPattern.test(l));
    if (idx === -1) {
      console.warn(`[split-level2] No match for ${group.file}`);
      continue;
    }
    starts.push({ group, line: idx });
  }
  starts.sort((a, b) => a.line - b.line);

  // End line for each group = (next group's start - 1) OR the closing `}` of the wrapper fn.
  const wrapperEnd = lines.length - 1; // we'll find the actual close below
  let lastBraceLine = lines.length - 1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].trim() === "}") {
      lastBraceLine = i;
      break;
    }
  }

  const blocks: Block[] = [];
  for (let i = 0; i < starts.length; i++) {
    const cur = starts[i];
    const next = starts[i + 1];
    // Walk back from cur.line to include any leading comment lines.
    let blockStart = cur.line;
    while (blockStart > 0 && /^\s*\/\//.test(lines[blockStart - 1])) {
      blockStart--;
    }
    const blockEnd = next ? next.line - 1 : lastBraceLine - 1;
    blocks.push({ group: cur.group, start: blockStart, end: blockEnd });
  }
  return blocks;
}

function buildSubFile(group: RouteGroup, block: Block, srcLines: string[]): string {
  // Take the original block, but de-indent by 2 spaces (it was nested inside a
  // wrapper function in the original).
  const body = srcLines
    .slice(block.start, block.end + 1)
    .map((l) => (l.startsWith("  ") ? l.slice(2) : l))
    .join("\n");

  return `/**
 * ${group.description}
 *
 * Extracted from server/routes/level2ComplianceAssessments.ts.
 * Registered via ${group.registerFn}(app).
 */
import type { Express, Request, Response } from "express";
import { z } from "zod";
import crypto from "crypto";
import {
  Document, Packer, Paragraph, TextRun, Table,
  WidthType, AlignmentType, HeadingLevel, Header, Footer,
} from "docx";
import {
  insertPrivacyImpactAssessmentSchema,
  insertDestructionCertificateSchema,
  insertPricingInquirySchema,
} from "@shared/schema";
import { storage } from "../../storage";
import { isAuthenticated, requireRole, validateBody } from "../shared/middleware";
import { enforceUsageLimit, METERED_METRICS } from "../../middleware/usageLimits";
import { logger } from "../../logger";
import { asyncHandler } from "../../asyncHandler";

export function ${group.registerFn}(app: Express): void {
${body}
}
`;
}

function main() {
  const src = readFileSync(SRC, "utf8");
  const lines = src.split("\n");
  const blocks = findBlocks(lines);

  if (blocks.length === 0) {
    console.log("[split-level2] No blocks found — already split?");
    return;
  }

  for (const b of blocks) {
    const outPath = join(ROOT, b.group.file);
    if (existsSync(outPath)) {
      console.log(`[split-level2] SKIP existing ${b.group.file}`);
      continue;
    }
    writeFileSync(outPath, buildSubFile(b.group, b, lines), "utf8");
    console.log(
      `[split-level2] wrote ${b.group.file} (lines ${b.start + 1}-${b.end + 1})`,
    );
  }

  // Rewrite source: replace each extracted range with a stub (bottom-up).
  const newLines = [...lines];
  for (const b of [...blocks].sort((a, b) => b.start - a.start)) {
    const stub = `  // [MOVED to ${b.group.file} via ${b.group.registerFn}]`;
    newLines.splice(b.start, b.end - b.start + 1, stub);
  }

  // Insert imports + register calls.
  const importBlock = GROUPS.map(
    (g) =>
      `import { ${g.registerFn} } from "./level2/${g.file.split("/").pop()!.replace(".ts", "")}";`,
  ).join("\n");
  let lastImport = 0;
  for (let i = 0; i < newLines.length; i++) {
    if (newLines[i].startsWith("import ")) lastImport = i;
  }
  newLines.splice(lastImport + 1, 0, importBlock);

  const fnIdx = newLines.findIndex((l) =>
    l.startsWith("export function registerLevel2ComplianceAssessmentRoutes"),
  );
  const callBlock = GROUPS.map((g) => `  ${g.registerFn}(app);`).join("\n");
  newLines.splice(fnIdx + 1, 0, callBlock);

  writeFileSync(SRC, newLines.join("\n"), "utf8");
  console.log(`[split-level2] rewrote ${SRC}`);
}

main();
