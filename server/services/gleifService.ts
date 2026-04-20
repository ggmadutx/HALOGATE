/**
 * GLEIF (Global Legal Entity Identifier Foundation) lookup helper.
 *
 * Public REST API — no API key required. Used by the DORA RoI module to
 * auto-fill entity name, country, and LEI registration status from a
 * 20-character ISO 17442 LEI code. Failures are non-fatal: when GLEIF
 * is unreachable we return `null` and let the caller fall back to
 * manual entry.
 *
 * Endpoint: https://api.gleif.org/api/v1/lei-records/{LEI}
 */

import { logger } from "../logger";

export interface GleifEntity {
  lei: string;
  legalName: string;
  country: string | null; // ISO 3166-1 alpha-2
  registrationStatus: string | null; // ACTIVE / INACTIVE / etc.
}

const LEI_REGEX = /^[A-Z0-9]{18}[0-9]{2}$/;
const GLEIF_BASE = "https://api.gleif.org/api/v1/lei-records";

export function isValidLeiFormat(lei: string): boolean {
  return LEI_REGEX.test(lei);
}

export async function lookupLEI(lei: string): Promise<GleifEntity | null> {
  const normalised = lei.trim().toUpperCase();
  if (!isValidLeiFormat(normalised)) {
    throw new Error(
      `LEI '${lei}' fails ISO 17442 format check (20 chars, A-Z0-9).`,
    );
  }

  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(`${GLEIF_BASE}/${normalised}`, {
      headers: { accept: "application/vnd.api+json" },
      signal: ctrl.signal,
    });

    if (res.status === 404) return null;
    if (!res.ok) {
      logger.warn(
        `[GLEIF] non-OK response for LEI ${normalised}: ${res.status}`,
      );
      return null;
    }

    const body = (await res.json()) as {
      data?: {
        attributes?: {
          entity?: {
            legalName?: { name?: string };
            legalAddress?: { country?: string };
            headquartersAddress?: { country?: string };
          };
          registration?: { status?: string };
        };
      };
    };

    const attrs = body.data?.attributes;
    if (!attrs?.entity?.legalName?.name) return null;

    return {
      lei: normalised,
      legalName: attrs.entity.legalName.name,
      country:
        attrs.entity.legalAddress?.country ??
        attrs.entity.headquartersAddress?.country ??
        null,
      registrationStatus: attrs.registration?.status ?? null,
    };
  } catch (err) {
    logger.warn(
      `[GLEIF] lookup failed for LEI ${normalised}: ${(err as Error).message}`,
    );
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
