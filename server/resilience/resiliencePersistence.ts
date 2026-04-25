/**
 * Resilience State Persistence Layer
 *
 * Provides database persistence for:
 * - Circuit breaker states
 * - Degradation modes
 * - Dead letter queue entries
 */

import { db } from "../db";
import {
  circuitBreakerStates,
  degradationStates,
  deadLetterQueue,
  type CircuitBreakerState,
  type DegradationState,
  type DeadLetterQueue,
} from "@shared/schema";
import { eq, lt, gt, asc, desc, and, isNull, or, sql } from "drizzle-orm";
import {
  getCircuitBreakerStateSnapshot,
  restoreCircuitBreakerStates,
  type CircuitBreakerStateSnapshot,
} from "../automation/automationResilience";
import { logger } from "../logger";
import {
  enterDegradedMode,
  enterManualMode,
  getAllDegradationStates as getInMemoryDegradationStates,
  type DegradationState as InMemoryDegradationState,
} from "./gracefulDegradation";

const PERSISTENCE_INTERVAL_MS = 120000;
let persistenceInterval: NodeJS.Timeout | null = null;

export async function saveCircuitBreakerState(
  breakerId: string,
  state: {
    state: "closed" | "open" | "half-open";
    failureCount: number;
    successCount: number;
    lastFailureTime: Date | null;
    lastSuccessTime: Date | null;
    halfOpenAttempts: number;
    currentResetTimeout: number;
  },
): Promise<void> {
  try {
    await db
      .insert(circuitBreakerStates)
      .values({
        id: breakerId,
        state: state.state,
        failures: state.failureCount,
        successes: state.successCount,
        lastFailure: state.lastFailureTime,
        lastSuccess: state.lastSuccessTime,
        halfOpenAttempts: state.halfOpenAttempts,
        resetTimeout: state.currentResetTimeout,
      })
      .onConflictDoUpdate({
        target: circuitBreakerStates.id,
        set: {
          state: state.state,
          failures: state.failureCount,
          successes: state.successCount,
          lastFailure: state.lastFailureTime,
          lastSuccess: state.lastSuccessTime,
          halfOpenAttempts: state.halfOpenAttempts,
          resetTimeout: state.currentResetTimeout,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    logger.error(
      `[ResiliencePersistence] Failed to save circuit breaker state for ${breakerId}:`,
      error,
    );
    throw error;
  }
}

export async function loadCircuitBreakerStates(): Promise<CircuitBreakerState[]> {
  try {
    const states = await db.select().from(circuitBreakerStates);
    logger.info(
      `[ResiliencePersistence] Loaded ${states.length} circuit breaker states from database`,
    );
    return states;
  } catch (error) {
    logger.error("[ResiliencePersistence] Failed to load circuit breaker states:", error);
    throw error;
  }
}

export async function saveDegradationState(
  systemId: string,
  mode: string,
  reason: string | null,
): Promise<void> {
  try {
    await db
      .insert(degradationStates)
      .values({
        systemId,
        mode,
        reason,
      })
      .onConflictDoUpdate({
        target: degradationStates.systemId,
        set: {
          mode,
          reason,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    logger.error(
      `[ResiliencePersistence] Failed to save degradation state for ${systemId}:`,
      error,
    );
    throw error;
  }
}

export async function loadDegradationStates(): Promise<DegradationState[]> {
  try {
    const states = await db.select().from(degradationStates);
    logger.info(`[ResiliencePersistence] Loaded ${states.length} degradation states from database`);
    return states;
  } catch (error) {
    logger.error("[ResiliencePersistence] Failed to load degradation states:", error);
    throw error;
  }
}

export async function addToDeadLetterQueue(
  queueType: string,
  payload: Record<string, any>,
  error: string,
  priority: string = "normal",
  correlationId?: string,
  expiresAt?: Date,
): Promise<number> {
  try {
    const result = await db
      .insert(deadLetterQueue)
      .values({
        queueType,
        payload,
        error,
        priority,
        correlationId: correlationId || null,
        expiresAt: expiresAt || null,
        attempts: 1,
      })
      .returning({ id: deadLetterQueue.id });

    logger.info(
      `[ResiliencePersistence] Added item to dead letter queue: ${queueType} (id: ${result[0].id})`,
    );
    return result[0].id;
  } catch (err) {
    logger.error("[ResiliencePersistence] Failed to add to dead letter queue:", err);
    throw err;
  }
}

export async function getDeadLetterQueueItems(
  queueType?: string,
  limit: number = 100,
): Promise<DeadLetterQueue[]> {
  try {
    const now = new Date();

    const conditions = queueType
      ? and(
          eq(deadLetterQueue.queueType, queueType),
          or(isNull(deadLetterQueue.expiresAt), gt(deadLetterQueue.expiresAt, now)),
        )
      : or(isNull(deadLetterQueue.expiresAt), gt(deadLetterQueue.expiresAt, now));

    const items = await db
      .select()
      .from(deadLetterQueue)
      .where(conditions)
      .orderBy(
        desc(
          sql`CASE WHEN ${deadLetterQueue.priority} = 'high' THEN 1 WHEN ${deadLetterQueue.priority} = 'normal' THEN 2 ELSE 3 END`,
        ),
        asc(deadLetterQueue.createdAt),
      )
      .limit(limit);

    return items;
  } catch (error) {
    logger.error("[ResiliencePersistence] Failed to get dead letter queue items:", error);
    throw error;
  }
}

export async function removeFromDeadLetterQueue(id: number): Promise<boolean> {
  try {
    const result = await db
      .delete(deadLetterQueue)
      .where(eq(deadLetterQueue.id, id))
      .returning({ id: deadLetterQueue.id });

    const removed = result.length > 0;
    if (removed) {
      logger.info(`[ResiliencePersistence] Removed item ${id} from dead letter queue`);
    }
    return removed;
  } catch (error) {
    logger.error(
      `[ResiliencePersistence] Failed to remove item ${id} from dead letter queue:`,
      error,
    );
    throw error;
  }
}

export async function pruneExpiredDeadLetterItems(): Promise<number> {
  try {
    const now = new Date();
    const result = await db
      .delete(deadLetterQueue)
      .where(lt(deadLetterQueue.expiresAt, now))
      .returning({ id: deadLetterQueue.id });

    const count = result.length;
    if (count > 0) {
      logger.info(`[ResiliencePersistence] Pruned ${count} expired items from dead letter queue`);
    }
    return count;
  } catch (error) {
    logger.error("[ResiliencePersistence] Failed to prune expired dead letter items:", error);
    throw error;
  }
}

export async function updateDeadLetterQueueAttempt(id: number): Promise<void> {
  try {
    await db
      .update(deadLetterQueue)
      .set({
        attempts: sql`${deadLetterQueue.attempts} + 1`,
        lastAttemptAt: new Date(),
      })
      .where(eq(deadLetterQueue.id, id));
  } catch (error) {
    logger.error(`[ResiliencePersistence] Failed to update attempt count for item ${id}:`, error);
    throw error;
  }
}

async function persistCurrentStates(): Promise<void> {
  try {
    const snapshot = getCircuitBreakerStateSnapshot();
    const entries = Object.entries(snapshot);

    const BATCH_SIZE = 5;
    let persisted = 0;
    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
      const batch = entries.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(([id, state]) =>
          saveCircuitBreakerState(id, {
            state: state.state,
            failureCount: state.failureCount,
            successCount: state.successCount,
            lastFailureTime: state.lastFailureTime ? new Date(state.lastFailureTime) : null,
            lastSuccessTime: state.lastSuccessTime ? new Date(state.lastSuccessTime) : null,
            halfOpenAttempts: state.halfOpenAttempts,
            currentResetTimeout: state.currentResetTimeout,
          }).catch((err) => {
            logger.error(
              `[ResiliencePersistence] Failed to save circuit breaker state for ${id}:`,
              err,
            );
          }),
        ),
      );
      persisted += batch.length;
      if (i + BATCH_SIZE < entries.length) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    const inMemoryDegradationStates = getInMemoryDegradationStates();
    for (const state of inMemoryDegradationStates) {
      try {
        await saveDegradationState(state.systemId, state.mode, state.reason || null);
      } catch (err) {
        logger.error(
          `[ResiliencePersistence] Failed to save degradation state for ${state.systemId}:`,
          err,
        );
      }
    }

    logger.info(
      `[ResiliencePersistence] Persisted ${persisted} circuit breakers and ${inMemoryDegradationStates.length} degradation states`,
    );
  } catch (error) {
    logger.error("[ResiliencePersistence] Failed to persist current states:", error);
  }
}

async function restorePersistedStates(): Promise<void> {
  try {
    const dbCircuitBreakerStates = await loadCircuitBreakerStates();

    if (dbCircuitBreakerStates.length > 0) {
      const snapshot: Record<string, CircuitBreakerStateSnapshot> = {};

      for (const dbState of dbCircuitBreakerStates) {
        snapshot[dbState.id] = {
          id: dbState.id,
          name: dbState.id,
          state: dbState.state as "closed" | "open" | "half-open",
          failureCount: dbState.failures,
          successCount: dbState.successes,
          lastFailureTime: dbState.lastFailure?.toISOString() || null,
          lastSuccessTime: dbState.lastSuccess?.toISOString() || null,
          threshold: 5,
          resetTimeout: dbState.resetTimeout,
          cooldownPeriod: 60000,
          maxHalfOpenAttempts: 3,
          halfOpenAttempts: dbState.halfOpenAttempts,
          currentResetTimeout: dbState.resetTimeout,
        };
      }

      const restoredCount = restoreCircuitBreakerStates(snapshot);
      logger.info(`[ResiliencePersistence] Restored ${restoredCount} circuit breaker states`);
    }

    const dbDegradationStates = await loadDegradationStates();

    for (const state of dbDegradationStates) {
      if (state.mode === "degraded") {
        enterDegradedMode(state.systemId, state.reason || "Restored from persistence");
      } else if (state.mode === "manual") {
        enterManualMode(state.systemId, state.reason || "Restored from persistence");
      }
    }

    if (dbDegradationStates.length > 0) {
      logger.info(
        `[ResiliencePersistence] Applied ${dbDegradationStates.length} degradation states`,
      );
    }
  } catch (error) {
    logger.error("[ResiliencePersistence] Failed to restore persisted states:", error);
  }
}

export async function initializeResiliencePersistence(): Promise<void> {
  logger.info("[ResiliencePersistence] Initializing resilience state persistence...");

  try {
    await restorePersistedStates();

    if (persistenceInterval) {
      clearInterval(persistenceInterval);
    }

    persistenceInterval = setInterval(async () => {
      await persistCurrentStates();
    }, PERSISTENCE_INTERVAL_MS);

    await pruneExpiredDeadLetterItems();

    logger.info(
      `[ResiliencePersistence] Initialized with ${PERSISTENCE_INTERVAL_MS}ms persistence interval`,
    );
  } catch (error) {
    logger.error("[ResiliencePersistence] Initialization failed:", error);
    throw error;
  }
}

export function stopResiliencePersistence(): void {
  if (persistenceInterval) {
    clearInterval(persistenceInterval);
    persistenceInterval = null;
    logger.info("[ResiliencePersistence] Stopped periodic persistence");
  }
}
