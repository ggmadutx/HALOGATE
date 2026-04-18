import { db } from "../db";
import { and, asc, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import {
  policies,
  dsarRequests,
  vendorRegistry,
  incidents,
  privacyControls,
  type Policy,
  type DsarRequest,
  type VendorRegistryEntry,
  type Incident,
  type PrivacyControl,
} from "@shared/schema";

export interface CommandPaletteSearchOptions {
  needle: string;
  limit: number;
  orgIds?: string[];
}

function buildOrgFilter(
  column: ReturnType<typeof sql.raw> | unknown,
  orgIds: string[] | undefined,
): SQL | undefined {
  if (orgIds === undefined) return undefined;
  if (orgIds.length === 0) {
    return sql`false`;
  }
  return inArray(column as never, orgIds);
}

function escapeLikePattern(needle: string): string {
  return needle.replace(/[\\%_]/g, (c) => `\\${c}`);
}

function pattern(needle: string): string {
  return `%${escapeLikePattern(needle)}%`;
}

export async function searchPoliciesForPalette(
  opts: CommandPaletteSearchOptions,
): Promise<Policy[]> {
  const p = pattern(opts.needle);
  const orgFilter = buildOrgFilter(policies.orgProfileId, opts.orgIds);
  const matchFilter = or(
    ilike(policies.title, p),
    ilike(policies.type, p),
    ilike(policies.description, p),
  );
  const where = orgFilter ? and(orgFilter, matchFilter) : matchFilter;
  return db
    .select()
    .from(policies)
    .where(where)
    .orderBy(asc(policies.title))
    .limit(opts.limit);
}

export async function searchDsarRequestsForPalette(
  opts: CommandPaletteSearchOptions,
): Promise<DsarRequest[]> {
  const p = pattern(opts.needle);
  const orgFilter = buildOrgFilter(dsarRequests.orgProfileId, opts.orgIds);
  const matchFilter = or(
    ilike(dsarRequests.ticketNumber, p),
    ilike(dsarRequests.requesterName, p),
    ilike(dsarRequests.requesterEmail, p),
    ilike(dsarRequests.description, p),
  );
  const where = orgFilter ? and(orgFilter, matchFilter) : matchFilter;
  return db
    .select()
    .from(dsarRequests)
    .where(where)
    .orderBy(asc(dsarRequests.ticketNumber))
    .limit(opts.limit);
}

export async function searchVendorsForPalette(
  opts: CommandPaletteSearchOptions,
): Promise<VendorRegistryEntry[]> {
  const p = pattern(opts.needle);
  const orgFilter = buildOrgFilter(vendorRegistry.orgProfileId, opts.orgIds);
  const matchFilter = or(
    ilike(vendorRegistry.name, p),
    ilike(vendorRegistry.description, p),
    ilike(vendorRegistry.vendorType, p),
  );
  const where = orgFilter ? and(orgFilter, matchFilter) : matchFilter;
  return db
    .select()
    .from(vendorRegistry)
    .where(where)
    .orderBy(asc(vendorRegistry.name))
    .limit(opts.limit);
}

export async function searchIncidentsForPalette(
  opts: CommandPaletteSearchOptions,
): Promise<Incident[]> {
  const p = pattern(opts.needle);
  const orgFilter = buildOrgFilter(incidents.orgProfileId, opts.orgIds);
  const matchFilter = or(
    ilike(incidents.title, p),
    ilike(incidents.description, p),
  );
  const where = orgFilter ? and(orgFilter, matchFilter) : matchFilter;
  return db
    .select()
    .from(incidents)
    .where(where)
    .orderBy(asc(incidents.title))
    .limit(opts.limit);
}

export async function searchPrivacyControlsForPalette(
  opts: CommandPaletteSearchOptions,
): Promise<PrivacyControl[]> {
  const p = pattern(opts.needle);
  const orgFilter = buildOrgFilter(privacyControls.orgProfileId, opts.orgIds);
  const matchFilter = or(
    ilike(privacyControls.title, p),
    ilike(privacyControls.controlId, p),
    ilike(privacyControls.description, p),
  );
  const where = orgFilter ? and(orgFilter, matchFilter) : matchFilter;
  return db
    .select()
    .from(privacyControls)
    .where(where)
    .orderBy(asc(privacyControls.controlId))
    .limit(opts.limit);
}
