import { emptyWindowState, type WindowState, type WindowStateStore } from "./types.js";

type Queryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>;
};

export class D1WindowStateStore implements WindowStateStore {
  private readonly velocity = new Map<string, number[]>();
  private readonly toolNames = new Map<string, string | null>();

  constructor(private readonly db: Queryable) {}

  async withMandateLock<T>(
    mandateId: string,
    fn: (state: WindowState) => Promise<{ next: WindowState; result: T }> | { next: WindowState; result: T },
  ): Promise<T> {
    let result = await this.db.query(
      `SELECT mandate_id, window_spend_usd, window_actions, last_params_sha256, last_allowed_params_sha256, duplicate_streak, window_expires_at
       FROM mandate_window_counters
       WHERE mandate_id = $1`,
      [mandateId],
    );
    if (!result.rows[0]) {
      await this.db.query(
        `INSERT INTO mandate_window_counters (mandate_id, window_spend_usd, window_actions, duplicate_streak)
         VALUES ($1, 0, 0, 0)
         ON CONFLICT (mandate_id) DO NOTHING`,
        [mandateId],
      );
      result = await this.db.query(
        `SELECT mandate_id, window_spend_usd, window_actions, last_params_sha256, last_allowed_params_sha256, duplicate_streak, window_expires_at
         FROM mandate_window_counters
         WHERE mandate_id = $1`,
        [mandateId],
      );
    }
    const row = result.rows[0] ?? {};
    const state: WindowState = {
      ...emptyWindowState(mandateId),
      windowSpendUsd: Number(row.window_spend_usd ?? 0),
      windowActions: Number(row.window_actions ?? 0),
      lastParamsSha256: (row.last_params_sha256 as string | null) ?? null,
      lastToolName: this.toolNames.get(mandateId) ?? null,
      lastAllowedParamsSha256: (row.last_allowed_params_sha256 as string | null) ?? null,
      lastAllowedToolName: this.toolNames.get(`${mandateId}:allowed`) ?? null,
      duplicateStreak: Number(row.duplicate_streak ?? 0),
      windowExpiresAt: row.window_expires_at ? new Date(String(row.window_expires_at)) : null,
      recentCallTimestamps: [...(this.velocity.get(mandateId) ?? [])],
    };

    const { next, result: value } = await fn(state);
    await this.db.query(
      `UPDATE mandate_window_counters
       SET window_spend_usd = $2,
           window_actions = $3,
           last_params_sha256 = $4,
           last_allowed_params_sha256 = $5,
           duplicate_streak = $6,
           window_expires_at = $7
       WHERE mandate_id = $1`,
      [
        mandateId,
        next.windowSpendUsd,
        next.windowActions,
        next.lastParamsSha256,
        next.lastAllowedParamsSha256,
        next.duplicateStreak,
        next.windowExpiresAt,
      ],
    );
    this.velocity.set(mandateId, [...next.recentCallTimestamps]);
    this.toolNames.set(mandateId, next.lastToolName);
    this.toolNames.set(`${mandateId}:allowed`, next.lastAllowedToolName);
    return value;
  }
}
