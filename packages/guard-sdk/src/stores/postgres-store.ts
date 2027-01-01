/**
 * PostgresWindowStateStore
 *
 * Matches db/migrations/011_add_execution_receipts.sql and 015_durable_window_idempotency.sql:
 *   mandate_id, window_spend_usd, window_actions, last_params_sha256,
 *   last_tool_name, last_allowed_params_sha256, last_allowed_tool_name,
 *   duplicate_streak, window_expires_at, recent_call_timestamps
 *
 * `pg` is an optional peer dependency and is loaded only when this store is used.
 */

import { type WindowState, type WindowStateStore } from "./types.js";
import {
  WINDOW_STATE_SELECT,
  WINDOW_STATE_UPDATE,
  windowStateFromRow,
  windowStateWriteParams,
} from "./window-row.js";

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
        `SELECT ${WINDOW_STATE_SELECT}
         FROM mandate_window_counters
         WHERE mandate_id = $1
         FOR UPDATE`,
        [mandateId],
      );
      const state: WindowState = windowStateFromRow(mandateId, result.rows[0] ?? {});

      const { next, result: value } = await fn(state);
      await client.query(WINDOW_STATE_UPDATE, windowStateWriteParams({ ...next, mandateId }));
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
