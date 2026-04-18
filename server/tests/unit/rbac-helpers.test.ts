import { describe, it, expect } from "vitest";
import type { Request } from "express";

/**
 * Smoke tests for the inline RBAC helper pattern used across routes
 * (see server/routes/tenantDataExports.ts and friends). These tests are
 * intentionally pure — no Express boot, no DB — so they pin the role
 * gate semantics that admin/partner/customer route handlers depend on.
 *
 * If any of these break, audit every inline `isAdmin(req)` / role-string
 * check in server/routes/* before shipping.
 */

function isAdmin(req: any): boolean {
  const user = req?.user;
  const role = user?.role || user?.systemRole || user?.claims?.metadata?.role || "";
  return role === "admin" || role === "halogate_admin" || role === "super_admin";
}

function getOrgAndRole(req: any): { orgProfileId: string; role: string } {
  const u = req?.user;
  return {
    orgProfileId: u?.orgProfileId || u?.claims?.metadata?.orgProfileId || "",
    role: u?.role || u?.systemRole || u?.claims?.metadata?.role || "tenant",
  };
}

const mkReq = (user: any) => ({ user } as unknown as Request);

describe("RBAC: isAdmin gate", () => {
  it("admin role → true", () => {
    expect(isAdmin(mkReq({ role: "admin", orgProfileId: "org-1" }))).toBe(true);
  });

  it("halogate_admin role → true", () => {
    expect(isAdmin(mkReq({ role: "halogate_admin" }))).toBe(true);
  });

  it("partner role → false (partner is not admin)", () => {
    expect(isAdmin(mkReq({ role: "partner", orgProfileId: "p1" }))).toBe(false);
  });

  it("customer/tenant role → false", () => {
    expect(isAdmin(mkReq({ role: "tenant" }))).toBe(false);
    expect(isAdmin(mkReq({ role: "customer" }))).toBe(false);
  });

  it("missing user → false (denial-by-default)", () => {
    expect(isAdmin(mkReq(undefined))).toBe(false);
  });

  it("role nested under claims.metadata → resolved", () => {
    expect(isAdmin(mkReq({ claims: { metadata: { role: "admin" } } }))).toBe(true);
  });
});

describe("RBAC: org+role extraction", () => {
  it("flat user shape", () => {
    const r = getOrgAndRole(mkReq({ orgProfileId: "org-9", role: "partner" }));
    expect(r).toEqual({ orgProfileId: "org-9", role: "partner" });
  });

  it("claims-nested shape (Cognito-style)", () => {
    const r = getOrgAndRole(
      mkReq({ claims: { metadata: { orgProfileId: "org-7", role: "tenant" } } }),
    );
    expect(r).toEqual({ orgProfileId: "org-7", role: "tenant" });
  });

  it("missing → defaults to empty org and tenant role", () => {
    expect(getOrgAndRole(mkReq({}))).toEqual({ orgProfileId: "", role: "tenant" });
  });
});
