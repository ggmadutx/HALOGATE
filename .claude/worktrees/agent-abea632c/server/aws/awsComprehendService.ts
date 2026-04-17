/**
 * AWS Comprehend NLP Service
 * 
 * Production-grade NLP and PII detection service
 * - Named entity recognition (NER)
 * - PII (Personally Identifiable Information) detection
 * - Sentiment analysis
 * - Key phrase extraction
 * - Language detection
 * - Document classification
 * - Batch operations for scalability
 */

import {
  ComprehendClient,
  DetectEntitiesCommand,
  DetectPiiEntitiesCommand,
  DetectSentimentCommand,
  DetectKeyPhrasesCommand,
  DetectDominantLanguageCommand,
  ClassifyDocumentCommand,
  BatchDetectEntitiesCommand,
  Entity,
  PiiEntity,
  KeyPhrase,
  DominantLanguage,
  SentimentScore,
  LanguageCode,
  BatchDetectEntitiesCommandOutput,
} from "@aws-sdk/client-comprehend";
import { nanoid } from "nanoid";
import { logger } from "../logger";

// Custom interfaces for batch results since AWS SDK types don't export these
interface BatchDetectEntitiesResultItem {
  Entities?: Entity[];
}

interface BatchDetectPiiEntitiesResultItem {
  Entities?: PiiEntity[];
}

export interface AWSComprehendConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface DetectedEntity {
  type: string;
  text: string;
  score: number;
  beginOffset: number;
  endOffset: number;
}

export interface DetectedPiiEntity {
  type: string;
  text: string;
  score: number;
  beginOffset: number;
  endOffset: number;
}

export interface DetectedKeyPhrase {
  text: string;
  score: number;
  beginOffset: number;
  endOffset: number;
}

export interface SentimentAnalysis {
  sentiment: "POSITIVE" | "NEGATIVE" | "NEUTRAL" | "MIXED";
  scores: {
    positive: number;
    negative: number;
    neutral: number;
    mixed: number;
  };
}

export interface LanguageDetection {
  language: string;
  languageCode: string;
  score: number;
}

