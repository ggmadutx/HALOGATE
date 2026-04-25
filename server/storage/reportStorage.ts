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

import { getTenantContext } from "../lib/asyncTenantContext";

export async function getReports(
  orgProfileId?: string,
  limit?: number,
  offset?: number,
): Promise<Report[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  let query = db
    .select()
    .from(reports)
    .where(eq(reports.orgProfileId, resolvedOrgId))
    .orderBy(desc(reports.createdAt));
  if (limit) query = query.limit(limit) as any;
  if (offset) query = query.offset(offset) as any;
  return query;
}

export async function getReport(id: number, orgProfileId?: string): Promise<Report | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(reports)
    .where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)));
  return report;
}

export async function createReport(orgProfileId: string, data: InsertReport): Promise<Report> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(reports)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateReport(
  id: number,
  orgProfileId: string,
  data: Partial<InsertReport>,
): Promise<Report | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(reports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteReport(id: number, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db.delete(reports).where(and(eq(reports.id, id), eq(reports.orgProfileId, resolvedOrgId)));
}

export async function getScheduledReports(orgProfileId?: string): Promise<ScheduledReport[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(scheduledReports)
    .where(eq(scheduledReports.orgProfileId, resolvedOrgId))
    .orderBy(desc(scheduledReports.createdAt));
}

export async function getScheduledReport(
  id: number,
  orgProfileId?: string,
): Promise<ScheduledReport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(scheduledReports)
    .where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgProfileId, resolvedOrgId)));
  return report;
}

export async function createScheduledReport(
  orgProfileId: string,
  report: InsertScheduledReport,
): Promise<ScheduledReport> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(scheduledReports)
    .values({ ...report, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateScheduledReport(
  id: number,
  orgProfileId: string,
  data: Partial<ScheduledReport>,
): Promise<ScheduledReport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(scheduledReports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function deleteScheduledReport(id: number, orgProfileId: string): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  await db
    .delete(scheduledReports)
    .where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgProfileId, resolvedOrgId)));
}

export async function getReportRunHistory(
  scheduledReportId: number,
  orgProfileId?: string,
): Promise<ReportRunHistory[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // We join with scheduledReports to ensure orgProfileId matching for the run history
  return db
    .select({
      id: reportRunHistory.id,
      scheduledReportId: reportRunHistory.scheduledReportId,
      status: reportRunHistory.status,
      fileUrl: reportRunHistory.fileUrl,
      recordCount: reportRunHistory.recordCount,
      errorMessage: reportRunHistory.errorMessage,
      startedAt: reportRunHistory.startedAt,
      completedAt: reportRunHistory.completedAt,
    })
    .from(reportRunHistory)
    .innerJoin(scheduledReports, eq(reportRunHistory.scheduledReportId, scheduledReports.id))
    .where(
      and(
        eq(reportRunHistory.scheduledReportId, scheduledReportId),
        eq(scheduledReports.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(reportRunHistory.startedAt));
}

export async function createReportRunHistory(
  orgProfileId: string,
  run: InsertReportRunHistory,
): Promise<ReportRunHistory> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify scheduled report ownership
  const [scheduledReport] = await db
    .select()
    .from(scheduledReports)
    .where(
      and(
        eq(scheduledReports.id, run.scheduledReportId),
        eq(scheduledReports.orgProfileId, resolvedOrgId),
      ),
    );
  if (!scheduledReport)
    throw new Error("Unauthorized to create run history for this scheduled report");

  const [created] = await db.insert(reportRunHistory).values(run).returning();
  return created;
}

export async function updateReportRunHistory(
  id: number,
  orgProfileId: string,
  data: Partial<ReportRunHistory>,
): Promise<ReportRunHistory | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [existing] = await db
    .select()
    .from(reportRunHistory)
    .innerJoin(scheduledReports, eq(reportRunHistory.scheduledReportId, scheduledReports.id))
    .where(and(eq(reportRunHistory.id, id), eq(scheduledReports.orgProfileId, resolvedOrgId)));

  if (!existing) return undefined;

  const [updated] = await db
    .update(reportRunHistory)
    .set(data)
    .where(eq(reportRunHistory.id, id))
    .returning();
  return updated;
}

// NOTE: getSovereignReport / getSovereignReportsByOrganization / getSovereignReportsByType /
// createSovereignReport / updateSovereignReport are intentionally defined ONLY in
// regulatoryStorage.ts because that version emits cross-portal Neural Bridge signals
// (SOVEREIGN_REPORT_CREATED, SOVEREIGN_REPORT_VALIDATED). Importing from here would
// silently drop those signals. Use the barrel export from regulatoryStorage.

// NOTE: report signature + audit log functions (getReportSignature,
// getReportSignaturesByReport, createReportSignature, getSovereignReportAuditLog,
// createSovereignReportAuditLog) are defined in regulatoryStorage.ts which
// emits the REPORT_SIGNATURE_CREATED Neural Bridge signal. Definitions removed
// here to eliminate barrel-export shadowing of the side-effect-bearing version.

