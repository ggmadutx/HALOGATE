import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";
import { logger } from "./logger";

const { Pool } = pg;

// Default to a placeholder if DATABASE_URL is not set during initial build, 
// though the tool should have set it.
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  logger.error("DATABASE_URL is not set. Database operations will fail.");
}

// Optimized pool settings for Neon serverless database
// Neon requires longer timeouts due to serverless cold starts and connection pooling
const isProduction = process.env.NODE_ENV === 'production';

export const pool = new Pool({ 
  connectionString,
  application_name: 'halogate-api',
  // Very low max connections for Neon - prevents connection exhaustion
  max: isProduction ? 10 : 5,
  // Keep connections alive longer to avoid cold start penalties
  idleTimeoutMillis: 180000, // 3 minutes idle before closing
  // Neon serverless can take time to wake up - allow 60 seconds for connection
  connectionTimeoutMillis: 60000,
  // Allow connections to be reused across requests
  allowExitOnIdle: false,
  // Statement timeout to prevent long-running queries from blocking pool
  statement_timeout: 60000, // 60 second query timeout
  // TCP keepalive to prevent connection drops in serverless
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000, // Start keepalives after 10s idle
});

// Pool event listeners for monitoring
pool.on('error', (err, client) => {
  logger.error('[Database] Unexpected error on idle client:', err.message);
  // Don't exit process on pool errors - let the app continue
});

pool.on('connect', (client) => {
  if (process.env.NODE_ENV !== 'production') {
    logger.info('New client connected to database pool');
  }
});

// Periodic pool health validation
setInterval(async () => {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
  } catch (err) {
    logger.error('[Database] Pool health check failed:', err instanceof Error ? err.message : 'unknown');
  }
}, 60000); // Check every minute

// Test database connection with retry
export async function testConnection(retries = 3): Promise<boolean> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const client = await pool.connect();
      await client.query('SELECT 1');
      client.release();
      logger.info(`[Database] Connection test successful (attempt ${attempt})`);
      return true;
    } catch (error: any) {
      logger.error(`[Database] Connection test failed (attempt ${attempt}/${retries}):`, error.message);
      if (attempt < retries) {
        // Wait before retry with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
        logger.info(`[Database] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  return false;
}

// Connection pool stats for health monitoring
export interface PoolStats {
  totalCount: number;
  idleCount: number;
  waitingCount: number;
}

export function getPoolStats(): PoolStats {
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount
  };
}

export const db = drizzle(pool, { schema });
