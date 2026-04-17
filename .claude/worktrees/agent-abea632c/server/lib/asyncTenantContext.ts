import { AsyncLocalStorage } from "async_hooks";

export interface TenantContext {
  organizationId: string;
  tenantId: string;
  userId?: string;
  sessionId?: string;
  dataClassification: "public" | "internal" | "confidential" | "restricted";
  region?: string;
  environment: "development" | "staging" | "production";
  executionSource?: string;
  jobName?: string;
}

const tenantStorage = new AsyncLocalStorage<TenantContext>();

export const SYSTEM_ADMIN_ID = "SYSTEM_ADMIN_0000";
export const PLATFORM_ORG_ID = "platform";

/**
 * Creates a standard system/platform context for background jobs
 */
export function createSystemContext(options?: Partial<TenantContext> & { jobName?: string }): TenantContext {
  const { jobName, ...rest } = options || {};
  return createTenantContext(PLATFORM_ORG_ID, {
    userId: SYSTEM_ADMIN_ID,
    dataClassification: "internal",
    executionSource: jobName ? "background_job" : "system_process",
    jobName,
    ...rest,
  });
}

export function getTenantContext(): TenantContext | undefined {
  return tenantStorage.getStore();
}

export function requireTenantContext(): TenantContext {
  const context = tenantStorage.getStore();
  if (!context) {
    throw new Error(
      "Tenant context required but not set. Multi-tenant isolation violation."
    );
  }
  return context;
}

export function runWithTenantContext<T>(
  context: TenantContext,
  fn: () => T
): T {
  return tenantStorage.run(context, fn);
}

export async function runWithTenantContextAsync<T>(
  context: TenantContext,
  fn: () => Promise<T>
): Promise<T> {
  return tenantStorage.run(context, fn);
}

export function createTenantContext(
  organizationId: string,
  options?: Partial<TenantContext>
): TenantContext {
  return {
    organizationId,
    tenantId: organizationId,
    dataClassification: "confidential",
    environment:
      (process.env.NODE_ENV as TenantContext["environment"]) || "development",
    ...options,
  };
}

export { tenantStorage };
