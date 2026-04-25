import { db } from "../db";
import { seedsStatus } from "@shared/schema";
import { eq, and, inArray } from "drizzle-orm";
import { logger } from "../logger";

const seedLogger = logger.child({ service: "SeedManager" });

export interface SeedTask {
  name: string;
  fn: () => Promise<any> | any;
  batchName?: string;
  version?: string;
  /**
   * When true, the seed re-runs on every boot even if its `seeds_status` row is
   * marked completed. Use for content seeds whose payload may grow over time
   * (new frameworks, new controls). The seed body MUST be soft-idempotent at
   * the row level (e.g. `ON CONFLICT DO NOTHING`).
   */
  alwaysRun?: boolean;
}

export interface SeedManagerConfig {
  skipOnStartup: boolean;
  runInBackground: boolean;
  version: string;
}

const DEFAULT_CONFIG: SeedManagerConfig = {
  skipOnStartup: process.env.SKIP_STARTUP_SEEDS === "true",
  runInBackground: process.env.SEEDS_RUN_BACKGROUND === "true",
  version: process.env.SEED_VERSION || "1.0.0",
};

export class SeedManager {
  private config: SeedManagerConfig;
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  private seedingInProgress = false;
  private seedsCompleted = false;

  constructor(config: Partial<SeedManagerConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async ensureTableExists(): Promise<boolean> {
    try {
      await db.execute(`
        CREATE TABLE IF NOT EXISTS seeds_status (
          id SERIAL PRIMARY KEY,
          seed_name TEXT NOT NULL UNIQUE,
          batch_name TEXT,
          status TEXT DEFAULT 'pending',
          started_at TIMESTAMP,
          completed_at TIMESTAMP,
          duration_ms INTEGER,
          error_message TEXT,
          version TEXT DEFAULT '1.0.0',
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `);
      await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_seeds_status_name ON seeds_status(seed_name)`,
      );
      await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_seeds_status_status ON seeds_status(status)`,
      );
      return true;
    } catch (error: any) {
      seedLogger.error("Failed to create seeds_status table", { error: error.message });
      return false;
    }
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      await this.ensureTableExists();
      this.initialized = true;
      seedLogger.info("SeedManager initialized");
    })();

    return this.initPromise;
  }

  async getSeedStatus(
    seedName: string,
  ): Promise<"pending" | "running" | "completed" | "failed" | null> {
    await this.initialize();
    try {
      const result = await db
        .select()
        .from(seedsStatus)
        .where(eq(seedsStatus.seedName, seedName))
        .limit(1);
      return result[0]?.status || null;
    } catch (error: any) {
      seedLogger.debug("Error checking seed status, assuming not run", {
        seedName,
        error: error.message,
      });
      return null;
    }
  }

  async hasAllSeedsCompleted(seedNames: string[]): Promise<boolean> {
    await this.initialize();
    try {
      const results = await db
        .select()
        .from(seedsStatus)
        .where(and(inArray(seedsStatus.seedName, seedNames), eq(seedsStatus.status, "completed")));
      return results.length === seedNames.length;
    } catch (error: any) {
      seedLogger.debug("Error checking all seeds status", { error: error.message });
      return false;
    }
  }

  async getCompletedSeeds(): Promise<Set<string>> {
    await this.initialize();
    try {
      const results = await db
        .select({ seedName: seedsStatus.seedName })
        .from(seedsStatus)
        .where(eq(seedsStatus.status, "completed"));
      return new Set(results.map((r) => r.seedName));
    } catch (error: any) {
      seedLogger.debug("Error getting completed seeds", { error: error.message });
      return new Set();
    }
  }

  async markSeedStarted(seedName: string, batchName?: string): Promise<void> {
    await this.initialize();
    try {
      await db
        .insert(seedsStatus)
        .values({
          seedName,
          batchName,
          status: "running",
          startedAt: new Date(),
          version: this.config.version,
        })
        .onConflictDoUpdate({
          target: seedsStatus.seedName,
          set: {
            status: "running",
            startedAt: new Date(),
            updatedAt: new Date(),
            version: this.config.version,
          },
        });
    } catch (error: any) {
      seedLogger.error("Failed to mark seed as started", { seedName, error: error.message });
    }
  }

  async markSeedCompleted(seedName: string, durationMs: number): Promise<void> {
    await this.initialize();
    try {
      await db
        .update(seedsStatus)
        .set({
          status: "completed",
          completedAt: new Date(),
          duration: durationMs,
          errorMessage: null,
          updatedAt: new Date(),
        })
        .where(eq(seedsStatus.seedName, seedName));
      seedLogger.debug("Seed completed", { seedName, durationMs });
    } catch (error: any) {
      seedLogger.error("Failed to mark seed as completed", { seedName, error: error.message });
    }
  }

  async markSeedFailed(seedName: string, errorMessage: string): Promise<void> {
    await this.initialize();
    try {
      await db
        .update(seedsStatus)
        .set({
          status: "failed",
          errorMessage,
          updatedAt: new Date(),
        })
        .where(eq(seedsStatus.seedName, seedName));
      seedLogger.warn("Seed failed", { seedName, error: errorMessage });
    } catch (error: any) {
      seedLogger.error("Failed to mark seed as failed", { seedName, error: error.message });
    }
  }

  async runSeed(task: SeedTask): Promise<boolean> {
    const status = await this.getSeedStatus(task.name);
    if (status === "completed") {
      seedLogger.debug("Seed already completed, skipping", { seedName: task.name });
      return true;
    }

    const startTime = Date.now();
    await this.markSeedStarted(task.name, task.batchName);

    try {
      await task.fn();
      const duration = Date.now() - startTime;
      await this.markSeedCompleted(task.name, duration);
      return true;
    } catch (error: any) {
      await this.markSeedFailed(task.name, error.message);
      return false;
    }
  }

  async runSeedsWithRetry(tasks: SeedTask[], batchName: string, retries = 2): Promise<void> {
    seedLogger.info(`Starting batch: ${batchName}`, { taskCount: tasks.length });
    const completedSeeds = await this.getCompletedSeeds();

    // alwaysRun seeds bypass the "already completed" skip — they re-run every
    // boot. Their bodies must be soft-idempotent (ON CONFLICT DO NOTHING etc).
    const pendingTasks = tasks.filter((t) => t.alwaysRun || !completedSeeds.has(t.name));
    if (pendingTasks.length === 0) {
      seedLogger.info(`Batch ${batchName}: All seeds already completed, skipping`);
      return;
    }

    const alwaysRunCount = pendingTasks.filter((t) => t.alwaysRun).length;
    seedLogger.info(
      `Batch ${batchName}: Running ${pendingTasks.length} pending seeds (${tasks.length - pendingTasks.length} already completed, ${alwaysRunCount} alwaysRun)`,
    );

    for (const task of pendingTasks) {
      for (let attempt = 1; attempt <= retries; attempt++) {
        const startTime = Date.now();
        await this.markSeedStarted(task.name, batchName);

        try {
          await task.fn();
          const duration = Date.now() - startTime;
          await this.markSeedCompleted(task.name, duration);
          break;
        } catch (error: any) {
          const isConnectionError =
            error.message?.includes("Connection terminated") ||
            error.message?.includes("connection timeout") ||
            error.message?.includes("ECONNRESET");

          if (isConnectionError && attempt < retries) {
            seedLogger.warn(`Seed ${task.name} failed (attempt ${attempt}), retrying...`);
            await new Promise((resolve) => setTimeout(resolve, 2000));
          } else {
            await this.markSeedFailed(task.name, error.message);
            seedLogger.error(`Seed ${task.name} failed`, { error: error.message });
            break;
          }
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    seedLogger.info(`Completed batch: ${batchName}`);
  }

  shouldSkipOnStartup(): boolean {
    return this.config.skipOnStartup;
  }

  shouldRunInBackground(): boolean {
    return this.config.runInBackground;
  }

  isSeedingInProgress(): boolean {
    return this.seedingInProgress;
  }

  areSeedsCompleted(): boolean {
    return this.seedsCompleted;
  }

  setSeedingInProgress(value: boolean): void {
    this.seedingInProgress = value;
  }

  setSeedsCompleted(value: boolean): void {
    this.seedsCompleted = value;
  }

  async getStatus(): Promise<{
    completed: number;
    failed: number;
    pending: number;
    running: number;
    total: number;
    seedingInProgress: boolean;
    seedsCompleted: boolean;
  }> {
    await this.initialize();
    try {
      const results = await db.select().from(seedsStatus);
      const statusCounts = {
        completed: 0,
        failed: 0,
        pending: 0,
        running: 0,
      };
      for (const r of results) {
        if (r.status && statusCounts.hasOwnProperty(r.status)) {
          statusCounts[r.status as keyof typeof statusCounts]++;
        }
      }
      return {
        ...statusCounts,
        total: results.length,
        seedingInProgress: this.seedingInProgress,
        seedsCompleted: this.seedsCompleted,
      };
    } catch (error: any) {
      return {
        completed: 0,
        failed: 0,
        pending: 0,
        running: 0,
        total: 0,
        seedingInProgress: this.seedingInProgress,
        seedsCompleted: this.seedsCompleted,
      };
    }
  }

  async resetFailedSeeds(): Promise<number> {
    await this.initialize();
    try {
      const result = await db
        .update(seedsStatus)
        .set({ status: "pending", errorMessage: null, updatedAt: new Date() })
        .where(eq(seedsStatus.status, "failed"));
      seedLogger.info("Reset failed seeds");
      return 1;
    } catch (error: any) {
      seedLogger.error("Failed to reset failed seeds", { error: error.message });
      return 0;
    }
  }

  async resetAllSeeds(): Promise<void> {
    await this.initialize();
    try {
      await db.delete(seedsStatus);
      this.seedsCompleted = false;
      seedLogger.info("Reset all seed status records");
    } catch (error: any) {
      seedLogger.error("Failed to reset all seeds", { error: error.message });
    }
  }
}

export const seedManager = new SeedManager();
