import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import { aiConversations, aiMessages } from "@shared/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";
import { executeAICallWithResilience } from "../ai/aiServiceResilience";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { complianceControls } from "@shared/schema";
import { sql } from "drizzle-orm";

const sendMessageSchema = z.object({
  message: z.string().min(1),
  conversationId: z.number().nullable(),
});

const renameConversationSchema = z.object({
  title: z.string().min(1),
});

export function registerAiAssistantRoutes(app: Express): void {
  // GET /api/ai-assistant/conversations - List conversations
  app.get("/api/ai-assistant/conversations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const status = (req.query.status as string) || "active";

    const data = await db.select()
      .from(aiConversations)
      .where(
        and(
          eq(aiConversations.orgProfileId, orgProfileId),
          eq(aiConversations.status, status)
        )
      )
      .orderBy(desc(aiConversations.updatedAt));

    res.json(data);
  }));

  // POST /api/ai-assistant/conversations - Create new conversation
  app.post("/api/ai-assistant/conversations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const userId = user.id || user.claims?.sub;

    const [newConversation] = await db.insert(aiConversations).values({
      orgProfileId,
      userId,
      title: "New Conversation",
      status: "active",
    }).returning();

    res.status(201).json(newConversation);
  }));

  // GET /api/ai-assistant/conversations/:id/messages
  app.get("/api/ai-assistant/conversations/:id/messages", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const conversationId = parseInt(req.params.id);

    // Verify ownership
    const [conversation] = await db.select()
      .from(aiConversations)
      .where(
        and(
          eq(aiConversations.id, conversationId),
          eq(aiConversations.orgProfileId, orgProfileId)
        )
      )
      .limit(1);

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    const messages = await db.select()
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId))
      .orderBy(asc(aiMessages.createdAt));

    res.json(messages);
  }));

  // PATCH /api/ai-assistant/conversations/:id - Rename or Archive
  app.patch("/api/ai-assistant/conversations/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const conversationId = parseInt(req.params.id);
    const { title, status } = req.body;

    const [updated] = await db.update(aiConversations)
      .set({ 
        ...(title && { title }),
        ...(status && { status }),
        updatedAt: new Date()
      })
      .where(
        and(
          eq(aiConversations.id, conversationId),
          eq(aiConversations.orgProfileId, orgProfileId)
        )
      )
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    res.json(updated);
  }));

  // PATCH /api/ai-assistant/conversations/:id/restore
  app.patch("/api/ai-assistant/conversations/:id/restore", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const conversationId = parseInt(req.params.id);

    const [updated] = await db.update(aiConversations)
      .set({ status: "active", updatedAt: new Date() })
      .where(
        and(
          eq(aiConversations.id, conversationId),
          eq(aiConversations.orgProfileId, orgProfileId)
        )
      )
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    res.json(updated);
  }));

  // DELETE /api/ai-assistant/conversations/:id
  app.delete("/api/ai-assistant/conversations/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    const conversationId = parseInt(req.params.id);

    const [deleted] = await db.delete(aiConversations)
      .where(
        and(
          eq(aiConversations.id, conversationId),
          eq(aiConversations.orgProfileId, orgProfileId)
        )
      )
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Clean up messages
    await db.delete(aiMessages).where(eq(aiMessages.conversationId, conversationId));

    res.status(204).send();
  }));

  // DELETE /api/ai-assistant/conversations - Clear active chats
  app.delete("/api/ai-assistant/conversations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;

    const conversationsToDelete = await db.select({ id: aiConversations.id })
      .from(aiConversations)
      .where(
        and(
          eq(aiConversations.orgProfileId, orgProfileId),
          eq(aiConversations.status, "active")
        )
      );

    const ids = conversationsToDelete.map(c => c.id);
    if (ids.length > 0) {
      await db.delete(aiMessages).where(sql`${aiMessages.conversationId} IN (${ids.join(',')})`);
      await db.delete(aiConversations).where(sql`${aiConversations.id} IN (${ids.join(',')})`);
    }

    res.status(204).send();
  }));

  // POST /api/ai-assistant/chat - Core chat logic
  app.post("/api/ai-assistant/chat", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const validated = sendMessageSchema.parse(req.body);
    const user = req.user as any;
    const orgProfileId = user.orgProfileId;
    let conversationId = validated.conversationId;

    // Create conversation if it doesn't exist
    if (!conversationId) {
      const [newConv] = await db.insert(aiConversations).values({
        orgProfileId,
        userId: user.id || user.claims?.sub,
        title: validated.message.substring(0, 50) + (validated.message.length > 50 ? "..." : ""),
        status: "active",
      }).returning();
      conversationId = newConv.id;
    } else {
      // Verify ownership
      const [exists] = await db.select()
        .from(aiConversations)
        .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.orgProfileId, orgProfileId)))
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
        status: complianceControls.implementationStatus 
      })
      .from(complianceControls)
      .where(and(
        eq(complianceControls.implementationStatus, "not_started"),
        // Note: complianceControls are currently global in this schema, 
        // but we filter by associated org evidence in a real RAG check.
      ))
      .limit(5);

    const gapContext = existingGaps.length > 0 
      ? `Top identified gaps for this tenant: ${existingGaps.map(g => `${g.name} (${g.framework})`).join(", ")}.`
      : "No critical gaps identified.";

    // 2. Execute Resilient AI Call
    const aiResult = await executeAICallWithResilience<string>(
      'ai-assistant-chat',
      async () => {
        // This simulates a call to an LLM provider (OpenAI/Anthropic)
        // In a real environment, this would use process.env.OPENAI_API_KEY
        return `I've analyzed your request alongside your current compliance posture. ${gapContext} Based on the ${validated.message.length > 20 ? "specific requirements" : "general principles"} of the US-Africa-EU Bridge logic, you should prioritize stabilizing these gaps to maintain your regulatory passporting status.`;
      },
      () => {
        // Fallback response if AI service is down
        return "I'm currently operating in offline mode. Based on my cached knowledge of HALOGATE compliance patterns, I recommend reviewing your active gap analysis report for the most urgent remediation steps.";
      }
    );

    const responseContent = aiResult.data || "I encountered an error processing your request. Please try again or contact support.";

    const [aiMsg] = await db.insert(aiMessages).values({
      conversationId,
      role: "assistant",
      content: responseContent,
    }).returning();

    // Griot Logic Interceptor - Phase 7.5 'Black Box' Recording
    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: 'logic_trace',
      event: `Griot Chat Reasoning: Conversation ${conversationId}`,
      metadata: {
        conversationId,
        userMessage: validated.message,
        gapContext,
        aiResponse: responseContent,
        impactedGaps: existingGaps.map(g => ({ name: g.name, framework: g.framework })),
        logicModule: "ai-assistant-router"
      }
    });

    res.json({
      conversationId,
      message: aiMsg
    });
  }));
}
