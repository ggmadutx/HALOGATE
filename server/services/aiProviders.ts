import Anthropic from "@anthropic-ai/sdk";
import { VertexAI } from "@google-cloud/vertexai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "../logger";
import { AI_MODELS, DEFAULT_TEMPERATURE, isProduction } from "./aiModelConfig";

export interface LLMOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
  responseFormat?: "text" | "json";
}

export interface LLMResponse {
  text: string;
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
  };
}

export interface LLMProvider {
  name: string;
  generate(prompt: string, options?: LLMOptions): Promise<LLMResponse>;
}

/**
 * Anthropic Claude Provider
 */
export class AnthropicProvider implements LLMProvider {
  public readonly name = "Anthropic";
  private client: Anthropic;

  constructor(apiKey: string) {
    if (!apiKey || apiKey.trim() === "") {
      throw new Error(
        "[AnthropicProvider] Refusing to construct without an API key. " +
          "Set ANTHROPIC_API_KEY or AI_INTEGRATIONS_ANTHROPIC_API_KEY.",
      );
    }
    this.client = new Anthropic({ apiKey });
  }

  async generate(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    const model = options?.model || AI_MODELS.anthropic.sonnet;
    const response = await this.client.messages.create({
      model: model,
      max_tokens: options?.maxTokens || 1536,
      temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
      system: options?.systemPrompt,
      messages: [{ role: "user", content: prompt }],
    });

    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => (b as any).text)
      .join("");

    return {
      text,
      model,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
      },
    };
  }
}

/**
 * Google Vertex AI (Gemini) Provider
 */
export class VertexAIProvider implements LLMProvider {
  public readonly name = "VertexAI";
  private client: VertexAI;

  constructor(projectId: string, location: string) {
    if (!projectId || projectId.trim() === "") {
      throw new Error(
        "[VertexAIProvider] Refusing to construct without GOOGLE_PROJECT_ID.",
      );
    }
    this.client = new VertexAI({ project: projectId, location: location });
  }

  async generate(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    const modelName = options?.model || AI_MODELS.vertex.pro;
    const generativeModel = this.client.getGenerativeModel({
      model: modelName,
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 1536,
        // Compliance reasoning must be near-deterministic — default 0.1 unless caller overrides.
        temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
        responseMimeType:
          options?.responseFormat === "json" ? "application/json" : "text/plain",
      },
      systemInstruction: options?.systemPrompt,
    });

    const result = await generativeModel.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const response = result.response;
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return {
      text,
      model: modelName,
      usage: {
        promptTokens: response.usageMetadata?.promptTokenCount,
        completionTokens: response.usageMetadata?.candidatesTokenCount,
      },
    };
  }
}

/**
 * Google Generative Language API (Gemini) Provider — uses an API key,
 * not a service account. Free-tier friendly fallback when Anthropic /
 * Vertex are unavailable.
 */
export class GeminiProvider implements LLMProvider {
  public readonly name = "Gemini";
  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    if (!apiKey || apiKey.trim() === "") {
      throw new Error(
        "[GeminiProvider] Refusing to construct without an API key. Set GEMINI_API_KEY.",
      );
    }
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async generate(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    const modelName = options?.model || AI_MODELS.gemini.flash;
    const model = this.client.getGenerativeModel({
      model: modelName,
      systemInstruction: options?.systemPrompt,
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 1536,
        temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
        responseMimeType:
          options?.responseFormat === "json" ? "application/json" : "text/plain",
      },
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const usage = (result.response as any).usageMetadata;

    return {
      text,
      model: modelName,
      usage: {
        promptTokens: usage?.promptTokenCount,
        completionTokens: usage?.candidatesTokenCount,
      },
    };
  }

  /**
   * Multi-turn variant for chat-style use cases (Griot assistant). Accepts a
   * conversation history of {role, content} messages and a system instruction.
   */
  async generateWithHistory(
    history: Array<{ role: "user" | "assistant"; content: string }>,
    options?: LLMOptions,
  ): Promise<LLMResponse> {
    const modelName = options?.model || AI_MODELS.gemini.flash;
    const model = this.client.getGenerativeModel({
      model: modelName,
      systemInstruction: options?.systemPrompt,
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 1024,
        temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
        responseMimeType:
          options?.responseFormat === "json" ? "application/json" : "text/plain",
      },
    });

    const result = await model.generateContent({
      contents: history.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      })),
    });
    const text = result.response.text();
    const usage = (result.response as any).usageMetadata;

    return {
      text,
      model: modelName,
      usage: {
        promptTokens: usage?.promptTokenCount,
        completionTokens: usage?.candidatesTokenCount,
      },
    };
  }
}