export async function getCarfReports(orgProfileId?: string): Promise<CarfReport[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(carfReports)
    .where(eq(carfReports.orgProfileId, resolvedOrgId))
    .orderBy(desc(carfReports.createdAt));
}

export async function getCarfReport(
  id: string,
  orgProfileId?: string,
): Promise<CarfReport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, id), eq(carfReports.orgProfileId, resolvedOrgId)));
  return report;
}

export async function createCarfReport(
  orgProfileId: string,
  data: InsertCarfReport,
): Promise<CarfReport> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db
    .insert(carfReports)
    .values({ ...data, orgProfileId: resolvedOrgId })
    .returning();
  return created;
}

export async function updateCarfReport(
  id: string,
  orgProfileId: string,
  data: Partial<CarfReport>,
): Promise<CarfReport | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(carfReports)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(carfReports.id, id), eq(carfReports.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getCarfTransactions(
  reportId: string,
  orgProfileId?: string,
): Promise<CarfTransaction[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
      id: carfTransactions.id,
      reportId: carfTransactions.reportId,
      transactionHash: carfTransactions.transactionHash,
      transactionType: carfTransactions.transactionType,
      assetType: carfTransactions.assetType,
      amount: carfTransactions.amount,
      fiatValue: carfTransactions.fiatValue,
      fiatCurrency: carfTransactions.fiatCurrency,
      counterpartyVasp: carfTransactions.counterpartyVasp,
      counterpartyWallet: carfTransactions.counterpartyWallet,
      timestamp: carfTransactions.timestamp,
      blockNumber: carfTransactions.blockNumber,
      chainId: carfTransactions.chainId,
      reportable: carfTransactions.reportable,
      costBasis: carfTransactions.costBasis,
      gainLoss: carfTransactions.gainLoss,
      holdingPeriod: carfTransactions.holdingPeriod,
      createdAt: carfTransactions.createdAt,
    })
    .from(carfTransactions)
    .innerJoin(carfReports, eq(carfTransactions.reportId, carfReports.id))
    .where(
      and(eq(carfTransactions.reportId, reportId), eq(carfReports.orgProfileId, resolvedOrgId)),
    )
    .orderBy(desc(carfTransactions.timestamp));
}

export async function createCarfTransaction(
  orgProfileId: string,
  data: InsertCarfTransaction,
): Promise<CarfTransaction> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify CARF report ownership
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data.reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (!report) throw new Error("Unauthorized to create transaction for this CARF report");

  const [created] = await db.insert(carfTransactions).values(data).returning();
  return created;
}

export async function createCarfTransactions(
  orgProfileId: string,
  data: InsertCarfTransaction[],
): Promise<CarfTransaction[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (data.length === 0) return [];

  // Verify first item ownership
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data[0].reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (!report) throw new Error("Unauthorized to create transactions for this CARF report");

  const created = await db.insert(carfTransactions).values(data).returning();
  return created;
}

export async function deleteCarfTransactionsByReport(
  reportId: string,
  orgProfileId: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // We need to ensure the report belongs to the organization
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (report) {
    await db.delete(carfTransactions).where(eq(carfTransactions.reportId, reportId));
  }
}

export async function getCarfTaxObligations(
  reportId: string,
  orgProfileId?: string,
): Promise<CarfTaxObligation[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
      id: carfTaxObligations.id,
      reportId: carfTaxObligations.reportId,
      obligationType: carfTaxObligations.obligationType,
      description: carfTaxObligations.description,
      amount: carfTaxObligations.amount,
      currency: carfTaxObligations.currency,
      dueDate: carfTaxObligations.dueDate,
      status: carfTaxObligations.status,
      paidAt: carfTaxObligations.paidAt,
      paymentReference: carfTaxObligations.paymentReference,
      taxRate: carfTaxObligations.taxRate,
      taxableAmount: carfTaxObligations.taxableAmount,
      createdAt: carfTaxObligations.createdAt,
    })
    .from(carfTaxObligations)
    .innerJoin(carfReports, eq(carfTaxObligations.reportId, carfReports.id))
    .where(
      and(eq(carfTaxObligations.reportId, reportId), eq(carfReports.orgProfileId, resolvedOrgId)),
    )
    .orderBy(carfTaxObligations.dueDate);
}

export async function createCarfTaxObligation(
  orgProfileId: string,
  data: InsertCarfTaxObligation,
): Promise<CarfTaxObligation> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify report ownership
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data.reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (!report) throw new Error("Unauthorized to create tax obligation for this CARF report");

  const [created] = await db.insert(carfTaxObligations).values(data).returning();
  return created;
}

