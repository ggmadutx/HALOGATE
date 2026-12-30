export interface WindowState {
  mandateId: string;
  windowSpendUsd: number;
  windowActions: number;
  lastParamsSha256: string | null;
  lastToolName: string | null;
  lastAllowedParamsSha256: string | null;
  lastAllowedToolName: string | null;
  duplicateStreak: number;
  windowExpiresAt: Date | null;
  recentCallTimestamps: number[];
}

export interface WindowStateStore {
  withMandateLock<T>(
    mandateId: string,
    fn: (state: WindowState) => Promise<{ next: WindowState; result: T }> | { next: WindowState; result: T },
  ): Promise<T>;
}

export function emptyWindowState(mandateId: string): WindowState {
  return {
    mandateId,
    windowSpendUsd: 0,
    windowActions: 0,
    lastParamsSha256: null,
    lastToolName: null,
    lastAllowedParamsSha256: null,
    lastAllowedToolName: null,
    duplicateStreak: 0,
    windowExpiresAt: null,
    recentCallTimestamps: [],
  };
}
