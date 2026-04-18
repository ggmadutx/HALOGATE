import { logger } from "../logger";
import { db } from "../db";
import { auditLogs } from "@shared/schema";
import crypto from "crypto";

interface AuditEntry {
  timestamp?: string;
  action?: string;
  resourceType?: string;
  resourceId?: string;
  resourceName?: string;
  userId?: string;
  userName?: string;
  orgProfileId?: number | string;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, unknown>;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  severity?: string;
  [key: string]: unknown;
}

class AuditLogger {
  private async generateIntegrityHash(entry: Record<string, unknown>): Promise<string> {
    const content = JSON.stringify(entry);
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  private async getPreviousHash(): Promise<string | null> {
    try {
      const result = await db.query.auditLogs.findFirst({
        orderBy: (auditLogs, { desc }) => [desc(auditLogs.createdAt)],
        columns: { integrityHash: true },
      });
      return result?.integrityHash || null;
    } catch (error) {
      logger.warn("Failed to fetch previous hash for audit log chain:", error);
      return null;
    }
  }

  private async persistToDatabase(entry: Record<string, unknown>, severity: string): Promise<void> {
    try {
      const integrityHash = await this.generateIntegrityHash(entry);
      const previousHash = await this.getPreviousHash();

      await db.insert(auditLogs).values({
        id: crypto.randomUUID(),
        action: (entry.action as string) || "unknown",
        resourceType: (entry.resourceType as string) || "unknown",
        resourceId: entry.resourceId as string | undefined,
        resourceName: entry.resourceName as string | undefined,
        userId: entry.userId as string | undefined,
        userName: entry.userName as string | undefined,
        orgProfileId: entry.orgProfileId as number | undefined,
        ipAddress: entry.ipAddress as string | undefined,
        userAgent: entry.userAgent as string | undefined,
        details: entry.details as Record<string, unknown> | undefined,
        beforeState: entry.beforeState as Record<string, unknown> | undefined,
        afterState: entry.afterState as Record<string, unknown> | undefined,
        integrityHash,
        previousHash: previousHash || undefined,
        severity: severity || "info",
      });
    } catch (error) {
      logger.warn("Failed to persist audit log to database:", error);
    }
  }

  log(category: string, entry: AuditEntry): void {
    const auditEntry = {
      ...entry,
      timestamp: entry.timestamp || new Date().toISOString(),
      category,
    };
    
    logger.info(`[Audit] ${category}`, auditEntry);
    
    this.persistToDatabase(auditEntry, "info").catch((error) => {
      logger.warn("Unhandled error persisting audit log:", error);
    });
  }

  warn(category: string, entry: AuditEntry): void {
    const auditEntry = {
      ...entry,
      timestamp: entry.timestamp || new Date().toISOString(),
      category,
    };
    
    logger.warn(`[Audit] ${category}`, auditEntry);
    
    this.persistToDatabase(auditEntry, "warning").catch((error) => {
      logger.warn("Unhandled error persisting audit log:", error);
    });
  }

  error(category: string, entry: AuditEntry): void {
    const auditEntry = {
      ...entry,
      timestamp: entry.timestamp || new Date().toISOString(),
      category,
    };
    
    logger.error(`[Audit] ${category}`, auditEntry);
    
    this.persistToDatabase(auditEntry, "error").catch((error) => {
      logger.warn("Unhandled error persisting audit log:", error);
    });
  }
}

export const auditLogger = new AuditLogger();
