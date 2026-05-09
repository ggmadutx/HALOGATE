import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  reports,
  scheduledReports,
  reportRunHistory,
  sovereignReports,
  reportSignatures,
  sovereignReportAuditLog,
  carfReports,
  carfTransactions,
  carfTaxObligations,
  carfReportableUsers,
  type Report,
  type InsertReport,
  type ScheduledReport,
  type InsertScheduledReport,
  type ReportRunHistory,
  type InsertReportRunHistory,
  type SovereignReport,
  type InsertSovereignReport,
  type ReportSignature,
  type InsertReportSignature,
  type SovereignReportAuditLog,
  type InsertSovereignReportAuditLog,
  type CarfReport,
  type InsertCarfReport,
  type CarfTransaction,
  type InsertCarfTransaction,
  type CarfTaxObligation,
  type InsertCarfTaxObligation,
  type CarfReportableUser,
  type InsertCarfReportableUser,
} from "@shared/schema";

export async function getReports(orgProfileId?: string, limit?: number, offset?: number): Promise<Report[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        let query = tx.select().from(reports)
          .where(eq(reports.orgProfileId, orgProfileId))
          .orderBy(desc(reports.createdAt));
        if (limit) query = query.limit(limit) as any;
        if (offset) query = query.offset(offset) as any;
        return await query;
      }
      logger.debug('[Security] getReports() called without orgProfileId - should only be used by platform admins');
      let query = tx.select().from(reports).orderBy(desc(reports.createdAt));
      if (limit) query = query.limit(limit) as any;
      if (offset) query = query.offset(offset) as any;
      return await query;
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        let query = tx.select().from(reports)
          .where(eq(reports.orgProfileId, orgProfileId))
          .orderBy(desc(reports.createdAt));
        if (limit) query = query.limit(limit) as any;
        if (offset) query = query.offset(offset) as any;
        return await query;
      }
      logger.debug('[Security] getReports() called without orgProfileId - should only be used by platform admins');
      let query = tx.select().from(reports).orderBy(desc(reports.createdAt));
      if (limit) query = query.limit(limit) as any;
      if (offset) query = query.offset(offset) as any;
      return await query;
    });
}

export async function getReport(id: number): Promise<Report | undefined> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.select().from(reports).where(eq(reports.id, id));
      return await report;
    });
}

export async function createReport(data: InsertReport): Promise<Report> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(reports).values(data).returning();
      return await created;
    });
}

export async function updateReport(id: number, data: Partial<InsertReport>): Promise<Report | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(reports).set({ ...data, updatedAt: new Date() }).where(eq(reports.id, id)).returning();
      return await updated;
    });
}

export async function deleteReport(id: number): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(reports).where(eq(reports.id, id));
    });
}

export async function getScheduledReports(orgProfileId?: string): Promise<ScheduledReport[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(scheduledReports)
          .where(eq(scheduledReports.orgProfileId, orgProfileId))
          .orderBy(desc(scheduledReports.createdAt));
      }
      logger.debug('[Security] getScheduledReports() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(scheduledReports).orderBy(desc(scheduledReports.createdAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(scheduledReports)
          .where(eq(scheduledReports.orgProfileId, orgProfileId))
          .orderBy(desc(scheduledReports.createdAt));
      }
      logger.debug('[Security] getScheduledReports() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(scheduledReports).orderBy(desc(scheduledReports.createdAt));
    });
}

export async function getScheduledReport(id: number): Promise<ScheduledReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.select().from(scheduledReports).where(eq(scheduledReports.id, id));
      return await report;
    });
}

export async function createScheduledReport(report: InsertScheduledReport): Promise<ScheduledReport> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(scheduledReports).values(report).returning();
      return await created;
    });
}

export async function updateScheduledReport(id: number, data: Partial<ScheduledReport>): Promise<ScheduledReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(scheduledReports).set({ ...data, updatedAt: new Date() }).where(eq(scheduledReports.id, id)).returning();
      return await updated;
    });
}

export async function deleteScheduledReport(id: number): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(scheduledReports).where(eq(scheduledReports.id, id));
    });
}

