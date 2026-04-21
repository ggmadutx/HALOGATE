/**
 * DORA RoI Scheduler
 *
 * Nightly job that refreshes GLEIF LEI registration status for every
 * LEI referenced by an open (draft) Register of Information. Stale LEIs
 * surface as pending_corrections of severity "warning" so compliance
 * teams can address them before submission.
 *
 * Cron schedule defaults to 03:00 UTC daily; override with the
 * DORA_ROI_GLEIF_REFRESH_SCHEDULE env var.
 */

import { eq, and, inArray, ne } from "drizzle-orm";
import { db } from "../db";
import {
  registersOfInformation,
  roiEntities,
  roiIctProviders,
  roiPendingCorrections,
} from "@shared/schema/dora-roi";
import { lookupLEI } from "./gleifService";
import { logger } from "../logger";
import { registerScheduledJob } from "./unifiedJobScheduler";

const SCHEDULE = process.env.DORA_ROI_GLEIF_REFRESH_SCHEDULE || "0 3 * * *";
const ENABLED = process.env.DORA_ROI_GLEIF_REFRESH_ENABLED !== "false";

type LeiRow = {
  orgProfileId: string;
  registerId: string;
  rowId: string;
  lei: string;
  currentStatus: string | null;
  resourceType: "entity" | "provider";
  resourceLabel: string;
};

async function collectLeisInDraftRegisters(): Promise<LeiRow[]> {
  const draftRegisters = await db
    .select({ id: registersOfInformation.id })
    .from(registersOfInformation)
    .where(eq(registersOfInformation.submissionStatus, "draft"));

  if (draftRegisters.length === 0) return [];
  const ids = draftRegisters.map((r) => r.id);

  const entities = await db
    .select()
    .from(roiEntities)
    .where(inArray(roiEntities.registerId, ids));
  const providers = await db
    .select()
    .from(roiIctProviders)
    .where(inArray(roiIctProviders.registerId, ids));

  const rows: LeiRow[] = [];
  for (const e of entities) {
    rows.push({
      orgProfileId: e.orgProfileId,
      registerId: e.registerId,
      rowId: e.id,
      lei: e.lei,
      currentStatus: e.leiRegistrationStatus,
      resourceType: "entity",
      resourceLabel: e.entityName,
    });
  }
  for (const p of providers) {
    rows.push({
      orgProfileId: p.orgProfileId,
      registerId: p.registerId,
      rowId: p.id,
      lei: p.lei,
      currentStatus: p.leiRegistrationStatus,
      resourceType: "provider",
      resourceLabel: p.providerName,
    });
  }
  return rows;
}

// Aligned with GLEIF registration status code list. PENDING_TRANSFER and
// PENDING_ARCHIVAL are still valid for ESA reporting; everything else in the
// list (LAPSED, RETIRED, ANNULLED, CANCELLED, DUPLICATE) requires action.
const VALID_LEI_STATUSES = new Set([
  "ISSUED",
  "ACTIVE",
  "PENDING_TRANSFER",
  "PENDING_ARCHIVAL",
]);

function isInactive(status: string | null | undefined): boolean {
  if (!status) return false;
  return !VALID_LEI_STATUSES.has(status.toUpperCase());
}

