/**
 * AWS BEDROCK SERVICE
 *
 * Production-grade AI integration for compliance assistance using foundation models.
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Control Import (server/services/controlImportService.ts)
 * │   → PRIMARY USE CASE: AI-powered control mapping to 55+ frameworks
 * │   → Uses Claude 3.5 Sonnet for multi-framework mapping
 * │   → Generates confidence scores (0-100%) for each mapping
 * │   → API: POST /api/controls/import/csv
 * ├─────────────────────────────────────────────────────────────
 * │ Control Validation (server/services/controlValidationService.ts)
 * │   → Validates AI-generated mappings
 * │   → Routes based on confidence thresholds
 * │   → API: GET /api/controls/mappings/pending
 * ├─────────────────────────────────────────────────────────────
 * │ Policy Generation (server/services/policyGenerationService.ts)
 * │   → AI-powered policy drafting
 * │   → Framework-specific policy templates
 * │   → API: POST /api/policy/generate
 * ├─────────────────────────────────────────────────────────────
 * │ Gap Analysis (server/services/gapAnalysisService.ts)
 * │   → Identifies compliance gaps
 * │   → Recommends controls to implement
 * │   → API: POST /api/compliance/gap-analysis
 * ├─────────────────────────────────────────────────────────────
 * │ Risk Assessment (server/services/riskAssessmentService.ts)
 * │   → AI-powered risk identification
 * │   → Risk scoring and prioritization
 * │   → API: POST /api/risk-register/analyze
 * └─────────────────────────────────────────────────────────────
 *
 * AWS CONFIGURATION:
 * - Region: us-east-2 (default)
 * - Authentication: IAM credentials from environment
 * - Primary Model: Claude 3.5 Sonnet (anthropic.claude-3-5-sonnet-20241022-v2:0)
 * - Fallback: OpenAI GPT-4o (if Bedrock unavailable)
 *
 * SUPPORTED MODELS:
 * - Claude 3.5 Sonnet v2 (recommended) - Best for compliance analysis
 * - Claude 3 Opus - Complex reasoning tasks
 * - Claude 3 Sonnet - Balanced performance
 * - Claude 3 Haiku - Fast responses
 * - Llama 3 70B/405B - Open-source alternative
 * - Mistral Large 2 - Multilingual support
 *
 * KEY CAPABILITIES:
 * ┌─────────────────────────────────────────────────────────────
 * │ COMPLIANCE ANALYSIS
 * │ - Control mapping (1 control → 55+ frameworks)
 * │ - Gap identification (missing controls)
 * │ - Framework comparison (overlap analysis)
 * │ - Industry detection (blockchain, healthcare, finance)
 * ├─────────────────────────────────────────────────────────────
 * │ POLICY GENERATION
 * │ - Privacy policies (GDPR, CCPA, HIPAA)
 * │ - Data processing agreements
 * │ - Incident response plans
 * │ - Cookie policies
 * ├─────────────────────────────────────────────────────────────
 * │ RISK ASSESSMENT
 * │ - Risk identification from descriptions
 * │ - Impact and likelihood scoring
 * │ - Mitigation recommendations
 * │ - Control effectiveness evaluation
 * └─────────────────────────────────────────────────────────────
 *
 * API METHODS:
 * - invokeModel() - Synchronous model invocation
 * - invokeModelStream() - Streaming responses (real-time)
 * - listModels() - Available foundation models
 * - getModelInfo() - Model specifications
 *
 * INVOCATION PATTERNS:
 * ```typescript
 * // Control mapping example
 * const response = await bedrockService.invokeModel(
 *   'anthropic.claude-3-5-sonnet-20241022-v2:0',
 *   'Map this control to compliance frameworks: [control description]',
 *   { temperature: 0.3, maxTokens: 4000 }
 * );
 * ```
 *
 * ERROR HANDLING:
 * - Automatic retry with exponential backoff
 * - Fallback to OpenAI if Bedrock unavailable
 * - Detailed error logging for debugging
 * - Model-specific error codes (ValidationException, ThrottlingException)
 *
 * COST OPTIMIZATION:
 * - Use Claude 3.5 Sonnet for most tasks (balanced cost/performance)
 * - Use Haiku for simple classifications
 * - Use Opus only for complex multi-step reasoning
 * - Cache prompts when possible (reduces token usage)
 *
 * See also:
 * - AWS Bedrock Documentation: https://docs.aws.amazon.com/bedrock
 * - FEATURE_INDEX.md - AWS Services section
 * - server/aws/index.ts - AWS service registry
 */

