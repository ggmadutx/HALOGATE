import { db } from "../db";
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
    let query = db.select().from(reports)
      .where(eq(reports.orgProfileId, orgProfileId))
      .orderBy(desc(reports.createdAt));
    if (limit) query = query.limit(limit) as any;
    if (offset) query = query.offset(offset) as any;
    return query;
  }
  logger.debug('[Security] getReports() called without orgProfileId - should only be used by platform admins');
  let query = db.select().from(reports).orderBy(desc(reports.createdAt));
  if (limit) query = query.limit(limit) as any;
  if (offset) query = query.offset(offset) as any;
  return query;
}

export async function getReport(id: number): Promise<Report | undefined> {
  const [report] = await db.select().from(reports).where(eq(reports.id, id));
  return report;
}

export async function createReport(data: InsertReport): Promise<Report> {
  const [created] = await db.insert(reports).values(data).returning();
  return created;
}

export async function updateReport(id: number, data: Partial<InsertReport>): Promise<Report | undefined> {
  const [updated] = await db.update(reports).set({ ...data, updatedAt: new Date() }).where(eq(reports.id, id)).returning();
  return updated;
}

export async function deleteReport(id: number): Promise<void> {
  await db.delete(reports).where(eq(reports.id, id));
}

export async function getScheduledReports(orgProfileId?: string): Promise<ScheduledReport[]> {
  if (orgProfileId) {
    return db.select().from(scheduledReports)
      .where(eq(scheduledReports.orgProfileId, orgProfileId))
      .orderBy(desc(scheduledReports.createdAt));
  }
  logger.debug('[Security] getScheduledReports() called without orgProfileId - should only be used by platform admins');
  return db.select().from(scheduledReports).orderBy(desc(scheduledReports.createdAt));
}

export async function getScheduledReport(id: number): Promise<ScheduledReport | undefined> {
  const [report] = await db.select().from(scheduledReports).where(eq(scheduledReports.id, id));
  return report;
}

export async function createScheduledReport(report: InsertScheduledReport): Promise<ScheduledReport> {
  const [created] = await db.insert(scheduledReports).values(report).returning();
  return created;
}

export async function updateScheduledReport(id: number, data: Partial<ScheduledReport>): Promise<ScheduledReport | undefined> {
  const [updated] = await db.update(scheduledReports).set({ ...data, updatedAt: new Date() }).where(eq(scheduledReports.id, id)).returning();
  return updated;
}

export async function deleteScheduledReport(id: number): Promise<void> {
  await db.delete(scheduledReports).where(eq(scheduledReports.id, id));
}

