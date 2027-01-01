import { emptyWindowState, type WindowState, type WindowStateStore } from "./types.js";
import {
  WINDOW_STATE_SELECT,
  WINDOW_STATE_UPDATE,
  windowStateFromRow,
  windowStateWriteParams,
} from "./window-row.js";

type Queryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>>; rowCount?: number }>;
};

const LOCK_LEASE_MS = 30_000;
const LOCK_ATTEMPTS = 40;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class D1WindowStateStore implements WindowStateStore {
  constructor(private readonly db: Queryable) {}

  async withMandateLock<T>(
    mandateId: string,
    fn: (state: WindowState) => Promise<{ next: WindowState; result: T }> | { next: WindowState; result: T },
  ): Promise<T> {
    const owner = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    await this.acquireLock(mandateId, owner);
    try {
      await this.db.query(
        `INSERT INTO mandate_window_counters (mandate_id, window_spend_usd, window_actions, duplicate_streak)
         VALUES ($1, 0, 0, 0)
         ON CONFLICT (mandate_id) DO NOTHING`,
        [mandateId],
      );
      const result = await this.db.query(
        `SELECT ${WINDOW_STATE_SELECT}
         FROM mandate_window_counters
         WHERE mandate_id = $1`,
        [mandateId],
      );
      const state = result.rows[0] ? windowStateFromRow(mandateId, result.rows[0]) : emptyWindowState(mandateId);
      const { next, result: value } = await fn(state);
      await this.db.query(WINDOW_STATE_UPDATE, windowStateWriteParams({ ...next, mandateId }));
      return value;
    } finally {
      await this.db.query(`DELETE FROM mandate_window_locks WHERE mandate_id = $1 AND owner = $2`, [mandateId, owner]);
    }
  }

  private async acquireLock(mandateId: string, owner: string): Promise<void> {
    for (let attempt = 0; attempt < LOCK_ATTEMPTS; attempt += 1) {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + LOCK_LEASE_MS).toISOString();
      await this.db.query(`DELETE FROM mandate_window_locks WHERE mandate_id = $1 AND expires_at <= $2`, [
        mandateId,
        now.toISOString(),
      ]);
      await this.db.query(
        `INSERT INTO mandate_window_locks (mandate_id, owner, expires_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (mandate_id) DO NOTHING`,
        [mandateId, owner, expiresAt],
      );
      const held = await this.db.query(`SELECT owner FROM mandate_window_locks WHERE mandate_id = $1`, [mandateId]);
      if (held.rows[0]?.owner === owner) return;
      await sleep(25);
    }
    throw new Error("Timed out waiting for mandate window lock");
  }
}
