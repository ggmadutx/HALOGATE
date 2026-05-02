import { db, withTenantRLS, withPlatformContext } from "../db";
import { burnInTelemetry, burnInState } from "@shared/schema/enterprise-platform";
import { logger } from "../logger";
import { sql, eq, and, gt, desc } from "drizzle-orm";
import { auditLogs, incidents } from "@shared/schema";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";

/**
 * Burn-in Telemetry Service
 *
 * Infrastructure for the 48-hour 'Dark Forge Burn-in' (April 7-9, 2026).
 * Handles logic reasoning traces, security pulses, and autonomous state locking.
 */
class BurnInTelemetryService {
  /**
   * Log a telemetry event to the 'Black Box'
   */
  public async logEvent(params: {
    orgProfileId: string;
    type: "logic_trace" | "security_pulse" | "latency_drift";
    event: string;
    metadata: Record<string, any>;
    latencyMs?: number;
  }): Promise<void> {
    // Guard: skip DB insert for virtual/platform org IDs that have no FK record
    const VIRTUAL_ORG_IDS = ["global", "platform", "PLATFORM_ORG", "system"];
    if (!params.orgProfileId || VIRTUAL_ORG_IDS.includes(params.orgProfileId)) {
      logger.debug(
        `[BURN-IN] Skipping telemetry insert for virtual org [${params.orgProfileId}]: ${params.event}`,
      );
      return;
    }
    try {
      await withTenantRLS(params.orgProfileId, async (tx) => {
        await tx.insert(burnInTelemetry).values({
          ...params,
          timestamp: new Date(),
        });
      });

      // Emit platform event for logic traces to trigger anchoring bridge
      if (params.type === "logic_trace") {
        emitPlatformEvent(PLATFORM_EVENTS.LOGIC_TRACE_RECORDED, params.orgProfileId, {
          telemetryType: params.type,
          event: params.event,
          metadata: params.metadata,
        });
      }

      logger.info(`[BURN-IN] Recorded ${params.type}: ${params.event}`);
    } catch (error) {
      logger.error(`[BURN-IN] Failed to record telemetry: ${error}`);
    }
  }

  /**
   * API-facing telemetry logging method
   * Used by burnInRoutes.ts to record external telemetry events.
   */
  public async logTelemetry(
    orgProfileId: string,
    type: string,
    payload: any,
    severity?: string,
  ): Promise<any> {
    try {
      const eventName = typeof payload === "string" ? payload : `Event: ${type}`;
      const metadata =
        typeof payload === "object"
          ? { ...payload, severity }
          : { originalPayload: payload, severity };

      const [entry] = await withTenantRLS(orgProfileId, async (tx) => {
        return await tx
          .insert(burnInTelemetry)
          .values({
            orgProfileId,
            type,
            event: eventName,
            metadata,
            timestamp: new Date(),
          })
          .returning();
      });

      // Emit platform event for logic traces to trigger anchoring bridge
      if (type === "logic_trace") {
        emitPlatformEvent(PLATFORM_EVENTS.LOGIC_TRACE_RECORDED, orgProfileId, {
          telemetryId: entry.id,
          telemetryType: type,
          event: eventName,
          metadata,
        });
      }

      logger.info(`[BURN-IN] Recorded ${type}: ${eventName} (${severity || "info"})`);
      return entry;
    } catch (error) {
      logger.error(`[BURN-IN] logTelemetry failed: ${error}`);
      throw error;
    }
  }

  /**
   * Log a taxonomy-driven reasoning trace during burn-in
   */
  public async logTaxonomyReasoning(params: {
    orgProfileId: string;
    jurisdictions: string[];
    resolution: string;
    metadata: Record<string, any>;
  }): Promise<void> {
    return this.logEvent({
      orgProfileId: params.orgProfileId,
      type: "logic_trace",
      event: `Jurisdictional Resolution: ${params.resolution}`,
      metadata: {
        ...params.metadata,
        jurisdictions: params.jurisdictions,
        engine: "TaxonomyService_v1",
      },
    });
  }

