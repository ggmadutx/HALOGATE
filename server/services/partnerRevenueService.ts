import { db } from "../db";
import {
  resellerPartners,
  partnerCommissions,
  partnerPerformanceSnapshots,
} from "@shared/schema/partner";
import { orgProfiles } from "@shared/schema/enterprise-org";
import { eq, and, sql, desc } from "drizzle-orm";
import { logger } from "../logger";

export class PartnerRevenueService {
  /**
   * Process a new revenue event (e.g., subscription payment)
   * Calculates and records commission for the linked partner.
   */
  async recordRevenueEvent(orgProfileId: string, amountInCents: number, description: string) {
    logger.info(
      `[PartnerRevenue] Processing revenue event for Org: ${orgProfileId}, Amount: ${amountInCents}`,
    );

    // 1. Resolve Partner
    const [org] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId))
      .limit(1);

    if (!org || !org.resellerPartnerId) {
      logger.debug(
        `[PartnerRevenue] Org ${orgProfileId} has no linked reseller partner. Skipping commission.`,
      );
      return;
    }

    const [partner] = await db
      .select()
      .from(resellerPartners)
      .where(eq(resellerPartners.id, org.resellerPartnerId))
      .limit(1);

    if (!partner) {
      logger.warn(`[PartnerRevenue] Linked partner ${org.resellerPartnerId} not found in DB.`);
      return;
    }

    // 2. Calculate Commission
    const rate = partner.commissionRate || 0.2;
    const commissionAmount = Math.floor(amountInCents * rate);

    // 3. Persist Commission Transaction
    const [commission] = await db
      .insert(partnerCommissions)
      .values({
        partnerId: partner.id,
        partnerCode: partner.partnerCode,
        clientOrgId: org.id,
        clientName: org.name,
        dealValue: amountInCents,
        commissionRate: Math.floor(rate * 100),
        commissionAmount: commissionAmount,
        commissionType: "residual", // Default for recurring revenue
        status: "pending",
        description: description || `Commission for ${org.name} subscription payment`,
      })
      .returning();

    // 4. Update Partner Total Revenue (Aggregate for quick lookup)
    await db
      .update(resellerPartners)
      .set({
        totalRevenue: sql`${resellerPartners.totalRevenue} + ${amountInCents}`,
        updatedAt: new Date(),
      })
      .where(eq(resellerPartners.id, partner.id));

    logger.info(
      `[PartnerRevenue] Recorded $${(commissionAmount / 100).toFixed(2)} commission for partner ${partner.partnerCode}`,
    );
    return commission;
  }

  /**
   * Get revenue and commission analytics for a partner
   */
  async getPartnerAnalytics(partnerId: string) {
    const commissions = await db
      .select()
      .from(partnerCommissions)
      .where(eq(partnerCommissions.partnerId, partnerId))
      .orderBy(desc(partnerCommissions.createdAt));

    const [totals] = await db
      .select({
        totalRevenue: sql<number>`COALESCE(SUM(${partnerCommissions.dealValue}), 0)`,
        totalCommission: sql<number>`COALESCE(SUM(${partnerCommissions.commissionAmount}), 0)`,
        paidCommission: sql<number>`COALESCE(SUM(CASE WHEN ${partnerCommissions.status} = 'paid' THEN ${partnerCommissions.commissionAmount} ELSE 0 END), 0)`,
        pendingCommission: sql<number>`COALESCE(SUM(CASE WHEN ${partnerCommissions.status} = 'pending' THEN ${partnerCommissions.commissionAmount} ELSE 0 END), 0)`,
      })
      .from(partnerCommissions)
      .where(eq(partnerCommissions.partnerId, partnerId));

    return {
      commissions,
      metrics: {
        totalRevenue: totals.totalRevenue,
        totalCommission: totals.totalCommission,
        paidCommission: totals.paidCommission,
        pendingCommission: totals.pendingCommission,
        partnerShare:
          totals.totalRevenue > 0 ? (totals.totalCommission / totals.totalRevenue) * 100 : 0,
      },
    };
  }
}

export const partnerRevenueService = new PartnerRevenueService();
