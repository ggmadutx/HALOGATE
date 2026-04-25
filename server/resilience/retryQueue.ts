import crypto from "crypto";

export type OperationType =
  | "webhook"
  | "integration_sync"
  | "validation"
  | "evidence_capture"
  | "ai_request";
export type OperationStatus = "pending" | "processing" | "completed" | "failed" | "dead_letter";
export type OperationPriority = "low" | "normal" | "high" | "critical";

export interface RetryableOperation {
  id: string;
  type: OperationType;
  payload: Record<string, any>;
  attempts: number;
  maxAttempts: number;
  lastAttempt: Date | null;
  nextAttempt: Date;
  status: OperationStatus;
  error?: string;
  createdAt: Date;
  priority: OperationPriority;
  metadata: Record<string, any>;
}

export interface RetryPolicy {
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitter: boolean;
}

export interface QueueStats {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  dead_letter: number;
  total: number;
}

export const DEFAULT_POLICIES: Record<OperationType, RetryPolicy> = {
  webhook: {
    maxAttempts: 5,
    initialDelay: 1000,
    maxDelay: 60000,
    backoffMultiplier: 2,
    jitter: true,
  },
  integration_sync: {
    maxAttempts: 3,
    initialDelay: 5000,
    maxDelay: 300000,
    backoffMultiplier: 3,
    jitter: true,
  },
  validation: {
    maxAttempts: 3,
    initialDelay: 2000,
    maxDelay: 30000,
    backoffMultiplier: 2,
    jitter: false,
  },
  evidence_capture: {
    maxAttempts: 4,
    initialDelay: 3000,
    maxDelay: 120000,
    backoffMultiplier: 2,
    jitter: true,
  },
  ai_request: {
    maxAttempts: 3,
    initialDelay: 2000,
    maxDelay: 60000,
    backoffMultiplier: 2,
    jitter: true,
  },
};

const PRIORITY_ORDER: Record<OperationPriority, number> = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
};

const operationQueue = new Map<string, RetryableOperation>();
const deadLetterQueue = new Map<string, RetryableOperation>();

export function addJitter(delay: number, maxJitter: number = 0.25): number {
  const jitterRange = delay * maxJitter;
  const jitter = (Math.random() - 0.5) * 2 * jitterRange;
  return Math.max(0, Math.floor(delay + jitter));
}

export function calculateNextRetryTime(attempts: number, policy: RetryPolicy): Date {
  let delay = policy.initialDelay * Math.pow(policy.backoffMultiplier, attempts - 1);
  delay = Math.min(delay, policy.maxDelay);

  if (policy.jitter) {
    delay = addJitter(delay);
  }

  return new Date(Date.now() + delay);
}

export function enqueue(
  type: OperationType,
  payload: Record<string, any>,
  priority: OperationPriority = "normal",
  policy?: Partial<RetryPolicy>,
  metadata: Record<string, any> = {},
): RetryableOperation {
  const effectivePolicy = { ...DEFAULT_POLICIES[type], ...policy };

  const operation: RetryableOperation = {
    id: crypto.randomUUID(),
    type,
    payload,
    attempts: 0,
    maxAttempts: effectivePolicy.maxAttempts,
    lastAttempt: null,
    nextAttempt: new Date(),
    status: "pending",
    createdAt: new Date(),
    priority,
    metadata,
  };

  operationQueue.set(operation.id, operation);
  return operation;
}

export function dequeue(): RetryableOperation | null {
  const now = new Date();

  const pendingOps = Array.from(operationQueue.values())
    .filter((op) => op.status === "pending" && op.nextAttempt <= now)
    .sort((a, b) => {
      const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return a.nextAttempt.getTime() - b.nextAttempt.getTime();
    });

  if (pendingOps.length === 0) {
    return null;
  }

  const operation = pendingOps[0];
  operation.status = "processing";
  operation.lastAttempt = now;
  operation.attempts += 1;
  operationQueue.set(operation.id, operation);

  return operation;
}

