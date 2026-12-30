import { pool } from "../db";
import { resolvePlan } from "./plans";

export async function assertMonthlyQuota(orgProfileId: string): Promise<{ ok: true } | { ok: false; plan: string; limit: number }> {
  const result = await pool.query(
    `SELECT plan, monthly_guarded_calls, usage_period_start FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const row = result.rows[0] as
    | { plan?: string; monthly_guarded_calls?: number; usage_period_start?: string | Date }
    | undefined;
  const plan = resolvePlan(row?.plan);
  const periodStart = row?.usage_period_start ? new Date(row.usage_period_start) : new Date();
  const monthElapsed = Date.now() - periodStart.getTime() > 30 * 24 * 60 * 60 * 1000;
  if (monthElapsed) {
    await pool.query(
      `UPDATE org_profiles SET monthly_guarded_calls = 0, usage_period_start = now() WHERE id = $1`,
      [orgProfileId],
    );
    return { ok: true };
  }
  const used = Number(row?.monthly_guarded_calls ?? 0);
  if (used >= plan.monthlyCalls) {
    return { ok: false, plan: plan.id, limit: plan.monthlyCalls };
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
