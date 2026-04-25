/**
 * AWS Artifact Service
 *
 * Production-grade Artifact integration for compliance documentation access
 * - Access AWS SOC reports, ISO certifications, PCI attestations
 * - Download compliance artifacts for customer audits
 * - Track report versions and access history
 * - Provide evidence of AWS infrastructure compliance
 *
 * Portal Access: BOTH (Customer can view/download, Admin manages distribution)
 */

import { nanoid } from "nanoid";
import { getTenantContext, requireTenantContext } from "../lib/asyncTenantContext";
import logger from "../lib/logger";

export interface AWSArtifactConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export type ReportType = "SOC" | "ISO" | "PCI" | "HIPAA" | "FEDRAMP" | "CSA" | "GDPR" | "OTHER";

export type ReportStatus = "CURRENT" | "SUPERSEDED" | "UPCOMING";

export interface ArtifactReport {
  id: string;
  name: string;
  description: string;
  reportType: ReportType;
  category: string;
  status: ReportStatus;
  version: string;
  periodStart: Date;
  periodEnd: Date;
  publishedDate: Date;
  expirationDate?: Date;
  regions: string[];
  services: string[];
  downloadUrl?: string;
  acceptanceRequired: boolean;
  termsAccepted?: boolean;
  fileSize: number;
  fileFormat: "PDF";
}

export interface ArtifactAgreement {
  id: string;
  name: string;
  description: string;
  type: "NDA" | "BAA" | "DPA" | "ADDENDUM";
  status: "ACTIVE" | "PENDING" | "TERMINATED";
  effectiveDate: Date;
  terminationDate?: Date;
  parties: string[];
  signedBy?: string;
  signedDate?: Date;
}

export interface ReportAccess {
  reportId: string;
  reportName: string;
  accessedBy: string;
  accessedAt: Date;
  tenantId: string;
  action: "VIEW" | "DOWNLOAD";
  ipAddress?: string;
}

export interface ArtifactCategory {
  id: string;
  name: string;
  description: string;
  reportCount: number;
  subcategories: string[];
}

