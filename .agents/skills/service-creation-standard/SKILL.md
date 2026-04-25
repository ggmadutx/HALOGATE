---
name: service-creation-standard
description: Skeleton for all new backend service files. Enforces singletons, health logs, circuit breakers, and cleanup discipline.
---

# Service Creation Standard

Every new service in `server/services/` (or related backend domains) must follow this standard to prevent resource leaks and ensure architectural consistency.

## 1. Singleton Export Pattern

Always export a singleton instance by default.

```typescript
export class MyService {
  private static instance: MyService;

  private constructor() {
    this.initialize();
  }

  public static getInstance(): MyService {
    if (!MyService.instance) {
      MyService.instance = new MyService();
    }
    return MyService.instance;
  }
}

export const myService = MyService.getInstance();
```

## 2. Resource & Lifecycle Discipline

Never start a persistent resource (like `setInterval` or a DB connection) in a constructor without a registered shutdown path.

> [!WARNING]
> **No orphaned timers**: If your service polls (`setInterval`), you MUST provide a `.stop()` or `.shutdown()` method.

## 3. Health & Telemetry

Log a unique health signal during initialization to aid in **Rule 1: Boot-First** verification.

```typescript
private initialize() {
  logger.info("[MyService] Initializing: [Component Name] Heartbeat detected.");
}
```

## 4. Resilience & Circuit Breakers

If the service makes external calls (e.g., API, DB, AI Provider), it must implement a timeout or circuit breaker pattern.

- Use `p-limit` or `p-retry` where appropriate.
- Ensure failures in polling loops are caught and logged, not re-thrown (unless fatal to the app start).

## 5. Verification

Before shipping a new service:

1. **Rule 1 Audit**: Confirm server starts with the new service enabled.
2. **Rule 4 Audit**: Verify consumers use the `.getInstance()` or instance export correctly.
