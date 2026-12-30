export const PLANS = {
  free: {
    id: "free",
    label: "Free",
    priceUsd: 0,
    monthlyCalls: 10_000,
    stepUpWebhook: false,
    auditExport: false,
    bitcoinAnchoring: false,
  },
  pro: {
    id: "pro",
    label: "Pro $99",
    priceUsd: 99,
    monthlyCalls: 250_000,
    stepUpWebhook: true,
    auditExport: false,
    bitcoinAnchoring: false,
  },
  scale: {
    id: "scale",
    label: "Scale $399",
    priceUsd: 399,
    monthlyCalls: Number.POSITIVE_INFINITY,
    stepUpWebhook: true,
    auditExport: true,
    bitcoinAnchoring: true,
  },
} as const;

export type PlanId = keyof typeof PLANS;

export function resolvePlan(plan: string | null | undefined) {
  if (plan === "pro" || plan === "scale") return PLANS[plan];
  return PLANS.free;
}
