/**
 * Connector Registry - Lazy loading and connection pooling for integration connectors
 *
 * Provides:
 * - Lazy initialization of connectors (deferred until first use)
 * - Connection pooling with TTL-based expiration
 * - Lazy circuit breaker creation
 * - Automatic stale connection cleanup
 */

import { logger } from "../logger";
import {
  createCircuitBreaker,
  getCircuitBreakerStatus,
  executeWithCircuitBreaker,
  type CircuitBreakerStatus,
} from "../automation/automationResilience";

export interface ConnectorMetadata {
  id: string;
  name: string;
  category: string;
  warmupCost: "low" | "medium" | "high";
  healthProbeInterval: number;
  maxPoolSize: number;
  ttlMs: number;
}

export interface ConnectorInstance {
  connector: any;
  createdAt: Date;
  lastUsed: Date;
  healthStatus: "healthy" | "unhealthy" | "unknown";
}

export interface PoolStats {
  totalRegistered: number;
  totalPooled: number;
  pooledByConnector: Record<string, number>;
  circuitBreakersCreated: number;
  staleConnectionsRemoved: number;
}

const DEFAULT_METADATA: Partial<ConnectorMetadata> = {
  warmupCost: "low",
  healthProbeInterval: 60000,
  maxPoolSize: 5,
  ttlMs: 300000,
};

class ConnectorRegistry {
  private registry: Map<string, ConnectorMetadata> = new Map();
  private pool: Map<string, ConnectorInstance[]> = new Map();
  private circuitBreakers: Map<string, boolean> = new Map();
  private staleConnectionsRemoved: number = 0;
  private cleanupInterval: NodeJS.Timeout | null = null;
  private initialized: boolean = false;

  register(
    metadata: Partial<ConnectorMetadata> & { id: string; name: string; category: string },
  ): void {
    const fullMetadata: ConnectorMetadata = {
      ...DEFAULT_METADATA,
      ...metadata,
    } as ConnectorMetadata;

    this.registry.set(metadata.id, fullMetadata);
  }

  registerBatch(
    connectors: Array<Partial<ConnectorMetadata> & { id: string; name: string; category: string }>,
  ): void {
    for (const connector of connectors) {
      this.register(connector);
    }
    logger.info(
      `[ConnectorRegistry] Registered ${connectors.length} connectors (lazy initialization)`,
    );
  }

  isRegistered(connectorId: string): boolean {
    return this.registry.has(connectorId);
  }

  getMetadata(connectorId: string): ConnectorMetadata | undefined {
    return this.registry.get(connectorId);
  }

  getAllMetadata(): ConnectorMetadata[] {
    return Array.from(this.registry.values());
  }

  private ensureCircuitBreaker(connectorId: string): string {
    const breakerId = `connector_${connectorId}`;

    if (!this.circuitBreakers.has(connectorId)) {
      const metadata = this.registry.get(connectorId);
      const name = metadata?.name || connectorId;

      createCircuitBreaker(breakerId, `Connector: ${name}`, {
        threshold: 5,
        resetTimeout: 30000,
      });

      this.circuitBreakers.set(connectorId, true);
      logger.info(`[ConnectorRegistry] Lazy-created circuit breaker for ${name}`);
    }

    return breakerId;
  }

  getCircuitBreakerStatus(connectorId: string): CircuitBreakerStatus | null {
    if (!this.circuitBreakers.has(connectorId)) {
      return null;
    }
    return getCircuitBreakerStatus(`connector_${connectorId}`);
  }

  async executeWithBreaker<T>(connectorId: string, operation: () => Promise<T>): Promise<T> {
    const breakerId = this.ensureCircuitBreaker(connectorId);
    return executeWithCircuitBreaker(breakerId, operation);
  }

