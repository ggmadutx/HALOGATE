import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import { aiConversations, aiMessages } from "@shared/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";

const sendMessageSchema = z.object({
  message: z.string().min(1),
  conversationId: z.number().nullable(),
});

const renameConversationSchema = z.object({
  title: z.string().min(1),
});

const AIAssistantResponses = [
  "Based on HALOGATE's analysis of Mauritius VAITOS Article 60, your organization needs to implement independent audit trails for all crypto-asset transfers.",
  "HALOGATE has identified a compliance gap in your data retention policy regarding blockchain immutability. I recommend updating the 'Right to Erasure' clause to include cryptographic shredding procedures.",
  "The Africa-EU Bridge logic indicates that your cross-border data transfer to the EU requires an updated Standard Contractual Clause (SCC) with specific Mauritius-contextualized safeguards.",
  "I've analyzed your smart contract audit status. To satisfy MiCA requirements, you need to provide evidence of third-party security verification for the 'halo-core-v2' contract.",
  "Regarding DORA compliance, Halo-Net has detected that your business continuity plan lacks specific scenario testing for regional node failures."
];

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

    // Simulated AI response based on context
    const randomResponse = AIAssistantResponses[Math.floor(Math.random() * AIAssistantResponses.length)];
    
    const [aiMsg] = await db.insert(aiMessages).values({
      conversationId,
      role: "assistant",
      content: randomResponse,
    }).returning();

    res.json({
      conversationId,
      message: aiMsg
    });
  }));
}
