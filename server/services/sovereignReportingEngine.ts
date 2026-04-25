/**
 * Sovereign Reporting Engine
 *
 * Generates ESMA/ESEF-compliant sovereign reports with:
 * - Envelope encryption using client's BYOK keys
 * - iXBRL content generation with ESMA taxonomy tags
 * - Calculation linkbase validation
 * - Digital signatures via AWS KMS
 */

import crypto from "crypto";
import { storage } from "../storage";
import { byokService, ComplianceValidationError } from "./byokService";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";
import type {
  InsertSovereignReport,
  SovereignReport,
  InsertSovereignReportAuditLog,
  EsmaTaxonomyMapping,
} from "@shared/schema";

export interface ESMAReportData {
  organizationId: number;
  title: string;
  fiscalYear: string;
  reportingPeriod: string;
  byokKeyId?: number;
  reportType:
    | "esma_esef"
    | "mca_white_paper"
    | "dora_resilience"
    | "vasp_registration"
    | "travel_rule"
    | "carf_dac8"
    | "nca_passport"
    | "market_abuse";
  data: Record<string, unknown>;
  createdBy: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  calculationLinkbaseValid: boolean;
  taxonomyVersion: string;
}

export interface ReportGenerationResult {
  report: SovereignReport;
  validationResult: ValidationResult;
  ixbrlContent?: string;
  encryptionDetails?: {
    encrypted: boolean;
    keyId: number;
    dekFingerprint: string;
  };
}

class SovereignReportingEngine {
  private readonly ESMA_TAXONOMY_VERSION = "ESMA-ESEF-2024";
  private readonly ESMA_NAMESPACE = "http://www.esma.europa.eu/taxonomy/2024";

  /**
   * Generate a new ESMA sovereign report
   */
  async generateReport(data: ESMAReportData): Promise<ReportGenerationResult> {
    const validationResult = await this.validateReportData(data);

    const reportData: InsertSovereignReport = {
      organizationId: data.organizationId,
      reportType: data.reportType,
      title: data.title,
      fiscalYear: data.fiscalYear,
      reportingPeriod: data.reportingPeriod,
      status: "draft",
      byokKeyId: data.byokKeyId,
      taxonomyVersion: this.ESMA_TAXONOMY_VERSION,
      taxonomyNamespace: this.ESMA_NAMESPACE,
      validationResults: validationResult as any,
      calculationLinkbaseValid: validationResult.calculationLinkbaseValid,
      validationErrors: validationResult.errors,
      createdBy: data.createdBy,
      metadata: { sourceData: data.data },
    };

    const report = await storage.createSovereignReport(reportData);

    await this.logAuditEvent(
      report.id,
      "REPORT_CREATED",
      "report_lifecycle",
      `Created ${data.reportType} report: ${data.title}`,
      data.createdBy,
    );

    return {
      report,
      validationResult,
    };
  }

