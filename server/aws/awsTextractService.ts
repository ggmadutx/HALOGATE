/**
 * AWS Textract Service
 *
 * Production-grade OCR and document analysis service
 * - Document text detection (OCR)
 * - Form and table analysis
 * - Expense document analysis
 * - ID document analysis
 * - Async batch processing
 */

import {
  TextractClient,
  DetectDocumentTextCommand,
  AnalyzeDocumentCommand,
  AnalyzeExpenseCommand,
  AnalyzeIDCommand,
  StartDocumentTextDetectionCommand,
  StartDocumentAnalysisCommand,
  GetDocumentTextDetectionCommand,
  GetDocumentAnalysisCommand,
} from "@aws-sdk/client-textract";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSTextractConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface DocumentInput {
  s3Object?: {
    bucket: string;
    name: string;
    version?: string;
  };
  bytes?: Buffer | Uint8Array;
}

export interface DetectedText {
  text: string;
  confidence: number;
  page?: number;
  geometry?: {
    boundingBox?: {
      width: number;
      height: number;
      left: number;
      top: number;
    };
    polygon?: Array<{ x: number; y: number }>;
  };
}

export interface AnalysisBlock {
  type: string;
  text?: string;
  confidence?: number;
  geometry?: {
    boundingBox?: {
      width: number;
      height: number;
      left: number;
      top: number;
    };
    polygon?: Array<{ x: number; y: number }>;
  };
  childBlocks?: string[];
}

export interface DetectDocumentTextResult {
  documentMetadata: {
    pages: number;
  };
  detectedText: DetectedText[];
  rawResponse: any;
}

export interface AnalyzeDocumentResult {
  documentMetadata: {
    pages: number;
  };
  blocks: AnalysisBlock[];
  keyValuePairs: Array<{
    key: string;
    value: string;
    confidence: number;
  }>;
  tables: Array<{
    rows: number;
    columns: number;
    cells: Array<{
      rowIndex: number;
      columnIndex: number;
      text: string;
      confidence: number;
    }>;
  }>;
  rawResponse: any;
}

export interface AnalyzeExpenseResult {
  documentMetadata: {
    pages: number;
  };
  expenseDocuments: Array<{
    summaryFields: Array<{
      type: string;
      labelDetection?: {
        text: string;
        confidence: number;
      };
      valueDetection?: {
        text: string;
        confidence: number;
      };
    }>;
    lineItemGroups: Array<{
      lineItemGroupIndex: number;
      lineItems: Array<{
        lineItemExpenseFields: Array<{
          type: string;
          labelDetection?: {
            text: string;
            confidence: number;
          };
          valueDetection?: {
            text: string;
            confidence: number;
          };
        }>;
      }>;
    }>;
  }>;
  rawResponse: any;
}

export interface AnalyzeIdResult {
  documentMetadata: {
    pages: number;
  };
  identityDocuments: Array<{
    documentIndex: number;
    identityDocumentFields: Array<{
      type: string;
      valueDetection?: {
        text: string;
        confidence: number;
      };
      normalizedValueDetection?: {
        value: string;
        confidence: number;
      };
    }>;
  }>;
  rawResponse: any;
}

export interface AsyncJobResult {
  jobId: string;
  jobStatus: string;
  documentMetadata?: {
    pages: number;
  };
  blocks?: AnalysisBlock[];
  detectedText?: DetectedText[];
  statusMessage?: string;
  warnings?: string[];
}

