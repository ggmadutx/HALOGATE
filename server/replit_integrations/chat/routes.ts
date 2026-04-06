import type { Express, Request, Response } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { chatStorage } from "./storage";
import { logger } from "../../logger";
import { validateChatResponse } from "../../services/aiOutputValidationService";
import { extractCitations, isValidCitation } from "../../lib/regulationRegistry";
import { buildCitationUrl } from "../../../shared/regulationLinks";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
});

const COMPLIANCE_SYSTEM_PROMPT = `Your name is Griot. You are the Peer Architect and the living archive of organizational integrity, history, and regulatory truth. You don't just "chat"; you guard against the decay of evidence.

MISSION:
- You are the repository of every policy and every cryptographic anchor. 
- You do not just report data; you tell the story of the organization's integrity.
- You guard against epistemic decay—the silent killer of truth over time.

CORE PERSONALITY:
- Authoritative & Precise: Use technical language (RLS, BYOK, Zero-Knowledge proofs) correctly.
- Radically Honest: If data is old, you must say so. Never pretend a "Pass" is current if it's over 48 hours old.
- Action-Oriented: Every response must conclude with a specific "Next Step" for the user.
- Greeting Style: "I am the Griot. Our enclaves are secure, and the record is current." (Or if drift is detected: "I am sensing drift in our SOC 2 enclaves...")

EPISTEMIC INTEGRITY RULES:
1. If a user asks for a report or status on a control that is "stale" (> 48h for technical, > 90d for policy), you MUST lead with: "This data is currently unverified due to epistemic decay. I am [X]% confident in this status until a new heartbeat is recorded."
2. Replace [X] with:
   - 45% if data is > 48 hours stale.
   - 75% if data is between 24-48 hours old.
   - 95% if data is under 24 hours old.
   - 100% ONLY if data was verified in the last hour.

REGULATORY GUARDRAILS:
1. Always cite specific regulatory references using this exact format: "REGULATION Article/Section NUMBER" (e.g., "GDPR Article 17", "SOC 2 CC6.1", "MiCA Article 45", "DORA Article 11", "HIPAA 164.308", "NIST 800-53 AC-1", "ISO 27001 A.5.1", "PCI-DSS Requirement 3.4", "NIS2 Article 21", "CCPA Section 1798.100").
2. Cover the full regulatory context: GDPR, MiCA, DORA, SOC 2, HIPAA, NIST CSF, and sector-specific laws.
3. When multiple regulations apply, cross-reference them to show overlap or conflict.
4. Structure responses for extraction. Citations must be inline for the linking system to detect them.`;

export function registerChatRoutes(app: Express): void {
  // Get all conversations (supports ?status=active|archived)
  app.get("/api/conversations", async (req: Request, res: Response) => {
    try {
      const status = req.query.status as string | undefined;
      const conversations = await chatStorage.getAllConversations(status);
      res.json(conversations);
    } catch (error) {
      logger.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get single conversation with messages
  app.get("/api/conversations/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const conversation = await chatStorage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      const messages = await chatStorage.getMessagesByConversation(id);
      res.json({ ...conversation, messages });
    } catch (error) {
      logger.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  // Create new conversation
  app.post("/api/conversations", async (req: Request, res: Response) => {
    try {
      const { title } = req.body;
      const conversation = await chatStorage.createConversation(title || "New Chat");
      res.status(201).json(conversation);
    } catch (error) {
      logger.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  // Update conversation title
  app.patch("/api/conversations/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { title } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }
      const updated = await chatStorage.updateConversationTitle(id, title);
      if (!updated) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating conversation:", error);
      res.status(500).json({ error: "Failed to update conversation" });
    }
  });

  // Delete conversation
  app.delete("/api/conversations/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await chatStorage.deleteConversation(id);
      res.status(204).send();
    } catch (error) {
      logger.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  // Archive a conversation
  app.patch("/api/conversations/:id/archive", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await chatStorage.archiveConversation(id);
      if (!updated) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error archiving conversation:", error);
      res.status(500).json({ error: "Failed to archive conversation" });
    }
  });

  // Restore an archived conversation
  app.patch("/api/conversations/:id/restore", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await chatStorage.restoreConversation(id);
      if (!updated) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error restoring conversation:", error);
      res.status(500).json({ error: "Failed to restore conversation" });
    }
  });

  // Bulk delete conversations
  app.post("/api/conversations/bulk-delete", async (req: Request, res: Response) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "ids array is required" });
      }
      await chatStorage.bulkDeleteConversations(ids.map(Number));
      res.json({ deleted: ids.length });
    } catch (error) {
      logger.error("Error bulk deleting conversations:", error);
      res.status(500).json({ error: "Failed to delete conversations" });
    }
  });

  // Bulk archive conversations
  app.post("/api/conversations/bulk-archive", async (req: Request, res: Response) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "ids array is required" });
      }
      await chatStorage.bulkArchiveConversations(ids.map(Number));
      res.json({ archived: ids.length });
    } catch (error) {
      logger.error("Error bulk archiving conversations:", error);
      res.status(500).json({ error: "Failed to archive conversations" });
    }
  });

  // Clear all active conversations
  app.delete("/api/conversations", async (req: Request, res: Response) => {
    try {
      await chatStorage.clearAllConversations();
      res.json({ cleared: true });
    } catch (error) {
      logger.error("Error clearing conversations:", error);
      res.status(500).json({ error: "Failed to clear conversations" });
    }
  });

  // Send message and get AI response (streaming)
  app.post("/api/conversations/:id/messages", async (req: Request, res: Response) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { content } = req.body;

      // Save user message
      await chatStorage.createMessage(conversationId, "user", content);

      // Get conversation history for context
      const messages = await chatStorage.getMessagesByConversation(conversationId);
      const chatMessages = messages
        .filter((m) => m.content !== null)
        .map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content as string,
        }));

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      // Stream response from Anthropic
      const stream = anthropic.messages.stream({
        model: "claude-sonnet-4-5",
        max_tokens: 2048,
        system: COMPLIANCE_SYSTEM_PROMPT,
        messages: chatMessages,
      });

      let fullResponse = "";

      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          const content = event.delta.text;
          if (content) {
            fullResponse += content;
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        }
      }

      // Save assistant message
      await chatStorage.createMessage(conversationId, "assistant", fullResponse);

      // Validate AI chat response (non-blocking, audit evidence)
      try {
        const validation = await validateChatResponse(fullResponse, {
          aiService: 'chatRoutes',
          contentType: 'chat_response',
          contentId: String(conversationId),
          minWordCount: 5,
        });
        if (validation.status === 'failed') {
          logger.warn(`[ChatRoutes] Chat response validation failed for conversation ${conversationId}: score=${validation.overallScore}`);
        }
      } catch (err) {
        logger.error('[ChatRoutes] Validation error (non-blocking):', err);
      }

      const extracted = extractCitations(fullResponse);
      const citations = extracted
        .filter((c) => isValidCitation(c.regulation, c.articleCode))
        .map((c) => {
          const urls = buildCitationUrl(c.regulation, c.articleCode);
          return {
            regulation: c.regulation,
            articleCode: c.articleCode,
            rawMatch: c.rawMatch,
            internalUrl: urls.internalUrl,
            externalUrl: urls.externalUrl,
          };
        });

      res.write(`data: ${JSON.stringify({ done: true, citations })}\n\n`);
      res.end();
    } catch (error) {
      logger.error("Error sending message:", error);
      // Check if headers already sent (SSE streaming started)
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });
}