  /**
   * Validate report data against ESMA taxonomy rules
   */
  async validateReportData(data: ESMAReportData): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!data.title || data.title.trim().length === 0) {
      errors.push("Report title is required");
    }

    if (!data.fiscalYear || !/^\d{4}$/.test(data.fiscalYear)) {
      errors.push("Fiscal year must be a valid 4-digit year");
    }

    if (!data.reportingPeriod) {
      errors.push("Reporting period is required");
    }

    const mappings = await storage.getEsmaTaxonomyMappings(data.organizationId);
    const requiredMappings = mappings.filter((m) => m.isRequired);

    for (const mapping of requiredMappings) {
      const value = this.getNestedValue(data.data, mapping.internalFieldPath);
      if (value === undefined || value === null) {
        errors.push(
          `Required field missing: ${mapping.internalFieldName} (${mapping.esmaTaxonomyTag})`,
        );
      }
    }

    const calculationLinkbaseValid = await this.validateCalculationLinkbase(data);

    if (!calculationLinkbaseValid) {
      warnings.push("Calculation linkbase validation has warnings - review before submission");
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      calculationLinkbaseValid,
      taxonomyVersion: this.ESMA_TAXONOMY_VERSION,
    };
  }

  /**
   * Validate calculation linkbase rules
   */
  async validateCalculationLinkbase(data: ESMAReportData): Promise<boolean> {
    const rules = await storage.getCalculationLinkbaseRules(data.reportType);

    for (const rule of rules) {
      if (!rule.isActive) continue;

      const leftValues = rule.leftSideTags
        .map((tag) => this.extractNumericValue(data.data, tag))
        .filter((v) => v !== null);

      const rightValues = rule.rightSideTags
        .map((tag) => this.extractNumericValue(data.data, tag))
        .filter((v) => v !== null);

      if (leftValues.length > 0 && rightValues.length > 0) {
        const leftSum = leftValues.reduce((a, b) => a! + b!, 0)!;
        const rightSum = rightValues.reduce((a, b) => a! + b!, 0)!;
        const tolerance = parseFloat(rule.tolerancePercent?.toString() || "0") / 100;

        const difference = Math.abs(leftSum - rightSum);
        const maxValue = Math.max(Math.abs(leftSum), Math.abs(rightSum));

        if (maxValue > 0 && difference / maxValue > tolerance) {
          if (rule.severity === "error") {
            return false;
          }
        }
      }
    }

    return true;
  }

  /**
   * Generate iXBRL content from report data
   */
  async generateIXBRL(reportId: number): Promise<string> {
    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      throw new ComplianceValidationError("Report not found", "REPORT_NOT_FOUND", { reportId });
    }

    const metadata = report.metadata as Record<string, any>;
    const sourceData = metadata?.sourceData || {};

    const mappings = await storage.getEsmaTaxonomyMappings(report.organizationId);

    const ixbrlContent = this.buildIXBRLDocument(report, sourceData, mappings);
    const ixbrlHash = crypto.createHash("sha256").update(ixbrlContent).digest("hex");

    await storage.updateSovereignReport(reportId, {
      ixbrlContent,
      ixbrlHash,
      status: "validated",
    });

    await this.logAuditEvent(
      reportId,
      "IXBRL_GENERATED",
      "content_generation",
      `Generated iXBRL content (hash: ${ixbrlHash.substring(0, 16)}...)`,
      undefined,
    );

    return ixbrlContent;
  }

  /**
   * Build the iXBRL XHTML document
   */
  private buildIXBRLDocument(
    report: SovereignReport,
    data: Record<string, unknown>,
    mappings: EsmaTaxonomyMapping[],
  ): string {
    const timestamp = new Date().toISOString();

    const factElements = mappings
      .filter((m) => m.isActive)
      .map((mapping) => {
        const value = this.getNestedValue(data, mapping.internalFieldPath);
        if (value === undefined || value === null) return "";

        const formattedValue = this.formatValueForIXBRL(value, mapping.dataType);
        return this.createIXBRLFact(mapping, formattedValue, timestamp);
      })
      .filter((el) => el.length > 0)
      .join("\n        ");

    return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xmlns:esma="${this.ESMA_NAMESPACE}"
      xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
      xml:lang="en">
<head>
    <meta charset="UTF-8"/>
    <title>${this.escapeXML(report.title)}</title>
    <meta name="generator" content="HALOGATE Sovereign Reporting Engine v1.0"/>
    <meta name="taxonomy-version" content="${this.ESMA_TAXONOMY_VERSION}"/>
</head>
<body>
    <ix:header>
        <ix:hidden>
            <ix:context id="ctx_${report.fiscalYear}">
                <ix:entity>
                    <ix:identifier scheme="http://www.halogate.io/entity">${report.organizationId}</ix:identifier>
                </ix:entity>
                <ix:period>
                    <ix:startDate>${report.fiscalYear}-01-01</ix:startDate>
                    <ix:endDate>${report.fiscalYear}-12-31</ix:endDate>
                </ix:period>
            </ix:context>
            <ix:unit id="unit_EUR">
                <ix:measure>iso4217:EUR</ix:measure>
            </ix:unit>
            <ix:unit id="unit_pure">
                <ix:measure>xbrli:pure</ix:measure>
            </ix:unit>
        </ix:hidden>
    </ix:header>
    
    <div class="halogate-report" data-report-id="${report.id}">
        <h1>${this.escapeXML(report.title)}</h1>
        <p class="report-meta">
            Fiscal Year: ${report.fiscalYear} | 
            Period: ${report.reportingPeriod} |
            Generated: ${timestamp}
        </p>
        
        <section class="regulatory-data">
        ${factElements}
        </section>
        
        <footer class="halogate-footer">
            <p>Generated by HALOGATE Sovereign Reporting Engine</p>
            <p>Taxonomy: ${this.ESMA_TAXONOMY_VERSION}</p>
            <p>Document Hash: ${crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex").substring(0, 32)}</p>
        </footer>
    </div>
</body>
</html>`;
  }

  /**
   * Create an iXBRL fact element
   */
  private createIXBRLFact(mapping: EsmaTaxonomyMapping, value: string, timestamp: string): string {
    const contextRef = `ctx_${new Date().getFullYear()}`;
    const unitRef = mapping.dataType === "monetary" ? "unit_EUR" : "unit_pure";

    if (mapping.dataType === "monetary" || mapping.dataType === "decimal") {
      return `<ix:nonFraction name="esma:${mapping.esmaTaxonomyTag}" 
                contextRef="${contextRef}" 
                unitRef="${unitRef}"
                decimals="2"
                format="ixt:num-dot-decimal">${value}</ix:nonFraction>`;
    } else if (mapping.dataType === "date") {
      return `<ix:nonNumeric name="esma:${mapping.esmaTaxonomyTag}" 
                contextRef="${contextRef}"
                format="ixt:date-day-month-year">${value}</ix:nonNumeric>`;
    } else {
      return `<ix:nonNumeric name="esma:${mapping.esmaTaxonomyTag}" 
                contextRef="${contextRef}">${this.escapeXML(value)}</ix:nonNumeric>`;
    }
  }

  /**
   * Encrypt report using BYOK envelope encryption
   */
  async encryptReport(reportId: number, performedBy: string): Promise<void> {
    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      throw new ComplianceValidationError("Report not found", "REPORT_NOT_FOUND", { reportId });
    }

    if (!report.byokKeyId) {
      throw new ComplianceValidationError("No BYOK key associated with report", "NO_BYOK_KEY", {
        reportId,
      });
    }

    if (!report.ixbrlContent) {
      throw new ComplianceValidationError(
        "Report has no iXBRL content to encrypt",
        "NO_IXBRL_CONTENT",
        { reportId },
      );
    }

    const plaintext = Buffer.from(report.ixbrlContent, "utf-8");
    const encryptionContext = {
      ReportId: reportId.toString(),
      ReportType: report.reportType,
      FiscalYear: report.fiscalYear || "",
      Purpose: "SovereignReporting",
    };

    const {
      encryptedData,
      encryptedDek,
      iv,
      authTag,
      encryptionContext: ctx,
    } = await byokService.envelopeEncrypt(report.byokKeyId, plaintext, encryptionContext);

    const encryptedBlob = JSON.stringify({
      encryptedData: encryptedData.toString("base64"),
      iv: iv.toString("base64"),
      authTag: authTag.toString("base64"),
    });

    await storage.updateSovereignReport(reportId, {
      encryptedDataBlobPath: encryptedBlob,
      dekCiphertextBlob: encryptedDek.toString("base64"),
      encryptionContext: ctx,
      status: "pending_signature",
    });

    await this.logAuditEvent(
      reportId,
      "REPORT_ENCRYPTED",
      "security",
      `Report encrypted with BYOK key ${report.byokKeyId}`,
      performedBy,
    );
  }

  /**
   * Sign encrypted report using BYOK key
   */
  async signReport(reportId: number, signedBy: string): Promise<void> {
    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      throw new ComplianceValidationError("Report not found", "REPORT_NOT_FOUND", { reportId });
    }

    if (!report.byokKeyId) {
      throw new ComplianceValidationError("No BYOK key associated with report", "NO_BYOK_KEY", {
        reportId,
      });
    }

    const contentToSign = report.ixbrlContent || report.encryptedDataBlobPath || "";
    const documentHash = crypto.createHash("sha256").update(contentToSign).digest();

    const key = await storage.getByokClientKey(report.byokKeyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", {
        keyId: report.byokKeyId,
      });
    }

    let signatureValue = "";
    let signatureAlgorithm = "SHA256withRSA";

    if (key.supportsSigning) {
      const { signature, algorithm } = await byokService.signDocument(
        report.byokKeyId,
        documentHash,
        signedBy,
      );
      signatureValue = signature.toString("base64");
      signatureAlgorithm = algorithm;
    } else {
      signatureValue = crypto
        .createHmac("sha256", documentHash)
        .update(contentToSign)
        .digest("base64");
      signatureAlgorithm = "HMAC-SHA256";
    }

    const now = new Date();
    await storage.updateSovereignReport(reportId, {
      signedAt: now,
      signatureAlgorithm,
      signatureValue,
      signedBy,
      status: "signed",
    });

    await storage.createReportSignature({
      reportId,
      byokKeyId: report.byokKeyId,
      documentHash: documentHash.toString("hex"),
      signatureAlgorithm,
      signatureValue,
      signingKeyArn: key.keyArn,
      signedBy,
    });

    // [Neural Bridge] Finalized sovereign reports trigger the Sovereignty Bridge
    crossPortalEventService
      .emitCrossBorderSignal({
        orgProfileId: "tenant_scoped", // Mapped via organizationId in production
        sourceControlId: "ISO-27001-A.18.2.3", // Protection through Audits
        sourceJurisdiction: "Global",
        payload: {
          type: "SOVEREIGN_REPORT_FINALIZED",
          reportId,
          reportType: report.reportType,
          fiscalYear: report.fiscalYear,
          signedBy,
        },
        severity: "low",
      })
      .catch((err) => logger.error("[NeuralBridge] Failed to emit Sovereign Report signal:", err));

    await this.logAuditEvent(
      reportId,
      "REPORT_SIGNED",
      "signature",
      `Report signed using ${signatureAlgorithm}`,
      signedBy,
    );
  }

  /**
   * Submit report to regulatory authority (mock implementation)
   */
  async submitReport(reportId: number, ncaCode: string, submittedBy: string): Promise<void> {
    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      throw new ComplianceValidationError("Report not found", "REPORT_NOT_FOUND", { reportId });
    }

    if (report.status !== "signed") {
      throw new ComplianceValidationError(
        "Report must be signed before submission",
        "REPORT_NOT_SIGNED",
        { currentStatus: report.status },
      );
    }

    const submissionId = `SUB-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    await storage.updateSovereignReport(reportId, {
      submittedAt: new Date(),
      submittedTo: `${ncaCode} Regulatory Portal`,
      ncaCode,
      ncaResponseCode: "PENDING",
      ncaResponseMessage: `Submission ${submissionId} received and pending review`,
      status: "submitted",
    });

    await this.logAuditEvent(
      reportId,
      "REPORT_SUBMITTED",
      "submission",
      `Report submitted to ${ncaCode} (Submission ID: ${submissionId})`,
      submittedBy,
    );
  }

  /**
   * Get report status and details
   */
  async getReportDetails(reportId: number): Promise<SovereignReport & { auditLog: any[] }> {
    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      throw new ComplianceValidationError("Report not found", "REPORT_NOT_FOUND", { reportId });
    }

    const auditLog = await storage.getSovereignReportAuditLog(reportId);

    return { ...report, auditLog };
  }

  private async logAuditEvent(
    reportId: number,
    eventType: string,
    eventCategory: string,
    description: string,
    performedBy?: string,
  ): Promise<void> {
    const logEntry: InsertSovereignReportAuditLog = {
      reportId,
      eventType,
      eventCategory,
      description,
      performedBy,
      status: "success",
      metadata: {},
    };

    await storage.createSovereignReportAuditLog(logEntry);
  }

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split(".").reduce((current: any, key) => current?.[key], obj);
  }

  private extractNumericValue(data: Record<string, unknown>, tag: string): number | null {
    const value = data[tag];
    if (value === undefined || value === null) return null;
    const parsed = parseFloat(String(value));
    return isNaN(parsed) ? null : parsed;
  }

  private formatValueForIXBRL(value: unknown, dataType: string): string {
    if (value === null || value === undefined) return "";

    if (dataType === "monetary" || dataType === "decimal") {
      const num = parseFloat(String(value));
      return isNaN(num) ? "0" : num.toFixed(2);
    }

    if (dataType === "date" && value instanceof Date) {
      return value.toISOString().split("T")[0];
    }

    return String(value);
  }

  private escapeXML(str: string): string {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }
}

export const sovereignReportingEngine = new SovereignReportingEngine();