export interface ComprehendOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  textLength?: number;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSComprehendService {
  private comprehendClient: ComprehendClient | null = null;
  private config: AWSComprehendConfig | null = null;
  private auditLog: ComprehendOperationAudit[] = [];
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
        `[AWSComprehendService] Auto-initialized from environment variables (region: ${region})`
      );
    } else {
      logger.info("[AWSComprehendService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSComprehendConfig): void {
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

    this.comprehendClient = new ComprehendClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSComprehendService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private logOperation(
    operation: string,
    textLength: number | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: ComprehendOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      textLength,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): ComprehendOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Named Entity Recognition
  async detectEntities(
    text: string,
    languageCode: string = "en"
  ): Promise<DetectedEntity[]> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new DetectEntitiesCommand({
        Text: text,
        LanguageCode: languageCode as LanguageCode,
      });

      const response = await this.comprehendClient.send(command);

      const entities: DetectedEntity[] = (response.Entities || []).map((entity: Entity) => ({
        type: entity.Type || "",
        text: entity.Text || "",
        score: entity.Score || 0,
        beginOffset: entity.BeginOffset || 0,
        endOffset: entity.EndOffset || 0,
      }));

      this.logOperation("DetectEntities", text.length, true, undefined, {
        entityCount: entities.length,
        languageCode,
      });

      return entities;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DetectEntities", text.length, false, errorMessage);
      throw error;
    }
  }

  // PII Detection
  async detectPiiEntities(
    text: string,
    languageCode: string = "en"
  ): Promise<DetectedPiiEntity[]> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new DetectPiiEntitiesCommand({
        Text: text,
        LanguageCode: languageCode as LanguageCode,
      });

      const response = await this.comprehendClient.send(command);

      const entities: DetectedPiiEntity[] = (response.Entities || []).map((entity: PiiEntity) => ({
        type: entity.Type || "",
        text: text.substring(entity.BeginOffset || 0, entity.EndOffset || 0),
        score: entity.Score || 0,
        beginOffset: entity.BeginOffset || 0,
        endOffset: entity.EndOffset || 0,
      }));

      this.logOperation("DetectPiiEntities", text.length, true, undefined, {
        piiEntityCount: entities.length,
        languageCode,
      });

      return entities;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DetectPiiEntities", text.length, false, errorMessage);
      throw error;
    }
  }

  // Sentiment Analysis
  async detectSentiment(
    text: string,
    languageCode: string = "en"
  ): Promise<SentimentAnalysis> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new DetectSentimentCommand({
        Text: text,
        LanguageCode: languageCode as LanguageCode,
      });

      const response = await this.comprehendClient.send(command);

      const analysis: SentimentAnalysis = {
        sentiment: (response.Sentiment as "POSITIVE" | "NEGATIVE" | "NEUTRAL" | "MIXED") || "NEUTRAL",
        scores: {
          positive: (response.SentimentScore?.Positive || 0) as number,
          negative: (response.SentimentScore?.Negative || 0) as number,
          neutral: (response.SentimentScore?.Neutral || 0) as number,
          mixed: (response.SentimentScore?.Mixed || 0) as number,
        },
      };

      this.logOperation("DetectSentiment", text.length, true, undefined, {
        sentiment: analysis.sentiment,
        languageCode,
      });

      return analysis;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DetectSentiment", text.length, false, errorMessage);
      throw error;
    }
  }

  // Key Phrase Extraction
  async detectKeyPhrases(
    text: string,
    languageCode: string = "en"
  ): Promise<DetectedKeyPhrase[]> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new DetectKeyPhrasesCommand({
        Text: text,
        LanguageCode: languageCode as LanguageCode,
      });

      const response = await this.comprehendClient.send(command);

      const phrases: DetectedKeyPhrase[] = (response.KeyPhrases || []).map((phrase: KeyPhrase) => ({
        text: phrase.Text || "",
        score: phrase.Score || 0,
        beginOffset: phrase.BeginOffset || 0,
        endOffset: phrase.EndOffset || 0,
      }));

      this.logOperation("DetectKeyPhrases", text.length, true, undefined, {
        phraseCount: phrases.length,
        languageCode,
      });

      return phrases;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DetectKeyPhrases", text.length, false, errorMessage);
      throw error;
    }
  }

  // Language Detection
  async detectDominantLanguage(text: string): Promise<LanguageDetection[]> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new DetectDominantLanguageCommand({
        Text: text,
      });

      const response = await this.comprehendClient.send(command);

      const languages: LanguageDetection[] = (response.Languages || [])
        .map((lang: DominantLanguage) => ({
          language: lang.LanguageCode || "",
          languageCode: lang.LanguageCode || "",
          score: lang.Score || 0,
        }))
        .sort((a, b) => b.score - a.score);

      this.logOperation("DetectDominantLanguage", text.length, true, undefined, {
        languageCount: languages.length,
        topLanguage: languages[0]?.language,
      });

      return languages;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DetectDominantLanguage", text.length, false, errorMessage);
      throw error;
    }
  }

  // PII Detection Check (simplified boolean response)
  async containsPii(text: string, languageCode: string = "en"): Promise<boolean> {
    try {
      const entities = await this.detectPiiEntities(text, languageCode);
      return entities.length > 0;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ContainsPii", text.length, false, errorMessage);
      throw error;
    }
  }

  // PII Redaction
  async redactPii(
    text: string,
    piiTypes?: string[],
    redactionChar: string = "*"
  ): Promise<string> {
    try {
      const entities = await this.detectPiiEntities(text);

      let redactedText = text;
      const offsets: Array<{ begin: number; end: number; type: string }> = [];

      for (const entity of entities) {
        if (!piiTypes || piiTypes.includes(entity.type)) {
          offsets.push({
            begin: entity.beginOffset,
            end: entity.endOffset,
            type: entity.type,
          });
        }
      }

      offsets.sort((a, b) => b.begin - a.begin);

      for (const offset of offsets) {
        const replacement = redactionChar.repeat(offset.end - offset.begin);
        redactedText =
          redactedText.substring(0, offset.begin) +
          replacement +
          redactedText.substring(offset.end);
      }

      this.logOperation("RedactPii", text.length, true, undefined, {
        redactedCount: offsets.length,
        piiTypesRequested: piiTypes,
      });

      return redactedText;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("RedactPii", text.length, false, errorMessage);
      throw error;
    }
  }

  // Batch Entity Detection
  async batchDetectEntities(
    textList: string[],
    languageCode: string = "en"
  ): Promise<(DetectedEntity[] | null)[]> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new BatchDetectEntitiesCommand({
        TextList: textList,
        LanguageCode: languageCode as LanguageCode,
      });

      const response = await this.comprehendClient.send(command);

      const results: (DetectedEntity[] | null)[] = (
        response.ResultList || []
      ).map((result: BatchDetectEntitiesResultItem) => {
        if (result.Entities) {
          return result.Entities.map((entity: Entity) => ({
            type: entity.Type || "",
            text: entity.Text || "",
            score: entity.Score || 0,
            beginOffset: entity.BeginOffset || 0,
            endOffset: entity.EndOffset || 0,
          }));
        }
        return null;
      });

      this.logOperation("BatchDetectEntities", textList.join("").length, true, undefined, {
        batchSize: textList.length,
        languageCode,
      });

      return results;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "BatchDetectEntities",
        textList.join("").length,
        false,
        errorMessage
      );
      throw error;
    }
  }

  // Batch PII Detection (implemented as a loop using single-text detection)
  async batchDetectPiiEntities(
    textList: string[],
    languageCode: string = "en"
  ): Promise<(DetectedPiiEntity[] | null)[]> {
    try {
      const results: (DetectedPiiEntity[] | null)[] = await Promise.all(
        textList.map(async (text) => {
          try {
            return await this.detectPiiEntities(text, languageCode);
          } catch {
            return null;
          }
        })
      );

      this.logOperation("BatchDetectPiiEntities", textList.join("").length, true, undefined, {
        batchSize: textList.length,
        languageCode,
      });

      return results;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "BatchDetectPiiEntities",
        textList.join("").length,
        false,
        errorMessage
      );
      throw error;
    }
  }

  // Custom Document Classification
  async classifyDocument(
    text: string,
    endpointArn: string
  ): Promise<{
    classes: Array<{ name: string; score: number }>;
    labels: Array<{ name: string; score: number }>;
  }> {
    if (!this.comprehendClient) throw new Error("AWS Comprehend not initialized");

    try {
      const command = new ClassifyDocumentCommand({
        Text: text,
        EndpointArn: endpointArn,
      });

      const response = await this.comprehendClient.send(command);

      const result = {
        classes: (response.Classes || []).map((cls) => ({
          name: cls.Name || "",
          score: cls.Score || 0,
        })),
        labels: (response.Labels || []).map((label) => ({
          name: label.Name || "",
          score: label.Score || 0,
        })),
      };

      this.logOperation("ClassifyDocument", text.length, true, undefined, {
        endpointArn,
        classCount: result.classes.length,
        labelCount: result.labels.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ClassifyDocument", text.length, false, errorMessage);
      throw error;
    }
  }

  // Comprehensive Analysis - All operations on a text
  async analyzeComprehensively(
    text: string,
    languageCode: string = "en",
    includeSentiment: boolean = true,
    includeKeyPhrases: boolean = true
  ): Promise<{
    entities: DetectedEntity[];
    piiEntities: DetectedPiiEntity[];
    sentiment?: SentimentAnalysis;
    keyPhrases?: DetectedKeyPhrase[];
    language: LanguageDetection[];
    containsPii: boolean;
  }> {
    try {
      const [entities, piiEntities, language, sentiment, keyPhrases] = await Promise.all([
        this.detectEntities(text, languageCode),
        this.detectPiiEntities(text, languageCode),
        this.detectDominantLanguage(text),
        includeSentiment ? this.detectSentiment(text, languageCode) : Promise.resolve(null),
        includeKeyPhrases ? this.detectKeyPhrases(text, languageCode) : Promise.resolve(null),
      ]);

      const result = {
        entities,
        piiEntities,
        language,
        containsPii: piiEntities.length > 0,
        ...(sentiment && { sentiment }),
        ...(keyPhrases && { keyPhrases }),
      };

      this.logOperation("AnalyzeComprehensively", text.length, true, undefined, {
        entityCount: entities.length,
        piiCount: piiEntities.length,
        includeSentiment,
        includeKeyPhrases,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("AnalyzeComprehensively", text.length, false, errorMessage);
      throw error;
    }
  }
}

const awsComprehendService = new AWSComprehendService();

export default awsComprehendService;
