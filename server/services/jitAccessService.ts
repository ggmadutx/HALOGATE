import { db } from "../db";
import { eq, and, gt, sql } from "drizzle-orm";
import {
  jitAccessRequests,
  dualAuthRequests,
  JitAccessRequest,
  DualAuthRequest,
} from "@shared/schema";
import { logger } from "../logger";

export class JitAccessService {
  /**
   * Request JIT elevation
   */
  async requestElevation(params: {
    requesterId: string;
    accessType: "elevated_admin" | "destructive_op" | "data_export" | "security_override";
    reason: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const [request] = await db
      .insert(jitAccessRequests)
      .values({
        requesterId: params.requesterId,
        accessType: params.accessType,
        reason: params.reason,
        status: "pending",
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      })
      .returning();

    // Log security-critical event
    logger.info(
      `[SECURITY] JIT Elevation Requested: ${params.accessType} by ${params.requesterId}`,
    );

    return request;
  }

  /**
   * Approve JIT elevation
   */
  async approveElevation(requestId: string, approverId: string, durationHours: number = 4) {
    const expiresAt = new Date(Date.now() + durationHours * 60 * 60 * 1000);

    const [updated] = await db
      .update(jitAccessRequests)
      .set({
        approverId,
        status: "approved",
        approvedAt: new Date(),
        expiresAt,
      })
      .where(eq(jitAccessRequests.id, requestId))
      .returning();

    return updated;
  }

  /**
   * Check if a user has active elevation
   */
  async isElevated(userId: string, accessType: string): Promise<boolean> {
    const active = await db.query.jitAccessRequests.findFirst({
      where: and(
        eq(jitAccessRequests.requesterId, userId),
        eq(jitAccessRequests.accessType, accessType as any),
        eq(jitAccessRequests.status, "approved"),
        gt(jitAccessRequests.expiresAt, new Date()),
      ),
    });

    return !!active;
  }

  /**
   * Initiate Dual-Authorization for a destructive action
   */
  async initiateDualAuth(params: {
    initiatorId: string;
    actionType: string;
    actionTarget: string;
    actionMetadata?: any;
  }) {
    const [request] = await db
      .insert(dualAuthRequests)
      .values({
        initiatorId: params.initiatorId,
        actionType: params.actionType,
        actionTarget: params.actionTarget,
        actionMetadata: params.actionMetadata ? JSON.stringify(params.actionMetadata) : null,
        status: "pending",
      })
      .returning();

    return request;
  }

  /**
   * Authorize a dual-auth request
   */
  async authorizeAction(requestId: string, authorizerId: string) {
    const request = await db.query.dualAuthRequests.findFirst({
      where: eq(dualAuthRequests.id, requestId),
    });

    if (!request) throw new Error("Request not found");
    if (request.initiatorId === authorizerId) {
      throw new Error(
        "Dual-Authorization requires a different administrator (Four-Eyes Principle)",
      );
    }

    const [updated] = await db
      .update(dualAuthRequests)
      .set({
        authorizerId,
        status: "approved",
        authorizedAt: new Date(),
      })
      .where(eq(dualAuthRequests.id, requestId))
      .returning();

    return updated;
  }

  /**
   * Mark dual-auth action as executed
   */
  async markExecuted(requestId: string) {
    await db
      .update(dualAuthRequests)
      .set({ isExecuted: true })
      .where(eq(dualAuthRequests.id, requestId));
  }
}

export const jitAccessService = new JitAccessService();
