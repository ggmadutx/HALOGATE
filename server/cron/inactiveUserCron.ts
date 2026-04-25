/**
 * Inactive User Auto-Flag Cron Job
 *
 * Runs daily to identify and flag users who have been inactive for 90+ days.
 * Flags them for review rather than immediately deactivating — a human admin
 * must confirm deactivation via the access review workflow (CC6.2 compliance).
 *
 * SOC 2 CC6.2: Logical access to systems is removed in a timely manner
 *   when no longer required.
 */

import cron from "node-cron";
import { db } from "../db";
import { users, auditLogs } from "@shared/schema";
import { and, eq, lt, isNotNull, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const INACTIVE_DAYS_THRESHOLD = 90;

export async function flagInactiveUsers(): Promise<{ flagged: number; errors: number }> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - INACTIVE_DAYS_THRESHOLD);

  let flagged = 0;
  let errors = 0;

  try {
    // Find active users who haven't logged in within the threshold
    const inactiveUsers = await db
      .select({
        id: users.id,
        email: users.email,
        orgProfileId: users.orgProfileId,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .where(
        and(
          eq(users.status, "active"),
          isNotNull(users.lastLoginAt),
          lt(users.lastLoginAt, cutoffDate),
          // Skip platform staff — they have separate review process
          sql`role NOT IN ('halogate_admin', 'halogate_support', 'owner')`,
        ),
      );

    for (const user of inactiveUsers) {
      try {
        // Flag as pending_deactivation for admin review (not auto-deactivate)
        await db
          .update(users)
          .set({
            status: "pending_deactivation" as any,
            updatedAt: new Date(),
          })
          .where(and(eq(users.id, user.id), eq(users.status, "active")));

        // Write audit log entry
        await db.insert(auditLogs).values({
          orgProfileId: user.orgProfileId,
          userId: "system",
          userName: "Automated Compliance Monitor",
          action: "FLAG_INACTIVE",
          resourceType: "user",
          resourceId: user.id,
          resourceName: user.email,
          details: {
            reason: `User inactive for ${INACTIVE_DAYS_THRESHOLD}+ days`,
            lastLoginAt: user.lastLoginAt?.toISOString(),
            cutoffDate: cutoffDate.toISOString(),
            action: "Flagged for admin review — pending_deactivation",
          },
          severity: "warning",
        });

        flagged++;
      } catch (err) {
        logger.error("[InactiveUserCron] Failed to flag user", { userId: user.id });
        errors++;
      }
    }

    logger.info(
      `[InactiveUserCron] Flagged ${flagged} inactive users for review (${errors} errors)`,
    );
  } catch (err) {
    logger.error("[InactiveUserCron] Failed to query inactive users", { err });
    errors++;
  }

  return { flagged, errors };
}

/**
 * Schedule: Every day at 2:00 AM (off-peak)
 */
export function startInactiveUserCron() {
  cron.schedule("0 2 * * *", async () => {
    logger.info("[InactiveUserCron] Starting daily inactive user scan");
    await flagInactiveUsers();
  });

  logger.info("[InactiveUserCron] Inactive user cron initialized (runs daily at 2:00 AM)");
}
