/**
 * Centralized color utility functions for consistent semantic color mapping
 * across risk levels, scores, statuses, maturity levels, and evidence freshness.
 *
 * All functions return Tailwind class strings unless noted otherwise.
 */

// ─── Risk & Severity ─────────────────────────────────────────────────────────

export type RiskLevel = "critical" | "high" | "medium" | "low" | "minimal" | "unknown";

export function getRiskTextColor(level: string): string {
  switch (level?.toLowerCase()) {
    case "critical":
      return "text-red-600 dark:text-red-400";
    case "high":
      return "text-orange-600 dark:text-orange-400";
    case "medium":
      return "text-amber-600 dark:text-amber-400";
    case "low":
      return "text-emerald-600 dark:text-emerald-400";
    case "minimal":
      return "text-blue-600 dark:text-blue-400";
    default:
      return "text-muted-foreground";
  }
}

export function getRiskBgColor(level: string): string {
  switch (level?.toLowerCase()) {
    case "critical":
      return "bg-red-500/10 border-red-500/20";
    case "high":
      return "bg-orange-500/10 border-orange-500/20";
    case "medium":
      return "bg-amber-500/10 border-amber-500/20";
    case "low":
      return "bg-emerald-500/10 border-emerald-500/20";
    case "minimal":
      return "bg-blue-500/10 border-blue-500/20";
    default:
      return "bg-muted border-border";
  }
}

export function getRiskBadgeClasses(level: string): string {
  switch (level?.toLowerCase()) {
    case "critical":
      return "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400";
    case "high":
      return "bg-orange-500/10 text-orange-600 border-orange-500/30 dark:text-orange-400";
    case "medium":
      return "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400";
    case "low":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400";
    case "minimal":
      return "bg-blue-500/10 text-blue-600 border-blue-500/30 dark:text-blue-400";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

// ─── Compliance Scores (0–100) ────────────────────────────────────────────────

export function getScoreTextColor(score: number): string {
  if (score >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 75) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-amber-600 dark:text-amber-400";
  if (score >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

export function getScoreBarColor(score: number): string {
  if (score >= 90) return "bg-emerald-500";
  if (score >= 75) return "bg-green-500";
  if (score >= 60) return "bg-amber-500";
  if (score >= 40) return "bg-orange-500";
  return "bg-red-500";
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 60) return "Fair";
  if (score >= 40) return "Needs Work";
  return "Critical";
}

// ─── Maturity Levels ──────────────────────────────────────────────────────────

export type MaturityLevel = "starting_fresh" | "basic" | "intermediate" | "advanced" | "optimized";

export function getMaturityTextColor(level: string): string {
  switch (level?.toLowerCase()) {
    case "optimized":
      return "text-emerald-600 dark:text-emerald-400";
    case "advanced":
      return "text-green-600 dark:text-green-400";
    case "intermediate":
      return "text-blue-600 dark:text-blue-400";
    case "basic":
      return "text-amber-600 dark:text-amber-400";
    case "starting_fresh":
    default:
      return "text-muted-foreground";
  }
}

export function getMaturityBgColor(level: string): string {
  switch (level?.toLowerCase()) {
    case "optimized":
      return "bg-emerald-500/10 border-emerald-500/20";
    case "advanced":
      return "bg-green-500/10 border-green-500/20";
    case "intermediate":
      return "bg-blue-500/10 border-blue-500/20";
    case "basic":
      return "bg-amber-500/10 border-amber-500/20";
    case "starting_fresh":
    default:
      return "bg-muted border-border";
  }
}

// ─── Control / Task Statuses ──────────────────────────────────────────────────

export type ControlStatus =
  | "implemented"
  | "in_progress"
  | "planned"
  | "not_started"
  | "passed"
  | "failed"
  | "pending"
  | "overdue"
  | "na";

export function getStatusTextColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "implemented":
    case "passed":
    case "complete":
    case "completed":
      return "text-emerald-600 dark:text-emerald-400";
    case "in_progress":
      return "text-blue-600 dark:text-blue-400";
    case "planned":
      return "text-purple-600 dark:text-purple-400";
    case "overdue":
    case "failed":
      return "text-red-600 dark:text-red-400";
    case "pending":
      return "text-amber-600 dark:text-amber-400";
    case "na":
    case "not_started":
      return "text-muted-foreground";
    default:
      return "text-muted-foreground";
  }
}

export function getStatusBgColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "implemented":
    case "passed":
    case "complete":
    case "completed":
      return "bg-emerald-500/10 border-emerald-500/20";
    case "in_progress":
      return "bg-blue-500/10 border-blue-500/20";
    case "planned":
      return "bg-purple-500/10 border-purple-500/20";
    case "overdue":
    case "failed":
      return "bg-red-500/10 border-red-500/20";
    case "pending":
      return "bg-amber-500/10 border-amber-500/20";
    case "na":
    case "not_started":
      return "bg-muted border-border";
    default:
      return "bg-muted border-border";
  }
}

export function getStatusBadgeClasses(status: string): string {
  return `${getStatusBgColor(status)} ${getStatusTextColor(status)}`;
}

// ─── Evidence Freshness ───────────────────────────────────────────────────────

export type FreshnessState = "fresh" | "aging" | "stale" | "expired";

/**
 * Maps days since last evidence update to a freshness state.
 * Thresholds: fresh <30d, aging <60d, stale <90d, expired 90d+
 */
export function getFreshnessState(daysOld: number): FreshnessState {
  if (daysOld < 30) return "fresh";
  if (daysOld < 60) return "aging";
  if (daysOld < 90) return "stale";
  return "expired";
}

export function getFreshnessTextColor(state: FreshnessState | number): string {
  const s = typeof state === "number" ? getFreshnessState(state) : state;
  switch (s) {
    case "fresh":
      return "text-emerald-600 dark:text-emerald-400";
    case "aging":
      return "text-amber-600 dark:text-amber-400";
    case "stale":
      return "text-orange-600 dark:text-orange-400";
    case "expired":
      return "text-red-600 dark:text-red-400";
  }
}

export function getFreshnessBgColor(state: FreshnessState | number): string {
  const s = typeof state === "number" ? getFreshnessState(state) : state;
  switch (s) {
    case "fresh":
      return "bg-emerald-500/10 border-emerald-500/20";
    case "aging":
      return "bg-amber-500/10 border-amber-500/20";
    case "stale":
      return "bg-orange-500/10 border-orange-500/20";
    case "expired":
      return "bg-red-500/10 border-red-500/20";
  }
}

export function getFreshnessLabel(state: FreshnessState | number): string {
  const s = typeof state === "number" ? getFreshnessState(state) : state;
  switch (s) {
    case "fresh":
      return "Fresh";
    case "aging":
      return "Aging";
    case "stale":
      return "Stale";
    case "expired":
      return "Expired";
  }
}

// ─── Progress / Completion ────────────────────────────────────────────────────

export function getProgressColor(pct: number): string {
  if (pct >= 90) return "bg-emerald-500";
  if (pct >= 70) return "bg-green-500";
  if (pct >= 50) return "bg-amber-500";
  if (pct >= 25) return "bg-orange-500";
  return "bg-red-500";
}

export function getProgressTextColor(pct: number): string {
  if (pct >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (pct >= 70) return "text-green-600 dark:text-green-400";
  if (pct >= 50) return "text-amber-600 dark:text-amber-400";
  if (pct >= 25) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}
