import { describe, expect, it } from "vitest";
import { HalogateGuard } from "../src/index.ts";
import { D1WindowStateStore } from "../src/stores/d1-store.ts";
import { emptyWindowState, type WindowState } from "../src/stores/types.ts";

type Row = Record<string, unknown>;

function fakeD1() {
  const counters = new Map<string, Row>();
  const locks = new Map<string, { owner: string; expires_at: string }>();

  return {
    query: async (sql: string, params: unknown[] = []) => {
      const text = sql.replace(/\s+/g, " ").trim();
      if (text.startsWith("DELETE FROM mandate_window_locks WHERE mandate_id = $1 AND expires_at <=")) {
        const current = locks.get(String(params[0]));
        if (current && current.expires_at <= String(params[1])) locks.delete(String(params[0]));
        return { rows: [], rowCount: 0 };
      }
      if (text.startsWith("INSERT INTO mandate_window_locks")) {
        const mandateId = String(params[0]);
        if (!locks.has(mandateId)) {
          locks.set(mandateId, { owner: String(params[1]), expires_at: String(params[2]) });
        }
        return { rows: [], rowCount: 1 };
      }
      if (text.startsWith("SELECT owner FROM mandate_window_locks")) {
        const current = locks.get(String(params[0]));
        return { rows: current ? [{ owner: current.owner }] : [], rowCount: current ? 1 : 0 };
      }
      if (text.startsWith("INSERT INTO mandate_window_counters")) {
        const mandateId = String(params[0]);
        if (!counters.has(mandateId)) {
          counters.set(mandateId, {
            mandate_id: mandateId,
            window_spend_usd: 0,
            window_actions: 0,
            duplicate_streak: 0,
            recent_call_timestamps: "[]",
          });
        }
        return { rows: [], rowCount: 1 };
      }
      if (text.includes("FROM mandate_window_counters")) {
        const row = counters.get(String(params[0]));
        return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
      }
      if (text.startsWith("UPDATE mandate_window_counters")) {
        counters.set(String(params[0]), {
          mandate_id: params[0],
          window_spend_usd: params[1],
          window_actions: params[2],
          last_params_sha256: params[3],
          last_tool_name: params[4],
          last_allowed_params_sha256: params[5],
          last_allowed_tool_name: params[6],
          duplicate_streak: params[7],
          window_expires_at: params[8] instanceof Date ? params[8].toISOString() : params[8],
          recent_call_timestamps: params[9],
        });
        return { rows: [], rowCount: 1 };
      }
      if (text.startsWith("DELETE FROM mandate_window_locks WHERE mandate_id = $1 AND owner = $2")) {
        const current = locks.get(String(params[0]));
        if (current?.owner === params[1]) locks.delete(String(params[0]));
        return { rows: [], rowCount: 1 };
      }
      throw new Error(`unexpected SQL: ${text}`);
    },
  };
}

describe("D1WindowStateStore", () => {
  it("persists tool names and velocity across store instances", async () => {
    const db = fakeD1();
    const first = await HalogateGuard.quickStart({
      apiKey: "hg_d1",
      orgProfileId: "org-d1",
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000, maxIdenticalCallStreak: 3 },
      stateStore: new D1WindowStateStore(db),
    });
    const payload = { toolName: "wallet.transfer", params: { to: "same", amountUsd: 5 } };
    expect((await first.guardToolCall(payload)).decision).toBe("ALLOW");

    const second = await HalogateGuard.quickStart({
      apiKey: "hg_d1",
      orgProfileId: "org-d1",
      mandate: first.getMandate(),
      privateKeyPem: undefined,
      publicKeyPem: first.getSidecarPublicKeyPem(),
      limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000, maxIdenticalCallStreak: 3 },
      stateStore: new D1WindowStateStore(db),
    });
    await expect(second.guardToolCall(payload)).rejects.toMatchObject({
      decision: "DENY",
      code: "DUPLICATE_MONEY_CALL",
    });
    await expect(second.guardToolCall(payload)).rejects.toMatchObject({
      decision: "LOOP_DETECTED_DENY",
      code: "IDENTICAL_CALL_LOOP_DETECTED",
    });
  });

  it("serializes concurrent mandate transitions", async () => {
    const db = fakeD1();
    const store = new D1WindowStateStore(db);
    const mandateId = "mnd_lock";
    const bump = () =>
      store.withMandateLock(mandateId, async (state) => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        const next: WindowState = {
          ...emptyWindowState(mandateId),
          ...state,
          windowActions: state.windowActions + 1,
        };
        return { next, result: next.windowActions };
      });
    const results = await Promise.all([bump(), bump(), bump()]);
    expect(results.sort()).toEqual([1, 2, 3]);
  });
});
