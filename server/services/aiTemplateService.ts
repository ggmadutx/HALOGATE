/**
 * AI Template Service
 *
 * Manages versioned AI prompt templates and A/B testing.
 * Enables template evolution tracking and performance comparison.
 */

import { db } from "../db";
import {
  aiPromptTemplates,
  aiPromptVariables,
  aiGenerationHistory,
  aiContentFeedback,
  type InsertAiPromptTemplate,
  type AiPromptTemplate,
  type InsertAiPromptVariable,
  type InsertAiGenerationHistory,
  type TemplatePerformanceComparison,
} from "@shared/schema";
import { eq, and, desc, sql, gte, inArray } from "drizzle-orm";
import { createHash, randomInt } from "crypto";
import OpenAI from "openai";
import { cache, CacheKeys, CacheTTL, hashContent } from "../lib/cache";
import { logger } from "../logger";
import {
  validateAIOutput,
  type ValidationContext,
  type ValidationResult,
} from "./aiOutputValidationService";

// Lazy-initialize OpenAI to avoid crash when API key is missing
let openaiClient: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (!openaiClient && (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY)) {
    openaiClient = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openaiClient;
}

export class AiTemplateService {
  // Supported model versions (pinned for stability)
  private readonly SUPPORTED_MODELS = [
    "gpt-4o-2024-08-06",
    "gpt-4o-2024-05-13",
    "gpt-4-turbo-2024-04-09",
    "gpt-4-0125-preview",
    "gpt-3.5-turbo-0125",
  ];

  /**
   * Validate model version
   */
  private validateModelVersion(modelName: string): void {
    if (!this.SUPPORTED_MODELS.includes(modelName)) {
      logger.warn(
        `[AiTemplateService] Non-standard model version: ${modelName}. ` +
          `Recommended versions: ${this.SUPPORTED_MODELS.join(", ")}`,
      );
    }
  }

