// Shared utilities for halogate-admin partner and commission pages

/**
 * Format a currency value expressed in cents (e.g. 150000 → "$1,500").
 * Rounds to whole dollars — suitable for commission/partner deal values.
 */
export function formatCurrencyCents(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

/**
 * Format a currency value expressed in whole dollars (e.g. 1500 → "$1,500").
 * Use for amounts already in dollars, not cents.
 */
export function formatCurrencyDollars(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Compact representation of a large currency amount (in cents).
 * Uses K/M suffixes for readability in analytics dashboards.
 */
export function formatCurrencyCompact(cents: number): string {
  const dollars = cents / 100;
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`;
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(0)}K`;
  return formatCurrencyCents(cents);
}

/** Tailwind class map for commission/payment status badges. */
export const commissionStatusColors: Record<string, string> = {
  pending: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  approved: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  paid: "bg-green-500/20 text-green-600 dark:text-green-400",
  cancelled: "bg-destructive/20 text-destructive",
};
