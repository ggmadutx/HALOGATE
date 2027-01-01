import type { WindowState } from "./types.js";

export function parseRecentCallTimestamps(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.map((item) => Number(item)).filter((item) => Number.isFinite(item));
  }
  if (typeof value === "string" && value.trim()) {
    try {
      return parseRecentCallTimestamps(JSON.parse(value));
    } catch {
      return [];
    }
  }
  return [];
}

export function windowStateFromRow(mandateId: string, row: Record<string, unknown>): WindowState {
  return {
    mandateId,
    windowSpendUsd: Number(row.window_spend_usd ?? 0),
    windowActions: Number(row.window_actions ?? 0),
    lastParamsSha256: (row.last_params_sha256 as string | null) ?? null,
    lastToolName: (row.last_tool_name as string | null) ?? null,
    lastAllowedParamsSha256: (row.last_allowed_params_sha256 as string | null) ?? null,
    lastAllowedToolName: (row.last_allowed_tool_name as string | null) ?? null,
    duplicateStreak: Number(row.duplicate_streak ?? 0),
    windowExpiresAt: row.window_expires_at ? new Date(String(row.window_expires_at)) : null,
    recentCallTimestamps: parseRecentCallTimestamps(row.recent_call_timestamps),
  };
}

export const WINDOW_STATE_SELECT = `mandate_id, window_spend_usd, window_actions, last_params_sha256, last_tool_name, last_allowed_params_sha256, last_allowed_tool_name, duplicate_streak, window_expires_at, recent_call_timestamps`;

export const WINDOW_STATE_UPDATE = `UPDATE mandate_window_counters
       SET window_spend_usd = $2,
           window_actions = $3,
           last_params_sha256 = $4,
           last_tool_name = $5,
           last_allowed_params_sha256 = $6,
           last_allowed_tool_name = $7,
           duplicate_streak = $8,
           window_expires_at = $9,
           recent_call_timestamps = $10
       WHERE mandate_id = $1`;

export function windowStateWriteParams(next: WindowState): unknown[] {
  return [
    next.mandateId,
    next.windowSpendUsd,
    next.windowActions,
    next.lastParamsSha256,
    next.lastToolName,
    next.lastAllowedParamsSha256,
    next.lastAllowedToolName,
    next.duplicateStreak,
    next.windowExpiresAt,
    JSON.stringify(next.recentCallTimestamps),
  ];
}
