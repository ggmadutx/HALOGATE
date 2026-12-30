import { pool } from "../db";
import { resolvePlan } from "./plans";

export interface MonthlyQuotaSnapshot {
  ok: boolean;
  plan: string;
  limit: number | null;
  used: number;
  remaining: number | null;
}

export interface OrgGuardState extends MonthlyQuotaSnapshot {
  killSwitchEnabled: boolean;
  observeModeEnabled: boolean;
}

function isEnabledFlag(value: unknown): boolean {
  return value === true || value === 1 || value === "1";
}

export async function readOrgGuardState(orgProfileId: string): Promise<OrgGuardState> {
  const result = await pool.query(
    `SELECT plan, monthly_guarded_calls, usage_period_start, kill_switch_enabled, observe_mode_enabled
     FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  return orgGuardStateFromRow(orgProfileId, result.rows[0]);
}

export async function orgGuardStateFromRow(
  orgProfileId: string,
  row: Record<string, unknown> | undefined,
): Promise<OrgGuardState> {
  const quota = await quotaFromRow(orgProfileId, row);
  return {
    ...quota,
    killSwitchEnabled: isEnabledFlag(row?.kill_switch_enabled),
    observeModeEnabled: isEnabledFlag(row?.observe_mode_enabled),
  };
}

export async function readMonthlyQuota(orgProfileId: string): Promise<MonthlyQuotaSnapshot> {
  const state = await readOrgGuardState(orgProfileId);
  return {
    ok: state.ok,
    plan: state.plan,
    limit: state.limit,
    used: state.used,
    remaining: state.remaining,
  };
}

async function quotaFromRow(
  orgProfileId: string,
  row: Record<string, unknown> | undefined,
): Promise<MonthlyQuotaSnapshot> {
  const plan = resolvePlan(typeof row?.plan === "string" ? row.plan : undefined);
  const periodStart = row?.usage_period_start ? new Date(String(row.usage_period_start)) : new Date();
  const monthElapsed = Date.now() - periodStart.getTime() > 30 * 24 * 60 * 60 * 1000;
  if (monthElapsed) {
    await pool.query(
      `UPDATE org_profiles SET monthly_guarded_calls = 0, usage_period_start = now() WHERE id = $1`,
      [orgProfileId],
    );
    const limit = Number.isFinite(plan.monthlyCalls) ? plan.monthlyCalls : null;
    return { ok: true, plan: plan.id, limit, used: 0, remaining: limit };
  }
  const used = Number(row?.monthly_guarded_calls ?? 0);
  const finite = Number.isFinite(plan.monthlyCalls);
  const limit = finite ? plan.monthlyCalls : null;
  const remaining = finite ? Math.max(0, plan.monthlyCalls - used) : null;
  return {
    ok: !finite || used < plan.monthlyCalls,
    plan: plan.id,
    limit,
    used,
    remaining,
  };
}

export async function assertMonthlyQuota(orgProfileId: string): Promise<{ ok: true } | { ok: false; plan: string; limit: number }> {
  const quota = await readMonthlyQuota(orgProfileId);
  if (!quota.ok) {
    return { ok: false, plan: quota.plan, limit: quota.limit ?? 0 };
  }
  return { ok: true };
}

export async function incrementMonthlyUsage(orgProfileId: string): Promise<boolean> {
  const result = await pool.query(
    `SELECT plan, monthly_guarded_calls FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const plan = resolvePlan(result.rows[0]?.plan);
  if (!Number.isFinite(plan.monthlyCalls)) {
    await pool.query(
      `UPDATE org_profiles SET monthly_guarded_calls = COALESCE(monthly_guarded_calls, 0) + 1 WHERE id = $1`,
      [orgProfileId],
    );
    return true;
  }
  const updated = await pool.query(
    `UPDATE org_profiles
     SET monthly_guarded_calls = COALESCE(monthly_guarded_calls, 0) + 1
     WHERE id = $1 AND COALESCE(monthly_guarded_calls, 0) < $2
     RETURNING monthly_guarded_calls`,
    [orgProfileId, plan.monthlyCalls],
  );
  return updated.rowCount === 1;
}