export async function getReportRunHistory(scheduledReportId: number, orgProfileId?: string): Promise<ReportRunHistory[]> {
    if (orgProfileId) {
      return await withTenantRLS(orgProfileId, async (tx) => {
        if (orgProfileId) {
        return await tx.select().from(reportRunHistory)
          .where(and(
            eq(reportRunHistory.scheduledReportId, scheduledReportId),
            eq(reportRunHistory.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(reportRunHistory.startedAt));
      }
      logger.debug('[Security] getReportRunHistory() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(reportRunHistory)
        .where(eq(reportRunHistory.scheduledReportId, scheduledReportId))
        .orderBy(desc(reportRunHistory.startedAt));
      });
    }
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return await tx.select().from(reportRunHistory)
          .where(and(
            eq(reportRunHistory.scheduledReportId, scheduledReportId),
            eq(reportRunHistory.orgProfileId, orgProfileId)
          ))
          .orderBy(desc(reportRunHistory.startedAt));
      }
      logger.debug('[Security] getReportRunHistory() called without orgProfileId - should only be used by platform admins');
      return await tx.select().from(reportRunHistory)
        .where(eq(reportRunHistory.scheduledReportId, scheduledReportId))
        .orderBy(desc(reportRunHistory.startedAt));
    });
}

export async function createReportRunHistory(run: InsertReportRunHistory): Promise<ReportRunHistory> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(reportRunHistory).values(run).returning();
      return await created;
    });
}

export async function updateReportRunHistory(id: number, data: Partial<ReportRunHistory>): Promise<ReportRunHistory | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(reportRunHistory).set(data).where(eq(reportRunHistory.id, id)).returning();
      return await updated;
    });
}

export async function getSovereignReport(id: number): Promise<SovereignReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.select().from(sovereignReports).where(eq(sovereignReports.id, id));
      return await report;
    });
}

export async function getSovereignReportsByOrganization(orgProfileId: string): Promise<SovereignReport[]> {
    return await withTenantRLS(orgProfileId, async (tx) => {
      // NOTE: This is a duplicate of regulatoryStorage.ts:1365 — consolidate.
      // The storage.ts singleton wires up the regulatoryStorage version.
      return await tx.select().from(sovereignReports)
        .where(eq(sovereignReports.orgProfileId, orgProfileId))
        .orderBy(desc(sovereignReports.createdAt));
    });
}

export async function getSovereignReportsByType(reportType: string): Promise<SovereignReport[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(sovereignReports).where(eq(sovereignReports.reportType, reportType)).orderBy(desc(sovereignReports.createdAt));
    });
}

export async function createSovereignReport(data: InsertSovereignReport): Promise<SovereignReport> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(sovereignReports).values(data).returning();
      return await created;
    });
}

export async function updateSovereignReport(id: number, data: Partial<SovereignReport>): Promise<SovereignReport> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(sovereignReports).set({ ...data, updatedAt: new Date() }).where(eq(sovereignReports.id, id)).returning();
      return await updated;
    });
}

export async function getReportSignature(id: number): Promise<ReportSignature | undefined> {
    return await withPlatformContext(async (tx) => {
      const [signature] = await tx.select().from(reportSignatures).where(eq(reportSignatures.id, id));
      return await signature;
    });
}

export async function getReportSignaturesByReport(reportId: number, organizationId?: number): Promise<ReportSignature[]> {
    return await withPlatformContext(async (tx) => {
      // NOTE: report_signatures has NO organizationId column — tenant scoping
      // requires JOIN through sovereign_reports.org_profile_id. This is a
      // duplicate of the canonical implementation in
      // server/storage/regulatoryStorage.ts:1398; the storage.ts singleton wires
      // up the regulatoryStorage version. This shim is kept for any direct
      // importers but uses the same JOIN pattern.
      if (organizationId) {
        return await tx.select({
          id: reportSignatures.id,
          reportId: reportSignatures.reportId,
          byokKeyId: reportSignatures.byokKeyId,
          documentHash: reportSignatures.documentHash,
          hashAlgorithm: reportSignatures.hashAlgorithm,
          signatureAlgorithm: reportSignatures.signatureAlgorithm,
          signatureValue: reportSignatures.signatureValue,
          signingKeyArn: reportSignatures.signingKeyArn,
          signedAt: reportSignatures.signedAt,
          signedBy: reportSignatures.signedBy,
          verificationStatus: reportSignatures.verificationStatus,
          lastVerifiedAt: reportSignatures.lastVerifiedAt,
          certificateChain: reportSignatures.certificateChain,
          timestampToken: reportSignatures.timestampToken,
          metadata: reportSignatures.metadata,
        })
          .from(reportSignatures)
          .innerJoin(sovereignReports, eq(reportSignatures.reportId, sovereignReports.id))
          .where(and(
            eq(reportSignatures.reportId, reportId),
            eq(sovereignReports.orgProfileId, organizationId as any)
          ))
          .orderBy(desc(reportSignatures.signedAt));
      }
      return await tx.select().from(reportSignatures)
        .where(eq(reportSignatures.reportId, reportId))
        .orderBy(desc(reportSignatures.signedAt));
    });
}

export async function createReportSignature(data: InsertReportSignature): Promise<ReportSignature> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(reportSignatures).values(data).returning();
      return await created;
    });
}