export async function createCarfTaxObligations(
  orgProfileId: string,
  data: InsertCarfTaxObligation[],
): Promise<CarfTaxObligation[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (data.length === 0) return [];

  // Verify first item ownership
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data[0].reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (!report) throw new Error("Unauthorized to create tax obligations for this CARF report");

  const created = await db.insert(carfTaxObligations).values(data).returning();
  return created;
}

export async function deleteCarfTaxObligationsByReport(
  reportId: string,
  orgProfileId: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (report) {
    await db.delete(carfTaxObligations).where(eq(carfTaxObligations.reportId, reportId));
  }
}

export async function getCarfReportableUsers(
  reportId: string,
  orgProfileId?: string,
): Promise<CarfReportableUser[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select({
      id: carfReportableUsers.id,
      reportId: carfReportableUsers.reportId,
      userId: carfReportableUsers.userId,
      tinNumber: carfReportableUsers.tinNumber,
      residenceCountry: carfReportableUsers.residenceCountry,
      transactionCount: carfReportableUsers.transactionCount,
      totalValue: carfReportableUsers.totalValue,
      totalGains: carfReportableUsers.totalGains,
      totalLosses: carfReportableUsers.totalLosses,
      taxStatus: carfReportableUsers.taxStatus,
      legalName: carfReportableUsers.legalName,
      dateOfBirth: carfReportableUsers.dateOfBirth,
      address: carfReportableUsers.address,
      lastVerifiedAt: carfReportableUsers.lastVerifiedAt,
      createdAt: carfReportableUsers.createdAt,
      updatedAt: carfReportableUsers.updatedAt,
    })
    .from(carfReportableUsers)
    .innerJoin(carfReports, eq(carfReportableUsers.reportId, carfReports.id))
    .where(
      and(eq(carfReportableUsers.reportId, reportId), eq(carfReports.orgProfileId, resolvedOrgId)),
    )
    .orderBy(carfReportableUsers.legalName);
}

export async function getCarfReportableUser(
  id: string,
  orgProfileId?: string,
): Promise<CarfReportableUser | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [user] = await db
    .select({
      id: carfReportableUsers.id,
      reportId: carfReportableUsers.reportId,
      userId: carfReportableUsers.userId,
      tinNumber: carfReportableUsers.tinNumber,
      residenceCountry: carfReportableUsers.residenceCountry,
      transactionCount: carfReportableUsers.transactionCount,
      totalValue: carfReportableUsers.totalValue,
      totalGains: carfReportableUsers.totalGains,
      totalLosses: carfReportableUsers.totalLosses,
      taxStatus: carfReportableUsers.taxStatus,
      legalName: carfReportableUsers.legalName,
      dateOfBirth: carfReportableUsers.dateOfBirth,
      address: carfReportableUsers.address,
      lastVerifiedAt: carfReportableUsers.lastVerifiedAt,
      createdAt: carfReportableUsers.createdAt,
      updatedAt: carfReportableUsers.updatedAt,
    })
    .from(carfReportableUsers)
    .innerJoin(carfReports, eq(carfReportableUsers.reportId, carfReports.id))
    .where(and(eq(carfReportableUsers.id, id), eq(carfReports.orgProfileId, resolvedOrgId)));
  return user;
}

export async function createCarfReportableUser(
  orgProfileId: string,
  data: InsertCarfReportableUser,
): Promise<CarfReportableUser> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Verify CARF report ownership
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data.reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (!report) throw new Error("Unauthorized to create reportable user for this CARF report");

  const [created] = await db.insert(carfReportableUsers).values(data).returning();
  return created;
}

export async function createCarfReportableUsers(
  orgProfileId: string,
  data: InsertCarfReportableUser[],
): Promise<CarfReportableUser[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  if (data.length === 0) return [];

  // Verify first item ownership
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, data[0].reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (!report) throw new Error("Unauthorized to create reportable users for this CARF report");

  const created = await db.insert(carfReportableUsers).values(data).returning();
  return created;
}

export async function updateCarfReportableUser(
  id: string,
  orgProfileId: string,
  data: Partial<CarfReportableUser>,
): Promise<CarfReportableUser | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // To update a reportable user, we should ensure the associated report belongs to the org
  const [existing] = await db
    .select()
    .from(carfReportableUsers)
    .innerJoin(carfReports, eq(carfReportableUsers.reportId, carfReports.id))
    .where(and(eq(carfReportableUsers.id, id), eq(carfReports.orgProfileId, resolvedOrgId)));

  if (!existing) return undefined;

  const [updated] = await db
    .update(carfReportableUsers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(carfReportableUsers.id, id))
    .returning();
  return updated;
}

export async function deleteCarfReportableUsersByReport(
  reportId: string,
  orgProfileId: string,
): Promise<void> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [report] = await db
    .select()
    .from(carfReports)
    .where(and(eq(carfReports.id, reportId), eq(carfReports.orgProfileId, resolvedOrgId)));
  if (report) {
    await db.delete(carfReportableUsers).where(eq(carfReportableUsers.reportId, reportId));
  }
}
