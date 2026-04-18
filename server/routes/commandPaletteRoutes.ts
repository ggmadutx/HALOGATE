import type { Express, Request, Response } from "express";
import { z } from "zod";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { storage } from "../storage";
import {
  searchPoliciesForPalette,
  searchDsarRequestsForPalette,
  searchVendorsForPalette,
  searchIncidentsForPalette,
  searchPrivacyControlsForPalette,
} from "../storage/commandPaletteSearch";
import { auditLogger } from "../logging/auditLogger";
import {
  type CommandPortal,
  type CommandRecord,
  type CommandRecordType,
} from "@shared/command-actions";

const RECORD_TYPES: readonly CommandRecordType[] = [
  "policy",
  "dsar",
  "vendor",
  "incident",
  "control",
] as const;

const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
  portal: z.enum(["admin", "partner", "customer"]).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

const auditBodySchema = z.object({
  actionId: z.string().min(1).max(120),
  actionLabel: z.string().min(1).max(200),
  kind: z.enum(["create", "execute", "review", "navigate"]),
  navigateTo: z.string().optional(),
  invokePath: z.string().optional(),
  recordType: z.string().optional(),
  recordId: z.string().optional(),
  portal: z.enum(["admin", "partner", "customer"]).optional(),
  status: z.enum(["initiated", "succeeded", "failed"]).default("initiated"),
  error: z.string().optional(),
});

type RecordPortal = "customer" | "staff" | "partner";

function customerPortalUrl(type: CommandRecordType, id: string): string {
  switch (type) {
    case "policy":
      return `/policies?id=${encodeURIComponent(id)}`;
    case "dsar":
      return `/dsar?id=${encodeURIComponent(id)}`;
    case "vendor":
      return `/vendor-management?id=${encodeURIComponent(id)}`;
    case "incident":
      return `/incident-hub?id=${encodeURIComponent(id)}`;
    case "control":
      return `/policies?control=${encodeURIComponent(id)}`;
  }
}

// Staff land on the matching admin/oversight surface so they can act with the
// platform-wide context they expect — e.g. the Findings hub for incidents,
// the Controls Library for controls. The owning tenant is forwarded as
// `tenantId` so the destination page can scope itself to the right customer.
// Vendors don't have a dedicated admin oversight page yet, so we route to
// the Organizations management view scoped to the owning tenant and pass
// the vendor id along for future deep-linking.
function staffPortalUrl(
  type: CommandRecordType,
  id: string,
  tenantId?: string,
): string {
  const params = new URLSearchParams();
  if (tenantId) params.set("tenantId", tenantId);
  switch (type) {
    case "policy": {
      params.set("id", id);
      return `/halogate-admin/policies?${params.toString()}`;
    }
    case "dsar": {
      params.set("id", id);
      return `/halogate-admin/data-transfers?${params.toString()}`;
    }
    case "vendor": {
      params.set("vendorId", id);
      return `/halogate-admin/organizations?${params.toString()}`;
    }
    case "incident": {
      params.set("id", id);
      return `/halogate-admin/findings?${params.toString()}`;
    }
    case "control": {
      params.set("id", id);
      return `/halogate-admin/controls-library?${params.toString()}`;
    }
  }
}

// Partners don't have per-record pages — their record context is always
// "this belongs to one of my managed clients". Land them on the Clients
// hub scoped to that managed client; the recordType/recordId hints let the
// page (or a future deep-link handler) open the relevant detail surface.
function partnerPortalUrl(
  type: CommandRecordType,
  id: string,
  tenantId?: string,
): string {
  const params = new URLSearchParams();
  if (tenantId) params.set("clientId", tenantId);
  params.set("recordType", type);
  params.set("recordId", id);
  return `/partners/clients?${params.toString()}`;
}

function recordUrlForPortal(
  portal: RecordPortal,
  type: CommandRecordType,
  id: string,
  tenantId: string | undefined,
): string {
  switch (portal) {
    case "staff":
      return staffPortalUrl(type, id, tenantId);
    case "partner":
      return partnerPortalUrl(type, id, tenantId);
    case "customer":
    default:
      return customerPortalUrl(type, id);
  }
}