  /**
   * Create or update a prompt template
   */
  async createTemplate(template: InsertAiPromptTemplate): Promise<AiPromptTemplate> {
    // Validate model version
    this.validateModelVersion(template.modelName);
    // Generate version hash from prompt content
    const contentHash = this.generateVersionHash(
      template.systemPrompt,
      template.userPromptTemplate,
    );

    const [result] = await db
      .insert(aiPromptTemplates)
      .values({
        ...template,
        versionHash: contentHash,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    logger.info(
      `[AiTemplateService] Created template ${template.templateName} v${template.version}`,
    );

    return result;
  }

  /**
   * Get active template for a service (for A/B testing support)
   */
  async getActiveTemplate(templateName: string, orgId?: string): Promise<AiPromptTemplate | null> {
    // Get all active templates for this name
    const activeTemplates = await db.query.aiPromptTemplates.findMany({
      where: and(
        eq(aiPromptTemplates.templateName, templateName),
        eq(aiPromptTemplates.status, "active"),
      ),
    });

    if (activeTemplates.length === 0) {
      // Fallback to testing templates if no active ones
      const testingTemplates = await db.query.aiPromptTemplates.findMany({
        where: and(
          eq(aiPromptTemplates.templateName, templateName),
          eq(aiPromptTemplates.status, "testing"),
        ),
      });

      if (testingTemplates.length === 0) {
        return null;
      }

      // Simple A/B test: randomly select based on traffic percentage
      return this.selectTemplateForABTest(testingTemplates);
    }

    if (activeTemplates.length === 1) {
      return activeTemplates[0];
    }

    // Multiple active templates: A/B test
    return this.selectTemplateForABTest(activeTemplates);
  }

  /**
   * Select template for A/B testing based on traffic percentage
   */
  private selectTemplateForABTest(templates: AiPromptTemplate[]): AiPromptTemplate {
    const randomValue = randomInt(0, 100);
    let cumulative = 0;

    for (const template of templates) {
      cumulative += template.trafficPercentage || 0;
      if (randomValue < cumulative) {
        return template;
      }
    }

    // Fallback to first template
    return templates[0];
  }

  /**
   * Execute a template with variables and optional caching
   */
  async executeTemplate(
    templateName: string,
    variables: Record<string, any>,
    options?: {
      userId?: string;
      orgProfileId?: string;
      contentType?: string;
      contentId?: string;
      modelOverride?: string;
      useCache?: boolean;
      cacheTTL?: number;
    },
  ): Promise<{
    content: string;
    template: AiPromptTemplate;
    fromCache: boolean;
    tokens?: { prompt: number; completion: number; total: number };
    latencyMs: number;
    cost: number;
    generationId?: number;
    validation?: ValidationResult;
  }> {
    const startTime = Date.now();

    // Get active template (handles A/B testing)
    const template = await this.getActiveTemplate(templateName, options?.orgProfileId);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    // Check cache first if enabled
    const useCache = options?.useCache !== false; // Default true
    let cacheKey: string | null = null;
    if (useCache) {
      const variablesHash = hashContent(JSON.stringify(variables));
      cacheKey = `ai_template:${templateName}:${template.version}:${variablesHash}`;
      const cached = await cache.get<{ content: string; tokens?: any }>(cacheKey);
      if (cached) {
        logger.info(`[AiTemplateService] Cache hit for template ${templateName}`);

        // Still record generation history for cache hits
        const generationId = await this.recordGeneration({
          templateId: template.id,
          templateName,
          templateVersion: template.version,
          contentType: options?.contentType || "unknown",
          contentId: options?.contentId,
          userId: options?.userId || "system",
          orgProfileId: options?.orgProfileId || "system",
          modelName: template.modelName,
          wasFromCache: true,
          promptTokens: cached.tokens?.prompt || 0,
          completionTokens: cached.tokens?.completion || 0,
          totalTokens: cached.tokens?.total || 0,
          costUsd: 0, // No cost for cache hits
          latencyMs: Date.now() - startTime,
          inputVariables: JSON.stringify(variables),
          outputSample: cached.content.substring(0, 500),
        });

        return {
          content: cached.content,
          template,
          fromCache: true,
          tokens: cached.tokens,
          latencyMs: Date.now() - startTime,
          cost: 0,
          generationId,
          validation: undefined,
        };
      }
    }

    // Render prompts with variables
    const systemPrompt = this.renderTemplate(template.systemPrompt, variables);
    const userPrompt = this.renderTemplate(template.userPromptTemplate, variables);

    // Execute OpenAI call
    const modelToUse = options?.modelOverride || template.modelName;
    const response = await getOpenAI()!.chat.completions.create({
      model: modelToUse,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: parseFloat(template.temperature as string),
      max_tokens: template.maxTokens || undefined,
    });

    const content = response.choices[0]?.message?.content || "";
    const usage = response.usage;
    const tokens = usage
      ? {
          prompt: usage.prompt_tokens,
          completion: usage.completion_tokens,
          total: usage.total_tokens,
        }
      : undefined;

    // Calculate cost
    const cost = usage
      ? this.calculateCost(modelToUse, usage.prompt_tokens, usage.completion_tokens)
      : 0;

    const latencyMs = Date.now() - startTime;

    // Cache result if enabled
    if (useCache && cacheKey) {
      const ttl = options?.cacheTTL || CacheTTL.AI_MEDIUM; // Default 1 day
      await cache.set(cacheKey, { content, tokens }, { ttl });
      logger.info(`[AiTemplateService] Cached result for template ${templateName}`);
    }

    // Record generation history
    const generationId = await this.recordGeneration({
      templateId: template.id,
      templateName,
      templateVersion: template.version,
      contentType: options?.contentType || "unknown",
      contentId: options?.contentId,
      userId: options?.userId || "system",
      orgProfileId: options?.orgProfileId || "system",
      modelName: modelToUse,
      wasFromCache: false,
      promptTokens: tokens?.prompt || 0,
      completionTokens: tokens?.completion || 0,
      totalTokens: tokens?.total || 0,
      costUsd: cost,
      latencyMs,
      inputVariables: JSON.stringify(variables),
      outputSample: content.substring(0, 500),
    });

    // Validate AI output before returning
    let validation: ValidationResult | undefined;
    try {
      const validationContext: ValidationContext = {
        aiService: "aiTemplateService",
        contentType: options?.contentType || "unknown",
        contentId: options?.contentId,
        orgProfileId: options?.orgProfileId,
        generationId,
        modelName: modelToUse,
        promptVersion: template.version,
        minWordCount: 20,
        contentCategory: "regulatory",
      };

      validation = await validateAIOutput(content, validationContext);

      if (validation.status === "failed") {
        logger.warn(
          `[AiTemplateService] AI output validation failed for template ${templateName}: score=${validation.overallScore}, issues=${validation.qualityIssues.join(", ")}`,
        );
      }
    } catch (err) {
      logger.error(
        `[AiTemplateService] Error during AI output validation: ${err instanceof Error ? err.message : "unknown error"}`,
      );
    }

    return {
      content,
      template,
      fromCache: false,
      tokens,
      latencyMs,
      cost,
      generationId,
      validation,
    };
  }

  /**
   * Get template by ID
   */
  async getTemplateById(id: number): Promise<AiPromptTemplate | null> {
    return await db.query.aiPromptTemplates.findFirst({
      where: eq(aiPromptTemplates.id, id),
    });
  }

  /**
   * Get template by name and version
   */
  async getTemplateByVersion(
    templateName: string,
    version: string,
  ): Promise<AiPromptTemplate | null> {
    return await db.query.aiPromptTemplates.findFirst({
      where: and(
        eq(aiPromptTemplates.templateName, templateName),
        eq(aiPromptTemplates.version, version),
      ),
    });
  }

  /**
   * Get all versions of a template
   */
  async getTemplateVersions(templateName: string): Promise<AiPromptTemplate[]> {
    return await db.query.aiPromptTemplates.findMany({
      where: eq(aiPromptTemplates.templateName, templateName),
      orderBy: [desc(aiPromptTemplates.createdAt)],
    });
  }

  /**
   * Update template status (e.g., draft → testing → active)
   */
  async updateTemplateStatus(
    id: number,
    status: "draft" | "testing" | "active" | "archived" | "deprecated",
    trafficPercentage?: number,
  ): Promise<AiPromptTemplate> {
    const updates: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === "active" && !trafficPercentage) {
      updates.trafficPercentage = 100;
      updates.activatedAt = new Date();
    } else if (trafficPercentage !== undefined) {
      updates.trafficPercentage = trafficPercentage;
    }

    if (status === "deprecated") {
      updates.deprecatedAt = new Date();
    }

    const [result] = await db
      .update(aiPromptTemplates)
      .set(updates)
      .where(eq(aiPromptTemplates.id, id))
      .returning();

    logger.info(`[AiTemplateService] Updated template ${id} status to ${status}`);

    return result;
  }

  /**
   * Record AI generation in history
   */
  async recordGeneration(generation: InsertAiGenerationHistory): Promise<number> {
    const [result] = await db
      .insert(aiGenerationHistory)
      .values({
        ...generation,
        createdAt: new Date(),
      })
      .returning({ id: aiGenerationHistory.id });

    // Update template usage count
    if (generation.templateId) {
      await db
        .update(aiPromptTemplates)
        .set({
          totalUsages: sql`${aiPromptTemplates.totalUsages} + 1`,
        })
        .where(eq(aiPromptTemplates.id, generation.templateId));
    }

    return result.id;
  }

  /**
   * Link feedback to generation history
   */
  async linkFeedbackToGeneration(generationId: number, feedbackId: number): Promise<void> {
    await db
      .update(aiGenerationHistory)
      .set({ feedbackId })
      .where(eq(aiGenerationHistory.id, generationId));
  }

  /**
   * Get template performance metrics
   */
  async getTemplatePerformance(
    templateName: string,
    daysBack: number = 30,
  ): Promise<TemplatePerformanceComparison> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);

