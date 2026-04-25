import { db } from "../db";
import {
  orgSubscriptions,
  tenantUsageLedger,
  subscriptionHistory,
  TIER_CAPS,
  OVERAGE_PRICING,
  type OrgSubscription,
  type TenantUsageLedger,
} from "@shared/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { logger } from "../logger";

export type UsageMetric =
  | "dsars"
  | "data_items"
  | "regulations"
  | "integrations"
  | "users"
  | "ai_queries";
export type TierName =
  | "essentials"
  | "diy"
  | "starter"
  | "professional"
  | "enterprise"
  | "enterprise_plus"
  | "custom";

export interface EntitlementStatus {
  metric: UsageMetric;
  used: number;
  cap: number;
  remaining: number;
  percentUsed: number;
  isHardGate: boolean;
  overageAllowed: boolean;
  overageUnitPrice: number | null;
  overageUnits: number;
  overageCharge: number;
  thresholds: {
    at70: boolean;
    at90: boolean;
    at100: boolean;
  };
}

export interface OrgEntitlements {
  orgProfileId: string;
  tier: TierName;
  monthlyPrice: number;
  status: string;
  metrics: Record<UsageMetric, EntitlementStatus>;
  currentBillingPeriod: {
    start: Date;
    end: Date;
  };
  totalOverageCharges: number;
  recommendations: string[];
}

export interface UsageCheckResult {
  allowed: boolean;
  reason?: string;
  overageWillApply?: boolean;
  overageCharge?: number;
  upgradeRequired?: boolean;
  suggestedTier?: TierName;
}

function getBillingPeriod(): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

function getTierCaps(tier: TierName) {
  return TIER_CAPS[tier] || TIER_CAPS.diy;
}

function getOveragePrice(metric: UsageMetric): number | null {
  const metricMapping: Record<UsageMetric, keyof typeof OVERAGE_PRICING> = {
    dsars: "dsars",
    data_items: "dataItems",
    regulations: "regulations",
    integrations: "integrations",
    users: "users",
    ai_queries: "aiQueries",
  };
  return OVERAGE_PRICING[metricMapping[metric]] ?? null;
}

function isHardGate(metric: UsageMetric): boolean {
  return metric === "regulations" || metric === "integrations";
}

