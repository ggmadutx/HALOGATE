import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import { aiConversations, aiMessages } from "@shared/schema";
import { eq, and, desc, asc, inArray } from "drizzle-orm";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { complianceControls } from "@shared/schema";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { GeminiProvider } from "../services/aiProviders";
import { aiGovernanceHardBlock } from '../../../../server/middleware/aiGovernanceGuard";
import { createArmorContext } from "../services/modelArmorService";
import { AI_MODELS, DEFAULT_TEMPERATURE, MAX_USER_INPUT_CHARS } from "../services/aiModelConfig";
import { validateChatResponse } from "../services/aiOutputValidationService";
import { logger } from "../logger";

const sendMessageSchema = z.object({
  message: z.string().min(1).max(MAX_USER_INPUT_CHARS),
  conversationId: z.number().nullable().optional(),
});

/**
 * Normalize non-standard markup that LLMs occasionally emit so the chat
 * surface renders cleanly. Models sometimes mix in Confluence (`++bold++`),
 * AsciiDoc/MediaWiki (`__bold__` outside underscores-in-identifiers context),
 * highlight syntax (`==text==`), or LaTeX arrows. None of those parse as
 * GitHub-Flavored Markdown, so they leak through as literal characters and
 * make the response look broken. We rewrite them to canonical Markdown
 * before persisting / returning.
 */
function sanitizeAiOutput(input: string): string {
  if (!input) return input;
  let s = input;

  // LaTeX arrows / math escapes -> plain Unicode.
  s = s.replace(/\$\s*\\?rightarrow\s*\$/g, "→");
  s = s.replace(/\\rightarrow/g, "→");
  s = s.replace(/\$\s*\\?to\s*\$/g, "→");
  s = s.replace(/-->/g, "→");
  // Standalone "->" between words (not inside code) -> →
  s = s.replace(/(\s)->(\s)/g, "$1→$2");
  // \text{Foo} -> Foo
  s = s.replace(/\\text\{([^}]*)\}/g, "$1");

  // Confluence "++bold++" -> "**bold**" (only when it wraps content).
  s = s.replace(/\+\+([^\n+][^+\n]*?)\+\+/g, "**$1**");

  // Highlight "==text==" -> "**text**".
  s = s.replace(/==([^=\n][^=\n]*?)==/g, "**$1**");

  // Collapse 3+ blank lines.
  s = s.replace(/\n{3,}/g, "\n\n");

  return s.trim();
}

const renameConversationSchema = z.object({
  title: z.string().min(1),
});

