import { eq, and, SQL } from "drizzle-orm";

export function withTenantScope(
  baseCondition: SQL | undefined,
  orgProfileId: string,
  table: any,
): SQL {
  const tenantFilter = eq(table.orgProfileId, orgProfileId);
  return baseCondition ? and(baseCondition, tenantFilter)! : tenantFilter;
}

export function requireTenantContext(req: any): string {
  const orgProfileId = req.orgProfileId || req.user?.orgProfileId;
  if (!orgProfileId) {
    throw new Error("TENANT_CONTEXT_REQUIRED");
  }
  return orgProfileId;
}