export function registerCommandPaletteRoutes(app: Express) {
  /**
   * Tenant-scoped record search for the ⌘K palette.
   * - Server enforces orgProfileId via getSecureOrgProfileId.
   * - Returns at most `limit` matching records across the requested types.
   */
  app.get(
    "/api/search/records",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = searchQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid query", details: parsed.error.flatten() });
      }

      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      // Enforce role-based access using the canonical Halogate role names
      // (see client/src/hooks/use-auth.ts):
      //   - customer:       admin | compliance_officer | auditor | viewer
      //   - platform staff: halogate_admin | halogate_support
      //   - reseller:       reseller
      const reqUser = req.user as
        | { id?: string; role?: string; claims?: { sub?: string; role?: string } }
        | undefined;
      const role = reqUser?.role ?? reqUser?.claims?.role;
      const userIdForLookup = reqUser?.id ?? reqUser?.claims?.sub;
      const CUSTOMER_ROLES = new Set(["admin", "compliance_officer", "auditor", "viewer"]);
      const STAFF_ROLES = new Set(["halogate_admin", "halogate_support"]);

      // Resolve the orgProfileId scope for this search.
      //   - Customers: locked to their own tenant (orgIds = [theirOrg]).
      //   - Platform staff: unrestricted across all tenants (orgIds = undefined
      //     so the SQL skips the tenant predicate entirely). Org names are
      //     fetched once and joined in JS for subtitle attribution only.
      //   - Resellers: limited to the tenants linked to their partner record.
      // `orgIds === undefined` means "no tenant filter" inside the search SQL;
      // `orgIds === []` means "no tenants visible" and short-circuits.
      let scopedOrgIds: string[] | undefined;
      let isCrossTenant = false;
      const orgNameById = new Map<string, string>();

      // Portal each result URL should target. Derived from the caller's role
      // so staff land on admin/oversight surfaces and partners land on the
      // managed-client surface — never on the customer portal.
      let recordPortal: RecordPortal = "customer";

      if (role && CUSTOMER_ROLES.has(role)) {
        scopedOrgIds = [orgProfileId];
        recordPortal = "customer";
      } else if (role && STAFF_ROLES.has(role)) {
        // Staff search the entire fleet via a single SQL query per record
        // type (no per-tenant fan-out). Org name lookup is best-effort and
        // failures must not break the palette.
        scopedOrgIds = undefined;
        isCrossTenant = true;
        try {
          const allOrgs = await storage.getOrgProfiles();
          for (const o of allOrgs) orgNameById.set(o.id, o.name);
        } catch {
          // continue without subtitle attribution
        }
        recordPortal = "staff";
      } else if (role === "reseller" && userIdForLookup) {
        const partner = await storage.getResellerPartnerByUserId(userIdForLookup);
        if (partner) {
          const allOrgs = await storage.getOrgProfiles();
          const managed = allOrgs.filter((o) => o.resellerPartnerId === partner.id);
          scopedOrgIds = managed.map((o) => o.id);
          isCrossTenant = managed.length > 1;
          for (const o of managed) orgNameById.set(o.id, o.name);
        } else {
          scopedOrgIds = [];
        }
        recordPortal = "partner";
      } else {
        return res.json({ results: [] });
      }

      if (scopedOrgIds !== undefined && scopedOrgIds.length === 0) {
        return res.json({ results: [] });
      }

      const { q, portal, limit = 12 } = parsed.data;

      // Records search is uniform across portals — staff and partner portals
      // surface records from every tenant they may access. The `portal` hint
      // is preserved for audit/UX context only.
      void portal;
      const wantTypes: CommandRecordType[] = [...RECORD_TYPES];
      const perTypeCap = Math.max(2, Math.ceil(limit / Math.max(1, wantTypes.length)));

      // Tenant attribution is returned as structured fields (tenantId /
      // tenantName) so the client can render a dedicated chip and/or group
      // results by customer instead of cramming the tenant name into the
      // subtitle string. We only stamp tenant fields when the caller can
      // actually see more than one tenant — single-tenant customers don't
      // need the noise. Records without an orgProfileId (legacy/global rows)
      // are returned without tenant attribution.
      const tenantFields = (orgId: string | null) =>
        isCrossTenant && orgId
          ? { tenantId: orgId, tenantName: orgNameById.get(orgId) }
          : {};

      const searchOpts = { needle: q, limit: perTypeCap, orgIds: scopedOrgIds };

      // One SQL query per record type, in parallel. Failures of one record
      // type cannot break the palette for the others.
      const [policyRes, dsarRes, vendorRes, incidentRes, controlRes] =
        await Promise.allSettled([
          searchPoliciesForPalette(searchOpts),
          searchDsarRequestsForPalette(searchOpts),
          searchVendorsForPalette(searchOpts),
          searchIncidentsForPalette(searchOpts),
          searchPrivacyControlsForPalette(searchOpts),
        ]);

      const results: CommandRecord[] = [];

      if (policyRes.status === "fulfilled") {
        for (const r of policyRes.value) {
          results.push({
            id: r.id,
            type: "policy",
            title: r.title,
            subtitle: r.type ? `Policy · ${r.type}` : "Policy",
            url: recordUrlForPortal(recordPortal, "policy", r.id, r.orgProfileId ?? undefined),
            status: r.status ?? undefined,
            ...tenantFields(r.orgProfileId),
          });
        }
      }
      if (dsarRes.status === "fulfilled") {
        for (const r of dsarRes.value) {
          results.push({
            id: r.id,
            type: "dsar",
            title: `${r.ticketNumber} · ${r.requesterName}`,
            subtitle: `DSAR · ${r.type}`,
            url: recordUrlForPortal(recordPortal, "dsar", r.id, r.orgProfileId ?? undefined),
            status: r.status ?? undefined,
            ...tenantFields(r.orgProfileId),
          });
        }
      }
      if (vendorRes.status === "fulfilled") {
        for (const r of vendorRes.value) {
          results.push({
            id: r.id,
            type: "vendor",
            title: r.name,
            subtitle: `Vendor · ${r.vendorType}`,
            url: recordUrlForPortal(recordPortal, "vendor", r.id, r.orgProfileId ?? undefined),
            ...tenantFields(r.orgProfileId),
          });
        }
      }
      if (incidentRes.status === "fulfilled") {
        for (const r of incidentRes.value) {
          results.push({
            id: r.id,
            type: "incident",
            title: r.title,
            subtitle: `Incident · ${r.severity ?? "info"}`,
            url: recordUrlForPortal(recordPortal, "incident", r.id, r.orgProfileId ?? undefined),
            status: r.status ?? undefined,
            ...tenantFields(r.orgProfileId),
          });
        }
      }
      if (controlRes.status === "fulfilled") {
        for (const r of controlRes.value) {
          results.push({
            id: r.id,
            type: "control",
            title: `${r.controlId} · ${r.title}`,
            subtitle: `Control · ${r.domain}`,
            url: recordUrlForPortal(recordPortal, "control", r.id, r.orgProfileId ?? undefined),
            status: r.status ?? undefined,
            ...tenantFields(r.orgProfileId),
          });
        }
      }

      // Stable ordering: when cross-tenant, tenant name first (so the client
      // can render contiguous per-tenant groups without an O(n²) regroup),
      // otherwise type then title.
      const ordered = results
        .sort((a, b) => {
          if (isCrossTenant) {
            const an = a.tenantName ?? "";
            const bn = b.tenantName ?? "";
            if (an !== bn) return an.localeCompare(bn);
          }
          if (a.type !== b.type) return RECORD_TYPES.indexOf(a.type) - RECORD_TYPES.indexOf(b.type);
          return a.title.localeCompare(b.title);
        })
        .slice(0, limit);

      res.json({ results: ordered });
    }),
  );

  /**
   * Audit endpoint for command-palette invocations. Stamped with
   * `details.source = "command_palette"` so audit consumers can filter.
   */
  app.post(
    "/api/audit/command-action",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = auditBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
      }

      const orgProfileId = getSecureOrgProfileId(req);
      const reqUser = req.user as
        | { id?: string; claims?: { sub?: string } }
        | undefined;
      const userId: string | undefined = reqUser?.id ?? reqUser?.claims?.sub;

      const entry = {
        action: `command.${parsed.data.actionId}`,
        resourceType: parsed.data.recordType ?? "command_palette",
        resourceId: parsed.data.recordId,
        resourceName: parsed.data.actionLabel,
        userId,
        orgProfileId,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"]?.toString(),
        details: {
          source: "command_palette",
          kind: parsed.data.kind,
          navigateTo: parsed.data.navigateTo,
          invokePath: parsed.data.invokePath,
          portal: parsed.data.portal,
          status: parsed.data.status,
          error: parsed.data.error,
        },
      };

      // Failed invocations persist at warning severity so they stand out in
      // the audit feed; everything else is info.
      if (parsed.data.status === "failed") {
        auditLogger.warn("command_palette", entry);
      } else {
        auditLogger.log("command_palette", entry);
      }

      res.json({ ok: true });
    }),
  );
}