export async function processQueue(
  processor: (operation: RetryableOperation) => Promise<boolean>,
): Promise<{ processed: number; succeeded: number; failed: number }> {
  let processed = 0;
  let succeeded = 0;
  let failed = 0;

  let operation = dequeue();

  while (operation) {
    processed++;

    try {
      const success = await processor(operation);

      if (success) {
        markCompleted(operation.id);
        succeeded++;
      } else {
        markFailed(operation.id, "Processor returned false");
        failed++;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      markFailed(operation.id, errorMessage);
      failed++;
    }

    operation = dequeue();
  }

  return { processed, succeeded, failed };
}

export function markCompleted(operationId: string): boolean {
  const operation = operationQueue.get(operationId);

  if (!operation) {
    return false;
  }

  operation.status = "completed";
  operationQueue.set(operationId, operation);
  return true;
}

export function markFailed(operationId: string, error: string): boolean {
  const operation = operationQueue.get(operationId);

  if (!operation) {
    return false;
  }

  operation.error = error;

  if (operation.attempts >= operation.maxAttempts) {
    moveToDeadLetter(operationId);
  } else {
    const policy = DEFAULT_POLICIES[operation.type];
    operation.status = "pending";
    operation.nextAttempt = calculateNextRetryTime(operation.attempts, policy);
    operationQueue.set(operationId, operation);
  }

  return true;
}

export function moveToDeadLetter(operationId: string): boolean {
  const operation = operationQueue.get(operationId);

  if (!operation) {
    return false;
  }

  operation.status = "dead_letter";
  deadLetterQueue.set(operationId, operation);
  operationQueue.delete(operationId);

  return true;
}

export function getQueueStats(): QueueStats {
  const allOperations = Array.from(operationQueue.values());
  const deadLetterOps = Array.from(deadLetterQueue.values());

  const stats: QueueStats = {
    pending: allOperations.filter((op) => op.status === "pending").length,
    processing: allOperations.filter((op) => op.status === "processing").length,
    completed: allOperations.filter((op) => op.status === "completed").length,
    failed: allOperations.filter((op) => op.status === "failed").length,
    dead_letter: deadLetterOps.length,
    total: allOperations.length + deadLetterOps.length,
  };

  return stats;
}

export function getDeadLetterQueue(): RetryableOperation[] {
  return Array.from(deadLetterQueue.values()).sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

export function retryDeadLetter(operationId: string): boolean {
  const operation = deadLetterQueue.get(operationId);

  if (!operation) {
    return false;
  }

  operation.status = "pending";
  operation.attempts = 0;
  operation.nextAttempt = new Date();
  operation.error = undefined;

  operationQueue.set(operationId, operation);
  deadLetterQueue.delete(operationId);

  return true;
}

export function purgeDeadLetter(olderThan?: Date): number {
  let purgedCount = 0;
  const cutoffDate = olderThan || new Date(0);

  for (const [id, operation] of Array.from(deadLetterQueue.entries())) {
    if (operation.createdAt < cutoffDate) {
      deadLetterQueue.delete(id);
      purgedCount++;
    }
  }

  if (!olderThan) {
    purgedCount = deadLetterQueue.size;
    deadLetterQueue.clear();
  }

  return purgedCount;
}

export function getOperationsByStatus(status: OperationStatus): RetryableOperation[] {
  if (status === "dead_letter") {
    return getDeadLetterQueue();
  }

  return Array.from(operationQueue.values())
    .filter((op) => op.status === status)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export function getOperationsByType(type: OperationType): RetryableOperation[] {
  const queueOps = Array.from(operationQueue.values()).filter((op) => op.type === type);
  const deadLetterOps = Array.from(deadLetterQueue.values()).filter((op) => op.type === type);

  return [...queueOps, ...deadLetterOps].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );
}

export function getOperation(operationId: string): RetryableOperation | null {
  return operationQueue.get(operationId) || deadLetterQueue.get(operationId) || null;
}

export function clearCompletedOperations(olderThan?: Date): number {
  let clearedCount = 0;
  const cutoffDate = olderThan || new Date();

  for (const [id, operation] of Array.from(operationQueue.entries())) {
    if (operation.status === "completed" && operation.createdAt < cutoffDate) {
      operationQueue.delete(id);
      clearedCount++;
    }
  }

  return clearedCount;
}

export function cancelOperation(operationId: string): boolean {
  const operation = operationQueue.get(operationId);

  if (!operation || operation.status === "processing") {
    return false;
  }

  operationQueue.delete(operationId);
  return true;
}

export function updateOperationPriority(operationId: string, priority: OperationPriority): boolean {
  const operation = operationQueue.get(operationId);

  if (!operation) {
    return false;
  }

  operation.priority = priority;
  operationQueue.set(operationId, operation);
  return true;
}

export function getNextScheduledOperation(): RetryableOperation | null {
  const pendingOps = Array.from(operationQueue.values())
    .filter((op) => op.status === "pending")
    .sort((a, b) => a.nextAttempt.getTime() - b.nextAttempt.getTime());

  return pendingOps[0] || null;
}

export function getQueueSize(): number {
  return operationQueue.size;
}

export function getDeadLetterSize(): number {
  return deadLetterQueue.size;
}