export async function getReportRunHistory(scheduledReportId: number, orgProfileId?: string): Promise<ReportRunHistory[]> {
  if (orgProfileId) {
    return db.select().from(reportRunHistory)
      .where(and(
        eq(reportRunHistory.scheduledReportId, scheduledReportId),
        eq(reportRunHistory.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(reportRunHistory.startedAt));
  }
  logger.debug('[Security] getReportRunHistory() called without orgProfileId - should only be used by platform admins');
  return db.select().from(reportRunHistory)
    .where(eq(reportRunHistory.scheduledReportId, scheduledReportId))
    .orderBy(desc(reportRunHistory.startedAt));
}

export async function createReportRunHistory(run: InsertReportRunHistory): Promise<ReportRunHistory> {
  const [created] = await db.insert(reportRunHistory).values(run).returning();
  return created;
}

export async function updateReportRunHistory(id: number, data: Partial<ReportRunHistory>): Promise<ReportRunHistory | undefined> {
  const [updated] = await db.update(reportRunHistory).set(data).where(eq(reportRunHistory.id, id)).returning();
  return updated;
}

export async function getSovereignReport(id: number): Promise<SovereignReport | undefined> {
  const [report] = await db.select().from(sovereignReports).where(eq(sovereignReports.id, id));
  return report;
}

export async function getSovereignReportsByOrganization(organizationId: number): Promise<SovereignReport[]> {
  // FIXME: param type is number but schema column org_profile_id is varchar.
  // Coordinated number→string migration required across IStorage + callers.
  // NOTE: This is a duplicate of regulatoryStorage.ts:1368 — consolidate.
  return db.select().from(sovereignReports).where(eq(sovereignReports.orgProfileId, organizationId as any)).orderBy(desc(sovereignReports.createdAt));
}

export async function getSovereignReportsByType(reportType: string): Promise<SovereignReport[]> {
  return db.select().from(sovereignReports).where(eq(sovereignReports.reportType, reportType)).orderBy(desc(sovereignReports.createdAt));
}

export async function createSovereignReport(data: InsertSovereignReport): Promise<SovereignReport> {
  const [created] = await db.insert(sovereignReports).values(data).returning();
  return created;
}

export async function updateSovereignReport(id: number, data: Partial<SovereignReport>): Promise<SovereignReport> {
  const [updated] = await db.update(sovereignReports).set({ ...data, updatedAt: new Date() }).where(eq(sovereignReports.id, id)).returning();
  return updated;
}

export async function getReportSignature(id: number): Promise<ReportSignature | undefined> {
  const [signature] = await db.select().from(reportSignatures).where(eq(reportSignatures.id, id));
  return signature;
}

export async function getReportSignaturesByReport(reportId: number, organizationId?: number): Promise<ReportSignature[]> {
  // NOTE: report_signatures has NO organizationId column — tenant scoping
  // requires JOIN through sovereign_reports.org_profile_id. This is a
  // duplicate of the canonical implementation in
  // server/storage/regulatoryStorage.ts:1398; the storage.ts singleton wires
  // up the regulatoryStorage version. This shim is kept for any direct
  // importers but uses the same JOIN pattern.
  if (organizationId) {
    return db.select({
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
  return db.select().from(reportSignatures)
    .where(eq(reportSignatures.reportId, reportId))
    .orderBy(desc(reportSignatures.signedAt));
}

export async function createReportSignature(data: InsertReportSignature): Promise<ReportSignature> {
  const [created] = await db.insert(reportSignatures).values(data).returning();
  return created;
}

export async function getSovereignReportAuditLog(reportId: number): Promise<SovereignReportAuditLog[]> {
  return db.select().from(sovereignReportAuditLog).where(eq(sovereignReportAuditLog.reportId, reportId)).orderBy(desc(sovereignReportAuditLog.timestamp));
}

export async function createSovereignReportAuditLog(data: InsertSovereignReportAuditLog): Promise<SovereignReportAuditLog> {
  const [created] = await db.insert(sovereignReportAuditLog).values(data).returning();
  return created;
}

export async function getCarfReports(organizationId: string): Promise<CarfReport[]> {
  return db.select().from(carfReports).where(eq(carfReports.orgProfileId, organizationId)).orderBy(desc(carfReports.createdAt));
}

export async function getCarfReport(id: string): Promise<CarfReport | undefined> {
  const [report] = await db.select().from(carfReports).where(eq(carfReports.id, id));
  return report;
}

export async function createCarfReport(data: InsertCarfReport): Promise<CarfReport> {
  const [created] = await db.insert(carfReports).values(data).returning();
  return created;
}

export async function updateCarfReport(id: string, data: Partial<CarfReport>): Promise<CarfReport | undefined> {
  const [updated] = await db.update(carfReports).set({ ...data, updatedAt: new Date() }).where(eq(carfReports.id, id)).returning();
  return updated;
}

export async function getCarfTransactions(reportId: string): Promise<CarfTransaction[]> {
  return db.select().from(carfTransactions).where(eq(carfTransactions.reportId, reportId)).orderBy(desc(carfTransactions.transactionDate));
}

export async function createCarfTransaction(data: InsertCarfTransaction): Promise<CarfTransaction> {
  const [created] = await db.insert(carfTransactions).values(data).returning();
  return created;
}

export async function createCarfTransactions(data: InsertCarfTransaction[]): Promise<CarfTransaction[]> {
  if (data.length === 0) return [];
  const created = await db.insert(carfTransactions).values(data).returning();
  return created;
}

export async function deleteCarfTransactionsByReport(reportId: string): Promise<void> {
  await db.delete(carfTransactions).where(eq(carfTransactions.reportId, reportId));
}

export async function getCarfTaxObligations(reportId: string): Promise<CarfTaxObligation[]> {
  return db.select().from(carfTaxObligations).where(eq(carfTaxObligations.reportId, reportId)).orderBy(carfTaxObligations.jurisdiction);
}

export async function createCarfTaxObligation(data: InsertCarfTaxObligation): Promise<CarfTaxObligation> {
  const [created] = await db.insert(carfTaxObligations).values(data).returning();
  return created;
}

export async function createCarfTaxObligations(data: InsertCarfTaxObligation[]): Promise<CarfTaxObligation[]> {
  if (data.length === 0) return [];
  const created = await db.insert(carfTaxObligations).values(data).returning();
  return created;
}

export async function deleteCarfTaxObligationsByReport(reportId: string): Promise<void> {
  await db.delete(carfTaxObligations).where(eq(carfTaxObligations.reportId, reportId));
}

export async function getCarfReportableUsers(reportId: string): Promise<CarfReportableUser[]> {
  return db.select().from(carfReportableUsers).where(eq(carfReportableUsers.reportId, reportId)).orderBy(carfReportableUsers.lastName);
}

export async function getCarfReportableUser(id: string): Promise<CarfReportableUser | undefined> {
  const [user] = await db.select().from(carfReportableUsers).where(eq(carfReportableUsers.id, id));
  return user;
}

export async function createCarfReportableUser(data: InsertCarfReportableUser): Promise<CarfReportableUser> {
  const [created] = await db.insert(carfReportableUsers).values(data).returning();
  return created;
}

export async function createCarfReportableUsers(data: InsertCarfReportableUser[]): Promise<CarfReportableUser[]> {
  if (data.length === 0) return [];
  const created = await db.insert(carfReportableUsers).values(data).returning();
  return created;
}

export async function updateCarfReportableUser(id: string, data: Partial<CarfReportableUser>): Promise<CarfReportableUser | undefined> {
  const [updated] = await db.update(carfReportableUsers).set({ ...data, updatedAt: new Date() }).where(eq(carfReportableUsers.id, id)).returning();
  return updated;
}

export async function deleteCarfReportableUsersByReport(reportId: string): Promise<void> {
  await db.delete(carfReportableUsers).where(eq(carfReportableUsers.reportId, reportId));
}
