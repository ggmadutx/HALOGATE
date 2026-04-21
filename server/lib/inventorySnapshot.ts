import { promises as fs } from "fs";
import path from "path";
import { db } from "../db";
import { complianceFrameworks, complianceControls } from "../../shared/schema";
import { eq, sql } from "drizzle-orm";
import { logger } from "../logger";

/**
 * Boot-time inventory snapshot.
 *
 * Writes a markdown summary of the live framework + control inventory to
 * `.local/system-inventory.md`. The agent reads this file at the start of
 * every session so claims about platform coverage are grounded in current
 * database state rather than a stale human-maintained summary.
 *
 * Idempotent and best-effort: failures log a warning but never block boot.
 */

const SNAPSHOT_PATH = path.resolve(process.cwd(), ".local/system-inventory.md");

export async function writeSystemInventorySnapshot(): Promise<void> {
  try {
    const frameworks = await db
      .select({
        name: complianceFrameworks.name,
        shortCode: complianceFrameworks.shortCode,
        jurisdiction: complianceFrameworks.jurisdiction,
        category: complianceFrameworks.category,
        controlCount: complianceFrameworks.controlCount,
        isActive: complianceFrameworks.isActive,
      })
      .from(complianceFrameworks);

    const controlCountRow = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(complianceControls);

    const totalControls = controlCountRow[0]?.count ?? 0;
    const active = frameworks.filter((f) => f.isActive);
    const inactive = frameworks.filter((f) => !f.isActive);

    // Group by jurisdiction for navigability.
    const byJurisdiction = new Map<
      string,
      { name: string; shortCode: string | null; controlCount: number | null }[]
    >();
    for (const f of active) {
      const j = (f.jurisdiction || "Global").trim() || "Global";
      const arr = byJurisdiction.get(j) ?? [];
      arr.push({
        name: f.name,
        shortCode: f.shortCode,
        controlCount: f.controlCount,
      });
      byJurisdiction.set(j, arr);
    }

    // Detect duplicates by (a) exact normalized name AND (b) shared
    // alpha-token fingerprint of the short code, so families like
    // GENIUSACT / US-GENIUS surface even though their names differ.
    const nameKey = (s: string) => s.trim().toLowerCase();
    const shortCodeKey = (s: string | null) => {
      if (!s) return null;
      // Strip jurisdiction prefix and non-alphanumerics, then lowercase.
      const cleaned = s
        .toUpperCase()
        .replace(/^(US|EU|UK|AU|AF|APAC|AFR|AR|MX|BR|CA|JP|SG|CN|HK|IN)-/, "")
        .replace(/[^A-Z0-9]/g, "");
      return cleaned.length >= 4 ? cleaned : null;
    };

    const nameCounts = new Map<string, number>();
    const codeFamilyCounts = new Map<string, number>();
    for (const f of active) {
      nameCounts.set(nameKey(f.name), (nameCounts.get(nameKey(f.name)) ?? 0) + 1);
      const ck = shortCodeKey(f.shortCode);
      if (ck) codeFamilyCounts.set(ck, (codeFamilyCounts.get(ck) ?? 0) + 1);
    }
    const dupes = active.filter((f) => {
      if ((nameCounts.get(nameKey(f.name)) ?? 0) > 1) return true;
      const ck = shortCodeKey(f.shortCode);
      return ck ? (codeFamilyCounts.get(ck) ?? 0) > 1 : false;
    });

    const lines: string[] = [];
    lines.push("# Halogate Live System Inventory");
    lines.push("");
    lines.push(
      "_Auto-generated at server boot by `server/lib/inventorySnapshot.ts`._",
    );
    lines.push(
      "_Source of truth for what is **actually seeded in the database** right now._",
    );
    lines.push("_Do not edit by hand — overwritten on every boot._");
    lines.push("");
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push("");
    lines.push("## Top-line numbers");
    lines.push("");
    lines.push(
      `- **Total compliance frameworks (rows):** ${frameworks.length} (active: ${active.length}, inactive: ${inactive.length})`,
    );
    lines.push(
      `- **Total compliance_controls rows (across all frameworks):** ${totalControls}`,
    );
    lines.push("");

    if (dupes.length) {
      lines.push("## ⚠️ Duplicate framework names (same name, multiple rows)");
      lines.push("");
      lines.push(
        "These frameworks appear under more than one row. Likely caused by parallel seed paths. Worth a follow-up consolidation.",
      );
      lines.push("");
      for (const d of dupes) {
        lines.push(`- \`${d.shortCode ?? "—"}\`: ${d.name}`);
      }
      lines.push("");
    }

    lines.push("## Active frameworks by jurisdiction");
    lines.push("");
    const jurisdictions = Array.from(byJurisdiction.keys()).sort();
    for (const j of jurisdictions) {
      const items = byJurisdiction.get(j) ?? [];
      lines.push(`### ${j} (${items.length})`);
      lines.push("");
      items.sort((a, b) =>
        (a.shortCode ?? a.name).localeCompare(b.shortCode ?? b.name),
      );
      for (const it of items) {
        const code = it.shortCode ? `\`${it.shortCode}\`` : "—";
        const ct =
          typeof it.controlCount === "number" ? ` · ${it.controlCount} ctrls` : "";
        lines.push(`- ${code} — ${it.name}${ct}`);
      }
      lines.push("");
    }

    lines.push("## Notes for the agent");
    lines.push("");
    lines.push(
      "- Before claiming any framework is missing, search this file first. The system has substantially more coverage than narrative documents tend to credit.",
    );
    lines.push(
      "- `controlCount` here is the value declared on the framework row, not necessarily the number of controls actually present in `compliance_controls` for that framework. Some frameworks have controls only in `comprehensive-controls-library.ts` and are not piped to `compliance_controls`.",
    );
    lines.push(
      "- The Griot LLM also reads the live framework registry every 5 minutes via `server/services/agentLLMService.ts::loadFrameworkRegistry()`.",
    );
    lines.push("");

    await fs.mkdir(path.dirname(SNAPSHOT_PATH), { recursive: true });
    await fs.writeFile(SNAPSHOT_PATH, lines.join("\n"), "utf8");

    logger.info(
      `📋 System inventory snapshot written: ${active.length} active frameworks, ${totalControls} controls → .local/system-inventory.md`,
    );
  } catch (err) {
    logger.warn(`[InventorySnapshot] failed to write snapshot: ${err}`);
  }
}