  /**
   * Check if the 48-hour burn-in is currently active for a tenant
   */
  public async isBurnInActive(orgProfileId: string): Promise<boolean> {
    try {
      const now = new Date();
      const state = await withTenantRLS(orgProfileId, async (tx) => {
        return await tx.query.burnInState.findFirst({
          where: and(
            eq(burnInState.orgProfileId, orgProfileId),
            eq(burnInState.isActive, true),
            gt(burnInState.endTime, now),
          ),
        });
      });

      return !!state;
    } catch (error: any) {
      if (error?.message?.includes("does not exist") || error?.code === "42P01") {
        return false;
      }
      throw error;
    }
  }

  /**
   * Initiate the burn-in cycle (Admin only)
   */
  public async startBurnIn(orgProfileId: string, durationHours: number = 48): Promise<void> {
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + durationHours * 60 * 60 * 1000);

    await withTenantRLS(orgProfileId, async (tx) => {
      await tx
        .insert(burnInState)
        .values({
          orgProfileId,
          isActive: true,
          startTime,
          endTime,
          lockStatus: "enforced",
        })
        .onConflictDoUpdate({
          target: burnInState.orgProfileId,
          set: {
            isActive: true,
            startTime,
            endTime,
            lockStatus: "enforced",
            updatedAt: new Date(),
          },
        });
    });

