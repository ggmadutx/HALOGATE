import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import * as schema from "@shared/schema";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { execFileSync } from "child_process";

const SENSITIVE_FIELDS = new Set([
  "totpSecret",
  "totpBackupCodes",
  "securityQuestions",
  "passwordHash",
  "apiKey",
  "secretKey",
  "encryptionKey",
]);

const DATA_CATEGORIES: Record<string, { tables: string[]; label: string }> = {
  policies: { tables: ["policies", "policyDrafts"], label: "Policies & Governance" },
  controls: {
    tables: ["privacyControls", "controlEvidence", "ictControls"],
    label: "Security & Privacy Controls",
  },
  evidence: { tables: ["evidenceItems"], label: "Evidence Library" },
  risk_assessments: {
    tables: [
      "privacyRiskRegister",
      "privacyImpactAssessments",
      "dataProtectionImpactAssessments",
      "transferImpactAssessments",
    ],
    label: "Risk Assessments",
  },
  audit_findings: { tables: ["auditFindings"], label: "Audit Findings" },
  training_records: { tables: ["trainingAssignments"], label: "Training Records" },
  dsar_history: { tables: ["dsarRequests"], label: "DSAR History" },
  vendor_registry: {
    tables: ["vendorRegistry", "dataProcessingAgreements"],
    label: "Vendor Management",
  },
  data_inventory: { tables: ["dataInventory"], label: "Data Inventory" },
  consent_records: { tables: ["consentRecords", "cmsConsentRecords"], label: "Consent Records" },
  capa: { tables: ["capaRegister"], label: "CAPA Register" },
  bcdr: { tables: ["bcdrPlans", "bcdrTests"], label: "Business Continuity" },
  incidents: { tables: ["incidents"], label: "Incident Register" },
  privacy_controls: { tables: ["privacyControls"], label: "Privacy Controls" },
  assessments: {
    tables: ["maturityAssessments", "complianceScores"],
    label: "Compliance Assessments",
  },
  documents: {
    tables: ["destructionCertificates", "complianceArtifacts"],
    label: "Documents & Certificates",
  },
};

const TABLE_MAP: Record<string, any> = {
  policies: schema.policies,
  policyDrafts: schema.policyDrafts,
  privacyControls: schema.privacyControls,
  controlEvidence: schema.controlEvidence,
  ictControls: schema.ictControls,
  privacyRiskRegister: schema.privacyRiskRegister,
  privacyImpactAssessments: schema.privacyImpactAssessments,
  dataProtectionImpactAssessments: schema.dataProtectionImpactAssessments,
  transferImpactAssessments: schema.transferImpactAssessments,
  auditFindings: schema.auditFindings,
  trainingAssignments: schema.trainingAssignments,
  dsarRequests: schema.dsarRequests,
  vendorRegistry: schema.vendorRegistry,
  dataProcessingAgreements: schema.dataProcessingAgreements,
  dataInventory: schema.dataInventory,
  consentRecords: schema.consentRecords,
  cmsConsentRecords: schema.cmsConsentRecords,
  capaRegister: schema.capaRegister,
  bcdrPlans: schema.bcdrPlans,
  bcdrTests: schema.bcdrTests,
  incidents: schema.incidents,
  maturityAssessments: schema.maturityAssessments,
  complianceScores: schema.complianceScores,
  destructionCertificates: schema.destructionCertificates,
  complianceArtifacts: schema.complianceArtifacts,
  evidenceItems: schema.evidenceItems,
};

const TABLES_WITHOUT_ORG_PROFILE_ID = new Set(["dataInventory"]);