// AWS compliance reports available in Artifact
export const AWS_COMPLIANCE_REPORTS: ArtifactReport[] = [
  // SOC Reports
  {
    id: "soc-2-type-2",
    name: "AWS SOC 2 Type II Report",
    description:
      "Service Organization Control 2 Type II report covering security, availability, and confidentiality",
    reportType: "SOC",
    category: "SOC",
    status: "CURRENT",
    version: "2025.1",
    periodStart: new Date("2024-04-01"),
    periodEnd: new Date("2024-09-30"),
    publishedDate: new Date("2024-11-15"),
    regions: ["Global"],
    services: ["EC2", "S3", "RDS", "Lambda", "KMS", "IAM", "CloudTrail", "All Services"],
    acceptanceRequired: true,
    fileSize: 15_000_000,
    fileFormat: "PDF",
  },
  {
    id: "soc-1-type-2",
    name: "AWS SOC 1 Type II Report (SSAE 18)",
    description: "SOC 1 report for financial reporting controls",
    reportType: "SOC",
    category: "SOC",
    status: "CURRENT",
    version: "2025.1",
    periodStart: new Date("2024-04-01"),
    periodEnd: new Date("2024-09-30"),
    publishedDate: new Date("2024-11-10"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: true,
    fileSize: 12_000_000,
    fileFormat: "PDF",
  },
  {
    id: "soc-3",
    name: "AWS SOC 3 Report",
    description: "Public SOC 3 summary report",
    reportType: "SOC",
    category: "SOC",
    status: "CURRENT",
    version: "2025.1",
    periodStart: new Date("2024-04-01"),
    periodEnd: new Date("2024-09-30"),
    publishedDate: new Date("2024-11-15"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: false,
    fileSize: 500_000,
    fileFormat: "PDF",
  },

  // ISO Reports
  {
    id: "iso-27001-certificate",
    name: "AWS ISO 27001 Certification",
    description: "ISO/IEC 27001:2022 Information Security Management System certification",
    reportType: "ISO",
    category: "ISO",
    status: "CURRENT",
    version: "2024.2",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2026-12-31"),
    publishedDate: new Date("2024-03-01"),
    expirationDate: new Date("2026-12-31"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: false,
    fileSize: 2_000_000,
    fileFormat: "PDF",
  },
  {
    id: "iso-27017-certificate",
    name: "AWS ISO 27017 Certification",
    description: "Cloud-specific security controls certification",
    reportType: "ISO",
    category: "ISO",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2026-12-31"),
    publishedDate: new Date("2024-02-15"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: false,
    fileSize: 1_800_000,
    fileFormat: "PDF",
  },
  {
    id: "iso-27018-certificate",
    name: "AWS ISO 27018 Certification",
    description: "Protection of PII in public cloud certification",
    reportType: "ISO",
    category: "ISO",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2026-12-31"),
    publishedDate: new Date("2024-02-15"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: false,
    fileSize: 1_500_000,
    fileFormat: "PDF",
  },
  {
    id: "iso-27701-certificate",
    name: "AWS ISO 27701 Certification",
    description: "Privacy Information Management System certification",
    reportType: "ISO",
    category: "ISO",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2026-12-31"),
    publishedDate: new Date("2024-04-01"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: false,
    fileSize: 1_600_000,
    fileFormat: "PDF",
  },

  // PCI Reports
  {
    id: "pci-dss-aoc",
    name: "AWS PCI DSS Attestation of Compliance",
    description:
      "Payment Card Industry Data Security Standard Level 1 Service Provider attestation",
    reportType: "PCI",
    category: "PCI",
    status: "CURRENT",
    version: "4.0",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2024-12-31"),
    publishedDate: new Date("2024-02-01"),
    regions: ["Global"],
    services: ["EC2", "S3", "RDS", "Lambda", "KMS", "VPC", "CloudTrail"],
    acceptanceRequired: true,
    fileSize: 3_000_000,
    fileFormat: "PDF",
  },

  // HIPAA
  {
    id: "hipaa-baa",
    name: "AWS HIPAA Business Associate Addendum",
    description: "HIPAA BAA for healthcare customers",
    reportType: "HIPAA",
    category: "HIPAA",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2025-12-31"),
    publishedDate: new Date("2024-01-15"),
    regions: ["US"],
    services: ["HIPAA Eligible Services"],
    acceptanceRequired: true,
    fileSize: 500_000,
    fileFormat: "PDF",
  },

  // FedRAMP
  {
    id: "fedramp-high-pato",
    name: "AWS FedRAMP High Authorization",
    description: "FedRAMP High Provisional Authority to Operate",
    reportType: "FEDRAMP",
    category: "FedRAMP",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2025-12-31"),
    publishedDate: new Date("2024-03-01"),
    regions: ["US-GOV"],
    services: ["FedRAMP Authorized Services"],
    acceptanceRequired: true,
    fileSize: 25_000_000,
    fileFormat: "PDF",
  },

  // GDPR
  {
    id: "gdpr-dpa",
    name: "AWS GDPR Data Processing Addendum",
    description: "GDPR-compliant Data Processing Addendum",
    reportType: "GDPR",
    category: "GDPR",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2025-12-31"),
    publishedDate: new Date("2024-01-01"),
    regions: ["EU", "Global"],
    services: ["All Services"],
    acceptanceRequired: true,
    fileSize: 800_000,
    fileFormat: "PDF",
  },

  // CSA
  {
    id: "csa-star-level-2",
    name: "AWS CSA STAR Level 2 Certification",
    description: "Cloud Security Alliance STAR certification",
    reportType: "CSA",
    category: "CSA",
    status: "CURRENT",
    version: "2024.1",
    periodStart: new Date("2024-01-01"),
    periodEnd: new Date("2025-12-31"),
    publishedDate: new Date("2024-05-01"),
    regions: ["Global"],
    services: ["All Services"],
    acceptanceRequired: false,
    fileSize: 4_000_000,
    fileFormat: "PDF",
  },
];

// Report categories
export const ARTIFACT_CATEGORIES: ArtifactCategory[] = [
  {
    id: "soc",
    name: "SOC Reports",
    description: "Service Organization Control reports",
    reportCount: 3,
    subcategories: ["SOC 1", "SOC 2", "SOC 3"],
  },
  {
    id: "iso",
    name: "ISO Certifications",
    description: "International Organization for Standardization certifications",
    reportCount: 4,
    subcategories: ["ISO 27001", "ISO 27017", "ISO 27018", "ISO 27701"],
  },
  {
    id: "pci",
    name: "PCI DSS",
    description: "Payment Card Industry Data Security Standard",
    reportCount: 1,
    subcategories: ["AOC", "ROC"],
  },
  {
    id: "hipaa",
    name: "HIPAA",
    description: "Health Insurance Portability and Accountability Act",
    reportCount: 1,
    subcategories: ["BAA"],
  },
  {
    id: "fedramp",
    name: "FedRAMP",
    description: "Federal Risk and Authorization Management Program",
    reportCount: 1,
    subcategories: ["High", "Moderate", "Low"],
  },
  {
    id: "gdpr",
    name: "GDPR",
    description: "General Data Protection Regulation",
    reportCount: 1,
    subcategories: ["DPA"],
  },
];

class AWSArtifactService {
  private config: AWSArtifactConfig;
  private isConfigured: boolean = false;
  private accessLog: ReportAccess[] = [];
  private acceptedTerms: Map<string, Set<string>> = new Map(); // tenantId -> Set<reportId>

  constructor() {
    this.config = {
      region: process.env.AWS_REGION || "us-east-1",
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    };
    this.isConfigured = !!(this.config.accessKeyId && this.config.secretAccessKey);
  }

  async isAvailable(): Promise<boolean> {
    return this.isConfigured;
  }

  // ============================================
  // REPORT LISTING & RETRIEVAL
  // ============================================

  /**
   * List AWS compliance reports.
   *
   * NOTE: This is INTENTIONALLY accessible without strict tenant context.
   * AWS Artifact reports are AWS's public compliance documents (SOC, ISO, PCI, etc.)
   * and are NOT tenant-specific data. All customers can view the same AWS reports.
   *
   * Tenant context is used only to track terms acceptance status per customer.
   */
  async listReports(filters?: {
    reportType?: ReportType;
    category?: string;
    status?: ReportStatus;
  }): Promise<ArtifactReport[]> {
    const tenantContext = getTenantContext();
    logger.debug("[AWSArtifact] Listing reports (global access - AWS public documents)", {
      tenantId: tenantContext?.tenantId || "anonymous",
      filters,
    });

    let reports = [...AWS_COMPLIANCE_REPORTS];

    if (filters?.reportType) {
      reports = reports.filter((r) => r.reportType === filters.reportType);
    }
    if (filters?.category) {
      reports = reports.filter((r) => r.category === filters.category);
    }
    if (filters?.status) {
      reports = reports.filter((r) => r.status === filters.status);
    }

    // Add acceptance status for tenant
    if (tenantContext?.tenantId) {
      const acceptedReports = this.acceptedTerms.get(tenantContext.tenantId) || new Set();
      reports = reports.map((r) => ({
        ...r,
        termsAccepted: acceptedReports.has(r.id),
      }));
    }

    return reports;
  }

  /**
   * Get a specific AWS compliance report.
   *
   * NOTE: This is INTENTIONALLY accessible without strict tenant context.
   * AWS Artifact reports are AWS's public compliance documents (SOC, ISO, PCI, etc.)
   * and are NOT tenant-specific data. All customers can view the same AWS reports.
   *
   * Tenant context is used only to check terms acceptance status per customer.
   */
  async getReport(reportId: string): Promise<ArtifactReport | null> {
    const tenantContext = getTenantContext();
    const report = AWS_COMPLIANCE_REPORTS.find((r) => r.id === reportId);

    if (!report) return null;

    // Check if terms accepted (only when tenant context available)
    if (tenantContext?.tenantId) {
      const acceptedReports = this.acceptedTerms.get(tenantContext.tenantId) || new Set();
      return {
        ...report,
        termsAccepted: acceptedReports.has(reportId),
      };
    }

    // Return without acceptance status when no tenant context (anonymous/admin view)
    return report;
  }

  async listCategories(): Promise<ArtifactCategory[]> {
    return ARTIFACT_CATEGORIES;
  }

  // ============================================
  // TERMS ACCEPTANCE
  // ============================================

  async acceptTerms(reportId: string): Promise<{ success: boolean; message: string }> {
    // Strict tenant isolation - require tenant context for terms acceptance
    const tenantContext = requireTenantContext();

    const report = await this.getReport(reportId);
    if (!report) {
      throw new Error(`Report ${reportId} not found`);
    }

    if (!report.acceptanceRequired) {
      return { success: true, message: "No acceptance required for this report" };
    }

    let acceptedReports = this.acceptedTerms.get(tenantContext.tenantId);
    if (!acceptedReports) {
      acceptedReports = new Set();
      this.acceptedTerms.set(tenantContext.tenantId, acceptedReports);
    }
    acceptedReports.add(reportId);

    logger.info("[AWSArtifact] Terms accepted", {
      reportId,
      tenantId: tenantContext.tenantId,
      userId: tenantContext.userId,
    });

    return { success: true, message: "Terms accepted successfully" };
  }

  async checkTermsAccepted(reportId: string): Promise<boolean> {
    // Strict tenant isolation - require tenant context for checking acceptance
    const tenantContext = requireTenantContext();

    const acceptedReports = this.acceptedTerms.get(tenantContext.tenantId);
    return acceptedReports?.has(reportId) || false;
  }

  // ============================================
  // REPORT DOWNLOAD
  // ============================================

  async downloadReport(reportId: string): Promise<{
    success: boolean;
    downloadUrl?: string;
    message: string;
  }> {
    // Strict tenant isolation - require tenant context for downloads
    const tenantContext = requireTenantContext();

    const report = await this.getReport(reportId);
    if (!report) {
      return { success: false, message: `Report ${reportId} not found` };
    }

    if (report.acceptanceRequired && !report.termsAccepted) {
      return {
        success: false,
        message: "You must accept the terms before downloading this report",
      };
    }

    // Log access
    this.logAccess({
      reportId,
      reportName: report.name,
      accessedBy: tenantContext.userId || "unknown",
      accessedAt: new Date(),
      tenantId: tenantContext.tenantId,
      action: "DOWNLOAD",
    });

    // Generate pre-signed URL (simulated)
    const downloadUrl = `https://artifact.aws.amazon.com/reports/${reportId}?token=${nanoid(32)}&expires=${Date.now() + 3600000}`;

    logger.info("[AWSArtifact] Report downloaded", {
      reportId,
      reportName: report.name,
      tenantId: tenantContext.tenantId,
    });

    return {
      success: true,
      downloadUrl,
      message: `Download URL generated for ${report.name}`,
    };
  }

  async viewReport(reportId: string): Promise<{ success: boolean; message: string }> {
    // Strict tenant isolation - require tenant context for viewing reports
    const tenantContext = requireTenantContext();

    const report = await this.getReport(reportId);
    if (!report) {
      return { success: false, message: `Report ${reportId} not found` };
    }

    // Log access
    this.logAccess({
      reportId,
      reportName: report.name,
      accessedBy: tenantContext.userId || "unknown",
      accessedAt: new Date(),
      tenantId: tenantContext.tenantId,
      action: "VIEW",
    });

    return { success: true, message: `Viewed ${report.name}` };
  }

  // ============================================
  // ACCESS LOGGING (Admin Feature - Cross-Tenant Access)
  // ============================================

  private logAccess(access: ReportAccess): void {
    this.accessLog.push(access);

    // Keep only last 10000 entries
    if (this.accessLog.length > 10000) {
      this.accessLog = this.accessLog.slice(-10000);
    }
  }

  /**
   * Get access log for compliance report usage.
   *
   * ADMIN-ONLY: This function provides cross-tenant visibility for Halogate administrators
   * to monitor platform-wide compliance report access. It should only be exposed through
   * admin-authenticated endpoints with appropriate role checks.
   *
   * If tenantId filter is provided, logs are filtered to that tenant.
   * Without filter, returns all access logs (admin-only).
   */
  async getAccessLog(filters?: {
    tenantId?: string;
    reportId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ReportAccess[]> {
    let log = [...this.accessLog];

    if (filters?.tenantId) {
      log = log.filter((l) => l.tenantId === filters.tenantId);
    }
    if (filters?.reportId) {
      log = log.filter((l) => l.reportId === filters.reportId);
    }
    if (filters?.startDate) {
      log = log.filter((l) => l.accessedAt >= filters.startDate!);
    }
    if (filters?.endDate) {
      log = log.filter((l) => l.accessedAt <= filters.endDate!);
    }

    return log.sort((a, b) => b.accessedAt.getTime() - a.accessedAt.getTime());
  }

  /**
   * Get aggregate access statistics for compliance report usage.
   *
   * ADMIN-ONLY: This function provides cross-tenant statistics for Halogate administrators.
   * It should only be exposed through admin-authenticated endpoints with appropriate role checks.
   */
  async getAccessStats(): Promise<{
    totalDownloads: number;
    totalViews: number;
    byReport: Record<string, { downloads: number; views: number }>;
    byTenant: Record<string, number>;
    recentActivity: ReportAccess[];
  }> {
    logger.debug("[AWSArtifact] Getting access stats (admin-only operation)");

    const stats = {
      totalDownloads: 0,
      totalViews: 0,
      byReport: {} as Record<string, { downloads: number; views: number }>,
      byTenant: {} as Record<string, number>,
      recentActivity: this.accessLog.slice(-20),
    };

    for (const access of this.accessLog) {
      if (access.action === "DOWNLOAD") {
        stats.totalDownloads++;
      } else {
        stats.totalViews++;
      }

      if (!stats.byReport[access.reportId]) {
        stats.byReport[access.reportId] = { downloads: 0, views: 0 };
      }
      if (access.action === "DOWNLOAD") {
        stats.byReport[access.reportId].downloads++;
      } else {
        stats.byReport[access.reportId].views++;
      }

      stats.byTenant[access.tenantId] = (stats.byTenant[access.tenantId] || 0) + 1;
    }

    return stats;
  }

  // ============================================
  // HALOGATE INTEGRATION
  // ============================================

  async getReportsForFramework(framework: string): Promise<ArtifactReport[]> {
    const frameworkMapping: Record<string, string[]> = {
      "SOC 2": ["soc-2-type-2", "soc-3"],
      "SOC 1": ["soc-1-type-2"],
      "ISO 27001": ["iso-27001-certificate", "iso-27017-certificate"],
      "ISO 27701": ["iso-27701-certificate", "iso-27018-certificate"],
      "PCI DSS": ["pci-dss-aoc"],
      HIPAA: ["hipaa-baa"],
      FedRAMP: ["fedramp-high-pato"],
      GDPR: ["gdpr-dpa", "iso-27701-certificate"],
      "CSA STAR": ["csa-star-level-2"],
    };

    const reportIds = frameworkMapping[framework] || [];
    const reports = await this.listReports();
    return reports.filter((r) => reportIds.includes(r.id));
  }

  async getComplianceEvidence(frameworks: string[]): Promise<
    {
      framework: string;
      awsReports: ArtifactReport[];
      relevance: string;
    }[]
  > {
    const results = [];

    for (const framework of frameworks) {
      const reports = await this.getReportsForFramework(framework);
      results.push({
        framework,
        awsReports: reports,
        relevance:
          reports.length > 0
            ? "AWS provides supporting compliance documentation"
            : "No direct AWS compliance reports available",
      });
    }

    return results;
  }
}

export const awsArtifactService = new AWSArtifactService();
export default awsArtifactService;
