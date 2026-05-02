import { differenceInDays, isAfter } from "date-fns";

export type EpistemicFreshnessStatus = "verified" | "stale" | "expired" | "unverified";

export interface EpistemicDecayPolicy {
  criticalStalenessDays: number;
  standardStalenessDays: number;
  unverifiedMaxAgeDays: number;
  autoRemediationDraftOnly: boolean;
  adminApprovalRequired: boolean;
}

export const DEFAULT_EPISTEMIC_DECAY_POLICY: EpistemicDecayPolicy = {
  criticalStalenessDays: 30,
  standardStalenessDays: 90,
  unverifiedMaxAgeDays: 7,
  autoRemediationDraftOnly: true,
  adminApprovalRequired: true,
};

export interface EpistemicSignal {
  verifiedAt?: string | Date | null;
  expiresAt?: string | Date | null;
  isVerified?: boolean | null;
  status?: string | null;
}

function toDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getStalenessThresholdDays(
  isCritical: boolean,
  policy: EpistemicDecayPolicy = DEFAULT_EPISTEMIC_DECAY_POLICY,
): number {
  return isCritical ? policy.criticalStalenessDays : policy.standardStalenessDays;
}

export function getFreshnessAgeDays(
  verifiedAt?: string | Date | null,
  now = new Date(),
): number | null {
  const date = toDate(verifiedAt);
  if (!date) return null;
  return Math.max(0, differenceInDays(now, date));
}

export function getEpistemicFreshnessStatus(
  signal: EpistemicSignal,
  policy: EpistemicDecayPolicy = DEFAULT_EPISTEMIC_DECAY_POLICY,
  now = new Date(),
): EpistemicFreshnessStatus {
  const verifiedAt = toDate(signal.verifiedAt);
  const expiresAt = toDate(signal.expiresAt);

  if (signal.status === "unverified" || signal.isVerified === false) return "unverified";
  if (expiresAt && isAfter(now, expiresAt)) return "expired";
  if (!verifiedAt) return "unverified";

  const ageDays = differenceInDays(now, verifiedAt);
  const threshold =
    ageDays >= policy.criticalStalenessDays
      ? policy.criticalStalenessDays
      : policy.standardStalenessDays;
  if (ageDays >= threshold) return "stale";
  return "verified";
}

export function isEpistemicallyTrusted(
  signal: EpistemicSignal,
  isCritical: boolean,
  policy: EpistemicDecayPolicy = DEFAULT_EPISTEMIC_DECAY_POLICY,
  now = new Date(),
): boolean {
  const status = getEpistemicFreshnessStatus(signal, policy, now);
  if (status !== "verified") return false;
  const ageDays = getFreshnessAgeDays(signal.verifiedAt, now);
  if (ageDays === null) return false;
  return ageDays < getStalenessThresholdDays(isCritical, policy);
}

export function getEpistemicDecaySummary(
  signal: EpistemicSignal,
  isCritical: boolean,
  policy: EpistemicDecayPolicy = DEFAULT_EPISTEMIC_DECAY_POLICY,
  now = new Date(),
) {
  const status = getEpistemicFreshnessStatus(signal, policy, now);
  const ageDays = getFreshnessAgeDays(signal.verifiedAt, now);
  const threshold = getStalenessThresholdDays(isCritical, policy);
  const stalenessDaysRemaining = ageDays === null ? null : Math.max(0, threshold - ageDays);

  return {
    status,
    ageDays,
    threshold,
    stalenessDaysRemaining,
    requiresAdminApproval: policy.adminApprovalRequired,
    autoRemediationDraftOnly: policy.autoRemediationDraftOnly,
  };
}

export function buildEpistemicRemediationDraft(
  resourceType: string,
  resourceId: string,
  issue: string,
) {
  return {
    resourceType,
    resourceId,
    issue,
    action: "draft_remediation",
    priority: "immediate",
    requiresAdminApproval: true,
  };
}