    logger.info(
      `[BURN-IN] Sovereign Burn-in initiated for ${orgProfileId}. Window ends: ${endTime.toISOString()}`,
    );
  }

  /**
   * Enforce Sovereign Affirmation Lock
   * Throws if an action is attempted during burn-in without bypass for standard users.
   * Super Admins (halogate_admin/owner) are permitted but audit-logged.
   */
  public async enforceLock(orgProfileId: string, actionName: string, user?: any): Promise<void> {
    // Super Admin Bypass
    if (user && (user.role === "halogate_admin" || user.platformStaffRole === "owner")) {
      logger.info(
        `[BURN-IN] Administrative Bypass: ${user.email || user.id} permitted for '${actionName}'`,
      );
      await this.logEvent({
        orgProfileId,
        type: "security_pulse",
        event: "ADMIN_BYPASS",
        metadata: {
          action: actionName,
          user: user.email || user.id,
          role: user.role,
          staffRole: user.platformStaffRole,
          source: "direct_enforcement",
        },
      });
      return;
    }

    if (await this.isBurnInActive(orgProfileId)) {
      throw new Error(
        `[BURN-IN ERROR] Sovereign Affirmation Lock: Manual modification of '${actionName}' is disabled during the 48-hour autonomous burn-in.`,
      );
    }
  }

  /**
   * Sovereign Lock Middleware
   * Protects sensitive mutation routes. Permits Super Admin/Owner actions with audit logging.
   */
  public sovereignLockMiddleware(actionName: string) {
    return async (req: any, res: any, next: any) => {
      try {
        const user = req.user;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return next(); // Skip if no orgProfileId (should be handled by auth middleware)
        }

        // Super Admin / Owner Bypass Logic
        if (user && (user.role === "halogate_admin" || user.platformStaffRole === "owner")) {
          logger.info(
            `[BURN-IN] Middleware Bypass: ${user.email || user.id} permitted for '${actionName}'`,
          );
          // Record the bypass event asynchronously to ensure the audit log is captured
          this.logEvent({
            orgProfileId,
            type: "security_pulse",
            event: "ADMIN_BYPASS",
            metadata: {
              action: actionName,
              user: user.email || user.id,
              role: user.role,
              staffRole: user.platformStaffRole,
              source: "middleware",
            },
          }).catch((err) => logger.error(`[BURN-IN] Failed to log middleware bypass: ${err}`));

          return next();
        }

        if (await this.isBurnInActive(orgProfileId)) {
          return res.status(423).json({
            message: `[BURN-IN ERROR] Sovereign Affirmation Lock: Manual modification of '${actionName}' is disabled during the 48-hour autonomous burn-in.`,
            action: actionName,
            status: "locked",
          });
        }
        next();
      } catch (error) {
        logger.error(`[BURN-IN] Lock middleware error: ${error}`);
        next(); // Proceed on error to avoid breaking the app, but log it
      }
    };
  }
  /**
   * Get recent logic traces for the Burn-In HUD
   */
  public async getLogicTraces(limit: number = 10) {
    return await withPlatformContext(async (tx) => {
      return await tx
        .select()
        .from(burnInTelemetry)
        .where(eq(burnInTelemetry.type, "logic_trace"))
        .orderBy(sql`${burnInTelemetry.timestamp} DESC`)
        .limit(limit);
    });
  }

  /**
   * Get all recent telemetry events
   */
  public async getRecentEvents(limit: number = 50) {
    return await withPlatformContext(async (tx) => {
      return await tx
        .select()
        .from(burnInTelemetry)
        .orderBy(sql`${burnInTelemetry.timestamp} DESC`)
        .limit(limit);
    });
  }

  /**
   * Derive telemetry events from real system activity (Audit Logs & Incidents)
   * This replaces legacy randomized chaos traces with high-fidelity operational data.
   */
  public async syncRealTimeTelemetry(orgProfileId: string): Promise<void> {
    try {
      // 1. Sync Critical Audit Logs as Logic Traces
      const recentAudit = await withTenantRLS(orgProfileId, async (tx) => {
        return await tx
          .select()
          .from(auditLogs)
          .where(
            and(
              eq(auditLogs.orgProfileId, orgProfileId),
              sql`${auditLogs.createdAt} > NOW() - INTERVAL '1 hour'`,
              sql`${auditLogs.severity} IN ('critical', 'high')`,
            ),
          )
          .limit(5);
      });

      for (const log of recentAudit) {
        await this.logEvent({
          orgProfileId,
          type: "logic_trace",
          event: `Audit Vigilance: ${log.action}`,
          metadata: {
            actor: log.actorId,
            resource: log.targetResource,
            status: log.status,
            source: "audit_log_sync",
          },
        });
      }

      // 2. Sync Incidents as Security Pulses
      const recentIncidents = await withTenantRLS(orgProfileId, async (tx) => {
        return await tx
          .select()
          .from(incidents)
          .where(
            and(
              eq(incidents.orgProfileId, orgProfileId),
              sql`${incidents.createdAt} > NOW() - INTERVAL '24 hours'`,
            ),
          )
          .limit(5);
      });

      for (const incident of recentIncidents) {
        await this.logEvent({
          orgProfileId,
          type: "security_pulse",
          event: `Incident Pulse: ${incident.title}`,
          metadata: {
            severity: incident.severity,
            status: incident.status,
            source: "incident_sync",
          },
        });
      }
    } catch (error) {
      logger.error(`[BURN-IN] Failed to sync real-time telemetry: ${error}`);
    }
  }

  /**
   * Sovereign Integrity Check
   * Detects patterns that suggest a bypass of multi-tenant isolation or unauthorized access.
   */
  public async performSovereignIntegrityCheck(orgProfileId: string): Promise<void> {
    try {
      // Logic: Search for audit logs with missing orgProfileId or mismatched context
      // This is a high-level heuristic check for 'The Sealed State'
      const violations = await withPlatformContext(async (tx) => {
        return await tx
          .select()
          .from(auditLogs)
          .where(
            and(
              sql`${auditLogs.orgProfileId} IS NULL`,
              sql`${auditLogs.createdAt} > NOW() - INTERVAL '1 hour'`,
            ),
          )
          .limit(10);
      }, true); // bypassRLS = true

      if (violations.length > 0) {
        await this.logEvent({
          orgProfileId,
          type: "security_pulse",
          event: "ISOLATION_ANOMALY_DETECTED",
          metadata: {
            violationCount: violations.length,
            sampleActions: violations.map((v) => v.action),
            severity: "critical",
          },
        });

        emitPlatformEvent(PLATFORM_EVENTS.BITCOIN_ANCHOR_STALLED, orgProfileId, {
          type: "SOVEREIGN_INTEGRITY_VIOLATION",
          detail: "Null orgProfileId detected in recent audit logs",
        });
      } else {
        await this.logEvent({
          orgProfileId,
          type: "security_pulse",
          event: "SOVEREIGN_INTEGRITY_VERIFIED",
          metadata: {
            status: "intact",
            checkedAt: new Date(),
          },
        });
      }
    } catch (error) {
      logger.error(`[BURN-IN] Sovereign integrity check failed: ${error}`);
    }
  }
}

export const burnInTelemetryService = new BurnInTelemetryService();
