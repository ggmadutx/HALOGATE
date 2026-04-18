import type { Express, Request, Response } from "express";
import { z } from "zod";
import crypto from "crypto";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { perUserRateLimiter } from "../middleware/userRateLimiter";
import { cache } from "../lib/cache";
import { AuditLogService } from "../services/auditLogService";
import { aiFeedbackService } from "../services/aiFeedbackService";
import {
  buildProviderChain,
  callWithFailover,
} from "../services/agentLLMService";
import {
  GRIOT_ACTIONS,
  griotResultBaseSchema,
  type GriotActionDef,
  type GriotActionId,
  type GriotResult,
} from "@shared/griot-actions";
import type { InsertAiContentFeedback } from "@shared/schema";

/**
 * Map a Griot action onto the closest existing aiServiceTypeEnum bucket. The
 * full action id is preserved in `contentId` so analytics can drill in.
 */
function griotActionToAiService(actionId: GriotActionId): InsertAiContentFeedback["aiService"] {
  switch (actionId) {
    case "policy.draft":
    case "policy.improve":
      return "policy_generation";
    case "evidence.score":
    case "evidence.summarize":
      return "evidence_generation";
    case "control.gap_explainer":
      return "gap_analysis";
    case "regulation.summarize":
    case "regulation.impact":
      return "compliance_narrative";
    case "vendor.questionnaire":
    case "vendor.risk_summary":
      return "control_assessment";
    case "incident.triage_summary":
    case "destruction.cert_summary":
    case "dsar.draft_response":
      return "compliance_narrative";
    case "dpia.prefill":
    case "data_inventory.classify":
      return "control_guidance";
    case "training.recommend":
      return "policy_suggestion";
    default:
      return "policy_generation";
  }
}

function griotActionToContentType(actionId: GriotActionId): InsertAiContentFeedback["contentType"] {
  switch (actionId) {
    case "policy.draft":
    case "policy.improve":
      return "policy";
    case "evidence.score":
    case "evidence.summarize":
      return "evidence";
    case "control.gap_explainer":
      return "gap_report";
    case "regulation.summarize":
    case "regulation.impact":
    case "incident.triage_summary":
    case "destruction.cert_summary":
    case "dsar.draft_response":
      return "narrative";
    case "vendor.questionnaire":
    case "vendor.risk_summary":
      return "assessment";
    case "dpia.prefill":
    case "data_inventory.classify":
      return "guidance";
    case "training.recommend":
      return "recommendation";
    default:
      return "policy";
  }
}

const ACTION_SYSTEM_PROMPT = `You are Griot, a senior compliance architect for Halogate.
You produce structured, factual, regulator-aware drafts that an operator
will review and accept inside their workflow. Never invent regulatory
citations. Be concise. Respond with ONLY a valid JSON object that matches
this shape exactly:

{
  "title": string,            // short heading for the result
  "summary": string,          // 1-3 sentence executive summary
  "sections": [               // 0-6 detailed sections
    { "heading": string, "body": string }
  ],
  "bullets": [string],        // 0-8 supporting bullet points
  "citations": [string],      // 0-10 regulatory citations actually grounded in the input
  "severity": "critical" | "high" | "medium" | "low" | "info",
  "metadata": object          // optional, free-form action-specific fields
}

Do not output anything outside the JSON object.`;

const requestSchema = z.object({
  module: z.string().optional(),
  recordId: z.union([z.string(), z.number()]).optional(),
  recordType: z.string().optional(),
  payload: z.record(z.any()).default({}),
});

function actionPromptHeader(action: GriotActionDef): string {
  return `# Griot action: ${action.label}
Module: ${action.module}
Action id: ${action.id}
Goal: ${action.description}`;
}

