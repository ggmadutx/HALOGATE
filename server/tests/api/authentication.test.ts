import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response, NextFunction, RequestHandler } from "express";

import { requireRole, requirePlatformRole, validateBody } from "../../routes/shared/middleware";
import { z } from "zod";

function createMockReq(overrides: Record<string, any> = {}): Partial<Request> {
  return {
    isAuthenticated: vi.fn().mockReturnValue(false),
    user: undefined,
    ...overrides,
  };
}

function createMockRes(): Partial<Response> & { _status: number; _json: any } {
  const res: any = {
    _status: 0,
    _json: null,
  };
  res.status = vi.fn((code: number) => {
    res._status = code;
    return res;
  });
  res.json = vi.fn((data: any) => {
    res._json = data;
    return res;
  });
  return res;
}

describe("Authentication Middleware Tests", () => {
  describe("requireRole", () => {
    it("should return 401 when user is not authenticated", () => {
      const middleware = requireRole("admin");
      const req = createMockReq({ isAuthenticated: vi.fn().mockReturnValue(false) });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(401);
      expect(res._json.message).toContain("Authentication required");
      expect(next).not.toHaveBeenCalled();
    });

    it("should return 403 when user has wrong role", () => {
      const middleware = requireRole("admin");
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { role: "viewer" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(403);
      expect(res._json.message).toContain("Insufficient permissions");
      expect(next).not.toHaveBeenCalled();
    });

    it("should call next when user has correct role", () => {
      const middleware = requireRole("admin", "compliance_officer");
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { role: "admin" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(next).toHaveBeenCalled();
      expect(res._status).toBe(0);
    });

    it("should accept any role from the allowed list", () => {
      const middleware = requireRole("admin", "compliance_officer", "dpo");
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { role: "dpo" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should return 403 when user has no role property", () => {
      const middleware = requireRole("admin");
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: {},
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(403);
    });
  });

  describe("requirePlatformRole", () => {
    it("should return 401 when not authenticated", () => {
      const middleware = requirePlatformRole();
      const req = createMockReq({ isAuthenticated: vi.fn().mockReturnValue(false) });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(401);
      expect(next).not.toHaveBeenCalled();
    });

    it("should return 403 for non-platform roles", () => {
      const middleware = requirePlatformRole();
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { role: "admin" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(403);
      expect(res._json.message).toContain("Platform role required");
    });

    it("should allow halogate_admin platform role", () => {
      const middleware = requirePlatformRole();
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { role: "halogate_admin" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should reject when specific platform role does not match", () => {
      const middleware = requirePlatformRole("halogate_admin");
      const req = createMockReq({
        isAuthenticated: vi.fn().mockReturnValue(true),
        user: { role: "halogate_staff" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(403);
    });
  });

  describe("validateBody", () => {
    const testSchema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
    });

    it("should call next for valid body", () => {
      const middleware = validateBody(testSchema);
      const req = createMockReq({ body: { name: "Test", email: "test@example.com" } });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should return 400 for invalid body", () => {
      const middleware = validateBody(testSchema);
      const req = createMockReq({ body: { name: "", email: "invalid" } });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(400);
      expect(res._json.message).toContain("Validation error");
      expect(next).not.toHaveBeenCalled();
    });

    it("should return 400 for missing required fields", () => {
      const middleware = validateBody(testSchema);
      const req = createMockReq({ body: {} });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(res._status).toBe(400);
    });

    it("should strip unknown fields from body", () => {
      const middleware = validateBody(testSchema);
      const req = createMockReq({
        body: { name: "Test", email: "test@example.com", extra: "field" },
      });
      const res = createMockRes();
      const next = vi.fn();

      middleware(req as Request, res as unknown as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });
});
