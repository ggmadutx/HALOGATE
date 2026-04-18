/**
 * One-shot extraction of partnerPortalRoutes.ts into four sub-modules:
 *   - dealsRoutes.ts        (deal pipeline endpoints)
 *   - commissionsRoutes.ts  (commission read endpoints)
 *   - mdfRoutes.ts          (MDF budget endpoints)
 *   - submissionsRoutes.ts  (reseller submissions / my-partner submissions)
 *
 * Strategy:
 *   1. Locate each route handler by its `app.METHOD("/path", ...)` opener.
 *   2. Walk forward until brace depth returns to 0 and the line ends with `});`
 *      to find the handler end.
 *   3. Include 1 leading comment line if present.
 *   4. Emit each group to its own file with header + register function.
 *   5. Replace the extracted ranges in the original with `// MOVED to <file>` markers
 *      so reviewers can trace lineage; call the new register functions from
 *      `registerPartnerPortalRoutes`.
 *
 * Safety: this script is idempotent. Run only when partnerPortalRoutes.ts
 * still contains the inline routes (i.e., before the split).
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const ROOT = process.cwd();
const SRC = join(ROOT, "server/routes/partnerPortalRoutes.ts");

interface RouteGroup {
  file: string;
  registerFn: string;
  description: string;
  // List of opener-line patterns (regex) for routes belonging to this group.
  patterns: RegExp[];
}

const GROUPS: RouteGroup[] = [
  {
    file: "server/routes/partner/dealsRoutes.ts",
    registerFn: "registerPartnerDealsRoutes",
    description: "Partner deal pipeline endpoints (extracted from partnerPortalRoutes).",
    patterns: [
      /^app\.get\("\/api\/my-partner\/deals"/,
      /^app\.post\("\/api\/my-partner\/deals"/,
      /^app\.get\("\/api\/admin\/partners\/:partnerId\/deals"/,
    ],
  },
  {
    file: "server/routes/partner/commissionsRoutes.ts",
    registerFn: "registerPartnerCommissionsRoutes",
    description: "Partner commissions endpoints (extracted from partnerPortalRoutes).",
    patterns: [
      /^app\.get\("\/api\/my-partner\/commissions"/,
      /^app\.get\("\/api\/admin\/partners\/:partnerId\/commissions"/,
    ],
  },
  {
    file: "server/routes/partner/mdfRoutes.ts",
    registerFn: "registerPartnerMdfRoutes",
    description: "Partner MDF budget endpoints (extracted from partnerPortalRoutes).",
    patterns: [/^app\.get\("\/api\/partner\/mdf-budget/],
  },
  {
    file: "server/routes/partner/submissionsRoutes.ts",
    registerFn: "registerPartnerSubmissionsRoutes",
    description: "Partner reseller-submissions endpoints (extracted from partnerPortalRoutes).",
    patterns: [
      /^app\.get\("\/api\/my-partner\/submissions"/,
      /^app\.get\("\/api\/admin\/reseller-submissions"/,
      /^app\.patch\("\/api\/admin\/reseller-submissions\/:id"/,
      /^app\.get\("\/api\/admin\/partners\/:partnerId\/submissions"/,
    ],
  },
];

interface Block {
  group: RouteGroup;
  start: number; // inclusive, 0-indexed
  end: number;   // inclusive, 0-indexed
}

function findHandlerEnd(lines: string[], startIdx: number): number {
  // Track parenthesis depth (not just braces) since `app.METHOD(...)` ends in `);`.
  let parenDepth = 0;
  let started = false;
  for (let i = startIdx; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (ch === "(") {
        parenDepth++;
        started = true;
      } else if (ch === ")") {
        parenDepth--;
      }
    }
    if (started && parenDepth === 0) {
      // Expect this line to end with `);` — return it.
      return i;
    }
  }
  throw new Error(`Could not find handler end starting at line ${startIdx + 1}`);
}

function findLeadingComment(lines: string[], idx: number): number {
  // If the line immediately before is a `// ...` comment with no blank between,
  // include it; otherwise return idx unchanged.
  if (idx > 0 && /^\s*\/\//.test(lines[idx - 1])) {
    return idx - 1;
  }
  return idx;
}

function buildSubFile(group: RouteGroup, blocks: Block[], srcLines: string[]): string {
  const header = `/**
 * ${group.description}
 *
 * Registered from server/routes/partnerPortalRoutes.ts via ${group.registerFn}(app).
 */