export function sanitizeForExport(data: any[]): any[] {
  return data.map((record) => {
    const sanitized: Record<string, any> = {};
    for (const [key, value] of Object.entries(record)) {
      if (SENSITIVE_FIELDS.has(key)) {
        continue;
      }
      if (value instanceof Date) {
        sanitized[key] = value.toISOString();
      } else if (
        value !== null &&
        value !== undefined &&
        typeof value === "object" &&
        !(value instanceof Array)
      ) {
        try {
          sanitized[key] = value;
        } catch {
          sanitized[key] = String(value);
        }
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  });
}

export function convertToCSV(data: any[], _tableName: string): string {
  if (!data || data.length === 0) {
    return "";
  }

  const allKeys = new Set<string>();
  for (const row of data) {
    for (const key of Object.keys(row)) {
      allKeys.add(key);
    }
  }
  const headers = Array.from(allKeys);

  const escapeCSV = (val: any): string => {
    if (val === null || val === undefined) {
      return "";
    }
    if (typeof val === "object") {
      const str = JSON.stringify(val);
      return `"${str.replace(/"/g, '""')}"`;
    }
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map(escapeCSV).join(",");
  const rows = data.map((row) => headers.map((h) => escapeCSV(row[h])).join(","));

  return [headerLine, ...rows].join("\n");
}

async function queryTable(tableName: string, orgProfileId: string): Promise<any[]> {
  const table = TABLE_MAP[tableName];
  if (!table) {
    logger.warn(`[TenantDataPortability] Table not found in schema: ${tableName}`);
    return [];
  }

  try {
    if (TABLES_WITHOUT_ORG_PROFILE_ID.has(tableName)) {
      const results = await db.select().from(table);
      return results;
    }

    if (!table.orgProfileId) {
      logger.warn(
        `[TenantDataPortability] Table ${tableName} does not have orgProfileId column, skipping`,
      );
      return [];
    }

    const results = await db.select().from(table).where(eq(table.orgProfileId, orgProfileId));
    return results;
  } catch (error: any) {
    logger.warn(`[TenantDataPortability] Error querying table ${tableName}: ${error.message}`);
    return [];
  }
}

export async function aggregateOrgData(
  orgProfileId: string,
  categories?: string[],
): Promise<{
  categories: Record<string, { label: string; recordCount: number; data: any[] }>;
  totalRecords: number;
  generatedAt: string;
}> {
  const targetCategories =
    categories && categories.length > 0
      ? Object.entries(DATA_CATEGORIES).filter(([key]) => categories.includes(key))
      : Object.entries(DATA_CATEGORIES);

  const result: Record<string, { label: string; recordCount: number; data: any[] }> = {};
  let totalRecords = 0;

  for (const [categoryKey, categoryConfig] of targetCategories) {
    const allData: any[] = [];

    for (const tableName of categoryConfig.tables) {
      const rows = await queryTable(tableName, orgProfileId);
      const sanitized = sanitizeForExport(rows);
      allData.push(...sanitized);
    }

    result[categoryKey] = {
      label: categoryConfig.label,
      recordCount: allData.length,
      data: allData,
    };
    totalRecords += allData.length;
  }

  return {
    categories: result,
    totalRecords,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateExportPackage(
  orgProfileId: string,
  exportId: string,
  categories?: string[],
): Promise<{
  filePath: string;
  fileSizeBytes: number;
  checksum: string;
  manifest: Record<string, any>;
  totalRecords: number;
}> {
  const exportDir = path.join("/tmp", "exports", exportId);
  const archivePath = path.join("/tmp", "exports", `${exportId}.tar.gz`);

  fs.mkdirSync(exportDir, { recursive: true });

  logger.info(
    `[TenantDataPortability] Aggregating data for org ${orgProfileId}, export ${exportId}`,
  );
  const aggregated = await aggregateOrgData(orgProfileId, categories);

  const manifestCategories: Record<string, { label: string; recordCount: number }> = {};

  for (const [categoryKey, categoryData] of Object.entries(aggregated.categories)) {
    if (categoryData.recordCount === 0) {
      continue;
    }

    const categoryDir = path.join(exportDir, categoryKey);
    fs.mkdirSync(categoryDir, { recursive: true });

    const jsonPath = path.join(categoryDir, `${categoryKey}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(categoryData.data, null, 2), "utf-8");

    const csvContent = convertToCSV(categoryData.data, categoryKey);
    if (csvContent) {
      const csvPath = path.join(categoryDir, `${categoryKey}.csv`);
      fs.writeFileSync(csvPath, csvContent, "utf-8");
    }

    manifestCategories[categoryKey] = {
      label: categoryData.label,
      recordCount: categoryData.recordCount,
    };
  }

  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

  const manifest = {
    orgProfileId,
    exportId,
    generatedAt: aggregated.generatedAt,
    expiresAt,
    categories: manifestCategories,
    totalRecords: aggregated.totalRecords,
    exportFormat: "tar.gz",
    version: "1.0",
  };

  const manifestPath = path.join(exportDir, "manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");

  const uuidPattern = /^[a-zA-Z0-9_-]+$/;
  if (!uuidPattern.test(exportId)) {
    throw new Error(`Invalid exportId format: ${exportId}`);
  }

  try {
    execFileSync("tar", ["-czf", archivePath, "-C", "/tmp/exports", exportId], { timeout: 60000 });
  } catch (error: any) {
    logger.error(`[TenantDataPortability] Failed to create archive: ${error.message}`);
    throw new Error(`Failed to create export archive: ${error.message}`);
  }

  const fileBuffer = fs.readFileSync(archivePath);
  const checksum = crypto.createHash("sha256").update(fileBuffer).digest("hex");
  const fileSizeBytes = fileBuffer.length;

  manifest.checksumSha256 = checksum;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");

  try {
    fs.rmSync(exportDir, { recursive: true, force: true });
  } catch {
    logger.warn(`[TenantDataPortability] Could not clean up temp directory: ${exportDir}`);
  }

  logger.info(
    `[TenantDataPortability] Export package created: ${archivePath} (${fileSizeBytes} bytes, ${aggregated.totalRecords} records)`,
  );

  return {
    filePath: archivePath,
    fileSizeBytes,
    checksum,
    manifest,
    totalRecords: aggregated.totalRecords,
  };
}
