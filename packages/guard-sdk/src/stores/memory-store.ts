import { emptyWindowState, type WindowState, type WindowStateStore } from "./types.js";

export class MemoryWindowStateStore implements WindowStateStore {
  private readonly states = new Map<string, WindowState>();
  private readonly locks = new Map<string, Promise<void>>();

  async withMandateLock<T>(
    mandateId: string,
    fn: (state: WindowState) => Promise<{ next: WindowState; result: T }> | { next: WindowState; result: T },
  ): Promise<T> {
    const previous = this.locks.get(mandateId) ?? Promise.resolve();
    let release: () => void = () => {};
    const current = new Promise<void>((resolve) => {
      release = resolve;
    });
    this.locks.set(mandateId, previous.then(() => current));
    await previous;

    try {
      const state = cloneState(this.states.get(mandateId) ?? emptyWindowState(mandateId));
      const { next, result } = await fn(state);
      this.states.set(mandateId, cloneState(next));
      return result;
    } finally {
      release();
    }
  }
}

function cloneState(state: WindowState): WindowState {
  return {
    ...state,
    windowExpiresAt: state.windowExpiresAt ? new Date(state.windowExpiresAt) : null,
    recentCallTimestamps: [...state.recentCallTimestamps],
  };
}