import type { Express, Request, Response } from "express";
import { eq, and, sql } from "drizzle-orm";
import { isAuthenticated } from "../../replit_integrations/auth";
import { requireRole } from "../helpers";
import { storage } from "../../storage";
import { logger } from "../../logger";
import { db } from "../../db";
import { asyncHandler } from "../../asyncHandler";
import { crossPortalEventService } from "../../services/crossPortalEventService";

export function ${group.registerFn}(app: Express) {
`;

  const body = blocks
    .map((b) => srcLines.slice(b.start, b.end + 1).join("\n"))
    .join("\n\n");

  return header + "\n" + body + "\n\n}\n";
}

function main() {
  const src = readFileSync(SRC, "utf8");
  const lines = src.split("\n");

  // Identify all route handler openers belonging to any group.
  const blocks: Block[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const group of GROUPS) {
      if (group.patterns.some((p) => p.test(line))) {
        const end = findHandlerEnd(lines, i);
        const startWithComment = findLeadingComment(lines, i);
        blocks.push({ group, start: startWithComment, end });
        i = end; // skip past handler
        break;
      }
    }
  }

  if (blocks.length === 0) {
    console.log("[split-partner-routes] No matching routes found — already split?");
    return;
  }

  // Group blocks by target file and emit.
  for (const group of GROUPS) {
    const groupBlocks = blocks.filter((b) => b.group === group);
    if (groupBlocks.length === 0) continue;
    const outPath = join(ROOT, group.file);
    if (existsSync(outPath)) {
      console.log(`[split-partner-routes] SKIP existing ${group.file}`);
      continue;
    }
    const content = buildSubFile(group, groupBlocks, lines);
    writeFileSync(outPath, content, "utf8");
    console.log(`[split-partner-routes] wrote ${group.file} (${groupBlocks.length} routes)`);
  }

  // Rewrite source: replace each extracted range with a stub comment.
  // Process from bottom to top so indices stay valid.
  const sortedDesc = [...blocks].sort((a, b) => b.start - a.start);
  const newLines = [...lines];
  for (const b of sortedDesc) {
    const stub = `// [MOVED to ${b.group.file} via ${b.group.registerFn}]`;
    newLines.splice(b.start, b.end - b.start + 1, stub);
  }

  // Insert sub-route registrations and imports.
  const importBlock = GROUPS.map(
    (g) => `import { ${g.registerFn} } from "./partner/${g.file.split("/").pop()!.replace(".ts", "")}";`,
  ).join("\n");

  // Find the last existing import line.
  let lastImportIdx = 0;
  for (let i = 0; i < newLines.length; i++) {
    if (/^(import |export function registerPartnerPortalRoutes)/.test(newLines[i])) {
      if (newLines[i].startsWith("import ")) lastImportIdx = i;
    }
  }
  newLines.splice(lastImportIdx + 1, 0, importBlock);

  // Add register calls inside the function (right after its opening brace).
  const fnIdx = newLines.findIndex((l) =>
    l.startsWith("export function registerPartnerPortalRoutes"),
  );
  if (fnIdx === -1) throw new Error("Could not find registerPartnerPortalRoutes");
  const callBlock = GROUPS.map((g) => `  ${g.registerFn}(app);`).join("\n");
  newLines.splice(fnIdx + 1, 0, callBlock);

  writeFileSync(SRC, newLines.join("\n"), "utf8");
  console.log(
    `[split-partner-routes] rewrote ${SRC} (extracted ${blocks.length} route blocks)`,
  );
}

main();
