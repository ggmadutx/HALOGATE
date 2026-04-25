import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Coerce an unknown value (typically `useQuery({...}).data` for a list-shaped
 * endpoint) into an array. Returns `[]` for anything that is not already an
 * array.
 *
 * Why this exists: the destructure default `data: name = []` only fires when
 * value is `undefined`. Several backend routes (especially role-gated platform
 * endpoints) return `{}` or `{ error: "..." }` in degraded paths, which would
 * otherwise crash any `name.map(...)` / `name.filter(...)` callsite. Always
 * pipe list-shaped query results through `asArray` before iterating.
 */
export function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}