    const versions = await this.getTemplateVersions(templateName);

    const performanceData = await Promise.all(
      versions.map(async (version) => {
        // Get generation stats
        const [genStats] = await db
          .select({
            totalGenerations: sql<number>`COUNT(*)::int`,
            averageCost: sql<number>`AVG(${aiGenerationHistory.costUsd})::float`,
            averageLatency: sql<number>`AVG(${aiGenerationHistory.latencyMs})::float`,
            cacheHitRate: sql<number>`AVG(CASE WHEN ${aiGenerationHistory.wasFromCache} THEN 100 ELSE 0 END)::float`,
          })
          .from(aiGenerationHistory)
          .where(
            and(
              eq(aiGenerationHistory.templateId, version.id),
              gte(aiGenerationHistory.createdAt, cutoffDate),
            ),
          );

        // Get feedback stats
        const [feedbackStats] = await db
          .select({
            averageRating: sql<number>`AVG(${aiContentFeedback.overallRating})::float`,
            positiveFeedbackRate: sql<number>`AVG(CASE WHEN ${aiContentFeedback.overallRating} >= 4 THEN 100 ELSE 0 END)::float`,
            negativeFeedbackRate: sql<number>`AVG(CASE WHEN ${aiContentFeedback.overallRating} <= 2 THEN 100 ELSE 0 END)::float`,
          })
          .from(aiContentFeedback)
          .where(
            and(
              eq(aiContentFeedback.promptVersion, version.version),
              gte(aiContentFeedback.createdAt, cutoffDate),
            ),
          );

        return {
          version: version.version,
          status: version.status,
          totalGenerations: genStats.totalGenerations || 0,
          averageRating: Math.round((feedbackStats.averageRating || 0) * 10) / 10,
          averageCost: Math.round((genStats.averageCost || 0) * 1000000) / 1000000,
          averageLatency: Math.round(genStats.averageLatency || 0),
          cacheHitRate: Math.round((genStats.cacheHitRate || 0) * 10) / 10,
          positiveFeedbackRate: Math.round((feedbackStats.positiveFeedbackRate || 0) * 10) / 10,
          negativeFeedbackRate: Math.round((feedbackStats.negativeFeedbackRate || 0) * 10) / 10,
        };
      }),
    );