  async getInstance(connectorId: string): Promise<ConnectorInstance | null> {
    const metadata = this.registry.get(connectorId);
    if (!metadata) {
      logger.warn(`[ConnectorRegistry] Connector ${connectorId} not registered`);
      return null;
    }

    this.ensureCircuitBreaker(connectorId);

    let instances = this.pool.get(connectorId);
    if (!instances) {
      instances = [];
      this.pool.set(connectorId, instances);
    }

    const now = new Date();
    const availableInstance = instances.find(
      (inst) =>
        inst.healthStatus !== "unhealthy" &&
        now.getTime() - inst.createdAt.getTime() < metadata.ttlMs,
    );

    if (availableInstance) {
      availableInstance.lastUsed = now;
      return availableInstance;
    }

    if (instances.length >= metadata.maxPoolSize) {
      const oldestIndex = instances.reduce(
        (minIdx, inst, idx, arr) => (inst.lastUsed < arr[minIdx].lastUsed ? idx : minIdx),
        0,
      );
      instances.splice(oldestIndex, 1);
    }

    const newInstance: ConnectorInstance = {
      connector: { id: connectorId, name: metadata.name, category: metadata.category },
      createdAt: now,
      lastUsed: now,
      healthStatus: "unknown",
    };

    instances.push(newInstance);
    return newInstance;
  }

  releaseInstance(connectorId: string, instance: ConnectorInstance): void {
    const instances = this.pool.get(connectorId);
    if (!instances) return;

    const idx = instances.indexOf(instance);
    if (idx !== -1) {
      instances[idx].lastUsed = new Date();
    }
  }

  markInstanceHealth(
    connectorId: string,
    instance: ConnectorInstance,
    status: "healthy" | "unhealthy" | "unknown",
  ): void {
    instance.healthStatus = status;
  }

  cleanupStale(): void {
    const now = Date.now();
    let removed = 0;

    const entries = Array.from(this.pool.entries());
    for (const [connectorId, instances] of entries) {
      const metadata = this.registry.get(connectorId);
      const ttl = metadata?.ttlMs || DEFAULT_METADATA.ttlMs!;

      const validInstances = instances.filter((inst: ConnectorInstance) => {
        const age = now - inst.createdAt.getTime();
        const isStale = age > ttl;
        if (isStale) {
          removed++;
        }
        return !isStale;
      });

      if (validInstances.length !== instances.length) {
        this.pool.set(connectorId, validInstances);
      }
    }

    if (removed > 0) {
      this.staleConnectionsRemoved += removed;
      logger.info(`[ConnectorRegistry] Cleaned up ${removed} stale connections`);
    }
  }

  getPoolStats(): PoolStats {
    const pooledByConnector: Record<string, number> = {};
    let totalPooled = 0;

    const entries = Array.from(this.pool.entries());
    for (const [connectorId, instances] of entries) {
      pooledByConnector[connectorId] = instances.length;
      totalPooled += instances.length;
    }

    return {
      totalRegistered: this.registry.size,
      totalPooled,
      pooledByConnector,
      circuitBreakersCreated: this.circuitBreakers.size,
      staleConnectionsRemoved: this.staleConnectionsRemoved,
    };
  }

  startAutoCleanup(intervalMs: number = 300000): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    this.cleanupInterval = setInterval(() => {
      this.cleanupStale();
    }, intervalMs);

    logger.info(`[ConnectorRegistry] Auto-cleanup started (${intervalMs / 1000}s interval)`);
  }

  stopAutoCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      logger.info("[ConnectorRegistry] Auto-cleanup stopped");
    }
  }

  initialize(): void {
    if (this.initialized) {
      logger.info("[ConnectorRegistry] Already initialized");
      return;
    }

    this.startAutoCleanup();
    this.initialized = true;
    logger.info("[ConnectorRegistry] Initialized with lazy loading enabled");
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getRegisteredConnectorIds(): string[] {
    return Array.from(this.registry.keys());
  }

  getActiveCircuitBreakerIds(): string[] {
    return Array.from(this.circuitBreakers.keys());
  }
}

export const connectorRegistry = new ConnectorRegistry();

export function initializeConnectorRegistry(): void {
  connectorRegistry.initialize();
}