/**
 * Simulation Provider for offline/dev/test scenarios
 *
 * REFUSES to instantiate in production — its hardcoded "MiCA/DORA alignment"
 * findings with cited articles would otherwise flow into compliance attestations
 * as confidently-cited fictional data. Production must have a real provider
 * configured or fail loud.
 */
export class SimulationProvider implements LLMProvider {
  public readonly name = "Simulation";

  constructor() {
    if (isProduction()) {
      throw new Error(
        "[SimulationProvider] Forbidden in production. Configure a real LLM " +
          "provider (ANTHROPIC_API_KEY or GOOGLE_PROJECT_ID) before deploying.",
      );
    }
    logger.warn(
      "[SimulationProvider] Using simulation responses — non-production only.",
    );
  }

  async generate(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    const combinedPrompt = (prompt + (options?.systemPrompt || "")).toLowerCase();
    const isJson = options?.responseFormat === "json" || combinedPrompt.includes("json");
    let text = "";

    if (isJson) {
      if (combinedPrompt.includes("texas tcdpa") || combinedPrompt.includes("lagos")) {
        text = JSON.stringify([
          {
            index: 0,
            analysis: `LEGAL LENS: The Texas Data Privacy and Security Act (TCDPA) applies to any business conducting logic in Texas or providing products/services to Texans. For a Lagos-based firm, storing PII in a Dallas-hosted Neon DB establishes a 'Texas-Resident Data Nexus'. Cross-reference with Nigeria's NDPA 2023 reveals a high-friction corridor; specifically, TCDPA's 'Right to Correct' and NDPA's Part VI data transfer restrictions require a 'Sovereign Bridge' contract to prevent regulatory orphanhood.

SOCIETAL RESILIENCE: Geopolitical infrastructure stress between the Gulf of Guinea and the Gulf Coast creates a 'Latency of Sovereignty'. While the Dallas node provides tier-1 uptime, Nigeria's current currency stressors (Naira volatility) impact the 'Economic Finality' of long-term storage contracts. A drift in SETA (Societal, Economic, Technical, Administrative) alignment suggests moving to a 'Proof of Local Storage' model using OP_RETURN anchoring to maintain trust despite infrastructure volatility.`,
            suggestedSeverity: "high",
            remediationSteps: [
              "Establish TCDPA-NDPA Sovereign Data Bridge",
              "Activate Dallas Node Field-Level Encryption",
              "Bridge Naira-USD volatility via smart-contract escrowing",
            ],
          },
        ]);
      } else if (
        combinedPrompt.includes("regulatory truth") ||
        combinedPrompt.includes("regulatory_griot")
      ) {
        text = JSON.stringify([
          {
            index: 0,
            analysis:
              "Simulation: MiCA/DORA alignment detected in cross-jurisdictional corridors. Maintain OP_RETURN anchoring for proof of reserve integrity [Article 4].",
            suggestedSeverity: "medium",
            remediationSteps: ["Review Logic Trace", "Sync Sovereign Mesh"],
          },
        ]);
      } else if (
        combinedPrompt.includes("griot advisor") ||
        combinedPrompt.includes("griot_advisor")
      ) {
        text = JSON.stringify([
          {
            index: 0,
            analysis:
              "The Griot simulation detects that your Dallas-based contract requires Dallas/Texas (US) specific PII masking.",
            suggestedSeverity: "medium",
            remediationSteps: [
              "Update Regional DPA",
              "Enable Texas-specific RLS",
              "Verify Dallas Node Log",
            ],
          },
        ]);
      } else if (
        combinedPrompt.includes("control_drift") ||
        combinedPrompt.includes("risk_assessment")
      ) {
        const isDrill =
          combinedPrompt.includes("drill") || combinedPrompt.includes("mica");
        text = JSON.stringify([
          {
            index: 0,
            analysis:
              "Simulation: Autonomous reasoning identifies a potential alignment drift in module controls.",
            suggestedSeverity: isDrill ? "high" : "low",
            remediationSteps: isDrill
              ? [
                  "Activate real-time monitoring",
                  "Sync with Dallas Neon node",
                  "OP_RETURN anchoring update",
                ]
              : ["Review Logic Trace", "Sync Sovereign Mesh"],
          },
        ]);
      } else {
        text = JSON.stringify([
          {
            index: 0,
            analysis:
              "Simulation: Autonomous reasoning identifies a potential alignment drift in module controls.",
            suggestedSeverity: "low",
            remediationSteps: ["Review Logic Trace", "Sync Sovereign Mesh"],
          },
        ]);
      }
    } else {
      text =
        "Griot Simulation: The reasoning engine has successfully processed the jurisdictional vector. No immediate realignment required.";
    }

    return {
      text,
      model: "griot-simulation-v1",
      usage: {
        promptTokens: prompt.length / 4,
        completionTokens: text.length / 4,
      },
    };
  }
}