    return {
      templateName,
      versions: performanceData,
    };
  }

  /**
   * Compare two template versions
   */
  async compareVersions(
    templateName: string,
    version1: string,
    version2: string,
    daysBack: number = 30,
  ): Promise<{
    version1: any;
    version2: any;
    winner: string | null;
    winnerReason: string;
  }> {
    const performance = await this.getTemplatePerformance(templateName, daysBack);

    const v1Data = performance.versions.find((v) => v.version === version1);
    const v2Data = performance.versions.find((v) => v.version === version2);

    if (!v1Data || !v2Data) {
      throw new Error("Version not found");
    }

    // Determine winner based on multiple factors
    let v1Score = 0;
    let v2Score = 0;
    const reasons: string[] = [];

    // Rating comparison (weight: 40%)
    if (v1Data.averageRating > v2Data.averageRating) {
      v1Score += 40;
      reasons.push(
        `v${version1} has higher rating (${v1Data.averageRating} vs ${v2Data.averageRating})`,
      );
    } else if (v2Data.averageRating > v1Data.averageRating) {
      v2Score += 40;
      reasons.push(
        `v${version2} has higher rating (${v2Data.averageRating} vs ${v1Data.averageRating})`,
      );
    }

    // Cost comparison (weight: 30%)
    if (v1Data.averageCost < v2Data.averageCost) {
      v1Score += 30;
      reasons.push(
        `v${version1} is more cost-effective ($${v1Data.averageCost} vs $${v2Data.averageCost})`,
      );
    } else if (v2Data.averageCost < v1Data.averageCost) {
      v2Score += 30;
      reasons.push(
        `v${version2} is more cost-effective ($${v2Data.averageCost} vs $${v1Data.averageCost})`,
      );
    }

    // Latency comparison (weight: 20%)
    if (v1Data.averageLatency < v2Data.averageLatency) {
      v1Score += 20;
      reasons.push(
        `v${version1} is faster (${v1Data.averageLatency}ms vs ${v2Data.averageLatency}ms)`,
      );
    } else if (v2Data.averageLatency < v1Data.averageLatency) {
      v2Score += 20;
      reasons.push(
        `v${version2} is faster (${v2Data.averageLatency}ms vs ${v1Data.averageLatency}ms)`,
      );
    }

    // Positive feedback rate (weight: 10%)
    if (v1Data.positiveFeedbackRate > v2Data.positiveFeedbackRate) {
      v1Score += 10;
    } else if (v2Data.positiveFeedbackRate > v1Data.positiveFeedbackRate) {
      v2Score += 10;
    }

    let winner = null;
    if (v1Score > v2Score) {
      winner = version1;
    } else if (v2Score > v1Score) {
      winner = version2;
    }

    return {
      version1: v1Data,
      version2: v2Data,
      winner,
      winnerReason: reasons.join("; "),
    };
  }

  /**
   * Generate deterministic version hash
   */
  private generateVersionHash(systemPrompt: string, userPrompt: string): string {
    const content = `${systemPrompt}||${userPrompt}`;
    return createHash("sha256").update(content).digest("hex").substring(0, 16);
  }

  /**
   * Add template variables metadata
   */
  async addTemplateVariable(variable: InsertAiPromptVariable): Promise<void> {
    await db.insert(aiPromptVariables).values(variable);
  }

  /**
   * Get template variables
   */
  async getTemplateVariables(templateId: number): Promise<any[]> {
    return await db.query.aiPromptVariables.findMany({
      where: eq(aiPromptVariables.templateId, templateId),
    });
  }

  /**
   * Render template with variables
   */
  renderTemplate(template: string, variables: Record<string, any>): string {
    let rendered = template;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "g");
      rendered = rendered.replace(regex, String(value));
    }

    return rendered;
  }

  /**
   * Calculate cost for generation (simplified)
   */
  calculateCost(modelName: string, inputTokens: number, outputTokens: number): number {
    const pricing: Record<string, { input: number; output: number }> = {
      "gpt-4o": { input: 0.005 / 1000, output: 0.015 / 1000 },
      "gpt-4": { input: 0.03 / 1000, output: 0.06 / 1000 },
      "gpt-3.5-turbo": { input: 0.0005 / 1000, output: 0.0015 / 1000 },
    };

    const model = pricing[modelName] || pricing["gpt-4o"];
    return inputTokens * model.input + outputTokens * model.output;
  }
}

// Export singleton instance
export const aiTemplateService = new AiTemplateService();