export async function getOrCreateSubscription(orgProfileId: string): Promise<OrgSubscription> {
  const existing = await db
    .select()
    .from(orgSubscriptions)
    .where(eq(orgSubscriptions.orgProfileId, orgProfileId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const tier: TierName = "diy";
  const caps = getTierCaps(tier);

  const [subscription] = await db
    .insert(orgSubscriptions)
    .values({
      orgProfileId,
      tier,
      monthlyPrice: caps.monthlyPrice,
      capDsars: caps.dsars,
      capDataItems: caps.dataItems,
      capRegulations: caps.regulations,
      capIntegrations: caps.integrations,
      capUsers: caps.users,
      capAiQueries: caps.aiQueries,
    })
    .returning();

  await db
    .insert(subscriptionHistory)
    .values({
      orgProfileId,
      newTier: tier,
      changeType: "initial",
      newPrice: caps.monthlyPrice,
      changeReason: "Initial subscription creation",
    })
    .returning();

  return subscription;
}

export async function getOrCreateUsageLedger(
  orgProfileId: string,
  metric: UsageMetric,
  subscription: OrgSubscription,
): Promise<TenantUsageLedger> {
  const { start, end } = getBillingPeriod();

  const existing = await db
    .select()
    .from(tenantUsageLedger)
    .where(
      and(
        eq(tenantUsageLedger.orgProfileId, orgProfileId),
        eq(tenantUsageLedger.metric, metric),
        gte(tenantUsageLedger.billingPeriodStart, start),
        lte(tenantUsageLedger.billingPeriodEnd, end),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const caps = getTierCaps(subscription.tier as TierName);
  const metricCap = getMetricCap(subscription, metric);
  const overagePrice = getOveragePrice(metric);
  const hardGate = isHardGate(metric);

  const [ledger] = await db
    .insert(tenantUsageLedger)
    .values({
      orgProfileId,
      billingPeriodStart: start,
      billingPeriodEnd: end,
      metric,
      used: 0,
      softCap: metricCap,
      hardCap: hardGate ? metricCap : null,
      enforcementType: hardGate ? "hard" : "soft",
      overageUnitCost: overagePrice?.toString() ?? null,
    })
    .returning();

  return ledger;
}

function getMetricCap(subscription: OrgSubscription, metric: UsageMetric): number {
  switch (metric) {
    case "dsars":
      return subscription.capDsars;
    case "data_items":
      return subscription.capDataItems;
    case "regulations":
      return subscription.capRegulations;
    case "integrations":
      return subscription.capIntegrations;
    case "users":
      return subscription.capUsers;
    case "ai_queries":
      return subscription.capAiQueries;
    default:
      return 0;
  }
}

export async function getOrgEntitlements(orgProfileId: string): Promise<OrgEntitlements> {
  const subscription = await getOrCreateSubscription(orgProfileId);
  const { start, end } = getBillingPeriod();
  const tier = subscription.tier as TierName;

  const metrics: UsageMetric[] = [
    "dsars",
    "data_items",
    "regulations",
    "integrations",
    "users",
    "ai_queries",
  ];
  const metricsData: Record<UsageMetric, EntitlementStatus> = {} as any;

  let totalOverageCharges = 0;
  const recommendations: string[] = [];

  for (const metric of metrics) {
    const ledger = await getOrCreateUsageLedger(orgProfileId, metric, subscription);
    const cap = getMetricCap(subscription, metric);
    const isUnlimited = cap === -1;
    const used = ledger.used;
    const remaining = isUnlimited ? Infinity : Math.max(0, cap - used);
    const percentUsed = isUnlimited
      ? 0
      : cap > 0
        ? Math.min(100, Math.round((used / cap) * 100))
        : 100;

    const overagePrice = getOveragePrice(metric);
    const overageUnits = ledger.overageUnits ?? 0;
    const overageCharge = parseFloat(ledger.overageCharge?.toString() ?? "0");
    totalOverageCharges += overageCharge;

    metricsData[metric] = {
      metric,
      used,
      cap: isUnlimited ? -1 : cap,
      remaining: isUnlimited ? -1 : remaining,
      percentUsed,
      isHardGate: isHardGate(metric),
      overageAllowed: !isHardGate(metric) && overagePrice !== null,
      overageUnitPrice: overagePrice,
      overageUnits,
      overageCharge,
      thresholds: {
        at70: ledger.notified70 ?? false,
        at90: ledger.notified90 ?? false,
        at100: ledger.notified100 ?? false,
      },
    };

    if (percentUsed >= 90 && !isUnlimited) {
      recommendations.push(
        `Your ${formatMetricName(metric)} usage is at ${percentUsed}%. Consider upgrading to avoid overages.`,
      );
    }
  }

  if (
    tier === "diy" &&
    (metricsData.dsars.percentUsed > 50 || metricsData.data_items.percentUsed > 50)
  ) {
    recommendations.push(
      "Upgrade to Starter tier for 5x more DSARs, 5x more data items, and AI compliance assistance.",
    );
  }

  if (
    tier === "starter" &&
    (metricsData.regulations.used >= 3 || metricsData.ai_queries.percentUsed > 70)
  ) {
    recommendations.push(
      "Upgrade to Professional for GDPR compliance, 10 regulations, and 7x more AI queries.",
    );
  }

  return {
    orgProfileId,
    tier,
    monthlyPrice: subscription.monthlyPrice,
    status: subscription.status ?? "active",
    metrics: metricsData,
    currentBillingPeriod: { start, end },
    totalOverageCharges,
    recommendations,
  };
}

function formatMetricName(metric: UsageMetric): string {
  const names: Record<UsageMetric, string> = {
    dsars: "DSAR",
    data_items: "Data Item",
    regulations: "Regulation",
    integrations: "Integration",
    users: "User",
    ai_queries: "AI Query",
  };
  return names[metric] || metric;
}

export async function checkUsage(
  orgProfileId: string,
  metric: UsageMetric,
  requestedAmount: number = 1,
): Promise<UsageCheckResult> {
  const subscription = await getOrCreateSubscription(orgProfileId);
  const ledger = await getOrCreateUsageLedger(orgProfileId, metric, subscription);

  const cap = getMetricCap(subscription, metric);
  const isUnlimited = cap === -1;

  if (isUnlimited) {
    return { allowed: true };
  }

  const newTotal = ledger.used + requestedAmount;
  const hardGate = isHardGate(metric);

  if (newTotal <= cap) {
    return { allowed: true };
  }

  if (hardGate) {
    const suggestedTier = getSuggestedUpgrade(subscription.tier as TierName, metric);
    return {
      allowed: false,
      reason: `You've reached your ${formatMetricName(metric)} limit of ${cap}. Upgrade required.`,
      upgradeRequired: true,
      suggestedTier,
    };
  }

  const overagePrice = getOveragePrice(metric);
  if (overagePrice === null) {
    return {
      allowed: false,
      reason: `${formatMetricName(metric)} limit reached. Please upgrade your plan.`,
      upgradeRequired: true,
    };
  }

  const overageAmount = newTotal - cap;
  const overageCharge = overageAmount * overagePrice;

  return {
    allowed: true,
    overageWillApply: true,
    overageCharge,
    reason: `This will exceed your ${formatMetricName(metric)} limit. Overage charge: $${overageCharge.toFixed(2)}`,
  };
}

function getSuggestedUpgrade(currentTier: TierName, metric: UsageMetric): TierName | undefined {
  const tierOrder: TierName[] = ["diy", "starter", "professional", "enterprise", "custom"];
  const currentIndex = tierOrder.indexOf(currentTier);

  if (currentIndex < tierOrder.length - 1) {
    return tierOrder[currentIndex + 1];
  }

  return undefined;
}

export async function recordUsage(
  orgProfileId: string,
  metric: UsageMetric,
  amount: number = 1,
): Promise<{
  success: boolean;
  newTotal: number;
  overageApplied: boolean;
  overageCharge?: number;
}> {
  const subscription = await getOrCreateSubscription(orgProfileId);
  const ledger = await getOrCreateUsageLedger(orgProfileId, metric, subscription);

  const cap = getMetricCap(subscription, metric);
  const isUnlimited = cap === -1;
  const newTotal = ledger.used + amount;

  let overageApplied = false;
  let newOverageUnits = ledger.overageUnits ?? 0;
  let newOverageCharge = parseFloat(ledger.overageCharge?.toString() ?? "0");

  if (!isUnlimited && newTotal > cap && !isHardGate(metric)) {
    const overagePrice = getOveragePrice(metric);
    if (overagePrice !== null) {
      const previousOverage = Math.max(0, ledger.used - cap);
      const newOverage = Math.max(0, newTotal - cap);
      const additionalOverage = newOverage - previousOverage;

      if (additionalOverage > 0) {
        newOverageUnits += additionalOverage;
        newOverageCharge += additionalOverage * overagePrice;
        overageApplied = true;
      }
    }
  }

  const percentUsed = isUnlimited ? 0 : cap > 0 ? Math.round((newTotal / cap) * 100) : 100;
  const notified70 = percentUsed >= 70 || ledger.notified70;
  const notified90 = percentUsed >= 90 || ledger.notified90;
  const notified100 = percentUsed >= 100 || ledger.notified100;

  await db
    .update(tenantUsageLedger)
    .set({
      used: newTotal,
      overageUnits: newOverageUnits,
      overageCharge: newOverageCharge.toFixed(2),
      notified70,
      notified90,
      notified100,
      updatedAt: new Date(),
    })
    .where(eq(tenantUsageLedger.id, ledger.id));

  return {
    success: true,
    newTotal,
    overageApplied,
    overageCharge: overageApplied ? newOverageCharge : undefined,
  };
}

export async function getCurrentUsage(orgProfileId: string): Promise<{
  dsarsUsed: number;
  dataItemsUsed: number;
  regulationsUsed: number;
  integrationsUsed: number;
  usersCount: number;
  aiQueriesUsed: number;
}> {
  const { start, end } = getBillingPeriod();

  // Get usage from tenant usage ledger for current billing period
  const usageLedgers = await db
    .select()
    .from(tenantUsageLedger)
    .where(
      and(
        eq(tenantUsageLedger.orgProfileId, orgProfileId),
        gte(tenantUsageLedger.billingPeriodStart, start),
        lte(tenantUsageLedger.billingPeriodEnd, end),
      ),
    );

  // Aggregate usage by metric
  const usage = {
    dsarsUsed: 0,
    dataItemsUsed: 0,
    regulationsUsed: 0,
    integrationsUsed: 0,
    usersCount: 0,
    aiQueriesUsed: 0,
  };

  usageLedgers.forEach((ledger) => {
    switch (ledger.metric) {
      case "dsars":
        usage.dsarsUsed = ledger.used;
        break;
      case "data_items":
        usage.dataItemsUsed = ledger.used;
        break;
      case "regulations":
        usage.regulationsUsed = ledger.used;
        break;
      case "integrations":
        usage.integrationsUsed = ledger.used;
        break;
      case "users":
        usage.usersCount = ledger.used;
        break;
      case "ai_queries":
        usage.aiQueriesUsed = ledger.used;
        break;
    }
  });

  return usage;
}

export async function updateSubscriptionTier(
  orgProfileId: string,
  newTier: TierName,
  changedBy?: string,
  reason?: string,
): Promise<OrgSubscription> {
  const currentSubscription = await getOrCreateSubscription(orgProfileId);
  const caps = getTierCaps(newTier);
  const previousTier = currentSubscription.tier as TierName;

  const tierOrder: TierName[] = ["diy", "starter", "professional", "enterprise", "custom"];
  const changeType =
    tierOrder.indexOf(newTier) > tierOrder.indexOf(previousTier) ? "upgrade" : "downgrade";

  // MEDIUM FIX #10: Subscription Downgrade Validation
  // When downgrading, validate that current usage doesn't exceed new tier limits
  if (changeType === "downgrade") {
    const currentUsage = await getCurrentUsage(orgProfileId);
    const validationErrors: string[] = [];

    // Check each metric against new tier limits
    if (currentUsage.dsarsUsed > caps.dsars) {
      validationErrors.push(
        `Cannot downgrade: Currently using ${currentUsage.dsarsUsed} DSARs, but ${newTier} tier only allows ${caps.dsars}. ` +
          `Please archive or delete ${currentUsage.dsarsUsed - caps.dsars} DSAR(s) before downgrading.`,
      );
    }

    if (currentUsage.dataItemsUsed > caps.dataItems) {
      validationErrors.push(
        `Cannot downgrade: Currently using ${currentUsage.dataItemsUsed} data items, but ${newTier} tier only allows ${caps.dataItems}. ` +
          `Please reduce data inventory by ${currentUsage.dataItemsUsed - caps.dataItems} item(s).`,
      );
    }

    if (currentUsage.regulationsUsed > caps.regulations) {
      validationErrors.push(
        `Cannot downgrade: Currently tracking ${currentUsage.regulationsUsed} regulations, but ${newTier} tier only allows ${caps.regulations}.`,
      );
    }

    if (currentUsage.integrationsUsed > caps.integrations) {
      validationErrors.push(
        `Cannot downgrade: Currently using ${currentUsage.integrationsUsed} integrations, but ${newTier} tier only allows ${caps.integrations}. ` +
          `Please disable ${currentUsage.integrationsUsed - caps.integrations} integration(s).`,
      );
    }

    if (currentUsage.usersCount > caps.users) {
      validationErrors.push(
        `Cannot downgrade: Currently have ${currentUsage.usersCount} users, but ${newTier} tier only allows ${caps.users}. ` +
          `Please remove ${currentUsage.usersCount - caps.users} user(s) before downgrading.`,
      );
    }

    if (validationErrors.length > 0) {
      const error = new Error("Subscription downgrade blocked due to usage limits");
      (error as any).validationErrors = validationErrors;
      (error as any).currentUsage = currentUsage;
      (error as any).newTierLimits = caps;
      throw error;
    }

    logger.info(
      `[Subscription] Validated downgrade from ${previousTier} to ${newTier} - usage within limits`,
    );
  }

  const [updated] = await db
    .update(orgSubscriptions)
    .set({
      tier: newTier,
      monthlyPrice: caps.monthlyPrice,
      capDsars: caps.dsars,
      capDataItems: caps.dataItems,
      capRegulations: caps.regulations,
      capIntegrations: caps.integrations,
      capUsers: caps.users,
      capAiQueries: caps.aiQueries,
      updatedAt: new Date(),
    })
    .where(eq(orgSubscriptions.id, currentSubscription.id))
    .returning();

  await db.insert(subscriptionHistory).values({
    orgProfileId,
    previousTier,
    newTier,
    changeType,
    changeReason:
      reason ||
      `${changeType.charAt(0).toUpperCase() + changeType.slice(1)} from ${previousTier} to ${newTier}`,
    previousPrice: currentSubscription.monthlyPrice,
    newPrice: caps.monthlyPrice,
    changedBy,
  });

  return updated;
}

export function createEntitlementsMiddleware(metric: UsageMetric) {
  return async (req: any, res: any, next: any) => {
    try {
      const orgProfileId = req.user?.orgProfileId || null;

      if (!orgProfileId) {
        return next();
      }

      const check = await checkUsage(orgProfileId, metric);

      if (!check.allowed) {
        return res.status(403).json({
          error: "Usage limit exceeded",
          message: check.reason,
          upgradeRequired: check.upgradeRequired,
          suggestedTier: check.suggestedTier,
        });
      }

      if (check.overageWillApply) {
        res.locals.overageInfo = {
          willApply: true,
          charge: check.overageCharge,
        };
      }

      next();
    } catch (error) {
      logger.error("Entitlements middleware error:", error);
      next();
    }
  };
}
