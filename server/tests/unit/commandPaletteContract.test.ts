import { describe, it, expect } from "vitest";
import { GRIOT_ACTIONS, type GriotActionId, type GriotActionModule } from "@shared/griot-actions";
import { COMMAND_ACTIONS } from "@shared/command-actions";

const KNOWN_GRIOT_MODULES: GriotActionModule[] = [
  "policy",
  "dsar",
  "evidence",
  "vendor",
  "pia",
  "dpia",
  "incident",
  "regulatory",
  "control",
  "training",
  "data_inventory",
  "destruction",
  "breach",
  "remediation",
];

describe("Command Palette — Griot action registry contract", () => {
  const actions = Object.values(GRIOT_ACTIONS);

  it("every action has the fields required for ⌘K conversion (id, module, label, description)", () => {
    const invalid = actions.filter((a) => !a.id || !a.module || !a.label || !a.description);
    expect(
      invalid.map((a) => a.id),
      `Actions missing required conversion fields: ${invalid.map((a) => a.id).join(", ")}`,
    ).toHaveLength(0);
  });

  it("every action id is unique", () => {
    const ids = actions.map((a) => a.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("every action module is in the known GriotActionModule union", () => {
    const unknownModules = actions.filter((a) => !KNOWN_GRIOT_MODULES.includes(a.module));
    expect(
      unknownModules.map((a) => `${a.id}(${a.module})`),
      "Actions with unrecognised modules — update KNOWN_GRIOT_MODULES or fix the action def",
    ).toHaveLength(0);
  });

  it("every saveEndpoint is either null or a valid API path starting with /api/", () => {
    const invalid = actions.filter(
      (a) => a.saveEndpoint !== null && !a.saveEndpoint.startsWith("/api/"),
    );
    expect(
      invalid.map((a) => `${a.id}: ${a.saveEndpoint}`),
      "Actions with invalid saveEndpoint (must be null or start with /api/)",
    ).toHaveLength(0);
  });

  it("the id used as GriotActionId key matches the id field value", () => {
    const mismatched = (
      Object.entries(GRIOT_ACTIONS) as [GriotActionId, (typeof GRIOT_ACTIONS)[GriotActionId]][]
    ).filter(([key, action]) => key !== action.id);
    expect(
      mismatched.map(([key, a]) => `key=${key} id=${a.id}`),
      "GRIOT_ACTIONS registry key does not match the action's id field",
    ).toHaveLength(0);
  });

  it("latencyTargetSec is a positive number for every action", () => {
    const invalid = actions.filter(
      (a) => typeof a.latencyTargetSec !== "number" || a.latencyTargetSec <= 0,
    );
    expect(invalid.map((a) => a.id)).toHaveLength(0);
  });
});

describe("Command Palette — static COMMAND_ACTIONS registry contract", () => {
  it("every command action has id, label, keywords, portals, iconName, kind", () => {
    const invalid = COMMAND_ACTIONS.filter(
      (a) =>
        !a.id ||
        !a.label ||
        !Array.isArray(a.keywords) ||
        !Array.isArray(a.portals) ||
        !a.iconName ||
        !a.kind,
    );
    expect(
      invalid.map((a) => a.id),
      `COMMAND_ACTIONS entries missing required fields: ${invalid.map((a) => a.id).join(", ")}`,
    ).toHaveLength(0);
  });

  it("every command action id is unique", () => {
    const ids = COMMAND_ACTIONS.map((a) => a.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes, `Duplicate COMMAND_ACTIONS ids: ${dupes.join(", ")}`).toHaveLength(0);
  });

  it("no COMMAND_ACTIONS id conflicts with a griot. prefixed id", () => {
    const griotIds = new Set(Object.keys(GRIOT_ACTIONS).map((id) => `griot.${id}`));
    const conflicts = COMMAND_ACTIONS.filter((a) => griotIds.has(a.id));
    expect(
      conflicts.map((a) => a.id),
      "COMMAND_ACTIONS ids that collide with griot.* namespace",
    ).toHaveLength(0);
  });
});
