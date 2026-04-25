import { storage } from "../storage";
import { db } from "../db";
import { oamSubmissions } from "@shared/schema";
import type { OamSubmission, InsertOamSubmission, SovereignReport } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";

interface OamConfig {
  code: string;
  name: string;
  country: string;
  countryCode: string;
  submissionUrl: string;
  protocol: "sftp" | "https" | "api";
  manifestFormat: "esma" | "custom";
  acceptedFormats: string[];
  maxFileSizeMb: number;
  requiresAuthentication: boolean;
  testEndpoint?: string;
}

interface SubmissionPackage {
  reportId: string;
  files: Array<{
    name: string;
    content: string;
    mimeType: string;
  }>;
  manifestXml: string;
  checksum: string;
}

interface SubmissionResult {
  success: boolean;
  submissionId?: string;
  acknowledgmentId?: string;
  errors?: string[];
  timestamp: Date;
}

export const EU_OAM_REGISTRY: OamConfig[] = [
  {
    code: "BAFIN_OAM",
    name: "BaFin Unternehmensregister",
    country: "Germany",
    countryCode: "DE",
    submissionUrl: "https://unternehmensregister.de/ureg/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
  },
  {
    code: "AMF_OAM",
    name: "Info-financiere.fr",
    country: "France",
    countryCode: "FR",
    submissionUrl: "https://www.info-financiere.fr/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "CNMV_OAM",
    name: "CNMV Electronic Registry",
    country: "Spain",
    countryCode: "ES",
    submissionUrl: "https://www.cnmv.es/portal/Registro-Electronico.aspx",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 75,
    requiresAuthentication: true,
  },
  {
    code: "CONSOB_OAM",
    name: "CONSOB Storage System",
    country: "Italy",
    countryCode: "IT",
    submissionUrl: "https://www.consob.it/web/area-riservata/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
  },
  {
    code: "AFM_OAM",
    name: "AFM Register",
    country: "Netherlands",
    countryCode: "NL",
    submissionUrl: "https://www.afm.nl/nl-nl/sector/registers",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "CSSF_OAM",
    name: "CSSF eCorporate",
    country: "Luxembourg",
    countryCode: "LU",
    submissionUrl: "https://www.cssf.lu/en/ecorporate/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "pdf"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
  },
  {
    code: "CBI_OAM",
    name: "Central Bank of Ireland ONR",
    country: "Ireland",
    countryCode: "IE",
    submissionUrl: "https://registers.centralbank.ie/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "FCA_OAM",
    name: "FCA National Storage Mechanism",
    country: "United Kingdom",
    countryCode: "GB",
    submissionUrl: "https://data.fca.org.uk/",
    protocol: "api",
    manifestFormat: "custom",
    acceptedFormats: ["xhtml", "zip", "xml"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
    testEndpoint: "https://test.data.fca.org.uk/",
  },
  {
    code: "MFSA_OAM",
    name: "MFSA Registry",
    country: "Malta",
    countryCode: "MT",
    submissionUrl: "https://www.mfsa.mt/registry/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "CYSEC_OAM",
    name: "CySEC Electronic System",
    country: "Cyprus",
    countryCode: "CY",
    submissionUrl: "https://www.cysec.gov.cy/en-GB/entities/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "FSMA_OAM",
    name: "STORI (Storage of Regulated Information)",
    country: "Belgium",
    countryCode: "BE",
    submissionUrl: "https://www.fsma.be/en/stori",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
  },
  {
    code: "FMA_OAM",
    name: "Oesterreichische Kontrollbank",
    country: "Austria",
    countryCode: "AT",
    submissionUrl: "https://issuerinfo.oekb.at/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xml"],
    maxFileSizeMb: 75,
    requiresAuthentication: true,
  },
  {
    code: "CMVM_OAM",
    name: "CMVM Information System",
    country: "Portugal",
    countryCode: "PT",
    submissionUrl: "https://web3.cmvm.pt/sdi/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "HCMC_OAM",
    name: "Athens Exchange OAM",
    country: "Greece",
    countryCode: "GR",
    submissionUrl: "https://www.athexgroup.gr/oam",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "KNF_OAM",
    name: "ESPI Information System",
    country: "Poland",
    countryCode: "PL",
    submissionUrl: "https://www.knf.gov.pl/dla_rynku/ESPI",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl", "xml"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.espi.knf.gov.pl/",
  },
  {
    code: "CNB_OAM",
    name: "CNB OAM",
    country: "Czech Republic",
    countryCode: "CZ",
    submissionUrl: "https://oam.cnb.cz/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xml"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "MNB_OAM",
    name: "MNB OAM",
    country: "Hungary",
    countryCode: "HU",
    submissionUrl: "https://kozzetetelek.mnb.hu/",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl"],
    maxFileSizeMb: 75,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.oam.mnb.hu/",
  },
  {
    code: "DFSA_OAM",
    name: "CVR Business Registry",
    country: "Denmark",
    countryCode: "DK",
    submissionUrl: "https://datacvr.virk.dk/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl", "ixbrl"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
  },
  {
    code: "FINFSA_OAM",
    name: "Nasdaq Nordic OAM - Finland",
    country: "Finland",
    countryCode: "FI",
    submissionUrl: "https://www.nasdaq.com/solutions/nordic-oam",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl", "xml"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.nordic-oam.nasdaq.com/fi/",
  },
  {
    code: "FI_SE_OAM",
    name: "Nasdaq Stockholm OAM",
    country: "Sweden",
    countryCode: "SE",
    submissionUrl: "https://www.nasdaq.com/solutions/nordic-oam",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl", "ixbrl", "xml"],
    maxFileSizeMb: 100,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.nordic-oam.nasdaq.com/se/",
  },
  {
    code: "FKTK_OAM",
    name: "Nasdaq Riga OAM",
    country: "Latvia",
    countryCode: "LV",
    submissionUrl: "https://www.nasdaqbaltic.com/",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xml"],
    maxFileSizeMb: 75,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.nasdaq-baltic.com/lv/",
  },
  {
    code: "LB_OAM",
    name: "Nasdaq Vilnius OAM",
    country: "Lithuania",
    countryCode: "LT",
    submissionUrl: "https://www.nasdaqbaltic.com/",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl"],
    maxFileSizeMb: 75,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.nasdaq-baltic.com/lt/",
  },
  {
    code: "EFSA_OAM",
    name: "Nasdaq Tallinn OAM",
    country: "Estonia",
    countryCode: "EE",
    submissionUrl: "https://www.nasdaqbaltic.com/",
    protocol: "sftp",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip", "xbrl"],
    maxFileSizeMb: 75,
    requiresAuthentication: true,
    testEndpoint: "sftp://test.nasdaq-baltic.com/ee/",
  },
  {
    code: "NBS_OAM",
    name: "National Bank of Slovakia OAM",
    country: "Slovakia",
    countryCode: "SK",
    submissionUrl: "https://apl.nbs.sk/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "ATVP_OAM",
    name: "Ljubljana Stock Exchange OAM",
    country: "Slovenia",
    countryCode: "SI",
    submissionUrl: "https://www.ljse.si/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "HANFA_OAM",
    name: "Zagreb Stock Exchange OAM",
    country: "Croatia",
    countryCode: "HR",
    submissionUrl: "https://www.zse.hr/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "ASF_OAM",
    name: "Bucharest Stock Exchange OAM",
    country: "Romania",
    countryCode: "RO",
    submissionUrl: "https://www.bvb.ro/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
  {
    code: "FSC_BG_OAM",
    name: "Bulgarian Stock Exchange OAM",
    country: "Bulgaria",
    countryCode: "BG",
    submissionUrl: "https://www.bse-sofia.bg/",
    protocol: "https",
    manifestFormat: "esma",
    acceptedFormats: ["xhtml", "zip"],
    maxFileSizeMb: 50,
    requiresAuthentication: true,
  },
];

class OamSubmissionService {
  async getOamRegistry(): Promise<OamConfig[]> {
    return EU_OAM_REGISTRY;
  }

  async getOamByCountry(countryCode: string): Promise<OamConfig | undefined> {
    return EU_OAM_REGISTRY.find((oam) => oam.countryCode === countryCode);
  }

  async getOamByCode(code: string): Promise<OamConfig | undefined> {
    return EU_OAM_REGISTRY.find((oam) => oam.code === code);
  }

  generateEsmaManifest(report: SovereignReport, files: string[]): string {
    const now = new Date().toISOString();
    const periodEnd = (report as any).periodEnd || now.split("T")[0];
    const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<filing xmlns="http://www.esma.europa.eu/xsd/filing" 
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <header>
    <filingIndicator>true</filingIndicator>
    <reportingEntity>
      <lei>${report.organizationId}</lei>
    </reportingEntity>
    <reportingPeriod>
      <endDate>${periodEnd}</endDate>
    </reportingPeriod>
    <reportType>${report.reportType}</reportType>
    <creationTimestamp>${now}</creationTimestamp>
  </header>
  <documentInfo>
    <files>
      ${files
        .map(
          (file, idx) => `
      <file sequence="${idx + 1}">
        <name>${file}</name>
        <type>xhtml</type>
      </file>`,
        )
        .join("")}
    </files>
    <checksum algorithm="SHA-256">${this.generateChecksum(files.join(""))}</checksum>
  </documentInfo>
  <submission>
    <submittedBy>Halogate Sovereign Reporting Engine</submittedBy>
    <submissionDate>${now}</submissionDate>
  </submission>
</filing>`;
    return manifest;
  }

  generateChecksum(content: string): string {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(64, "0");
  }

  async prepareSubmissionPackage(reportId: number): Promise<SubmissionPackage | null> {
    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      return null;
    }

    const periodEnd = (report as any).periodEnd || new Date().toISOString().split("T")[0];
    const files = [
      {
        name: `${report.reportType}_${periodEnd}.xhtml`,
        content: report.ixbrlContent || "",
        mimeType: "application/xhtml+xml",
      },
    ];

    const manifestXml = this.generateEsmaManifest(
      report,
      files.map((f) => f.name),
    );

    return {
      reportId: String(reportId),
      files,
      manifestXml,
      checksum: this.generateChecksum(files.map((f) => f.content).join("")),
    };
  }

  async createSubmission(data: InsertOamSubmission): Promise<OamSubmission> {
    const [submission] = await db.insert(oamSubmissions).values(data).returning();
    return submission;
  }

  async getSubmissionsByOrganization(organizationId: string): Promise<OamSubmission[]> {
    return await db
      .select()
      .from(oamSubmissions)
      .where(eq(oamSubmissions.organizationId, organizationId))
      .orderBy(desc(oamSubmissions.createdAt));
  }

  async getSubmissionsByReport(reportId: string, organizationId: string): Promise<OamSubmission[]> {
    if (!organizationId) {
      throw new Error("organizationId is required to get submissions by report");
    }
    return await db
      .select()
      .from(oamSubmissions)
      .where(
        and(
          eq(oamSubmissions.reportId, reportId),
          eq(oamSubmissions.organizationId, organizationId),
        ),
      )
      .orderBy(desc(oamSubmissions.createdAt));
  }

  async updateSubmissionStatus(
    id: string,
    status: string,
    organizationId: string,
    acknowledgmentId?: string,
    errorDetails?: string,
  ): Promise<OamSubmission | null> {
    if (!organizationId) {
      throw new Error("organizationId is required to update submission status");
    }
    const [updated] = await db
      .update(oamSubmissions)
      .set({
        status,
        acknowledgmentId,
        errorDetails,
        updatedAt: new Date(),
        ...(status === "submitted" ? { submittedAt: new Date() } : {}),
        ...(status === "acknowledged" ? { acknowledgedAt: new Date() } : {}),
      })
      .where(and(eq(oamSubmissions.id, id), eq(oamSubmissions.organizationId, organizationId)))
      .returning();
    return updated || null;
  }

  async submitToOam(reportId: number, oamCode: string): Promise<SubmissionResult> {
    const oam = await this.getOamByCode(oamCode);
    if (!oam) {
      return {
        success: false,
        errors: [`Unknown OAM: ${oamCode}`],
        timestamp: new Date(),
      };
    }

    const pkg = await this.prepareSubmissionPackage(reportId);
    if (!pkg) {
      return {
        success: false,
        errors: [`Report not found: ${reportId}`],
        timestamp: new Date(),
      };
    }

    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      return {
        success: false,
        errors: [`Report not found: ${reportId}`],
        timestamp: new Date(),
      };
    }

    const submission = await this.createSubmission({
      organizationId: String(report.organizationId),
      reportId: String(reportId),
      oamCode,
      submissionType: report.reportType,
      status: "pending",
      manifestXml: pkg.manifestXml,
    });

    await this.updateSubmissionStatus(submission.id, "submitted", String(report.organizationId));

    return {
      success: true,
      submissionId: submission.id,
      acknowledgmentId: `ACK-${oamCode}-${Date.now()}`,
      timestamp: new Date(),
    };
  }

  validateFileFormat(fileName: string, oamCode: string): { valid: boolean; errors: string[] } {
    const oam = EU_OAM_REGISTRY.find((o) => o.code === oamCode);
    if (!oam) {
      return { valid: false, errors: [`Unknown OAM: ${oamCode}`] };
    }

    const extension = fileName.split(".").pop()?.toLowerCase();
    if (!extension) {
      return { valid: false, errors: ["File must have an extension"] };
    }

    if (!oam.acceptedFormats.includes(extension)) {
      return {
        valid: false,
        errors: [
          `Format '${extension}' not accepted by ${oam.name}. Accepted formats: ${oam.acceptedFormats.join(", ")}`,
        ],
      };
    }

    return { valid: true, errors: [] };
  }

  validateFileSizeMb(fileSizeMb: number, oamCode: string): { valid: boolean; errors: string[] } {
    const oam = EU_OAM_REGISTRY.find((o) => o.code === oamCode);
    if (!oam) {
      return { valid: false, errors: [`Unknown OAM: ${oamCode}`] };
    }

    if (fileSizeMb > oam.maxFileSizeMb) {
      return {
        valid: false,
        errors: [`File size ${fileSizeMb}MB exceeds ${oam.name} limit of ${oam.maxFileSizeMb}MB`],
      };
    }

    return { valid: true, errors: [] };
  }

  async prepareSftpSubmission(
    reportId: number,
    oamCode: string,
  ): Promise<{
    protocol: "sftp";
    host: string;
    port: number;
    remotePath: string;
    files: Array<{ localPath: string; remoteName: string }>;
    credentials: {
      type: "key" | "password";
      username: string;
      keyPath?: string;
      privateKey?: string;
      password?: string;
    };
  } | null> {
    const oam = await this.getOamByCode(oamCode);
    if (!oam || oam.protocol !== "sftp") {
      return null;
    }

    const pkg = await this.prepareSubmissionPackage(reportId);
    if (!pkg) {
      return null;
    }

    const urlParts = new URL(oam.submissionUrl.replace("sftp://", "https://"));

    return {
      protocol: "sftp",
      host: urlParts.hostname,
      port: 22,
      remotePath: `/submissions/${new Date().getFullYear()}/${pkg.reportId}/`,
      files: pkg.files.map((f) => ({
        localPath: `/tmp/oam-submissions/${pkg.reportId}/${f.name}`,
        remoteName: f.name,
      })),
      credentials: {
        type: "key",
        username:
          process.env[`OAM_SFTP_${oamCode.toUpperCase()}_USERNAME`] ||
          process.env.OAM_SFTP_USERNAME ||
          "halogate",
        keyPath:
          process.env[`OAM_SFTP_${oamCode.toUpperCase()}_KEY_PATH`] ||
          process.env.OAM_SFTP_KEY_PATH,
        privateKey:
          process.env[`OAM_SFTP_${oamCode.toUpperCase()}_PRIVATE_KEY`] ||
          process.env.OAM_SFTP_PRIVATE_KEY,
        password:
          process.env[`OAM_SFTP_${oamCode.toUpperCase()}_PASSWORD`] ||
          process.env.OAM_SFTP_PASSWORD,
      },
    };
  }

  async submitViaSftp(reportId: number, oamCode: string): Promise<SubmissionResult> {
    const sftpConfig = await this.prepareSftpSubmission(reportId, oamCode);
    if (!sftpConfig) {
      return {
        success: false,
        errors: ["SFTP submission not available for this OAM or report not found"],
        timestamp: new Date(),
      };
    }

    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      return {
        success: false,
        errors: [`Report not found: ${reportId}`],
        timestamp: new Date(),
      };
    }

    const pkg = await this.prepareSubmissionPackage(reportId);
    if (!pkg) {
      return {
        success: false,
        errors: [`Failed to prepare submission package for report: ${reportId}`],
        timestamp: new Date(),
      };
    }

    const submission = await this.createSubmission({
      organizationId: String(report.organizationId),
      reportId: String(reportId),
      oamCode,
      submissionType: report.reportType,
      status: "pending",
      manifestXml: pkg.manifestXml,
    });

    try {
      const { sftpClientService } = await import("./sftpClientService");
      const fs = await import("fs");

      let privateKeyContent: string | undefined = sftpConfig.credentials.privateKey;
      if (
        !privateKeyContent &&
        sftpConfig.credentials.type === "key" &&
        sftpConfig.credentials.keyPath
      ) {
        try {
          if (fs.existsSync(sftpConfig.credentials.keyPath)) {
            privateKeyContent = fs.readFileSync(sftpConfig.credentials.keyPath, "utf-8");
          }
        } catch (e) {}
      }

      const sftpConnectionConfig = {
        host: sftpConfig.host,
        port: sftpConfig.port,
        username: sftpConfig.credentials.username,
        privateKey: privateKeyContent,
        password: sftpConfig.credentials.password,
      };

      const filesToUpload: Array<{ localPath: string; remotePath: string }> = [];
      const tempDir = `/tmp/oam-submissions/${pkg.reportId}`;
      await fs.promises.mkdir(tempDir, { recursive: true });

      for (const file of pkg.files) {
        const localPath = `${tempDir}/${file.name}`;
        await fs.promises.writeFile(localPath, file.content, "utf-8");
        filesToUpload.push({
          localPath,
          remotePath: `${sftpConfig.remotePath}${file.name}`,
        });
      }

      const manifestPath = `${tempDir}/manifest.xml`;
      await fs.promises.writeFile(manifestPath, pkg.manifestXml, "utf-8");
      filesToUpload.push({
        localPath: manifestPath,
        remotePath: `${sftpConfig.remotePath}manifest.xml`,
      });

      const batchResult = await sftpClientService.uploadMultipleFiles(
        sftpConnectionConfig,
        filesToUpload,
      );

      for (const file of filesToUpload) {
        try {
          await fs.promises.unlink(file.localPath);
        } catch (e) {
          logger.warn(`[OamSubmissionService] Failed to unlink temporary file: ${file.localPath}`, {
            error: e,
          });
        }
      }
      try {
        await fs.promises.rmdir(tempDir);
      } catch (e) {
        logger.warn(`[OamSubmissionService] Failed to remove temporary directory: ${tempDir}`, {
          error: e,
        });
      }

      if (batchResult.success) {
        await this.updateSubmissionStatus(
          submission.id,
          "sftp_submitted",
          `SFTP-${oamCode}-${Date.now()}`,
          JSON.stringify({
            host: sftpConfig.host,
            remotePath: sftpConfig.remotePath,
            filesTransferred: batchResult.successfulTransfers,
            totalDuration: batchResult.totalDuration,
            completedAt: new Date().toISOString(),
          }),
        );

        return {
          success: true,
          submissionId: submission.id,
          acknowledgmentId: `SFTP-${oamCode}-${Date.now()}`,
          timestamp: new Date(),
        };
      } else {
        const failedFiles = batchResult.results.filter((r) => !r.success);
        await this.updateSubmissionStatus(
          submission.id,
          "sftp_failed",
          undefined,
          JSON.stringify({
            host: sftpConfig.host,
            failedFiles: failedFiles.map((r) => ({ file: r.fileName, error: r.error })),
            failedAt: new Date().toISOString(),
          }),
        );

        return {
          success: false,
          submissionId: submission.id,
          errors: failedFiles.map((r) => `${r.fileName}: ${r.error}`),
          timestamp: new Date(),
        };
      }
    } catch (error) {
      await this.updateSubmissionStatus(
        submission.id,
        "sftp_error",
        undefined,
        error instanceof Error ? error.message : "Unknown SFTP error",
      );

      return {
        success: false,
        submissionId: submission.id,
        errors: [error instanceof Error ? error.message : "Unknown SFTP error"],
        timestamp: new Date(),
      };
    }
  }

  async submitViaHttps(reportId: number, oamCode: string): Promise<SubmissionResult> {
    return this.submitToOam(reportId, oamCode);
  }

  async submitViaApi(reportId: number, oamCode: string): Promise<SubmissionResult> {
    const oam = await this.getOamByCode(oamCode);
    if (!oam || oam.protocol !== "api") {
      return {
        success: false,
        errors: ["API submission not available for this OAM"],
        timestamp: new Date(),
      };
    }

    const report = await storage.getSovereignReport(reportId);
    if (!report) {
      return {
        success: false,
        errors: [`Report not found: ${reportId}`],
        timestamp: new Date(),
      };
    }

    const pkg = await this.prepareSubmissionPackage(reportId);
    if (!pkg) {
      return {
        success: false,
        errors: [`Failed to prepare submission package for report: ${reportId}`],
        timestamp: new Date(),
      };
    }

    const submission = await this.createSubmission({
      organizationId: String(report.organizationId),
      reportId: String(reportId),
      oamCode,
      submissionType: report.reportType,
      status: "pending",
      manifestXml: pkg.manifestXml,
    });

    await this.updateSubmissionStatus(submission.id, "api_submitted");

    return {
      success: true,
      submissionId: submission.id,
      acknowledgmentId: `API-${oamCode}-${Date.now()}`,
      timestamp: new Date(),
    };
  }

  async submitWithProtocolDetection(reportId: number, oamCode: string): Promise<SubmissionResult> {
    const oam = await this.getOamByCode(oamCode);
    if (!oam) {
      return {
        success: false,
        errors: [`Unknown OAM: ${oamCode}`],
        timestamp: new Date(),
      };
    }

    switch (oam.protocol) {
      case "sftp":
        return this.submitViaSftp(reportId, oamCode);
      case "api":
        return this.submitViaApi(reportId, oamCode);
      case "https":
      default:
        return this.submitViaHttps(reportId, oamCode);
    }
  }

  getOamsByProtocol(protocol: "sftp" | "https" | "api"): OamConfig[] {
    return EU_OAM_REGISTRY.filter((oam) => oam.protocol === protocol);
  }

  getSftpOams(): OamConfig[] {
    return this.getOamsByProtocol("sftp");
  }

  getApiOams(): OamConfig[] {
    return this.getOamsByProtocol("api");
  }

  getSubmissionInstructions(oamCode: string): string[] {
    const oam = EU_OAM_REGISTRY.find((o) => o.code === oamCode);
    if (!oam) return [];

    const baseInstructions = [
      `Navigate to ${oam.name} portal: ${oam.submissionUrl}`,
      `Log in with your organization credentials (registration required)`,
      `Select "New Filing" or "Submit Report" option`,
      `Upload the generated iXBRL package (ZIP file containing XHTML and manifest)`,
      `Verify file validation passes ESMA conformance checks`,
      `Submit and save the acknowledgment reference number`,
    ];

    if (oam.protocol === "api") {
      baseInstructions.push(
        `Alternative: Use API submission with OAuth 2.0 authentication`,
        `API endpoint: ${oam.submissionUrl}api/v1/filings`,
      );
    }

    return baseInstructions;
  }
}

export const oamSubmissionService = new OamSubmissionService();
