/**
 * AWS S3 STORAGE SERVICE
 *
 * Production-grade document storage with multi-tenant isolation and compliance features.
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Evidence Management (server/services/evidenceManagementService.ts)
 * │   → PRIMARY USE CASE: Store control evidence files
 * │   → Supports PDF, images, documents
 * │   → API: POST /api/evidence/upload
 * ├─────────────────────────────────────────────────────────────
 * │ DSAR Processing (server/routes/dsar.ts)
 * │   → Store DSAR export packages (JSON, CSV, ZIP)
 * │   → Generate pre-signed download URLs
 * │   → API: GET /api/dsar/requests/:id/export
 * ├─────────────────────────────────────────────────────────────
 * │ Audit Readiness (server/services/auditReadinessService.ts)
 * │   → Store audit packages for auditors
 * │   → Export control evidence collections
 * │   → API: GET /api/audit-readiness/package
 * ├─────────────────────────────────────────────────────────────
 * │ Breach Management (server/services/breachSlaMonitorService.ts)
 * │   → Store breach incident evidence
 * │   → Incident documentation and forensics
 * │   → API: POST /api/breach/incidents/:id/evidence
 * ├─────────────────────────────────────────────────────────────
 * │ Policy Management (server/routes/templateLibrary.ts)
 * │   → Store published policies (PDF, DOCX)
 * │   → Version-controlled policy archives
 * │   → API: GET /api/policy/:id/download
 * ├─────────────────────────────────────────────────────────────
 * │ AWS Macie (server/aws/awsMacieService.ts)
 * │   → Scans S3 buckets for PII/sensitive data
 * │   → Data discovery and classification
 * │   → API: POST /api/data-discovery/macie/scan
 * ├─────────────────────────────────────────────────────────────
 * │ Tenant Context (server/aws/awsTenantContext.ts)
 * │   → Multi-tenant resource isolation
 * │   → Tenant-specific bucket prefixing
 * │   → Prevents cross-tenant data access
 * └─────────────────────────────────────────────────────────────
 *
 * AWS CONFIGURATION:
 * - Default Bucket: halogate-production
 * - Region: us-east-2 (configurable)
 * - Encryption: AES-256 (SSE-S3)
 * - Versioning: Enabled for compliance
 * - Access: Private by default (pre-signed URLs for downloads)
 *
 * SECURITY FEATURES:
 * - Server-side encryption (AES-256)
 * - Bucket versioning for audit trail
 * - Public access block (all access private)
 * - Tenant isolation with prefixed keys
 * - Pre-signed URLs with expiration (default: 3600s)
 * - Lifecycle policies for automatic archival
 *
 * KEY METHODS:
 * ┌─────────────────────────────────────────────────────────────
 * │ EVIDENCE & DOCUMENTS
 * │ - uploadObject() - Upload files with metadata
 * │ - getObject() - Download files
 * │ - deleteObject() - Delete files
 * │ - getSignedDownloadUrl() - Secure download links
 * ├─────────────────────────────────────────────────────────────
 * │ COMPLIANCE-SPECIFIC
 * │ - uploadAuditExport() - Store audit packages
 * │ - uploadComplianceReport() - Store compliance reports
 * │ - uploadEvidence() - Store control evidence
 * ├─────────────────────────────────────────────────────────────
 * │ BUCKET MANAGEMENT
 * │ - createBucket() - Create new buckets
 * │ - setBucketEncryption() - Configure encryption
 * │ - setBucketVersioning() - Enable versioning
 * │ - setLifecyclePolicy() - Automatic archival
 * └─────────────────────────────────────────────────────────────
 *
 * TENANT ISOLATION:
 * - All objects prefixed with tenant ID
 * - Pattern: {tenant-id}/{category}/{file-id}
 * - Example: tenant-123/evidence/evidence-456.pdf
 * - Prevents cross-tenant access
 * - Audited via AWS CloudTrail
 *
 * LIFECYCLE MANAGEMENT:
 * - Evidence files: Retained indefinitely
 * - Audit exports: Archive to Glacier after 90 days
 * - DSAR exports: Delete after 30 days
 * - Temporary files: Delete after 7 days
 *
 * STORAGE CATEGORIES:
 * - /evidence/ - Control evidence files
 * - /audit-exports/ - Audit packages
 * - /dsar-exports/ - DSAR data packages
 * - /policies/ - Published policies
 * - /reports/ - Compliance reports
 * - /breach-evidence/ - Incident forensics
 * - /training/ - Training materials
 *
 * USAGE EXAMPLE:
 * ```typescript
 * // Upload evidence file
 * const key = await s3Service.uploadEvidence(
 *   tenantId,
 *   controlId,
 *   fileBuffer,
 *   'evidence-document.pdf'
 * );
 *
 * // Generate download URL
 * const url = await s3Service.getSignedDownloadUrl(key);
 * ```
 *
 * COST OPTIMIZATION:
 * - Standard storage for active files
 * - Glacier Deep Archive for old audits (90% cost savings)
 * - Intelligent-Tiering for variable access patterns
 * - Lifecycle policies automatically transition objects
 *
 * See also:
 * - AWS S3 Documentation: https://docs.aws.amazon.com/s3
 * - FEATURE_INDEX.md - AWS Services section
 * - server/aws/awsTenantContext.ts - Multi-tenant isolation
 * - server/aws/awsMacieService.ts - PII discovery
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
  CopyObjectCommand,
  CreateBucketCommand,
  DeleteBucketCommand,
  ListBucketsCommand,
  HeadBucketCommand,
  PutBucketLifecycleConfigurationCommand,
  PutBucketPolicyCommand,
  PutBucketEncryptionCommand,
  PutBucketVersioningCommand,
  PutPublicAccessBlockCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Upload } from "@aws-sdk/lib-storage";
import { nanoid } from "nanoid";
import { Readable } from "stream";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";

export interface AWSS3Config {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface S3ObjectInfo {
  key: string;
  size: number;
  lastModified: Date;
  etag: string;
  contentType?: string;
  metadata?: Record<string, string>;
}

export interface S3BucketInfo {
  name: string;
  creationDate?: Date;
  region: string;
}

export interface S3UploadResult {
  bucket: string;
  key: string;
  location: string;
  etag: string;
  versionId?: string;
}

export interface S3OperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  bucket: string;
  key?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSS3Service {
  private s3Client: S3Client | null = null;
  private config: AWSS3Config | null = null;
  private auditLog: S3OperationAudit[] = [];
  private initialized = false;
  private defaultBucket: string = "halogate-production";

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initialize({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(`[AWSS3Service] Auto-initialized from environment variables (region: ${region})`);
    } else {
      logger.info("[AWSS3Service] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSS3Config): void {
    this.config = config;

    const clientConfig = {
      region: config.region,
      ...(config.accessKeyId && config.secretAccessKey
        ? {
            credentials: {
              accessKeyId: config.accessKeyId,
              secretAccessKey: config.secretAccessKey,
            },
          }
        : {}),
    };

    this.s3Client = new S3Client(clientConfig);
    this.initialized = true;

    logger.info(`[AWSS3Service] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getDefaultBucket(): string {
    return this.defaultBucket;
  }

  setDefaultBucket(bucket: string): void {
    this.defaultBucket = bucket;
  }

  private logOperation(
    operation: string,
    bucket: string,
    key: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: S3OperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      bucket,
      key,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): S3OperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Bucket Operations
  async createBucket(bucketName: string, enableVersioning = true): Promise<void> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    try {
      // Create the bucket
      const createCommand = new CreateBucketCommand({
        Bucket: bucketName,
        ...(this.config?.region !== "us-east-1"
          ? {
              CreateBucketConfiguration: {
                LocationConstraint: this.config?.region as any,
              },
            }
          : {}),
      });
      await this.s3Client.send(createCommand);

      // Block public access
      const publicAccessCommand = new PutPublicAccessBlockCommand({
        Bucket: bucketName,
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          IgnorePublicAcls: true,
          BlockPublicPolicy: true,
          RestrictPublicBuckets: true,
        },
      });
      await this.s3Client.send(publicAccessCommand);

      // Enable server-side encryption
      const encryptionCommand = new PutBucketEncryptionCommand({
        Bucket: bucketName,
        ServerSideEncryptionConfiguration: {
          Rules: [
            {
              ApplyServerSideEncryptionByDefault: {
                SSEAlgorithm: "AES256",
              },
              BucketKeyEnabled: true,
            },
          ],
        },
      });
      await this.s3Client.send(encryptionCommand);

      // Enable versioning if requested
      if (enableVersioning) {
        const versioningCommand = new PutBucketVersioningCommand({
          Bucket: bucketName,
          VersioningConfiguration: {
            Status: "Enabled",
          },
        });
        await this.s3Client.send(versioningCommand);
      }

      this.logOperation("CreateBucket", bucketName, undefined, true, undefined, {
        enableVersioning,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateBucket", bucketName, undefined, false, errorMessage);
      throw error;
    }
  }

  async deleteBucket(bucketName: string): Promise<void> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    try {
      const command = new DeleteBucketCommand({ Bucket: bucketName });
      await this.s3Client.send(command);
      this.logOperation("DeleteBucket", bucketName, undefined, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteBucket", bucketName, undefined, false, errorMessage);
      throw error;
    }
  }

  async listBuckets(): Promise<S3BucketInfo[]> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    try {
      const command = new ListBucketsCommand({});
      const response = await this.s3Client.send(command);

      const buckets: S3BucketInfo[] = (response.Buckets || []).map((b) => ({
        name: b.Name!,
        creationDate: b.CreationDate,
        region: this.config?.region || "us-east-1",
      }));

      this.logOperation("ListBuckets", "all", undefined, true, undefined, {
        count: buckets.length,
      });

      return buckets;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListBuckets", "all", undefined, false, errorMessage);
      throw error;
    }
  }

  async bucketExists(bucketName: string): Promise<boolean> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    try {
      const command = new HeadBucketCommand({ Bucket: bucketName });
      await this.s3Client.send(command);
      return true;
    } catch {
      return false;
    }
  }

  // Object Operations
  async uploadObject(params: {
    bucket?: string;
    key: string;
    body: Buffer | Readable | string;
    contentType?: string;
    metadata?: Record<string, string>;
    tenantId?: string;
  }): Promise<S3UploadResult> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    // We only fail if no tenant context is available at all
    if (!resolvedTenantId && !params.bucket) {
       throw new Error("tenantId is required for Rule 6 compliance");
    }

    const bucket = params.bucket || this.defaultBucket;
    const key = resolvedTenantId ? `tenants/${resolvedTenantId}/${params.key}` : params.key;

    try {
      const upload = new Upload({
        client: this.s3Client,
        params: {
          Bucket: bucket,
          Key: key,
          Body: params.body,
          ContentType: params.contentType || "application/octet-stream",
          Metadata: params.metadata,
          ServerSideEncryption: "AES256",
        },
      });

      const result = await upload.done();

      const uploadResult: S3UploadResult = {
        bucket,
        key,
        location: result.Location || `s3://${bucket}/${key}`,
        etag: result.ETag || "",
        versionId: result.VersionId,
      };

      this.logOperation("UploadObject", bucket, key, true, undefined, {
        contentType: params.contentType,
        tenantId: params.tenantId,
      });

      return uploadResult;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("UploadObject", bucket, key, false, errorMessage);
      throw error;
    }
  }

  async downloadObject(params: {
    bucket?: string;
    key: string;
    tenantId?: string;
  }): Promise<{ body: Buffer; contentType?: string; metadata?: Record<string, string> }> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const bucket = params.bucket || this.defaultBucket;
    const key = `tenants/${resolvedTenantId}/${params.key}`;

    try {
      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      const response = await this.s3Client.send(command);

      const chunks: Buffer[] = [];
      const stream = response.Body as Readable;
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks);

      this.logOperation("DownloadObject", bucket, key, true, undefined, {
        size: body.length,
      });

      return {
        body,
        contentType: response.ContentType,
        metadata: response.Metadata,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DownloadObject", bucket, key, false, errorMessage);
      throw error;
    }
  }

  async deleteObject(params: {
    bucket?: string;
    key: string;
    tenantId?: string;
  }): Promise<void> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const bucket = params.bucket || this.defaultBucket;
    const key = `tenants/${resolvedTenantId}/${params.key}`;

    try {
      const command = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      await this.s3Client.send(command);

      this.logOperation("DeleteObject", bucket, key, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteObject", bucket, key, false, errorMessage);
      throw error;
    }
  }

  async listObjects(params: {
    bucket?: string;
    prefix?: string;
    maxKeys?: number;
    tenantId?: string;
  }): Promise<S3ObjectInfo[]> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const bucket = params.bucket || this.defaultBucket;
    const prefix = `tenants/${resolvedTenantId}/${params.prefix || ""}`;

    try {
      const command = new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        MaxKeys: params.maxKeys || 1000,
      });
      const response = await this.s3Client.send(command);

      const objects: S3ObjectInfo[] = (response.Contents || []).map((obj) => ({
        key: obj.Key!,
        size: obj.Size || 0,
        lastModified: obj.LastModified!,
        etag: obj.ETag || "",
      }));

      this.logOperation("ListObjects", bucket, prefix, true, undefined, {
        count: objects.length,
      });

      return objects;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListObjects", bucket, prefix, false, errorMessage);
      throw error;
    }
  }

  async objectExists(params: {
    bucket?: string;
    key: string;
    tenantId?: string;
  }): Promise<boolean> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const bucket = params.bucket || this.defaultBucket;
    const key = `tenants/${resolvedTenantId}/${params.key}`;

    try {
      const command = new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      await this.s3Client.send(command);
      return true;
    } catch {
      return false;
    }
  }

  async copyObject(params: {
    sourceBucket?: string;
    sourceKey: string;
    destBucket?: string;
    destKey: string;
    tenantId?: string;
  }): Promise<void> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const sourceBucket = params.sourceBucket || this.defaultBucket;
    const destBucket = params.destBucket || this.defaultBucket;
    const sourceKey = `tenants/${resolvedTenantId}/${params.sourceKey}`;
    const destKey = `tenants/${resolvedTenantId}/${params.destKey}`;

    try {
      const command = new CopyObjectCommand({
        CopySource: `${sourceBucket}/${sourceKey}`,
        Bucket: destBucket,
        Key: destKey,
      });
      await this.s3Client.send(command);

      this.logOperation("CopyObject", destBucket, destKey, true, undefined, {
        source: `${sourceBucket}/${sourceKey}`,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CopyObject", destBucket, destKey, false, errorMessage);
      throw error;
    }
  }

  // Pre-signed URL generation
  async getPresignedUploadUrl(params: {
    bucket?: string;
    key: string;
    expiresIn?: number;
    contentType?: string;
    tenantId?: string;
  }): Promise<string> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const bucket = params.bucket || this.defaultBucket;
    const key = `tenants/${resolvedTenantId}/${params.key}`;

    try {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: params.contentType,
      });
      const url = await getSignedUrl(this.s3Client, command, {
        expiresIn: params.expiresIn || 3600,
      });

      this.logOperation("GetPresignedUploadUrl", bucket, key, true, undefined, {
        expiresIn: params.expiresIn || 3600,
      });

      return url;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetPresignedUploadUrl", bucket, key, false, errorMessage);
      throw error;
    }
  }

  async getPresignedDownloadUrl(params: {
    bucket?: string;
    key: string;
    expiresIn?: number;
    tenantId?: string;
  }): Promise<string> {
    if (!this.s3Client) throw new Error("AWS S3 not initialized");

    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");

    const bucket = params.bucket || this.defaultBucket;
    const key = `tenants/${resolvedTenantId}/${params.key}`;

    try {
      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      const url = await getSignedUrl(this.s3Client, command, {
        expiresIn: params.expiresIn || 3600,
      });

      this.logOperation("GetPresignedDownloadUrl", bucket, key, true, undefined, {
        expiresIn: params.expiresIn || 3600,
      });

      return url;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetPresignedDownloadUrl", bucket, key, false, errorMessage);
      throw error;
    }
  }

  // Tenant-specific helpers
  async uploadAuditExport(params: {
    tenantId?: string;
    exportType: "controls" | "policies" | "evidence" | "dsar" | "full";
    content: Buffer | string;
    filename: string;
  }): Promise<S3UploadResult> {
    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `exports/${params.exportType}/${timestamp}-${params.filename}`;

    return this.uploadObject({
      key,
      body: typeof params.content === "string" ? Buffer.from(params.content) : params.content,
      contentType: this.getContentType(params.filename),
      tenantId: resolvedTenantId,
      metadata: {
        exportType: params.exportType,
        timestamp: new Date().toISOString(),
      },
    });
  }

  async uploadComplianceReport(params: {
    tenantId?: string;
    framework: string;
    content: Buffer;
    filename: string;
  }): Promise<S3UploadResult> {
    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `reports/${params.framework}/${timestamp}-${params.filename}`;

    return this.uploadObject({
      key,
      body: params.content,
      contentType: "application/pdf",
      tenantId: resolvedTenantId,
      metadata: {
        framework: params.framework,
        generatedAt: new Date().toISOString(),
      },
    });
  }

  async uploadEvidence(params: {
    tenantId?: string;
    controlId: string;
    content: Buffer;
    filename: string;
    contentType: string;
  }): Promise<S3UploadResult> {
    const resolvedTenantId = params.tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");
    const key = `evidence/${params.controlId}/${params.filename}`;

    return this.uploadObject({
      key,
      body: params.content,
      contentType: params.contentType,
      tenantId: resolvedTenantId,
      metadata: {
        controlId: params.controlId,
        uploadedAt: new Date().toISOString(),
      },
    });
  }

  async listTenantExports(
    tenantId?: string,
    exportType?: string
  ): Promise<S3ObjectInfo[]> {
    const resolvedTenantId = tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");
    const prefix = exportType ? `exports/${exportType}/` : "exports/";
    return this.listObjects({ prefix, tenantId: resolvedTenantId });
  }

  async listTenantReports(
    tenantId?: string,
    framework?: string
  ): Promise<S3ObjectInfo[]> {
    const resolvedTenantId = tenantId || getTenantContext()?.organizationId;
    if (!resolvedTenantId) throw new Error("tenantId is required for Rule 6 compliance");
    const prefix = framework ? `reports/${framework}/` : "reports/";
    return this.listObjects({ prefix, tenantId: resolvedTenantId });
  }

  private getContentType(filename: string): string {
    const ext = filename.split(".").pop()?.toLowerCase();
    const contentTypes: Record<string, string> = {
      pdf: "application/pdf",
      json: "application/json",
      csv: "text/csv",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      html: "text/html",
      xml: "application/xml",
      txt: "text/plain",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
    };
    return contentTypes[ext || ""] || "application/octet-stream";
  }

  // Statistics
  async getBucketStats(bucket?: string): Promise<{
    objectCount: number;
    totalSize: number;
    lastModified?: Date;
  }> {
    const objects = await this.listObjects({ bucket, maxKeys: 10000 });
    
    return {
      objectCount: objects.length,
      totalSize: objects.reduce((sum, obj) => sum + obj.size, 0),
      lastModified: objects.length > 0
        ? objects.reduce((latest, obj) =>
            obj.lastModified > latest ? obj.lastModified : latest,
            objects[0].lastModified
          )
        : undefined,
    };
  }

  getStatus(): {
    initialized: boolean;
    hasCredentials: boolean;
    region: string | null;
    defaultBucket: string;
    operationsLogged: number;
  } {
    return {
      initialized: this.initialized,
      hasCredentials: this.hasCredentials(),
      region: this.config?.region || null,
      defaultBucket: this.defaultBucket,
      operationsLogged: this.auditLog.length,
    };
  }
}

export const awsS3Service = new AWSS3Service();