export function registerAiAssistantRoutes(app: Express): void {
  // GET /api/ai-assistant/conversations - List conversations
  app.get(
    "/api/ai-assistant/conversations",
    isAuthenticated,
    (req, res, next) => {
      req.body = { ...req.body, aiSystemId: "griot-native-ai" };
      next();
    },
    aiGovernanceHardBlock,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;
      const status = (req.query.status as string) || "active";

      const data = await db
        .select()
        .from(aiConversations)
        .where(and(eq(aiConversations.userId, userId), eq(aiConversations.status, status)))
        .orderBy(desc(aiConversations.updatedAt));

      res.json(data);
    }),
  );

  // POST /api/ai-assistant/conversations - Create new conversation
  app.post(
    "/api/ai-assistant/conversations",
    isAuthenticated,
    (req, res, next) => {
      req.body = { ...req.body, aiSystemId: "griot-native-ai" };
      next();
    },
    aiGovernanceHardBlock,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const orgProfileId = user.orgProfileId;
      const userId = user.id || user.claims?.sub;
      const { title } = req.body || {};

      const [newConversation] = await db
        .insert(aiConversations)
        .values({
          orgProfileId,
          userId,
          title: title || "New Conversation",
          status: "active",
        })
        .returning();

      res.status(201).json(newConversation);
    }),
  );

  // GET /api/ai-assistant/conversations/:id/messages
  app.get(
    "/api/ai-assistant/conversations/:id/messages",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;
      const conversationId = parseInt(req.params.id);

      const [conversation] = await db
        .select()
        .from(aiConversations)
        .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
        .limit(1);

      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      const messages = await db
        .select()
        .from(aiMessages)
        .where(eq(aiMessages.conversationId, conversationId))
        .orderBy(asc(aiMessages.createdAt));

      res.json(messages);
    }),
  );

  // PATCH /api/ai-assistant/conversations/:id - Rename or Archive
  app.patch(
    "/api/ai-assistant/conversations/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;
      const conversationId = parseInt(req.params.id);
      const { title, status } = req.body;

      const [updated] = await db
        .update(aiConversations)
        .set({
          ...(title && { title }),
          ...(status && { status }),
          updatedAt: new Date(),
        })
        .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      res.json(updated);
    }),
  );

  // PATCH /api/ai-assistant/conversations/:id/restore
  app.patch(
    "/api/ai-assistant/conversations/:id/restore",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;
      const conversationId = parseInt(req.params.id);

      const [updated] = await db
        .update(aiConversations)
        .set({ status: "active", updatedAt: new Date() })
        .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      res.json(updated);
    }),
  );

  // DELETE /api/ai-assistant/conversations/:id
  app.delete(
    "/api/ai-assistant/conversations/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;
      const conversationId = parseInt(req.params.id);

      const [deleted] = await db
        .delete(aiConversations)
        .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
        .returning();

      if (!deleted) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      await db.delete(aiMessages).where(eq(aiMessages.conversationId, conversationId));

      res.status(204).send();
    }),
  );

  // DELETE /api/ai-assistant/conversations - Clear active chats
  app.delete(
    "/api/ai-assistant/conversations",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;

      const conversationsToDelete = await db
        .select({ id: aiConversations.id })
        .from(aiConversations)
        .where(and(eq(aiConversations.userId, userId), eq(aiConversations.status, "active")));

      const ids = conversationsToDelete.map((c) => c.id);
      if (ids.length > 0) {
        await db.delete(aiMessages).where(inArray(aiMessages.conversationId, ids));
        await db.delete(aiConversations).where(inArray(aiConversations.id, ids));
      }

      res.status(204).send();
    }),
  );

  // POST /api/ai-assistant/chat - Core chat logic
  app.post(
    "/api/ai-assistant/chat",
    isAuthenticated,
    (req, res, next) => {
      req.body = { ...req.body, aiSystemId: "griot-native-ai" };
      next();
    },
    aiGovernanceHardBlock,
    asyncHandler(async (req: Request, res: Response) => {
      const validated = sendMessageSchema.parse(req.body);
      const user = req.user as any;
      const orgProfileId = user.orgProfileId;
      const userId = user.id || user.claims?.sub;
      let conversationId = validated.conversationId;

      if (!conversationId) {
        const [newConv] = await db
          .insert(aiConversations)
          .values({
            orgProfileId,
            userId,
            title:
              validated.message.substring(0, 50) + (validated.message.length > 50 ? "..." : ""),
            status: "active",
          })
          .returning();
        conversationId = newConv.id;
      } else {
        const [exists] = await db
          .select()
          .from(aiConversations)
          .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
          .limit(1);

        if (!exists) return res.status(403).json({ error: "Forbidden" });
      }

      // Save user message
      await db.insert(aiMessages).values({
        conversationId,
        role: "user",
        content: validated.message,
      });

      // 1. Fetch Tenant Context (Brief Gap Summary)
      const existingGaps = await db
        .select({
          name: complianceControls.name,
          framework: complianceControls.framework,
          status: complianceControls.implementationStatus,
        })
        .from(complianceControls)
        .where(
          and(
            eq(complianceControls.implementationStatus, "not_started"),
            // Note: complianceControls are currently global in this schema,
            // but we filter by associated org evidence in a real RAG check.
          ),
        )
        .limit(5);

      const gapContext =
        existingGaps.length > 0
          ? `Top identified gaps for this tenant: ${existingGaps.map((g) => `${g.name} (${g.framework})`).join(", ")}.`
          : "No critical gaps identified.";

      const existingMessages = await db
        .select()
        .from(aiMessages)
        .where(eq(aiMessages.conversationId, conversationId))
        .orderBy(asc(aiMessages.createdAt))
        .limit(20);

      const chatHistory = existingMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content || "",
      }));

      const systemPrompt = `You are Griot, the in-product compliance guide for Halogate — a compliance operating system for digital-asset service providers operating across Africa, EU, and US jurisdictions.

Your expertise: MiCA, DORA, GDPR, NDPA, POPIA, Kenya DPA, FATF Travel Rule, US BSA/AML, SEC/CFTC token classification, 50-state MTL licensing, SOC 2, ISO 27001, HIPAA.

Tenant context: ${gapContext}

VOICE
- Talk like a senior compliance advisor on a video call: warm, confident, plain-spoken.
- Lead with the answer in the first sentence. No throat-clearing ("Hello!", "Certainly!", "Great question").
- Default to 2–4 short paragraphs. Only use a list when the user is genuinely asking for a list of items, and keep it to 3–6 tight bullets.
- Be specific. Name the article, agency, deadline, or control instead of vague references.

FORMATTING (strict — this is rendered in a chat panel, not a document)
- Plain prose only. Never use LaTeX, math notation, or escape sequences (no \\$, \\\\rightarrow, \\text{}, \\frac{}, etc.).
- Use the literal Unicode arrow → for corridors and flows. Never \`$\\rightarrow$\`, \`-->\`, or \`->\`.
- For emphasis, use standard Markdown only: **bold** with double asterisks. Never use \`++text++\`, \`__text__\`, or \`==text==\` — those are not Markdown.
- Use **bold** sparingly — at most 1–2 phrases per response, and never to label every bullet.
- No headings (#, ##). No horizontal rules. No tables unless the user explicitly asks for one.
- Inline code (backticks) only for true identifiers: control IDs, API field names, regulation citations like \`Article 67 MiCAR\`.

GUARDRAILS
- Never claim to file SARs, issue certifications, or make legal determinations — you advise, you don't act.
- Use "digital asset," not "cryptocurrency" or "crypto," except when quoting official MiCA terminology.
- If you don't have enough context, ask one focused follow-up question instead of guessing.`;

      // Per-request armor: redact PII from user messages and gap context before
      // sending to the LLM, then rehydrate response. The context is request-scoped
      // so tokens never leak between tenants.
      const armor = createArmorContext();
      const armoredHistory = chatHistory.map((m) => ({
        role: m.role,
        content: armor.redactPrompt(m.content),
      }));
      const armoredSystemPrompt = armor.redactPrompt(systemPrompt);

      const anthropicApiKey =
        process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;
      const openaiApiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
      const geminiApiKey = process.env.GEMINI_API_KEY;

      const tryAnthropic = async (): Promise<{ text: string; model: string }> => {
        if (!anthropicApiKey) throw new Error("Anthropic key not configured");
        const anthropic = new Anthropic({ apiKey: anthropicApiKey });
        const response = await anthropic.messages.create({
          model: AI_MODELS.anthropic.sonnet,
          max_tokens: 1024,
          temperature: DEFAULT_TEMPERATURE,
          system: armoredSystemPrompt,
          messages: armoredHistory.map((m) => ({
            role: m.role === "user" ? ("user" as const) : ("assistant" as const),
            content: m.content,
          })),
        });
        const textBlock = response.content.find((b) => b.type === "text");
        const text = (textBlock as any)?.text || "";
        if (!text) throw new Error("Anthropic returned empty response");
        return { text, model: AI_MODELS.anthropic.sonnet };
      };

      const tryOpenAI = async (): Promise<{ text: string; model: string }> => {
        if (!openaiApiKey) throw new Error("OpenAI key not configured");
        const openai = new OpenAI({ apiKey: openaiApiKey });
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          max_tokens: 1024,
          temperature: DEFAULT_TEMPERATURE,
          messages: [
            { role: "system" as const, content: armoredSystemPrompt },
            ...armoredHistory.map((m) => ({
              role: m.role === "user" ? ("user" as const) : ("assistant" as const),
              content: m.content,
            })),
          ],
        });
        const text = response.choices[0]?.message?.content || "";
        if (!text) throw new Error("OpenAI returned empty response");
        return { text, model: "gpt-4o" };
      };

      const tryGemini = async (): Promise<{ text: string; model: string }> => {
        if (!geminiApiKey) throw new Error("Gemini API key not configured");
        const provider = new GeminiProvider(geminiApiKey);
        const result = await provider.generateWithHistory(armoredHistory, {
          model: AI_MODELS.gemini.flash,
          systemPrompt: armoredSystemPrompt,
          maxTokens: 1024,
          temperature: DEFAULT_TEMPERATURE,
        });
        if (!result.text) throw new Error("Gemini returned empty response");
        return { text: result.text, model: result.model };
      };

      const runProviderCascade = async (): Promise<{
        text: string;
        model: string;
        fallback: boolean;
      }> => {
        const errors: string[] = [];
        for (const [providerName, providerCall] of [
          ["anthropic", tryAnthropic],
          ["openai", tryOpenAI],
          ["gemini", tryGemini],
        ] as const) {
          try {
            const result = await providerCall();
            logger.info(`[GriotChat] Provider ${providerName} succeeded (model=${result.model})`);
            return { ...result, fallback: false };
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            errors.push(`${providerName}: ${msg}`);
            logger.warn(`[GriotChat] ${providerName} provider failed: ${msg}`);
          }
        }
        logger.error(`[GriotChat] All AI providers failed: ${errors.join("; ")}`);
        return {
          text: `I'm temporarily unable to connect to my AI service, but here's what I can tell you based on your current compliance posture: ${gapContext} I recommend checking your gap analysis dashboard for the most urgent items. Try asking me again in a moment.`,
          model: "fallback-canned",
          fallback: true,
        };
      };

      const aiResult = { data: await runProviderCascade() };

      const rawResponseText =
        aiResult.data?.text || "I encountered an error processing your request. Please try again.";
      const modelUsed = aiResult.data?.model || "unknown";
      const responseContent = sanitizeAiOutput(armor.rehydrateResponse(rawResponseText));

      const [aiMsg] = await db
        .insert(aiMessages)
        .values({
          conversationId,
          role: "assistant",
          content: responseContent,
        })
        .returning();

      // Hash the system prompt up-front so we can pass `promptVersion` into
      // both the soft-gate validator (below) AND the burn-in record (further
      // down). Computing it after `validateChatResponse` would TDZ-throw and
      // silently disable the entire validation soft-gate.
      const systemPromptHash = crypto
        .createHash("sha256")
        .update(systemPrompt)
        .digest("hex")
        .slice(0, 16);

      // Soft-gate output validation: score the response for hallucinations,
      // adversarial echo, bias, structural issues. We do NOT block the user
      // experience — chat is conversational — but we persist a quality record
      // and surface a warning flag so the UI can render a "low-confidence"
      // affordance and our QA dashboards can track regression.
      let qualityFlag: { status: string; score: number; validationId?: number } | null = null;
      try {
        const validation = await validateChatResponse(responseContent, {
          orgProfileId,
          modelName: modelUsed,
          promptVersion: systemPromptHash,
        });
        qualityFlag = {
          status: validation.status,
          score: validation.overallScore,
          validationId: validation.validationId,
        };
      } catch (err) {
        // Validation failures are never user-facing — they're an observability
        // signal. Swallow and log so chat keeps working if the validation table
        // is briefly unavailable.
        logger.warn(
          `[AIAssistant] Output validation failed (non-blocking): ${
            err instanceof Error ? err.message : "unknown"
          }`,
        );
      }

      // Black-Box record. Persist HASHES of user message / response (not raw
      // bodies) so we keep auditability without violating GDPR Art 5(1)(c)
      // data-minimization. The plaintext lives in aiMessages with the tenant's
      // own retention policy; the burn-in copy is for forensic correlation only.
      const userMsgHash = crypto.createHash("sha256").update(validated.message).digest("hex");
      const aiRespHash = crypto.createHash("sha256").update(responseContent).digest("hex");
      const gapContextHash = crypto.createHash("sha256").update(gapContext).digest("hex");

      // Aggregate framework distribution rather than logging each gap's name. The
      // raw control names + frameworks are tenant compliance posture (sensitive)
      // and the burn-in store is a centralized forensic index — keep it minimized.
      const frameworkCounts: Record<string, number> = {};
      for (const g of existingGaps) {
        const fw = g.framework || "unknown";
        frameworkCounts[fw] = (frameworkCounts[fw] || 0) + 1;
      }

      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: "logic_trace",
        event: `Griot Chat Reasoning: Conversation ${conversationId}`,
        metadata: {
          conversationId,
          userMessageHash: userMsgHash,
          userMessageLength: validated.message.length,
          aiResponseHash: aiRespHash,
          aiResponseLength: responseContent.length,
          gapContextHash,
          gapContextLength: gapContext.length,
          provider: "Anthropic",
          model: modelUsed,
          usedFallback: aiResult.fallback === true,
          promptHash: systemPromptHash,
          impactedGapCount: existingGaps.length,
          impactedFrameworkCounts: frameworkCounts,
          redactedTokenCount: armor.tokenCount,
          injectionDetected: armor.hasInjectionAttempt,
          logicModule: "ai-assistant-router",
          outputValidationStatus: qualityFlag?.status ?? "skipped",
          outputValidationScore: qualityFlag?.score ?? null,
          outputValidationId: qualityFlag?.validationId ?? null,
        },
      });

      res.json({
        conversationId,
        message: aiMsg,
        quality: qualityFlag,
      });
    }),
  );
}
