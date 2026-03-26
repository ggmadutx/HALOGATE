export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  timestamp?: string;
}

export function unwrapEnvelope<T>(raw: unknown): T | undefined {
  if (!raw) return undefined;
  if (typeof raw === "object" && raw !== null && "success" in raw && "data" in raw) {
    return (raw as ApiEnvelope<T>).data;
  }
  return raw as T;
}
