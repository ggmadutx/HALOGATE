import { db } from "../db";
import { billingAccounts, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

// Tier-based billing account settings
const TIER_BILLING_CONFIG: Record<
  string,
  {
    paymentTerms: "net_15" | "net_30" | "net_45" | "net_60" | "due_on_receipt";
    billingCycleFrequency: "monthly" | "quarterly" | "annual";
    creditLimit: string;
  }
> = {
  diy: {
    paymentTerms: "net_15",
    billingCycleFrequency: "monthly",
    creditLimit: "500.00",
  },
  starter: {
    paymentTerms: "net_30",
    billingCycleFrequency: "monthly",
    creditLimit: "2000.00",
  },
  professional: {
    paymentTerms: "net_60",
    billingCycleFrequency: "monthly",
    creditLimit: "10000.00",
  },
  enterprise: {
    paymentTerms: "net_60",
    billingCycleFrequency: "annual",
    creditLimit: "50000.00",
  },
  custom: {
    paymentTerms: "net_60",
    billingCycleFrequency: "annual",
    creditLimit: "100000.00",
  },
};

/**
 * Creates a billing account for an organization based on its subscription tier.
 * This function is idempotent - if a billing account already exists, it returns the existing one.
 *
 * @param orgProfileId - The organization profile ID
 * @param tier - The subscription tier (diy, starter, professional, enterprise, custom)
 * @param orgName - The organization name (optional, used for billing name)
 * @returns The created or existing billing account
 */
export async function createBillingAccountForOrg(
  orgProfileId: string,
  tier: string | null | undefined,
  orgName?: string | null,
): Promise<{ billingAccount: any; created: boolean }> {
  // Check if billing account already exists (idempotent)
  const existingAccounts = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, orgProfileId));

  if (existingAccounts.length > 0) {
    logger.info(`[BillingAccount] Account already exists for org ${orgProfileId}`);
    return { billingAccount: existingAccounts[0], created: false };
  }

  // Get tier config, default to 'diy' if not found
  const effectiveTier = tier || "diy";
  const config = TIER_BILLING_CONFIG[effectiveTier] || TIER_BILLING_CONFIG.diy;

  // Calculate next billing date (first day of next month)
  const now = new Date();
  const nextBillingDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  // Create billing account
  const [newAccount] = await db
    .insert(billingAccounts)
    .values({
      orgProfileId,
      billingName: orgName || undefined,
      paymentTerms: config.paymentTerms,
      billingCycleFrequency: config.billingCycleFrequency,
      billingCycleDay: 1,
      creditLimit: config.creditLimit,
      balance: "0.00",
      status: "active",
      nextBillingDate,
      contractStartDate: now,
    })
    .returning();

  logger.info(
    `[BillingAccount] Created billing account ${newAccount.id} for org ${orgProfileId} (tier: ${effectiveTier})`,
  );

  return { billingAccount: newAccount, created: true };
}

/**
 * Ensures an organization has a billing account.
 * Creates one if it doesn't exist.
 *
 * @param orgProfileId - The organization profile ID
 */
export async function ensureBillingAccountExists(
  orgProfileId: string,
): Promise<{ billingAccount: any; created: boolean }> {
  // Get org profile to determine tier
  const [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, orgProfileId));

  if (!org) {
    throw new Error(`Organization ${orgProfileId} not found`);
  }

  return createBillingAccountForOrg(orgProfileId, org.subscriptionTier, org.name);
}

/**
 * Checks if a billing account exists for an organization.
 *
 * @param orgProfileId - The organization profile ID
 * @returns True if billing account exists, false otherwise
 */
export async function hasBillingAccount(orgProfileId: string): Promise<boolean> {
  const accounts = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, orgProfileId));

  return accounts.length > 0;
}
