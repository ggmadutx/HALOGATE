import { db } from "../db";
import { sql, eq, inArray, and } from "drizzle-orm";
import { logger } from "../logger";
import { auditLogger } from "../logging/auditLogger";
import {
  vulnerabilities,
  cisaKevCatalog,
  kevTransitionEvents,
} from "../../shared/schema/enterprise-platform";
import fetch from "node-fetch";

export interface CisaKevFeed {
  title: string;
  catalogVersion: string;
  dateReleased: string;
  count: number;
  vulnerabilities: Array<{
    cveID: string;
    vendorProject: string;
    product: string;
    vulnerabilityName: string;
    dateAdded: string; // YYYY-MM-DD
    shortDescription: string;
    requiredAction: string;
    dueDate: string; // YYYY-MM-DD
    knownRansomwareCampaignUse: string; // "Known" or "Unknown"
    notes: string;
  }>;
}

export class CisaKevSyncService {
  private static instance: CisaKevSyncService;

  private constructor() {}

  public static getInstance(): CisaKevSyncService {
    if (!CisaKevSyncService.instance) {
      CisaKevSyncService.instance = new CisaKevSyncService();
    }
    return CisaKevSyncService.instance;
  }

  /**
   * Syncs the CISA KEV catalog globally and updates any matching vulnerabilities
   * to reflect their KEV escalation.
   */
  public async syncBatch(): Promise<void> {
    logger.info("[CisaKevSyncService] Starting KEV catalog synchronization...");
    try {
      const response = await fetch(
        "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch CISA KEV JSON: ${response.status} ${response.statusText}`);
      }

      const feed = (await response.json()) as CisaKevFeed;
      logger.info(
        `[CisaKevSyncService] Fetched ${feed.count} KEV entries. Catalog Version: ${feed.catalogVersion}`,
      );

      const newCvesSynced: string[] = [];

      // 1. Maintain local CISA KEV Catalog (Decoupled SQL storage)
      for (const vuln of feed.vulnerabilities) {
        try {
          const isRansomware = vuln.knownRansomwareCampaignUse === "Known";
          await db
            .insert(cisaKevCatalog)
            .values({
              cveId: vuln.cveID,
              vendorProject: vuln.vendorProject,
              product: vuln.product,
              vulnerabilityName: vuln.vulnerabilityName,
              dateAdded: new Date(vuln.dateAdded),
              shortDescription: vuln.shortDescription,
              requiredAction: vuln.requiredAction,
              dueDate: new Date(vuln.dueDate),
              knownRansomwareUse: isRansomware,
              notes: vuln.notes,
              syncedAt: new Date(),
            })
            .onConflictDoUpdate({
              target: cisaKevCatalog.cveId,
              set: {
                requiredAction: vuln.requiredAction,
                dueDate: new Date(vuln.dueDate),
                knownRansomwareUse: isRansomware,
                notes: vuln.notes,
                syncedAt: new Date(),
              },
            });
          newCvesSynced.push(vuln.cveID);
        } catch (err) {
          logger.warn(
            `[CisaKevSyncService] Failed to upsert ${vuln.cveID}: ${(err as Error).message}`,
          );
        }
      }

      if (newCvesSynced.length === 0) {
        logger.info("[CisaKevSyncService] No KEV entries processed. Exiting cross-reference.");
        return;
      }

      // 2. Cross-reference against local vulnerabilities
      logger.info(
        "[CisaKevSyncService] Cross-referencing KEV against active vulnerability findings...",
      );

      const overlappingVulnsResult = await db.execute(sql`
        SELECT v.id, v.cve, v.org_profile_id, k.date_added as "kev_listed_date", k.due_date as "kev_due_date"
        FROM vulnerabilities v
        JOIN cisa_kev_catalog k ON v.cve = k.cve_id
        WHERE v.exploited_in_wild = false
      `);

      const overlaps = Array.isArray(overlappingVulnsResult)
        ? overlappingVulnsResult
        : (overlappingVulnsResult as any).rows || [];

      if (overlaps.length === 0) {
        logger.info("[CisaKevSyncService] No new KEV escalations found in active vulnerabilities.");
        return;
      }

      logger.info(
        `[CisaKevSyncService] Found ${overlaps.length} vulnerabilities requiring KEV escalation.`,
      );

      // 3. Process the overlaps
      for (const overlap of overlaps) {
        const vulnId = overlap.id as string;
        const cve = overlap.cve as string;
        const orgId = overlap.org_profile_id as string;
        const kevListedDate = new Date(overlap.kev_listed_date);
        const kevDueDate = new Date(overlap.kev_due_date);

        try {
          // Update the vulnerability
          await db
            .update(vulnerabilities)
            .set({
              exploitedInWild: true,
              kevListedDate,
              kevDueDate,
              updatedAt: new Date(),
            })
            .where(eq(vulnerabilities.id, vulnId));

          // Log the transition event
          await db.insert(kevTransitionEvents).values({
            orgProfileId: orgId,
            vulnerabilityId: vulnId,
            cveId: cve,
            transitionType: "added_to_kev",
          });

          // Emit alert / audit log natively
          await auditLogger.log(
            orgId,
            "SYSTEM",
            "KEV_ESCALATION",
            "Vulnerability Escalated to KEV",
            {
              action: `Vulnerability with CVE ${cve} detected on CISA KEV catalog. Escalating.`,
              details: {
                vulnerabilityId: vulnId,
                cve,
                kevListedDate,
                action: "added_to_kev",
                impact: "Critical risk transition. Immediate remediation advised.",
              },
              ipAddress: "127.0.0.1",
            },
          );

          logger.info(`[CisaKevSyncService] Escalated vuln ${vulnId} (${cve}) for org ${orgId}.`);
        } catch (err) {
          logger.error(
            `[CisaKevSyncService] Failed to escalate vuln ${vulnId}: ${(err as Error).message}`,
          );
        }
      }

      logger.info("[CisaKevSyncService] KEV synchronization complete.");
    } catch (error) {
      logger.error("[CisaKevSyncService] Critical failure during syncBatch:", error);
      throw error;
    }
  }

  /**
   * Checks a specific CVE against the local KEV catalog.
   */
  public async checkVuln(cve: string): Promise<any | null> {
    if (!cve) return null;
    try {
      const [match] = await db.select().from(cisaKevCatalog).where(eq(cisaKevCatalog.cveId, cve));
      return match || null;
    } catch (error) {
      logger.error(`[CisaKevSyncService] Failed to check CVE ${cve}: ${(error as Error).message}`);
      return null;
    }
  }
}

export const cisaKevSyncService = CisaKevSyncService.getInstance();
