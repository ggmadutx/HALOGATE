import { db } from "../db";
import { burnInTelemetry, burnInState } from "@shared/schema/enterprise-platform";
import { logger } from "../logger";
import { sql, eq, and, gt } from "drizzle-orm";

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
    type: 'logic_trace' | 'security_pulse' | 'latency_drift';
    event: string;
    metadata: Record<string, any>;
    latencyMs?: number;
  }): Promise<void> {
    try {
      await db.insert(burnInTelemetry).values({
        ...params,
        timestamp: new Date(),
      });
      
      logger.info(`[BURN-IN] Recorded ${params.type}: ${params.event}`);
    } catch (error) {
      logger.error(`[BURN-IN] Failed to record telemetry: ${error}`);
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
      type: 'logic_trace',
      event: `Jurisdictional Resolution: ${params.resolution}`,
      metadata: {
        ...params.metadata,
        jurisdictions: params.jurisdictions,
        engine: 'TaxonomyService_v1'
      }
    });
  }

  /**
   * Check if the 48-hour burn-in is currently active for a tenant
   */
  public async isBurnInActive(orgProfileId: string): Promise<boolean> {
    try {
      const now = new Date();
      const state = await db.query.burnInState.findFirst({
        where: and(
          eq(burnInState.orgProfileId, orgProfileId),
          eq(burnInState.isActive, true),
          gt(burnInState.endTime, now)
        ),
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

    await db.insert(burnInState).values({
      orgProfileId,
      isActive: true,
      startTime,
      endTime,
      lockStatus: "enforced",
    }).onConflictDoUpdate({
      target: burnInState.orgProfileId,
      set: {
        isActive: true,
        startTime,
        endTime,
        lockStatus: "enforced",
        updatedAt: new Date(),
      },
    });

    logger.info(`[BURN-IN] Sovereign Burn-in initiated for ${orgProfileId}. Window ends: ${endTime.toISOString()}`);
  }

  /**
   * Enforce Sovereign Affirmation Lock
   * Throws if an action is attempted during burn-in without bypass
   */
  public async enforceLock(orgProfileId: string, actionName: string): Promise<void> {
    if (await this.isBurnInActive(orgProfileId)) {
      throw new Error(`[BURN-IN ERROR] Sovereign Affirmation Lock: Manual modification of '${actionName}' is disabled during the 48-hour autonomous burn-in.`);
    }
  }

  /**
   * Sovereign Lock Middleware
   * Protects sensitive mutation routes from manual interference during burn-in.
   */
  public sovereignLockMiddleware(actionName: string) {
    return async (req: any, res: any, next: any) => {
      try {
        const orgProfileId = req.user?.orgProfileId;
        if (!orgProfileId) {
          return next(); // Skip if no orgProfileId (should be handled by auth middleware)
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
    return await db.select()
      .from(burnInTelemetry)
      .where(eq(burnInTelemetry.type, 'logic_trace'))
      .orderBy(sql`${burnInTelemetry.timestamp} DESC`)
      .limit(limit);
  }

  /**
   * Get all recent telemetry events
   */
  public async getRecentEvents(limit: number = 50) {
    return await db.select()
      .from(burnInTelemetry)
      .orderBy(sql`${burnInTelemetry.timestamp} DESC`)
      .limit(limit);
  }
}

export const burnInTelemetryService = new BurnInTelemetryService();
