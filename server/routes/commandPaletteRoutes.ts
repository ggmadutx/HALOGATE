import type { Express, Request, Response } from "express";
import { z } from "zod";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { storage } from "../storage";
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

function matches(haystack: string | null | undefined, needle: string): boolean {
  return !!haystack && haystack.toLowerCase().includes(needle);
}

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

      // Resolve the set of orgProfileIds the caller is allowed to search in,
      // along with display names so cross-tenant results remain attributable.
      // - Customers can only search their own tenant.
      // - Platform staff can search across every tenant.
      // - Resellers can search every tenant linked to their partner record.
      let orgIdsToSearch: string[] = [];
      const orgNameById = new Map<string, string>();

      if (role && CUSTOMER_ROLES.has(role)) {
        orgIdsToSearch = [orgProfileId];
      } else if (role && STAFF_ROLES.has(role)) {
        const allOrgs = await storage.getOrgProfiles();
        // Cap to keep palette responses snappy on very large fleets.
        const capped = allOrgs.slice(0, 200);
        orgIdsToSearch = capped.map((o) => o.id);
        for (const o of capped) orgNameById.set(o.id, o.name);
      } else if (role === "reseller" && userIdForLookup) {
        const partner = await storage.getResellerPartnerByUserId(userIdForLookup);
        if (partner) {
          const allOrgs = await storage.getOrgProfiles();
          const managed = allOrgs.filter((o) => o.resellerPartnerId === partner.id);
          orgIdsToSearch = managed.map((o) => o.id);
          for (const o of managed) orgNameById.set(o.id, o.name);
        }
      } else {
        return res.json({ results: [] });
      }

      if (orgIdsToSearch.length === 0) {
        return res.json({ results: [] });
      }

      const { q, portal, limit = 12 } = parsed.data;
      const needle = q.toLowerCase();

      // Records search is uniform across portals — staff and partner portals
      // surface records from every tenant they may access. The `portal` hint
      // is preserved for audit/UX context only.
      void portal;
      const wantTypes: CommandRecordType[] = [...RECORD_TYPES];

      const results: CommandRecord[] = [];
      const perTypeCap = Math.max(2, Math.ceil(limit / Math.max(1, wantTypes.length)));
      const isCrossTenant = orgIdsToSearch.length > 1;

      // Tenant attribution is returned as structured fields (tenantId /
      // tenantName) so the client can render a dedicated chip and/or group
      // results by customer instead of cramming the tenant name into the
      // subtitle string. We only stamp tenant fields when the caller can
      // actually see more than one tenant — single-tenant customers don't
      // need the noise.
      const tenantFields = (orgId: string) =>
        isCrossTenant
          ? { tenantId: orgId, tenantName: orgNameById.get(orgId) }
          : {};

      // Run lookups in parallel across (type × org); per-type/per-org failures
      // are absorbed by Promise.allSettled below so one bad tenant cannot
      // break the palette for staff/partners.
      const tasks: Promise<void>[] = [];
      for (const orgId of orgIdsToSearch) {
        for (const type of wantTypes) {
          tasks.push(searchOrgForType(type, orgId));
        }
      }

      async function searchOrgForType(type: CommandRecordType, orgId: string) {
        switch (type) {
            case "policy": {
              const rows = await storage.getPolicies(orgId);
              for (const r of rows) {
                if (
                  matches(r.title, needle) ||
                  matches(r.type, needle) ||
                  matches(r.description, needle)
                ) {
                  results.push({
                    id: r.id,
                    type,
                    title: r.title,
                    subtitle: r.type ? `Policy · ${r.type}` : "Policy",
                    url: customerPortalUrl(type, r.id),
                    status: r.status ?? undefined,
                    ...tenantFields(orgId),
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "dsar": {
              const rows = await storage.getDsarRequests(orgId);
              for (const r of rows) {
                if (
                  matches(r.ticketNumber, needle) ||
                  matches(r.requesterName, needle) ||
                  matches(r.requesterEmail, needle) ||
                  matches(r.description, needle)
                ) {
                  results.push({
                    id: r.id,
                    type,
                    title: `${r.ticketNumber} · ${r.requesterName}`,
                    subtitle: `DSAR · ${r.type}`,
                    url: customerPortalUrl(type, r.id),
                    status: r.status ?? undefined,
                    ...tenantFields(orgId),
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "vendor": {
              const rows = await storage.getVendors(orgId);
              for (const r of rows) {
                if (
                  matches(r.name, needle) ||
                  matches(r.description, needle) ||
                  matches(r.vendorType, needle)
                ) {
                  results.push({
                    id: r.id,
                    type,
                    title: r.name,
                    subtitle: `Vendor · ${r.vendorType}`,
                    url: customerPortalUrl(type, r.id),
                    ...tenantFields(orgId),
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "incident": {
              const rows = await storage.getIncidents(orgId);
              for (const r of rows) {
                if (matches(r.title, needle) || matches(r.description, needle)) {
                  results.push({
                    id: r.id,
                    type,
                    title: r.title,
                    subtitle: `Incident · ${r.severity ?? "info"}`,
                    url: customerPortalUrl(type, r.id),
                    status: r.status ?? undefined,
                    ...tenantFields(orgId),
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "control": {
              const rows = await storage.getPrivacyControls(orgId);
              for (const r of rows) {
                if (
                  matches(r.title, needle) ||
                  matches(r.controlId, needle) ||
                  matches(r.description, needle)
                ) {
                  results.push({
                    id: r.id,
                    type,
                    title: `${r.controlId} · ${r.title}`,
                    subtitle: `Control · ${r.domain}`,
                    url: customerPortalUrl(type, r.id),
                    status: r.status ?? undefined,
                    ...tenantFields(orgId),
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
        }
      }

      await Promise.allSettled(tasks);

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
