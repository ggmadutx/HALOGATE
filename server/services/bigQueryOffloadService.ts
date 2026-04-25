import { db } from "../db";
import { orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export interface BigQueryLogEntry {
  org_profile_id: string;
  user_id?: string;
  user_name?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  resource_name?: string;
  details: string; // JSON string
  ip_address?: string;
  user_agent?: string;
  severity: string;
  integrity_hash: string;
  previous_hash?: string;
  timestamp: string;
}

async function getBigQueryClass() {
  try {
    const mod = await import("@google-cloud/bigquery");
    return mod.BigQuery;
  } catch {
    throw new Error(
      "BigQuery package not installed. Install @google-cloud/bigquery to use this feature.",
    );
  }
}

export class BigQueryOffloadService {
  private static clients: Map<string, any> = new Map();

  private static async getClient(projectId: string, location?: string): Promise<any> {
    const key = `${projectId}:${location || "US"}`;
    if (!this.clients.has(key)) {
      const BigQuery = await getBigQueryClass();
      this.clients.set(key, new BigQuery({ projectId, location }));
    }
    return this.clients.get(key)!;
  }

  /**
   * Streams a single audit log entry to BigQuery if enabled for the org
   */
  static async streamLog(orgProfileId: string, entry: any) {
    try {
      const [profile] = await db
        .select({
          bqEnabled: orgProfiles.bqEnabled,
          bqProjectId: orgProfiles.bqProjectId,
          bqDataset: orgProfiles.bqDataset,
          bqLocation: orgProfiles.bqLocation,
        })
        .from(orgProfiles)
        .where(eq(orgProfiles.id, orgProfileId))
        .limit(1);

      if (!profile?.bqEnabled || !profile.bqProjectId || !profile.bqDataset) {
        return; // Silent bypass if not configured
      }

      const bq = await this.getClient(profile.bqProjectId, profile.bqLocation || "US");
      const dataset = bq.dataset(profile.bqDataset);
      const table = dataset.table("audit_logs");

      const bqEntry: BigQueryLogEntry = {
        org_profile_id: String(orgProfileId),
        user_id: entry.userId || null,
        user_name: entry.userName || null,
        action: entry.action,
        resource_type: entry.resourceType,
        resource_id: entry.resourceId || null,
        resource_name: entry.resourceName || null,
        details: JSON.stringify(entry.details || {}),
        ip_address: entry.ipAddress || null,
        user_agent: entry.userAgent || null,
        severity: entry.severity || "info",
        integrity_hash: entry.integrityHash,
        previous_hash: entry.previousHash || null,
        timestamp: new Date().toISOString(),
      };

      await table.insert([bqEntry]);
      logger.info(
        `[BigQueryOffload] Successfully streamed log for org ${orgProfileId} to ${profile.bqProjectId}.${profile.bqDataset}.audit_logs`,
      );
    } catch (error: any) {
      logger.error(`[BigQueryOffload] Failed to stream log: ${error.message}`, {
        orgProfileId,
        error: error.stack,
      });
    }
  }

  /**
   * Initializes the BigQuery audit_logs table schema for an org
   */
  static async initTable(orgProfileId: string) {
    try {
      const [profile] = await db
        .select()
        .from(orgProfiles)
        .where(eq(orgProfiles.id, orgProfileId))
        .limit(1);

      if (!profile?.bqProjectId || !profile.bqDataset) {
        throw new Error("BigQuery not configured for this organization.");
      }

      const bq = await this.getClient(profile.bqProjectId, profile.bqLocation || "US");
      const dataset = bq.dataset(profile.bqDataset);

      const [exists] = await dataset.exists();
      if (!exists) {
        await dataset.create();
        logger.info(
          `[BigQueryOffload] Created dataset ${profile.bqDataset} in ${profile.bqProjectId}`,
        );
      }

      const table = dataset.table("audit_logs");
      const [tableExists] = await table.exists();

      if (!tableExists) {
        const schema = [
          { name: "org_profile_id", type: "STRING", mode: "REQUIRED" },
          { name: "user_id", type: "STRING" },
          { name: "user_name", type: "STRING" },
          { name: "action", type: "STRING", mode: "REQUIRED" },
          { name: "resource_type", type: "STRING", mode: "REQUIRED" },
          { name: "resource_id", type: "STRING" },
          { name: "resource_name", type: "STRING" },
          { name: "details", type: "JSON" },
          { name: "ip_address", type: "STRING" },
          { name: "user_agent", type: "STRING" },
          { name: "severity", type: "STRING" },
          { name: "integrity_hash", type: "STRING", mode: "REQUIRED" },
          { name: "previous_hash", type: "STRING" },
          { name: "timestamp", type: "TIMESTAMP", mode: "REQUIRED" },
        ];
        await table.create({ schema });
        logger.info(`[BigQueryOffload] Created audit_logs table in ${profile.bqDataset}`);
      }
    } catch (error: any) {
      logger.error(`[BigQueryOffload] Initialization failed: ${error.message}`);
      throw error;
    }
  }
}
