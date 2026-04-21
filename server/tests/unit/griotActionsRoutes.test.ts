import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";

// Mock all external dependencies before importing the route module
vi.mock("../../replit_integrations/auth", () => ({
  isAuthenticated: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

vi.mock("../../lib/secureOrgProfile", () => ({
  getSecureOrgProfileId: vi.fn().mockResolvedValue("test-org-123"),
}));

vi.mock("../../middleware/userRateLimiter", () => ({
  perUserRateLimiter: () => (_req: unknown, _res: unknown, next: () => void) => next(),
}));

vi.mock("../../lib/cache", () => ({
  cache: { get: vi.fn().mockResolvedValue(null), set: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock("../../services/auditLogService", () => ({
  AuditLogService: { log: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock("../../services/aiFeedbackService", () => ({
  aiFeedbackService: { submitFeedback: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock("../../services/agentLLMService", () => ({
  buildProviderChain: vi.fn().mockReturnValue([]),
  callWithFailover: vi.fn().mockResolvedValue({
    text: JSON.stringify({
      title: "Test result",
      summary: "Test summary",
      sections: [],
      bullets: [],
      citations: [],
      severity: "info",
    }),
    provider: "test-provider",
    model: "test-model",
    usedFallback: false,
  }),
}));

vi.mock("../../storage", () => ({
  storage: {
    getOrgProfile: vi.fn().mockResolvedValue({ id: "test-org-123", name: "Test Org" }),
    getPolicy: vi.fn().mockResolvedValue(null),
    getIncident: vi.fn().mockResolvedValue(null),
    getVendor: vi.fn().mockResolvedValue(null),
    getDsarRequest: vi.fn().mockResolvedValue(null),
    getDestructionCertificate: vi.fn().mockResolvedValue(null),
    getRegulatoryAlert: vi.fn().mockResolvedValue(null),
  },
}));

import { registerGriotActionRoutes } from "../../routes/griotActionsRoutes";

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    (req as unknown as Record<string, unknown>).user = { id: "test-user-123", claims: { sub: "test-user-123" } };
    next();
  });
  registerGriotActionRoutes(app);
  return app;
}

describe("griotActionsRoutes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { cache } = require("../../lib/cache");
    cache.get.mockResolvedValue(null);
    cache.set.mockResolvedValue(undefined);
    const { callWithFailover } = require("../../services/agentLLMService");
    callWithFailover.mockResolvedValue({
      text: JSON.stringify({
        title: "Test result",
        summary: "Test summary",
        sections: [],
        bullets: [],
        citations: [],
        severity: "info",
      }),
      provider: "test-provider",
      model: "test-model",
      usedFallback: false,
    });
  });

  describe("GET /api/griot/actions", () => {
    it("returns the action catalogue", async () => {
      const app = buildApp();
      const res = await request(app).get("/api/griot/actions");
      expect(res.status).toBe(200);
      expect(res.body.actions).toBeDefined();
      expect(Array.isArray(res.body.actions)).toBe(true);
      expect(res.body.actions.length).toBeGreaterThan(0);
    });

    it("every action has required fields", async () => {
      const app = buildApp();
      const res = await request(app).get("/api/griot/actions");
      for (const action of res.body.actions) {
        expect(action.id, `action.id missing on ${JSON.stringify(action)}`).toBeTruthy();
        expect(action.label, `action.label missing on ${action.id}`).toBeTruthy();
        expect(action.module, `action.module missing on ${action.id}`).toBeTruthy();
        expect(action.description, `action.description missing on ${action.id}`).toBeTruthy();
      }
    });
  });

  describe("POST /api/griot/actions/:actionId", () => {
    it("returns 404 for an unknown action id", async () => {
      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/unknown.action")
        .send({});
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("unknown_action");
    });

    it("returns 400 for an invalid request body", async () => {
      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/policy.draft")
        .send({ payload: "not-an-object" });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("invalid_request");
    });

    it("returns a valid result for a known action", async () => {
      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/policy.draft")
        .send({ payload: { framework: "GDPR" } });
      expect(res.status).toBe(200);
      expect(res.body.actionId).toBe("policy.draft");
      expect(res.body.result).toBeDefined();
      expect(res.body.result.title).toBeTruthy();
      expect(res.body.result.summary).toBeTruthy();
    });

    it("returns cached result when cache hit", async () => {
      const { cache } = await import("../../lib/cache");
      const cachedPayload = {
        result: { title: "Cached", summary: "From cache", sections: [], bullets: [], citations: [] },
        provider: "cache-provider",
        model: "cache-model",
      };
      (cache.get as ReturnType<typeof vi.fn>).mockResolvedValue(cachedPayload);

      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/policy.draft")
        .send({});
      expect(res.status).toBe(200);
      expect(res.body.fromCache).toBe(true);
      expect(res.body.result.title).toBe("Cached");
    });

    it("returns 403 when no tenant context", async () => {
      const { getSecureOrgProfileId } = await import("../../lib/secureOrgProfile");
      (getSecureOrgProfileId as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);

      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/policy.draft")
        .send({});
      expect(res.status).toBe(403);
      expect(res.body.error).toBe("no_tenant_context");
    });
  });

  describe("POST /api/griot/actions/:actionId/decision", () => {
    it("returns 404 for an unknown action id", async () => {
      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/unknown.action/decision")
        .send({ decision: "accept", contextHash: "abc123def456" });
      expect(res.status).toBe(404);
    });

    it("returns 400 for invalid decision payload", async () => {
      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/policy.draft/decision")
        .send({ decision: "invalid_decision", contextHash: "abc123" });
      expect(res.status).toBe(400);
    });

    it("records accept decision successfully", async () => {
      const app = buildApp();
      const res = await request(app)
        .post("/api/griot/actions/policy.draft/decision")
        .send({ decision: "accept", contextHash: "abc123def456", rating: 5 });
      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.decision).toBe("accept");
    });
  });
});