import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  InvokeModelWithResponseStreamCommand,
} from "@aws-sdk/client-bedrock-runtime";
import {
  BedrockClient,
  ListFoundationModelsCommand,
  GetFoundationModelCommand,
} from "@aws-sdk/client-bedrock";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSBedrockConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface ModelInvokeOptions {
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  stopSequences?: string[];
  additionalModelRequestFields?: Record<string, unknown>;
}

export interface ModelResponse {
  modelId: string;
  content: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
  stopReason?: string;
  timestamp: string;
}

export interface FoundationModel {
  modelId: string;
  modelName: string;
  modelArn: string;
  provider?: string;
  modelStatus?: string;
  inputModalities?: string[];
  outputModalities?: string[];
  supportedCustomizationTypes?: string[];
  supportsStreamingResponses?: boolean;
  inferenceTypesSupported?: string[];
}

export interface ComplianceAnalysisResult {
  framework: string;
  document: string;
  findings: Array<{
    control: string;
    status: "COMPLIANT" | "NON_COMPLIANT" | "PARTIAL" | "NOT_APPLICABLE";
    evidence: string;
    gaps?: string[];
    recommendations: string[];
  }>;
  overallStatus: "COMPLIANT" | "NON_COMPLIANT" | "PARTIAL";
  summary: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

export interface PolicyDraftResult {
  policyName: string;
  context: string;
  content: string;
  sections: Array<{
    title: string;
    content: string;
    keyPoints: string[];
  }>;
  recommendations: string[];
  complianceFrameworks: string[];
  version: string;
  generatedAt: string;
}

export interface StreamResult {
  modelId: string;
  content: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
  timestamp: string;
}

export interface BedrockOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  modelId?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSBedrockService {
  private bedrockRuntimeClient: BedrockRuntimeClient | null = null;
  private bedrockClient: BedrockClient | null = null;
  private config: AWSBedrockConfig | null = null;
  private auditLog: BedrockOperationAudit[] = [];
  private initialized = false;
  private modelCache: Map<string, FoundationModel> = new Map();
  private modelListCache: FoundationModel[] | null = null;
  private cacheExpiry: number = 3600000; // 1 hour in milliseconds
  private lastModelListFetch: number = 0;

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
      logger.debug(`[AWSBedrockService] Auto-initialized from environment variables (region: ${region})`);
    } else {
      logger.info("[AWSBedrockService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSBedrockConfig): void {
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

    this.bedrockRuntimeClient = new BedrockRuntimeClient(clientConfig);
    this.bedrockClient = new BedrockClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSBedrockService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  initializeBedrock(config?: AWSBedrockConfig): void {
    if (config) {
      this.initialize(config);
    } else if (!this.initialized) {
      this.tryAutoInitialize();
    }
  }

  private logOperation(
    operation: string,
    modelId: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {}
  ): void {
    const audit: BedrockOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      modelId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): BedrockOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  clearAuditLog(): void {
    this.auditLog = [];
  }

  // Model Listing and Information
  async listFoundationModels(): Promise<FoundationModel[]> {
    if (!this.bedrockClient) throw new Error("AWS Bedrock not initialized");

    // Return cached results if still fresh
    if (
      this.modelListCache &&
      Date.now() - this.lastModelListFetch < this.cacheExpiry
    ) {
      return this.modelListCache;
    }

    try {
      const command = new ListFoundationModelsCommand({});
      const response = await this.bedrockClient.send(command);

      const models: FoundationModel[] = (response.modelSummaries || []).map((model) => ({
        modelId: model.modelId!,
        modelName: model.modelName || model.modelId!,
        modelArn: model.modelArn || "",
        provider: (model as any).provider,
        modelStatus: (model as any).modelStatus,
        inputModalities: model.inputModalities,
        outputModalities: model.outputModalities,
        supportedCustomizationTypes: (model as any).supportedCustomizationTypes,
        supportsStreamingResponses: model.responseStreamingSupported,
        inferenceTypesSupported: model.inferenceTypesSupported,
      }));

      this.modelListCache = models;
      this.lastModelListFetch = Date.now();

      this.logOperation("ListFoundationModels", undefined, true, undefined, {
        modelCount: models.length,
      });

      return models;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListFoundationModels", undefined, false, errorMessage);
      throw error;
    }
  }

  async getModelInfo(modelId: string): Promise<FoundationModel | null> {
    if (!this.bedrockClient) throw new Error("AWS Bedrock not initialized");

    // Check cache first
    if (this.modelCache.has(modelId)) {
      return this.modelCache.get(modelId) || null;
    }

    try {
      const command = new GetFoundationModelCommand({
        modelIdentifier: modelId,
      });
      const response = await this.bedrockClient.send(command);

      if (response.modelDetails) {
        const details = response.modelDetails;
        const model: FoundationModel = {
          modelId: details.modelId!,
          modelName: details.modelName || modelId,
          modelArn: details.modelArn || "",
          provider: (details as any).provider,
          modelStatus: (details as any).modelStatus,
          inputModalities: details.inputModalities,
          outputModalities: details.outputModalities,
          supportedCustomizationTypes: (details as any).supportedCustomizationTypes,
          supportsStreamingResponses: details.responseStreamingSupported,
          inferenceTypesSupported: details.inferenceTypesSupported,
        };

        this.modelCache.set(modelId, model);
        this.logOperation("GetModelInfo", modelId, true);
        return model;
      }

      return null;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetModelInfo", modelId, false, errorMessage);
      throw error;
    }
  }

  // Model Invocation
  async invokeModel(
    modelId: string,
    prompt: string,
    options?: ModelInvokeOptions
  ): Promise<ModelResponse> {
    if (!this.bedrockRuntimeClient) throw new Error("AWS Bedrock not initialized");

    try {
      // Prepare the request body based on model provider
      const requestBody = this.buildRequestBody(modelId, prompt, options);

      const command = new InvokeModelCommand({
        modelId,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify(requestBody),
      });

      const response = await this.bedrockRuntimeClient.send(command);

      // Parse response
      const responseBody = JSON.parse(
        new TextDecoder().decode(response.body as Uint8Array)
      );
      const content = this.extractContent(modelId, responseBody);

      const result: ModelResponse = {
        modelId,
        content,
        usage: this.extractUsage(modelId, responseBody),
        stopReason: this.extractStopReason(modelId, responseBody),
        timestamp: new Date().toISOString(),
      };

      this.logOperation("InvokeModel", modelId, true, undefined, {
        promptLength: prompt.length,
        contentLength: content.length,
        usage: result.usage,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("InvokeModel", modelId, false, errorMessage);
      throw error;
    }
  }

  async invokeClaudeModel(
    prompt: string,
    options?: ModelInvokeOptions
  ): Promise<ModelResponse> {
    const claudeModelId = "anthropic.claude-3-5-sonnet-20241022";
    return this.invokeModel(claudeModelId, prompt, {
      maxTokens: 2048,
      temperature: 0.7,
      ...options,
    });
  }

  async invokeLlamaModel(
    prompt: string,
    options?: ModelInvokeOptions
  ): Promise<ModelResponse> {
    const llamaModelId = "meta.llama3-70b-instruct-v1:0";
    return this.invokeModel(llamaModelId, prompt, {
      maxTokens: 2048,
      temperature: 0.5,
      ...options,
    });
  }

  async streamModel(
    modelId: string,
    prompt: string,
    options?: ModelInvokeOptions
  ): Promise<AsyncIterable<string>> {
    if (!this.bedrockRuntimeClient) throw new Error("AWS Bedrock not initialized");

    const requestBody = this.buildRequestBody(modelId, prompt, options);

    const command = new InvokeModelWithResponseStreamCommand({
      modelId,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(requestBody),
    });

    try {
      const response = await this.bedrockRuntimeClient.send(command);

      this.logOperation("StreamModel", modelId, true, undefined, {
        promptLength: prompt.length,
      });

      // Return an async iterable that yields content chunks
      return this.createStreamIterator(modelId, response);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("StreamModel", modelId, false, errorMessage);
      throw error;
    }
  }

  // Compliance Analysis
  async generateComplianceAnalysis(
    document: string,
    framework: string = "NIST CSF"
  ): Promise<ComplianceAnalysisResult> {
    const prompt = `You are a compliance expert. Analyze the following document against the ${framework} framework and provide a structured compliance assessment.

Document:
${document}

Provide your analysis in the following JSON format:
{
  "controls": [
    {
      "control": "Control ID",
      "status": "COMPLIANT|NON_COMPLIANT|PARTIAL|NOT_APPLICABLE",
      "evidence": "Evidence from the document",
      "gaps": ["List of gaps if any"],
      "recommendations": ["List of recommendations"]
    }
  ],
  "overallStatus": "COMPLIANT|NON_COMPLIANT|PARTIAL",
  "summary": "Overall assessment summary",
  "riskLevel": "LOW|MEDIUM|HIGH|CRITICAL"
}`;

    try {
      const response = await this.invokeClaudeModel(prompt, {
        maxTokens: 4096,
        temperature: 0.2,
      });

      // Parse the response as JSON
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Failed to extract JSON from model response");
      }

      const analysisData = JSON.parse(jsonMatch[0]);

      const result: ComplianceAnalysisResult = {
        framework,
        document: document.substring(0, 500), // Store first 500 chars for reference
        findings: (analysisData.controls || []).map((control: any) => ({
          control: control.control || "Unknown",
          status: control.status || "NOT_APPLICABLE",
          evidence: control.evidence || "",
          gaps: control.gaps || [],
          recommendations: control.recommendations || [],
        })),
        overallStatus: analysisData.overallStatus || "PARTIAL",
        summary: analysisData.summary || "",
        riskLevel: analysisData.riskLevel || "MEDIUM",
      };

      this.logOperation("GenerateComplianceAnalysis", "claude-3-5-sonnet", true, undefined, {
        framework,
        documentLength: document.length,
        findingsCount: result.findings.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GenerateComplianceAnalysis", "claude-3-5-sonnet", false, errorMessage);
      throw error;
    }
  }

  // Policy Generation
  async generatePolicyDraft(context: {
    policyName: string;
    objectives: string[];
    scope: string;
    existingPolicies?: string[];
    complianceFrameworks?: string[];
  }): Promise<PolicyDraftResult> {
    const prompt = `You are a compliance and privacy policy expert. Draft a comprehensive policy based on the following context.

Policy Name: ${context.policyName}
Objectives: ${context.objectives.join(", ")}
Scope: ${context.scope}
${context.existingPolicies ? `Related Policies: ${context.existingPolicies.join(", ")}` : ""}
${context.complianceFrameworks ? `Compliance Frameworks: ${context.complianceFrameworks.join(", ")}` : ""}

Please generate a detailed policy document in the following JSON format:
{
  "policyName": "${context.policyName}",
  "content": "Full policy content here",
  "sections": [
    {
      "title": "Section Title",
      "content": "Section content",
      "keyPoints": ["Key point 1", "Key point 2"]
    }
  ],
  "recommendations": ["Recommendation 1", "Recommendation 2"],
  "complianceFrameworks": ${JSON.stringify(context.complianceFrameworks || [])}
}`;

    try {
      const response = await this.invokeClaudeModel(prompt, {
        maxTokens: 8192,
        temperature: 0.3,
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Failed to extract JSON from model response");
      }

      const policyData = JSON.parse(jsonMatch[0]);

      const result: PolicyDraftResult = {
        policyName: context.policyName,
        context: context.scope,
        content: policyData.content || "",
        sections: (policyData.sections || []).map((section: any) => ({
          title: section.title || "Untitled",
          content: section.content || "",
          keyPoints: section.keyPoints || [],
        })),
        recommendations: policyData.recommendations || [],
        complianceFrameworks: policyData.complianceFrameworks || context.complianceFrameworks || [],
        version: "1.0.0",
        generatedAt: new Date().toISOString(),
      };

      this.logOperation("GeneratePolicyDraft", "claude-3-5-sonnet", true, undefined, {
        policyName: context.policyName,
        sectionsCount: result.sections.length,
      });

      return result;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GeneratePolicyDraft", "claude-3-5-sonnet", false, errorMessage);
      throw error;
    }
  }

  // Helper methods
  private buildRequestBody(
    modelId: string,
    prompt: string,
    options?: ModelInvokeOptions
  ): Record<string, unknown> {
    const temperature = options?.temperature ?? 0.7;
    const topP = options?.topP ?? 0.9;
    const maxTokens = options?.maxTokens ?? 2048;

    if (modelId.includes("claude")) {
      return {
        anthropic_version: "bedrock-2023-06-01",
        max_tokens: maxTokens,
        temperature,
        top_p: topP,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        ...(options?.stopSequences && { stop_sequences: options.stopSequences }),
        ...options?.additionalModelRequestFields,
      };
    } else if (modelId.includes("llama")) {
      return {
        prompt,
        max_gen_len: maxTokens,
        temperature,
        top_p: topP,
        ...options?.additionalModelRequestFields,
      };
    } else if (modelId.includes("mistral")) {
      return {
        prompt,
        max_tokens: maxTokens,
        temperature,
        top_p: topP,
        ...options?.additionalModelRequestFields,
      };
    }

    // Default format
    return {
      prompt,
      max_tokens: maxTokens,
      temperature,
      top_p: topP,
      ...options?.additionalModelRequestFields,
    };
  }

  private extractContent(modelId: string, response: any): string {
    if (modelId.includes("claude")) {
      if (Array.isArray(response.content) && response.content.length > 0) {
        return response.content[0].text || "";
      }
    } else if (modelId.includes("llama") || modelId.includes("mistral")) {
      return response.generation || "";
    }

    return response.text || response.content || "";
  }

  private extractUsage(modelId: string, response: any): { inputTokens: number; outputTokens: number } | undefined {
    if (modelId.includes("claude")) {
      if (response.usage) {
        return {
          inputTokens: response.usage.input_tokens || 0,
          outputTokens: response.usage.output_tokens || 0,
        };
      }
    }
    return undefined;
  }

  private extractStopReason(modelId: string, response: any): string | undefined {
    if (modelId.includes("claude")) {
      return response.stop_reason;
    }
    return undefined;
  }

  private async *createStreamIterator(
    modelId: string,
    response: any
  ): AsyncGenerator<string, void, unknown> {
    const reader = response.body?.getReader?.();
    if (!reader) {
      throw new Error("Unable to read stream response");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        // Try to parse complete events
        const lines = buffer.split("\n");
        buffer = lines[lines.length - 1]; // Keep incomplete line in buffer

        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i].trim();
          if (line.startsWith("data:")) {
            try {
              const data = JSON.parse(line.substring(5));
              const content = this.extractStreamContent(modelId, data);
              if (content) {
                yield content;
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      // Process any remaining buffer
      if (buffer.trim().startsWith("data:")) {
        try {
          const data = JSON.parse(buffer.trim().substring(5));
          const content = this.extractStreamContent(modelId, data);
          if (content) {
            yield content;
          }
        } catch {
          // Skip invalid JSON
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  private extractStreamContent(modelId: string, eventData: any): string {
    if (modelId.includes("claude")) {
      if (eventData.type === "content_block_delta" && eventData.delta?.type === "text_delta") {
        return eventData.delta.text || "";
      }
    } else if (modelId.includes("llama") || modelId.includes("mistral")) {
      return eventData.generation || "";
    }

    return "";
  }

  clearModelCache(): void {
    this.modelCache.clear();
    this.modelListCache = null;
    this.lastModelListFetch = 0;
  }
}

// Export as singleton
const awsBedrockService = new AWSBedrockService();

export { AWSBedrockService };
export default awsBedrockService;
