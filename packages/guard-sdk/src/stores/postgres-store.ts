/**
 * PostgresWindowStateStore
 *
 * Matches db/migrations/011_add_execution_receipts.sql:
 *   mandate_id, window_spend_usd, window_actions,
 *   last_params_sha256, duplicate_streak, window_expires_at
 *
 * `pg` is an optional peer dependency and is loaded only when this store is used.
 */

import { type WindowState, type WindowStateStore } from "./types.js";

type PgQueryResult = { rows: Array<Record<string, unknown>> };
type PgClient = {
  query: (sql: string, params?: unknown[]) => Promise<PgQueryResult>;
  release: () => void;
};
type PgPool = {
  connect: () => Promise<PgClient>;
};

export interface PostgresWindowStateStoreOptions {
  connectionString?: string;
  pool?: PgPool;
}

export class PostgresWindowStateStore implements WindowStateStore {
  private pool: PgPool | null;
  private readonly connectionString?: string;
  private readonly velocity = new Map<string, number[]>();
  private readonly toolNames = new Map<string, string | null>();

  constructor(options: PostgresWindowStateStoreOptions = {}) {
    this.pool = options.pool ?? null;
    this.connectionString = options.connectionString ?? process.env.DATABASE_URL;
  }

  async withMandateLock<T>(
    mandateId: string,
    fn: (state: WindowState) => Promise<{ next: WindowState; result: T }> | { next: WindowState; result: T },
  ): Promise<T> {
    const pool = await this.getPool();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO mandate_window_counters (mandate_id, window_spend_usd, window_actions, duplicate_streak)
         VALUES ($1, 0, 0, 0)
         ON CONFLICT (mandate_id) DO NOTHING`,
        [mandateId],
      );
      const result = await client.query(
        `SELECT mandate_id, window_spend_usd, window_actions, last_params_sha256, last_allowed_params_sha256, duplicate_streak, window_expires_at
         FROM mandate_window_counters
         WHERE mandate_id = $1
         FOR UPDATE`,
        [mandateId],
      );
      const row = result.rows[0] ?? {};
      const state: WindowState = {
        mandateId,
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
      await client.query(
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
      await client.query("COMMIT");
      return value;
    } catch (err) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Keep the original error.
      }
      throw err;
    } finally {
      client.release();
    }
  }

  private async getPool(): Promise<PgPool> {
    if (this.pool) return this.pool;
    if (!this.connectionString) {
      throw new Error("PostgresWindowStateStore requires DATABASE_URL or an explicit connectionString");
    }
    const pg = await import("pg");
    const Pool = pg.default?.Pool ?? pg.Pool;
    this.pool = new Pool({ connectionString: this.connectionString }) as PgPool;
    return this.pool;
  }
}
