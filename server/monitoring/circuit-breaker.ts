import { logger } from "../logger";
/**
 * Circuit Breaker Pattern Implementation
 *
 * Implements a library (like Resilience4j or a Service Mesh) to "trip" the connection
 * to non-critical services when error rates exceed 15%.
 *
 * Definition of Done: When the external API is "killed," the application returns
 * a cached response or a "Feature Temporarily Unavailable" message instead of
 * a spinning loading wheel.
 */

export enum CircuitState {
  CLOSED = "CLOSED",     // Normal operation
  OPEN = "OPEN",         // Circuit is tripped, rejecting requests
  HALF_OPEN = "HALF_OPEN" // Testing if service is back
}

export interface CircuitBreakerConfig {
  name: string;
  failureThreshold: number; // Percentage of failures to trip circuit (default: 15%)
  successThreshold: number; // Number of successful calls to close circuit (default: 3)
  timeout: number; // Timeout in ms before trying half-open (default: 60000)
  volumeThreshold: number; // Minimum requests before calculating failure rate (default: 10)
  fallbackEnabled: boolean; // Whether to use fallback responses
}

export interface CircuitBreakerMetrics {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  rejectedCalls: number;
  failureRate: number;
  state: CircuitState;
  lastStateChange: Date;
}

/**
 * Circuit Breaker implementation
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private totalCalls: number = 0;
  private lastStateChange: Date = new Date();
  private nextAttemptTime: number = 0;
  private rejectedCalls: number = 0;

  constructor(private config: CircuitBreakerConfig) {}

  /**
   * Execute a function with circuit breaker protection
   */
  async execute<T>(
    fn: () => Promise<T>,
    fallback?: () => T | Promise<T>
  ): Promise<T> {
    this.totalCalls++;

    // Check if circuit is open
    if (this.state === CircuitState.OPEN) {
      if (Date.now() < this.nextAttemptTime) {
        this.rejectedCalls++;
        // Circuit is open, use fallback or throw
        if (this.config.fallbackEnabled && fallback) {
          return await Promise.resolve(fallback());
        }
        throw new CircuitBreakerOpenError(
          `Circuit breaker is OPEN for ${this.config.name}. Service temporarily unavailable.`
        );
      } else {
        // Timeout elapsed, try half-open
        this.state = CircuitState.HALF_OPEN;
        this.lastStateChange = new Date();
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();

      // Use fallback if available
      if (this.config.fallbackEnabled && fallback) {
        return await Promise.resolve(fallback());
      }

      throw error;
    }
  }

  /**
   * Handle successful call
   */
  private onSuccess() {
    this.successCount++;

    if (this.state === CircuitState.HALF_OPEN) {
      // Count consecutive successes in half-open state
      if (this.successCount >= this.config.successThreshold) {
        this.closeCircuit();
      }
    } else if (this.state === CircuitState.CLOSED) {
      // Reset failure count on success
      this.failureCount = 0;
    }
  }

  /**
   * Handle failed call
   */
  private onFailure() {
    this.failureCount++;

    // Only calculate failure rate if we have enough volume
    if (this.totalCalls >= this.config.volumeThreshold) {
      const failureRate = (this.failureCount / this.totalCalls) * 100;

      if (failureRate >= this.config.failureThreshold) {
        this.openCircuit();
      }
    }

    // In half-open state, any failure opens the circuit again
    if (this.state === CircuitState.HALF_OPEN) {
      this.openCircuit();
    }
  }

  /**
   * Open the circuit (trip)
   */
  private openCircuit() {
    if (this.state !== CircuitState.OPEN) {
      this.state = CircuitState.OPEN;
      this.lastStateChange = new Date();
      this.nextAttemptTime = Date.now() + this.config.timeout;
      this.successCount = 0; // Reset success count

      logger.warn(`🔴 Circuit breaker OPEN for ${this.config.name}`);
    }
  }

  /**
   * Close the circuit (restore)
   */
  private closeCircuit() {
    this.state = CircuitState.CLOSED;
    this.lastStateChange = new Date();
    this.failureCount = 0;
    this.successCount = 0;
    this.totalCalls = 0;
    this.rejectedCalls = 0;

    console.info(`🟢 Circuit breaker CLOSED for ${this.config.name}`);
  }

  /**
   * Get current metrics
   */
  getMetrics(): CircuitBreakerMetrics {
    return {
      totalCalls: this.totalCalls,
      successfulCalls: this.successCount,
      failedCalls: this.failureCount,
      rejectedCalls: this.rejectedCalls,
      failureRate: this.totalCalls > 0 ? (this.failureCount / this.totalCalls) * 100 : 0,
      state: this.state,
      lastStateChange: this.lastStateChange
    };
  }

  /**
   * Manually reset the circuit
   */
  reset() {
    this.closeCircuit();
  }

  /**
   * Get current state
   */
  getState(): CircuitState {
    return this.state;
  }
}

/**
 * Circuit Breaker Open Error
 */
export class CircuitBreakerOpenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CircuitBreakerOpenError";
  }
}

/**
 * Circuit Breaker Registry - manages multiple circuit breakers
 */
export class CircuitBreakerRegistry {
  private breakers: Map<string, CircuitBreaker> = new Map();

  /**
   * Get or create a circuit breaker
   */
  get(name: string, config?: Partial<CircuitBreakerConfig>): CircuitBreaker {
    if (!this.breakers.has(name)) {
      const defaultConfig: CircuitBreakerConfig = {
        name,
        failureThreshold: 15,
        successThreshold: 3,
        timeout: 60000,
        volumeThreshold: 10,
        fallbackEnabled: true,
        ...config
      };
      this.breakers.set(name, new CircuitBreaker(defaultConfig));
    }
    return this.breakers.get(name)!;
  }

  /**
   * Get all circuit breakers
   */
  getAll(): Map<string, CircuitBreaker> {
    return this.breakers;
  }

  /**
   * Get metrics for all circuit breakers
   */
  getAllMetrics(): Record<string, CircuitBreakerMetrics> {
    const metrics: Record<string, CircuitBreakerMetrics> = {};
    for (const [name, breaker] of this.breakers.entries()) {
      metrics[name] = breaker.getMetrics();
    }
    return metrics;
  }
}

// Singleton instance
export const circuitBreakerRegistry = new CircuitBreakerRegistry();

/**
 * Helper function to wrap API calls with circuit breaker
 */
export async function withCircuitBreaker<T>(
  serviceName: string,
  fn: () => Promise<T>,
  fallback?: () => T | Promise<T>
): Promise<T> {
  const breaker = circuitBreakerRegistry.get(serviceName);
  return breaker.execute(fn, fallback);
}
