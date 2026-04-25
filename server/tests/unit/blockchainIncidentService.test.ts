/**
 * Unit tests for blockchainIncidentService.ts
 *
 * Tests the createIncidentFromBlockchainAlert function covering:
 * - Happy path: incident created and incidentId returned
 * - Correct field construction (title, status, category)
 * - Automation log failure does not bubble up
 * - DB failure returns null without throwing
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mocks ──────────────────────────────────────────────────────────────────────
// vi.hoisted ensures these are available when vi.mock factories are invoked
// (which happens before top-level const declarations due to vi.mock hoisting)

const { mockInsertReturning, mockInsert } = vi.hoisted(() => {
  const mockInsertReturning = vi.fn();
  const mockInsert = vi.fn(() => ({ values: vi.fn(() => ({ returning: mockInsertReturning })) }));
  return { mockInsertReturning, mockInsert };
});

vi.mock("../../db", () => ({
  db: { insert: mockInsert },
}));

vi.mock("../../logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

// Minimal schema stubs — the service only calls db.insert with these as table refs
vi.mock("@shared/schema-certification-gaps", () => ({
  incidentRecords: { name: "incident_records" },
}));

vi.mock("@shared/schema", () => ({
  automationLogs: { name: "automation_logs" },
}));

import { createIncidentFromBlockchainAlert } from "../../services/blockchainIncidentService";

// ── Helpers ────────────────────────────────────────────────────────────────────

function makeInsertChain(returnedRow: any) {
  const returning = vi.fn().mockResolvedValue([returnedRow]);
  const values = vi.fn(() => ({ returning }));
  return { values, returning };
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe("createIncidentFromBlockchainAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the incidentId on success", async () => {
    const incidentChain = makeInsertChain({ id: "incident-abc" });
    const logChain = makeInsertChain({ id: "log-xyz" });

    mockInsert.mockReturnValueOnce(incidentChain).mockReturnValueOnce(logChain);

    const result = await createIncidentFromBlockchainAlert(
      "org-1",
      "suspicious_transfer",
      "high",
      "Unusual transfer detected",
    );

    expect(result).toEqual({ incidentId: "incident-abc" });
  });

  it("constructs the title by replacing underscores with spaces", async () => {
    let capturedValues: any;
    const returning = vi.fn().mockResolvedValue([{ id: "inc-1" }]);
    const values = vi.fn((v: any) => {
      capturedValues = v;
      return { returning };
    });

    mockInsert
      .mockReturnValueOnce({ values })
      .mockReturnValueOnce(makeInsertChain({ id: "log-1" }));

    await createIncidentFromBlockchainAlert("org-1", "wash_trading_detected", "critical", "desc");

    expect(capturedValues.title).toBe("Blockchain Alert: wash trading detected");
  });

  it('sets status to "detected" and category to "blockchain_compliance"', async () => {
    let capturedValues: any;
    const returning = vi.fn().mockResolvedValue([{ id: "inc-2" }]);
    const values = vi.fn((v: any) => {
      capturedValues = v;
      return { returning };
    });

    mockInsert
      .mockReturnValueOnce({ values })
      .mockReturnValueOnce(makeInsertChain({ id: "log-2" }));

    await createIncidentFromBlockchainAlert("org-1", "alert", "medium", "desc");

    expect(capturedValues.status).toBe("detected");
    expect(capturedValues.category).toBe("blockchain_compliance");
  });

  it("still returns incidentId when the automation log insert fails", async () => {
    const incidentChain = makeInsertChain({ id: "inc-3" });
    const failingLogValues = vi.fn(() => ({
      returning: vi.fn().mockRejectedValue(new Error("log DB error")),
    }));

    mockInsert.mockReturnValueOnce(incidentChain).mockReturnValueOnce({ values: failingLogValues });

    const result = await createIncidentFromBlockchainAlert(
      "org-2",
      "flash_loan",
      "high",
      "Flash loan attack",
    );

    expect(result).toEqual({ incidentId: "inc-3" });
  });

  it("returns null when the incident insert fails", async () => {
    const failingValues = vi.fn(() => ({
      returning: vi.fn().mockRejectedValue(new Error("DB connection lost")),
    }));

    mockInsert.mockReturnValueOnce({ values: failingValues });

    const result = await createIncidentFromBlockchainAlert(
      "org-3",
      "rug_pull",
      "critical",
      "Possible rug pull",
    );

    expect(result).toBeNull();
  });

  it("includes chainNetwork and alertData in the automation log", async () => {
    const incidentChain = makeInsertChain({ id: "inc-4" });
    let logValues: any;
    const logReturning = vi.fn().mockResolvedValue([{ id: "log-4" }]);
    const logValFn = vi.fn((v: any) => {
      logValues = v;
      return { returning: logReturning };
    });

    mockInsert.mockReturnValueOnce(incidentChain).mockReturnValueOnce({ values: logValFn });

    await createIncidentFromBlockchainAlert(
      "org-4",
      "bridge_exploit",
      "critical",
      "Bridge exploit detected",
      "ethereum",
      { contractAddress: "0xabc" },
    );

    expect(logValues.triggerData.chainNetwork).toBe("ethereum");
    expect(logValues.triggerData.alertData).toEqual({ contractAddress: "0xabc" });
  });

  it('defaults chainNetwork to "unknown" when not provided', async () => {
    const incidentChain = makeInsertChain({ id: "inc-5" });
    let logValues: any;
    const logValFn = vi.fn((v: any) => {
      logValues = v;
      return { returning: vi.fn().mockResolvedValue([{ id: "log-5" }]) };
    });

    mockInsert.mockReturnValueOnce(incidentChain).mockReturnValueOnce({ values: logValFn });

    await createIncidentFromBlockchainAlert("org-5", "price_manipulation", "high", "desc");

    expect(logValues.triggerData.chainNetwork).toBe("unknown");
  });
});