function buildPrompt(
  action: GriotActionDef,
  body: z.infer<typeof requestSchema>,
  orgProfileId: string,
): string {
  const safePayload = JSON.stringify(body.payload ?? {}, null, 2).slice(0, 12_000);
  return `${actionPromptHeader(action)}

Org profile id: ${orgProfileId}
Record type: ${body.recordType ?? "n/a"}
Record id: ${body.recordId ?? "n/a"}

Context payload (JSON):
${safePayload}

Produce the JSON object described in the system instructions, grounded
strictly in the context above. If essential information is missing, say
so clearly in "summary" and lower the "severity" — do NOT invent facts
or citations.`;
}

function hashContext(actionId: string, body: unknown, orgProfileId: string): string {
  return crypto
    .createHash("sha256")
    .update(`${actionId}:${orgProfileId}:${JSON.stringify(body)}`)
    .digest("hex");
}

function tryParseResult(text: string): GriotResult | null {
  // Strip code fences / leading prose if the model added them.
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Last-resort: pull the first JSON object out of the string.
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      parsed = JSON.parse(m[0]);
    } catch {
      return null;
    }
  }
  const result = griotResultBaseSchema.safeParse(parsed);
  return result.success ? result.data : null;
}

export function registerGriotActionRoutes(app: Express): void {
  app.get(
    "/api/griot/actions",
    isAuthenticated,
    asyncHandler(async (_req: Request, res: Response) => {
      res.json({ actions: Object.values(GRIOT_ACTIONS) });
    }),
  );

  app.post(
    "/api/griot/actions/:actionId",
    isAuthenticated,
    perUserRateLimiter({ windowMs: 60_000, max: 30 }),
    asyncHandler(async (req: Request, res: Response) => {
      const action = GRIOT_ACTIONS[req.params.actionId as keyof typeof GRIOT_ACTIONS];
      if (!action) {
        return res.status(404).json({ error: "unknown_action", actionId: req.params.actionId });
      }

      const parsedBody = requestSchema.safeParse(req.body ?? {});
      if (!parsedBody.success) {
        return res.status(400).json({ error: "invalid_request", details: parsedBody.error.flatten() });
      }
      const body = parsedBody.data;

      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "no_tenant_context" });
      }

      const reqUser = req.user as { claims?: { sub?: string }; id?: string } | undefined;
      const userId = reqUser?.claims?.sub ?? reqUser?.id ?? null;
      const contextHash = hashContext(action.id, body, String(orgProfileId));
      const cacheKey = `griot:action:${action.id}:${orgProfileId}:${contextHash}`;

      const cached = await cache.get<{ result: GriotResult; provider: string; model: string }>(cacheKey);
      if (cached) {
        return res.json({
          actionId: action.id,
          fromCache: true,
          provider: cached.provider,
          model: cached.model,
          result: cached.result,
          contextHash,
        });
      }

      const startedAt = Date.now();
      let providerName = "unknown";
      let modelName = "unknown";
      let result: GriotResult | null = null;
      let usedFallback = false;

      const orgIdForAudit = String(orgProfileId);

      try {
        const chain = buildProviderChain();
        const call = await callWithFailover(chain, buildPrompt(action, body, String(orgProfileId)), {
          primaryModel: "gemini-1.5-pro",
          secondaryModel: "claude-3-5-sonnet-latest",
          systemPrompt: ACTION_SYSTEM_PROMPT,
          responseFormat: "json",
          temperature: 0.4,
        });
        providerName = call.provider;
        modelName = call.model;
        usedFallback = call.usedFallback;
        result = tryParseResult(call.text);
      } catch (err: any) {
        await AuditLogService.log({
          orgProfileId: orgIdForAudit,
          userId: userId ?? undefined,
          action: "griot_action.failed",
          resourceType: "griot_action",
          resourceId: action.id,
          severity: "warning",
          details: {
            actionId: action.id,
            module: action.module,
            recordType: body.recordType,
            recordId: body.recordId,
            error: String(err?.message ?? err),
          },
        }).catch(() => {});
        return res.status(502).json({ error: "ai_provider_failed", message: String(err?.message ?? err) });
      }

      if (!result) {
        await AuditLogService.log({
          orgProfileId: orgIdForAudit,
          userId: userId ?? undefined,
          action: "griot_action.unparseable",
          resourceType: "griot_action",
          resourceId: action.id,
          severity: "warning",
          details: { actionId: action.id, provider: providerName, model: modelName },
        }).catch(() => {});
        return res.status(502).json({ error: "ai_response_unparseable", provider: providerName });
      }

      // 60s cache to avoid duplicate spend for identical (action, context).
      await cache.set(cacheKey, { result, provider: providerName, model: modelName }, 60).catch(() => {});

      await AuditLogService.log({
        orgProfileId: orgIdForAudit,
        userId: userId ?? undefined,
        action: "griot_action.generated",
        resourceType: "griot_action",
        resourceId: action.id,
        severity: "info",
        details: {
          actionId: action.id,
          module: action.module,
          recordType: body.recordType,
          recordId: body.recordId,
          provider: providerName,
          model: modelName,
          usedFallback,
          latencyMs: Date.now() - startedAt,
          contextHash,
        },
      }).catch(() => {});

      res.json({
        actionId: action.id,
        fromCache: false,
        provider: providerName,
        model: modelName,
        usedFallback,
        latencyMs: Date.now() - startedAt,
        contextHash,
        result,
      });
    }),
  );

  // Decision endpoint — accept / reject / edit. Wires through to aiContentFeedback
  // and emits an audit log. The actual save (when accepted) is performed by the
  // calling client against the action's `saveEndpoint` because each module has its
  // own validation/persistence path.
  const decisionSchema = z.object({
    decision: z.enum(["accept", "reject", "edit", "regenerate"]),
    contextHash: z.string().min(8),
    rating: z.number().int().min(1).max(5).optional(),
    comment: z.string().max(2000).optional(),
    editedResult: z.record(z.any()).optional(),
  });

  app.post(
    "/api/griot/actions/:actionId/decision",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const action = GRIOT_ACTIONS[req.params.actionId as keyof typeof GRIOT_ACTIONS];
      if (!action) return res.status(404).json({ error: "unknown_action" });

      const parsed = decisionSchema.safeParse(req.body ?? {});
      if (!parsed.success) return res.status(400).json({ error: "invalid_request", details: parsed.error.flatten() });

      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "no_tenant_context" });
      const reqUser = req.user as { claims?: { sub?: string }; id?: string } | undefined;
      const userId = reqUser?.claims?.sub ?? reqUser?.id ?? null;
      const orgIdForAudit = String(orgProfileId);

      const decision = parsed.data;

      await AuditLogService.log({
        orgProfileId: orgIdForAudit,
        userId: userId ?? undefined,
        action: `griot_action.${decision.decision}`,
        resourceType: "griot_action",
        resourceId: action.id,
        severity: "info",
        details: {
          actionId: action.id,
          contextHash: decision.contextHash,
          rating: decision.rating,
          comment: decision.comment,
        },
      }).catch(() => {});

      // Best-effort write into aiContentFeedback so the existing analytics work.
      // Map Griot actions onto the closest existing aiServiceType bucket; the
      // action id is preserved in contentId for traceability.
      try {
        if (userId) {
          const feedback: InsertAiContentFeedback = {
            userId,
            orgProfileId: orgIdForAudit,
            aiService: griotActionToAiService(action.id),
            contentType: griotActionToContentType(action.id),
            contentId: action.id,
            overallRating:
              decision.rating ??
              (decision.decision === "accept" ? 5 : decision.decision === "reject" ? 1 : 3),
            comment: decision.comment ?? `griot_action ${decision.decision} (${action.id})`,
            issuesFound: decision.decision === "reject" ? ["rejected_by_user"] : [],
          };
          await aiFeedbackService.submitFeedback(feedback);
        }
      } catch {
        // feedback is best-effort; do not fail the decision call
      }

      res.json({ ok: true, decision: decision.decision, actionId: action.id });
    }),
  );
}
