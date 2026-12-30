import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import pg from "pg";
import * as schema from "@shared/schema";
import { logger } from "./logger";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  logger.error("DATABASE_URL is not set. Database operations will fail.");
}

export const pool = new Pool({
  connectionString,
  application_name: "halogate-v1",
  max: process.env.NODE_ENV === "production" ? 10 : 5,
  ssl: !connectionString || /localhost|127\.0\.0\.1/.test(connectionString) ? undefined : { rejectUnauthorized: false },
});

pool.on("error", (err) => {
  logger.error("[Database] Unexpected error on idle client:", err.message);
});

export const db = drizzle(pool, { schema });

export async function withTenantRLS<T>(
  orgProfileId: string | number | null,
  callback: (tx: typeof db) => Promise<T>,
  bypassRLS = false,
): Promise<T> {
  if (!orgProfileId && !bypassRLS) {
    throw new Error("Critical Security Violation: Execution attempted without an active organization ID.");
  }

  return await db.transaction(async (tx) => {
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
