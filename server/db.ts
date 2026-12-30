import { sql } from "drizzle-orm";
import { logger } from "./logger";
import { getD1, hydrateRow, isCloudflareRuntime, toSqliteQuery } from "./lib/cloudflareRuntime";

type QueryResult = {
  rows: any[];
  rowCount: number;
};

type PgPoolLike = {
  query: (text: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }>;
  connect: () => Promise<{
    query: (text: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>;
    release: () => void;
  }>;
  on: (event: "error", listener: (err: Error) => void) => void;
};

type DrizzleDb = {
  transaction: <T>(fn: (tx: DrizzleDb) => Promise<T>) => Promise<T>;
  execute: (query: unknown) => Promise<unknown>;
};

let pgPool: PgPoolLike | null = null;
let pgDb: DrizzleDb | null = null;

async function getPgPool(): Promise<PgPoolLike> {
  if (pgPool) return pgPool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    logger.error("DATABASE_URL is not set. Database operations will fail.");
  }
  const pg = await import("pg");
  const Pool = pg.default?.Pool ?? pg.Pool;
  pgPool = new Pool({
    connectionString,
    application_name: "halogate-v1",
    max: process.env.NODE_ENV === "production" ? 10 : 5,
    ssl: !connectionString || /localhost|127\.0\.0\.1/.test(connectionString) ? undefined : { rejectUnauthorized: false },
  }) as PgPoolLike;
  pgPool.on("error", (err) => {
    logger.error("[Database] Unexpected error on idle client:", err.message);
  });
  return pgPool;
}

async function getPgDb(): Promise<DrizzleDb> {
  if (pgDb) return pgDb;
  const { drizzle } = await import("drizzle-orm/node-postgres");
  const schema = await import("@shared/schema");
  pgDb = drizzle(await getPgPool() as never, { schema }) as unknown as DrizzleDb;
  return pgDb;
}

async function queryD1(text: string, params: unknown[] = []): Promise<QueryResult> {
  const database = getD1();
  if (!database) throw new Error("D1 binding DB is not available");
  const converted = toSqliteQuery(text, params);
  const statement = database.prepare(converted.sql).bind(...converted.values);
  const returnsRows = /^\s*(SELECT|WITH)\b/i.test(converted.sql) || /\bRETURNING\b/i.test(converted.sql);
  if (returnsRows) {
    const result = await statement.all<Record<string, unknown>>();
    const rows = (result.results ?? []).map(hydrateRow);
    return { rows, rowCount: rows.length };
  }
  const result = await statement.run();
  return { rows: [], rowCount: Number(result.meta?.changes ?? 0) };
}

export const pool = {
  async query(text: string, params?: unknown[]): Promise<QueryResult> {
    if (isCloudflareRuntime()) return queryD1(text, params ?? []);
    const result = await (await getPgPool()).query(text, params);
    const rows = result.rows ?? [];
    return { rows, rowCount: result.rowCount ?? rows.length };
  },
  async connect() {
    if (isCloudflareRuntime()) {
      return {
        query: async (text: string, params?: unknown[]) => {
          const result = await pool.query(text, params);
          return { rows: result.rows };
        },
        release: () => undefined,
      };
    }
    return (await getPgPool()).connect() as Promise<{
      query: (text: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>;
      release: () => void;
    }>;
  },
};

export const db = new Proxy({} as DrizzleDb, {
  get(_target, prop, receiver) {
    throw new Error(`Drizzle is only available on the Node Postgres runtime (requested ${String(prop)})`);
  },
});

export async function withTenantRLS<T>(
  orgProfileId: string | number | null,
  callback: (tx: typeof db) => Promise<T>,
  bypassRLS = false,
): Promise<T> {
  if (!orgProfileId && !bypassRLS) {
    throw new Error("Critical Security Violation: Execution attempted without an active organization ID.");
  }

  if (isCloudflareRuntime()) {
    return callback(db);
  }

  const drizzleDb = await getPgDb();
  return await drizzleDb.transaction(async (tx) => {
    if (bypassRLS) {
      await tx.execute(sql`SELECT set_config('app.bypass_rls', 'true', true)`);
      await tx.execute(sql`SELECT set_config('app.current_tenant', 'BYPASS', true)`);
    } else {
      await tx.execute(sql`SELECT set_config('app.current_org_id', ${String(orgProfileId)}, true)`);
      await tx.execute(sql`SELECT set_config('app.current_tenant', ${String(orgProfileId)}, true)`);
      await tx.execute(sql`SELECT set_config('app.bypass_rls', 'false', true)`);
    }

    try {
      return await callback(tx as unknown as typeof db);
    } catch (err) {
      logger.error("[Security] Callback Error:", err instanceof Error ? err.message : String(err));
      throw err;
    }
  });
}

export async function withPlatformContext<T>(callback: (tx: typeof db) => Promise<T>): Promise<T> {
  return await withTenantRLS("platform", callback, true);
}