export async function runGleifRefresh(): Promise<void> {
  const start = Date.now();
  const rows = await collectLeisInDraftRegisters();
  if (rows.length === 0) {
    logger.info("[doraRoiScheduler] no draft register LEIs to refresh");
    return;
  }

  // De-dupe LEIs across rows so we hit GLEIF once per LEI.
  const uniqueLeis = Array.from(new Set(rows.map((r) => r.lei)));
  const statusByLei = new Map<string, string | null>();

  let lookupOk = 0;
  let lookupFail = 0;
  for (const lei of uniqueLeis) {
    try {
      const res = await lookupLEI(lei);
      statusByLei.set(lei, res?.registrationStatus ?? null);
      lookupOk++;
    } catch (err) {
      logger.warn(
        `[doraRoiScheduler] GLEIF lookup failed for ${lei}: ${(err as Error).message}`,
      );
      lookupFail++;
    }
  }

  let updatedRows = 0;
  let newCorrections = 0;

  for (const row of rows) {
    if (!statusByLei.has(row.lei)) continue;
    const fresh = statusByLei.get(row.lei) ?? null;
    if (fresh === row.currentStatus) continue;

    // Persist the fresh status and any correction in a single transaction so
    // we cannot land in a state where the row is "newly inactive" but no
    // pending correction was recorded.
    await db.transaction(async (tx) => {
      if (row.resourceType === "entity") {
        await tx
          .update(roiEntities)
          .set({ leiRegistrationStatus: fresh, updatedAt: new Date() })
          .where(eq(roiEntities.id, row.rowId));
      } else {
        await tx
          .update(roiIctProviders)
          .set({ leiRegistrationStatus: fresh, updatedAt: new Date() })
          .where(eq(roiIctProviders.id, row.rowId));
      }
      updatedRows++;

      if (!isInactive(fresh)) return;

      // Raise a correction unless an open one for the exact same status
      // already exists for this row. We deliberately let a NEW status
      // value re-surface, so a row that flipped LAPSED -> RETIRED gets a
      // fresh warning even if the previous one was suppressed.
      const existing = await tx
        .select({ id: roiPendingCorrections.id, message: roiPendingCorrections.message })
        .from(roiPendingCorrections)
        .where(
          and(
            eq(roiPendingCorrections.orgProfileId, row.orgProfileId),
            eq(roiPendingCorrections.registerId, row.registerId),
            eq(roiPendingCorrections.code, "GLEIF_LEI_INACTIVE"),
            eq(roiPendingCorrections.rowId, row.rowId),
            eq(roiPendingCorrections.status, "open"),
          ),
        )
        .limit(1);

      const message = `${row.resourceType === "entity" ? "Entity" : "Provider"} ${row.resourceLabel} (LEI ${row.lei}) reports GLEIF status "${fresh}" — renew before submission.`;
      if (existing.length > 0) {
        // Refresh the message so the most recent status is reflected.
        await tx
          .update(roiPendingCorrections)
          .set({ message, updatedAt: new Date() })
          .where(eq(roiPendingCorrections.id, existing[0].id));
        return;
      }

      await tx.insert(roiPendingCorrections).values({
        orgProfileId: row.orgProfileId,
        registerId: row.registerId,
        source: "validator",
        template: row.resourceType === "entity" ? "RT.01.01" : "RT.05.01",
        rowId: row.rowId,
        severity: "warning",
        code: "GLEIF_LEI_INACTIVE",
        message,
        suggestedAction: "Contact the LOU to renew the LEI registration.",
        status: "open",
      });
      newCorrections++;
    });
  }

  logger.info(
    `[doraRoiScheduler] GLEIF refresh complete: lookups ok=${lookupOk} fail=${lookupFail}, rows updated=${updatedRows}, new corrections=${newCorrections}, took ${Date.now() - start}ms`,
  );
}

export class DoraRoiScheduler {
  private static jobId: string | null = null;

  static start(): void {
    if (!ENABLED) {
      logger.info("[doraRoiScheduler] disabled (DORA_ROI_GLEIF_REFRESH_ENABLED=false)");
      return;
    }
    if (this.jobId) return;
    this.jobId = registerScheduledJob(
      "dora-roi-gleif-refresh",
      SCHEDULE,
      runGleifRefresh,
      {
        id: "dora-roi-gleif-refresh",
        description:
          "Refresh GLEIF LEI status for all draft RoI rows; auto-create warnings for newly inactive LEIs",
        priority: "low",
        category: "compliance",
        timeoutMs: 600000,
        retryOnFailure: true,
        maxRetries: 1,
      },
    );
    logger.info(
      `[doraRoiScheduler] registered job dora-roi-gleif-refresh with cron "${SCHEDULE}"`,
    );
  }
}