export async function getSovereignReportAuditLog(reportId: number): Promise<SovereignReportAuditLog[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(sovereignReportAuditLog).where(eq(sovereignReportAuditLog.reportId, reportId)).orderBy(desc(sovereignReportAuditLog.timestamp));
    });
}

export async function createSovereignReportAuditLog(data: InsertSovereignReportAuditLog): Promise<SovereignReportAuditLog> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(sovereignReportAuditLog).values(data).returning();
      return await created;
    });
}

export async function getCarfReports(organizationId: string): Promise<CarfReport[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(carfReports).where(eq(carfReports.orgProfileId, organizationId)).orderBy(desc(carfReports.createdAt));
    });
}

export async function getCarfReport(id: string): Promise<CarfReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [report] = await tx.select().from(carfReports).where(eq(carfReports.id, id));
      return await report;
    });
}

export async function createCarfReport(data: InsertCarfReport): Promise<CarfReport> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(carfReports).values(data).returning();
      return await created;
    });
}

export async function updateCarfReport(id: string, data: Partial<CarfReport>): Promise<CarfReport | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(carfReports).set({ ...data, updatedAt: new Date() }).where(eq(carfReports.id, id)).returning();
      return await updated;
    });
}

export async function getCarfTransactions(reportId: string): Promise<CarfTransaction[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(carfTransactions).where(eq(carfTransactions.reportId, reportId)).orderBy(desc(carfTransactions.transactionDate));
    });
}

export async function createCarfTransaction(data: InsertCarfTransaction): Promise<CarfTransaction> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(carfTransactions).values(data).returning();
      return await created;
    });
}

export async function createCarfTransactions(data: InsertCarfTransaction[]): Promise<CarfTransaction[]> {
    return await withPlatformContext(async (tx) => {
      if (data.length === 0) return await [];
      const created = await tx.insert(carfTransactions).values(data).returning();
      return await created;
    });
}

export async function deleteCarfTransactionsByReport(reportId: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(carfTransactions).where(eq(carfTransactions.reportId, reportId));
    });
}

export async function getCarfTaxObligations(reportId: string): Promise<CarfTaxObligation[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(carfTaxObligations).where(eq(carfTaxObligations.reportId, reportId)).orderBy(carfTaxObligations.jurisdiction);
    });
}

export async function createCarfTaxObligation(data: InsertCarfTaxObligation): Promise<CarfTaxObligation> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(carfTaxObligations).values(data).returning();
      return await created;
    });
}

export async function createCarfTaxObligations(data: InsertCarfTaxObligation[]): Promise<CarfTaxObligation[]> {
    return await withPlatformContext(async (tx) => {
      if (data.length === 0) return await [];
      const created = await tx.insert(carfTaxObligations).values(data).returning();
      return await created;
    });
}

export async function deleteCarfTaxObligationsByReport(reportId: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(carfTaxObligations).where(eq(carfTaxObligations.reportId, reportId));
    });
}

export async function getCarfReportableUsers(reportId: string): Promise<CarfReportableUser[]> {
    return await withPlatformContext(async (tx) => {
      return await tx.select().from(carfReportableUsers).where(eq(carfReportableUsers.reportId, reportId)).orderBy(carfReportableUsers.lastName);
    });
}

export async function getCarfReportableUser(id: string): Promise<CarfReportableUser | undefined> {
    return await withPlatformContext(async (tx) => {
      const [user] = await tx.select().from(carfReportableUsers).where(eq(carfReportableUsers.id, id));
      return await user;
    });
}

export async function createCarfReportableUser(data: InsertCarfReportableUser): Promise<CarfReportableUser> {
    return await withPlatformContext(async (tx) => {
      const [created] = await tx.insert(carfReportableUsers).values(data).returning();
      return await created;
    });
}

export async function createCarfReportableUsers(data: InsertCarfReportableUser[]): Promise<CarfReportableUser[]> {
    return await withPlatformContext(async (tx) => {
      if (data.length === 0) return await [];
      const created = await tx.insert(carfReportableUsers).values(data).returning();
      return await created;
    });
}

export async function updateCarfReportableUser(id: string, data: Partial<CarfReportableUser>): Promise<CarfReportableUser | undefined> {
    return await withPlatformContext(async (tx) => {
      const [updated] = await tx.update(carfReportableUsers).set({ ...data, updatedAt: new Date() }).where(eq(carfReportableUsers.id, id)).returning();
      return await updated;
    });
}

export async function deleteCarfReportableUsersByReport(reportId: string): Promise<void> {
    return await withPlatformContext(async (tx) => {
      await tx.delete(carfReportableUsers).where(eq(carfReportableUsers.reportId, reportId));
    });
}