export interface TextractOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  documentName?: string;
  jobId?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSTextractService {
  private textractClient: TextractClient | null = null;
  private config: AWSTextractConfig | null = null;
  private auditLog: TextractOperationAudit[] = [];
  private initialized = false;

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
      logger.info(
        `[AWSTextractService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info(
        "[AWSTextractService] Waiting for configuration - missing AWS credentials"
      );
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSTextractConfig): void {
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

    this.textractClient = new TextractClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSTextractService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    documentName: string | undefined,
    jobId: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: TextractOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      documentName,
      jobId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): TextractOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  /**
   * Detect text in a document (synchronous OCR)
   * Suitable for documents up to 5 MB
   */
  async detectDocumentText(
    document: DocumentInput
  ): Promise<DetectDocumentTextResult> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    const documentName = document.s3Object?.name || "buffer-document";

    try {
      const command = new DetectDocumentTextCommand({
        Document: {
          S3Object: document.s3Object
            ? {
                Bucket: document.s3Object.bucket,
                Name: document.s3Object.name,
                Version: document.s3Object.version,
              }
            : undefined,
          Bytes: document.bytes,
        },
      });

      const response = await this.textractClient.send(command);

      const detectedText: DetectedText[] = [];
      const blocks = response.Blocks || [];

      for (const block of blocks) {
        if (block.BlockType === "LINE" && block.Text) {
          detectedText.push({
            text: block.Text,
            confidence: block.Confidence || 0,
            page: block.Page,
            geometry: block.Geometry
              ? {
                  boundingBox: block.Geometry.BoundingBox
                    ? {
                        width: block.Geometry.BoundingBox.Width || 0,
                        height: block.Geometry.BoundingBox.Height || 0,
                        left: block.Geometry.BoundingBox.Left || 0,
                        top: block.Geometry.BoundingBox.Top || 0,
                      }
                    : undefined,
                  polygon: block.Geometry.Polygon?.map((p) => ({
                    x: p.X || 0,
                    y: p.Y || 0,
                  })),
                }
              : undefined,
          });
        }
      }

      const result: DetectDocumentTextResult = {
        documentMetadata: {
          pages: response.DocumentMetadata?.Pages || 0,
        },
        detectedText,
        rawResponse: response,
      };

      this.logOperation(
        "DetectDocumentText",
        documentName,
        undefined,
        true,
        undefined,
        {
          textLinesDetected: detectedText.length,
          pages: result.documentMetadata.pages,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "DetectDocumentText",
        documentName,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Analyze document for forms, tables, and key-value pairs
   */
  async analyzeDocument(
    document: DocumentInput,
    featureTypes: Array<"TABLES" | "FORMS" | "QUERIES" | "SIGNATURES"> = [
      "TABLES",
      "FORMS",
    ]
  ): Promise<AnalyzeDocumentResult> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    const documentName = document.s3Object?.name || "buffer-document";

    try {
      const command = new AnalyzeDocumentCommand({
        Document: {
          S3Object: document.s3Object
            ? {
                Bucket: document.s3Object.bucket,
                Name: document.s3Object.name,
                Version: document.s3Object.version,
              }
            : undefined,
          Bytes: document.bytes,
        },
        FeatureTypes: featureTypes,
      });

      const response = await this.textractClient.send(command);

      const blocks: AnalysisBlock[] = [];
      const keyValuePairs: Array<{
        key: string;
        value: string;
        confidence: number;
      }> = [];
      const tables: Array<{
        rows: number;
        columns: number;
        cells: Array<{
          rowIndex: number;
          columnIndex: number;
          text: string;
          confidence: number;
        }>;
      }> = [];

      const blockMap = new Map();
      const responseBlocks = response.Blocks || [];

      // Build block map for relationships
      for (const block of responseBlocks) {
        blockMap.set(block.Id, block);
      }

      // Process blocks
      for (const block of responseBlocks) {
        blocks.push({
          type: block.BlockType || "UNKNOWN",
          text: block.Text,
          confidence: block.Confidence,
          geometry: block.Geometry
            ? {
                boundingBox: block.Geometry.BoundingBox
                  ? {
                      width: block.Geometry.BoundingBox.Width || 0,
                      height: block.Geometry.BoundingBox.Height || 0,
                      left: block.Geometry.BoundingBox.Left || 0,
                      top: block.Geometry.BoundingBox.Top || 0,
                    }
                  : undefined,
                polygon: block.Geometry.Polygon?.map((p) => ({
                  x: p.X || 0,
                  y: p.Y || 0,
                })),
              }
            : undefined,
          childBlocks: block.Relationships?.filter(
            (r) => r.Type === "CHILD"
          ).flatMap((r) => r.Ids || []),
        });

        // Extract key-value pairs for FORMS
        if (block.BlockType === "KEY_VALUE_SET" && block.EntityTypes?.includes("KEY")) {
          const valueBlocks = block.Relationships?.find(
            (r) => r.Type === "VALUE"
          )?.Ids || [];

          const keyText = block.Text || "";
          const valueText = valueBlocks
            .map((id) => blockMap.get(id)?.Text || "")
            .join(" ");
          const confidence = block.Confidence || 0;

          keyValuePairs.push({
            key: keyText,
            value: valueText,
            confidence,
          });
        }

        // Extract tables
        if (block.BlockType === "TABLE") {
          const tableBlocks = block.Relationships?.find(
            (r) => r.Type === "CHILD"
          )?.Ids || [];
          const cells = tableBlocks
            .map((id) => blockMap.get(id))
            .filter((b) => b?.BlockType === "CELL")
            .map((cell) => {
              const text = cell.Relationships?.find(
                (r: any) => r.Type === "CHILD"
              )
                ?.Ids.map((id: string) => blockMap.get(id)?.Text || "")
                .join(" ") || "";
              return {
                rowIndex: cell.RowIndex || 0,
                columnIndex: cell.ColumnIndex || 0,
                text,
                confidence: cell.Confidence || 0,
              };
            });

          const maxRow = Math.max(...cells.map((c) => c.rowIndex), 0);
          const maxCol = Math.max(...cells.map((c) => c.columnIndex), 0);

          tables.push({
            rows: maxRow + 1,
            columns: maxCol + 1,
            cells,
          });
        }
      }

      const result: AnalyzeDocumentResult = {
        documentMetadata: {
          pages: response.DocumentMetadata?.Pages || 0,
        },
        blocks,
        keyValuePairs,
        tables,
        rawResponse: response,
      };

      this.logOperation(
        "AnalyzeDocument",
        documentName,
        undefined,
        true,
        undefined,
        {
          featureTypes,
          blocksFound: blocks.length,
          keyValuePairsFound: keyValuePairs.length,
          tablesFound: tables.length,
          pages: result.documentMetadata.pages,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AnalyzeDocument",
        documentName,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Analyze expense documents
   */
  async analyzeExpense(
    document: DocumentInput
  ): Promise<AnalyzeExpenseResult> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    const documentName = document.s3Object?.name || "buffer-document";

    try {
      const command = new AnalyzeExpenseCommand({
        Document: {
          S3Object: document.s3Object
            ? {
                Bucket: document.s3Object.bucket,
                Name: document.s3Object.name,
                Version: document.s3Object.version,
              }
            : undefined,
          Bytes: document.bytes,
        },
      });

      const response = await this.textractClient.send(command);

      const expenseDocuments = (response.ExpenseDocuments || []).map((doc) => ({
        summaryFields: (doc.SummaryFields || []).map((field) => ({
          type: field.Type?.Text || 'unknown',
          labelDetection: field.LabelDetection
            ? {
                text: field.LabelDetection.Text || "",
                confidence: field.LabelDetection.Confidence || 0,
              }
            : undefined,
          valueDetection: field.ValueDetection
            ? {
                text: field.ValueDetection.Text || "",
                confidence: field.ValueDetection.Confidence || 0,
              }
            : undefined,
        })),
        lineItemGroups: (doc.LineItemGroups || []).map((group) => ({
          lineItemGroupIndex: group.LineItemGroupIndex || 0,
          lineItems: (group.LineItems || []).map((item) => ({
            lineItemExpenseFields: (item.LineItemExpenseFields || []).map(
              (field) => ({
                type: field.Type?.Text || 'unknown',
                labelDetection: field.LabelDetection
                  ? {
                      text: field.LabelDetection.Text || "",
                      confidence: field.LabelDetection.Confidence || 0,
                    }
                  : undefined,
                valueDetection: field.ValueDetection
                  ? {
                      text: field.ValueDetection.Text || "",
                      confidence: field.ValueDetection.Confidence || 0,
                    }
                  : undefined,
              })
            ),
          })),
        })),
      }));

      const result: AnalyzeExpenseResult = {
        documentMetadata: {
          pages: response.DocumentMetadata?.Pages || 0,
        },
        expenseDocuments,
        rawResponse: response,
      };

      this.logOperation(
        "AnalyzeExpense",
        documentName,
        undefined,
        true,
        undefined,
        {
          expenseDocumentsFound: expenseDocuments.length,
          pages: result.documentMetadata.pages,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AnalyzeExpense",
        documentName,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Analyze ID documents
   */
  async analyzeId(document: DocumentInput): Promise<AnalyzeIdResult> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    const documentName = document.s3Object?.name || "buffer-document";

    try {
      const command = new AnalyzeIDCommand({
        DocumentPages: [
          {
            S3Object: document.s3Object
              ? {
                  Bucket: document.s3Object.bucket,
                  Name: document.s3Object.name,
                  Version: document.s3Object.version,
                }
              : undefined,
            Bytes: document.bytes,
          },
        ],
      });

      const response = await this.textractClient.send(command);

      const identityDocuments = ((response as any).IdentityDocuments || []).map((doc: any) => ({
        documentIndex: doc.DocumentIndex || 0,
        identityDocumentFields: (doc.IdentityDocumentFields || []).map(
          (field: any) => ({
            type: field.Type || "UNKNOWN",
            valueDetection: field.ValueDetection
              ? {
                  text: field.ValueDetection.Text || "",
                  confidence: field.ValueDetection.Confidence || 0,
                }
              : undefined,
            normalizedValueDetection: field.NormalizedValueDetection
              ? {
                  value: field.NormalizedValueDetection.Value || "",
                  confidence: field.NormalizedValueDetection.Confidence || 0,
                }
              : undefined,
          })
        ),
      }));

      const result: AnalyzeIdResult = {
        documentMetadata: {
          pages: (response as any).DocumentMetadata?.Pages || 0,
        },
        identityDocuments,
        rawResponse: response,
      };

      this.logOperation(
        "AnalyzeId",
        documentName,
        undefined,
        true,
        undefined,
        {
          identityDocumentsFound: identityDocuments.length,
          pages: result.documentMetadata.pages,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "AnalyzeId",
        documentName,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Start asynchronous text detection job
   * Suitable for large documents or batch processing
   */
  async startDocumentTextDetection(params: {
    s3Bucket: string;
    s3Key: string;
    clientRequestToken?: string;
    notificationChannel?: {
      SNSTopicArn: string;
      RoleArn: string;
    };
    jobTag?: string;
  }): Promise<string> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    try {
      const command = new StartDocumentTextDetectionCommand({
        DocumentLocation: {
          S3Object: {
            Bucket: params.s3Bucket,
            Name: params.s3Key,
          },
        },
        ClientRequestToken: params.clientRequestToken || nanoid(),
        NotificationChannel: params.notificationChannel,
        JobTag: params.jobTag,
      });

      const response = await this.textractClient.send(command);
      const jobId = response.JobId || "";

      this.logOperation(
        "StartDocumentTextDetection",
        params.s3Key,
        jobId,
        true,
        undefined,
        {
          s3Bucket: params.s3Bucket,
          s3Key: params.s3Key,
        }
      );

      return jobId;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "StartDocumentTextDetection",
        params.s3Key,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Start asynchronous document analysis job
   */
  async startDocumentAnalysis(params: {
    s3Bucket: string;
    s3Key: string;
    featureTypes?: Array<"TABLES" | "FORMS" | "QUERIES" | "SIGNATURES">;
    clientRequestToken?: string;
    notificationChannel?: {
      SNSTopicArn: string;
      RoleArn: string;
    };
    jobTag?: string;
  }): Promise<string> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    try {
      const command = new StartDocumentAnalysisCommand({
        DocumentLocation: {
          S3Object: {
            Bucket: params.s3Bucket,
            Name: params.s3Key,
          },
        },
        FeatureTypes: params.featureTypes || ["TABLES", "FORMS"],
        ClientRequestToken: params.clientRequestToken || nanoid(),
        NotificationChannel: params.notificationChannel,
        JobTag: params.jobTag,
      });

      const response = await this.textractClient.send(command);
      const jobId = response.JobId || "";

      this.logOperation(
        "StartDocumentAnalysis",
        params.s3Key,
        jobId,
        true,
        undefined,
        {
          s3Bucket: params.s3Bucket,
          s3Key: params.s3Key,
          featureTypes: params.featureTypes,
        }
      );

      return jobId;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "StartDocumentAnalysis",
        params.s3Key,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Get results of an asynchronous text detection job
   */
  async getDocumentTextDetection(jobId: string): Promise<AsyncJobResult> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    try {
      const command = new GetDocumentTextDetectionCommand({
        JobId: jobId,
      });

      const response = await this.textractClient.send(command);

      const detectedText: DetectedText[] = [];
      const blocks = response.Blocks || [];

      for (const block of blocks) {
        if (block.BlockType === "LINE" && block.Text) {
          detectedText.push({
            text: block.Text,
            confidence: block.Confidence || 0,
            page: block.Page,
            geometry: block.Geometry
              ? {
                  boundingBox: block.Geometry.BoundingBox
                    ? {
                        width: block.Geometry.BoundingBox.Width || 0,
                        height: block.Geometry.BoundingBox.Height || 0,
                        left: block.Geometry.BoundingBox.Left || 0,
                        top: block.Geometry.BoundingBox.Top || 0,
                      }
                    : undefined,
                  polygon: block.Geometry.Polygon?.map((p) => ({
                    x: p.X || 0,
                    y: p.Y || 0,
                  })),
                }
              : undefined,
          });
        }
      }

      const result: AsyncJobResult = {
        jobId,
        jobStatus: response.JobStatus || "UNKNOWN",
        documentMetadata: {
          pages: response.DocumentMetadata?.Pages || 0,
        },
        detectedText,
        statusMessage: response.StatusMessage,
        warnings: response.Warnings?.map((w) => w as string),
      };

      this.logOperation(
        "GetDocumentTextDetection",
        undefined,
        jobId,
        true,
        undefined,
        {
          jobStatus: result.jobStatus,
          textLinesDetected: detectedText.length,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetDocumentTextDetection",
        undefined,
        jobId,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Get results of an asynchronous document analysis job
   */
  async getDocumentAnalysis(jobId: string): Promise<AsyncJobResult> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    try {
      const command = new GetDocumentAnalysisCommand({
        JobId: jobId,
      });

      const response = await this.textractClient.send(command);

      const blocks: AnalysisBlock[] = [];
      const responseBlocks = response.Blocks || [];

      for (const block of responseBlocks) {
        blocks.push({
          type: block.BlockType || "UNKNOWN",
          text: block.Text,
          confidence: block.Confidence,
          geometry: block.Geometry
            ? {
                boundingBox: block.Geometry.BoundingBox
                  ? {
                      width: block.Geometry.BoundingBox.Width || 0,
                      height: block.Geometry.BoundingBox.Height || 0,
                      left: block.Geometry.BoundingBox.Left || 0,
                      top: block.Geometry.BoundingBox.Top || 0,
                    }
                  : undefined,
                polygon: block.Geometry.Polygon?.map((p) => ({
                  x: p.X || 0,
                  y: p.Y || 0,
                })),
              }
            : undefined,
          childBlocks: block.Relationships?.filter(
            (r) => r.Type === "CHILD"
          ).flatMap((r) => r.Ids || []),
        });
      }

      const result: AsyncJobResult = {
        jobId,
        jobStatus: response.JobStatus || "UNKNOWN",
        documentMetadata: {
          pages: response.DocumentMetadata?.Pages || 0,
        },
        blocks,
        statusMessage: response.StatusMessage,
        warnings: response.Warnings?.map((w) => w as string),
      };

      this.logOperation(
        "GetDocumentAnalysis",
        undefined,
        jobId,
        true,
        undefined,
        {
          jobStatus: result.jobStatus,
          blocksFound: blocks.length,
        }
      );

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "GetDocumentAnalysis",
        undefined,
        jobId,
        false,
        errorMessage
      );
      throw error;
    }
  }

  /**
   * Convenience method to extract text from an S3 document
   * Uses synchronous detection for documents up to 5MB
   */
  async extractTextFromS3(bucket: string, key: string): Promise<string> {
    if (!this.textractClient) {
      throw new Error("AWS Textract not initialized");
    }

    try {
      const result = await this.detectDocumentText({
        s3Object: {
          bucket,
          name: key,
        },
      });

      return result.detectedText.map((t) => t.text).join("\n");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "ExtractTextFromS3",
        key,
        undefined,
        false,
        errorMessage
      );
      throw error;
    }
  }
}

// Export singleton instance
let instance: AWSTextractService | null = null;

export function getTextractService(): AWSTextractService {
  if (!instance) {
    instance = new AWSTextractService();
  }
  return instance;
}

export default getTextractService();
