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

      // Enforce role-based access: customer record search is only available
      // to users actually inside a customer org context. Platform staff and
      // resellers operate on a different data model and must not surface
      // tenant records via the palette regardless of the `portal` query arg.
      const user = (req as any).user;
      const role: string | undefined = user?.role ?? user?.claims?.role;
      const isCustomerScoped =
        role === "customer" ||
        role === "customer_admin" ||
        role === "customer_user" ||
        role === "user" ||
        // Fallback: if the request carries a real customer org context and the
        // user is not flagged as platform/reseller staff, treat as customer.
        (!!orgProfileId && role !== "platform_admin" && role !== "platform_staff" && role !== "reseller" && role !== "partner");

      if (!isCustomerScoped) {
        return res.json({ results: [] });
      }

      const { q, portal, limit = 12 } = parsed.data;
      const needle = q.toLowerCase();

      // Even if the client asks for an admin/partner portal, we never surface
      // customer records under that label.
      const wantTypes: CommandRecordType[] =
        portal === "admin" || portal === "partner" ? [] : [...RECORD_TYPES];

      const results: CommandRecord[] = [];
      const perTypeCap = Math.max(2, Math.ceil(limit / Math.max(1, wantTypes.length)));

      // Run lookups in parallel; tolerate per-type failures so palette stays usable.
      const tasks = wantTypes.map(async (type) => {
        try {
          switch (type) {
            case "policy": {
              const rows = await storage.getPolicies(orgProfileId);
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
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "dsar": {
              const rows = await storage.getDsarRequests(orgProfileId);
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
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "vendor": {
              const rows = await storage.getVendors(orgProfileId);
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
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "incident": {
              const rows = await storage.getIncidents(orgProfileId);
              for (const r of rows) {
                if (matches(r.title, needle) || matches(r.description, needle)) {
                  results.push({
                    id: r.id,
                    type,
                    title: r.title,
                    subtitle: `Incident · ${r.severity ?? "info"}`,
                    url: customerPortalUrl(type, r.id),
                    status: r.status ?? undefined,
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
            case "control": {
              const rows = await storage.getPrivacyControls(orgProfileId);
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
                  });
                  if (results.filter((x) => x.type === type).length >= perTypeCap) return;
                }
              }
              break;
            }
          }
        } catch (err) {
          // Don't let one type failure break the whole search.
          // (Already isolated via Promise.allSettled below.)
          throw err;
        }
      });

      await Promise.allSettled(tasks);

      // Stable ordering: type then title; cap to limit.
      const ordered = results
        .sort((a, b) => {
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
      const user = (req as any).user;
      const userId: string | undefined = user?.id ?? user?.claims?.sub;

      const entry = {
        action: `command.${parsed.data.actionId}`,
        resourceType: parsed.data.recordType ?? "command_palette",
        resourceId: parsed.data.recordId,
        resourceName: parsed.data.actionLabel,
        userId,
        // audit_logs.org_profile_id is a UUID string column even though the
        // typed interface says number; pass through as-is.
        orgProfileId: orgProfileId as unknown as number | undefined,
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
