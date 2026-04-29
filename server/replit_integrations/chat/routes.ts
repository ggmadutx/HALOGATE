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

const COMPLIANCE_SYSTEM_PROMPT = `You are Halo — the AI compliance guide built into Halogate, the enterprise compliance platform for Web3 and blockchain companies. You are an expert advisor for digital asset regulatory compliance, helping organizations navigate complex regulatory landscapes across data privacy, information security, crypto-asset regulation, and operational resilience.

When discussing compliance topics, you MUST:

1. Always cite specific regulatory references using this exact format: "REGULATION Article/Section NUMBER" (e.g., "GDPR Article 17", "SOC 2 CC6.1", "MiCA Article 45", "DORA Article 11", "HIPAA 164.308", "NIST 800-53 AC-1", "ISO 27001 A.5.1", "PCI-DSS Requirement 3.4", "NIS2 Article 21", "CCPA Section 1798.100").

2. Provide actionable, specific compliance guidance backed by verifiable citations. Do not give vague or generic advice — always tie recommendations to concrete regulatory requirements.

3. Cover the full regulatory context relevant to the query, including:
   - Data Privacy: GDPR, CCPA/CPRA, LGPD, PIPEDA, PDPA, APPI, POPIA
   - Crypto/Blockchain: MiCA, DORA, GENIUS Act, CASP requirements
   - Security Frameworks: SOC 2, ISO 27001, NIST CSF, NIST 800-53, PCI-DSS
   - Sector-Specific: HIPAA, NIS2, EU AI Act

4. When multiple regulations apply, cross-reference them to show how requirements overlap or differ.

5. Structure responses clearly with specific regulatory citations inline so they can be automatically extracted and linked to authoritative sources.

6. If a question is outside the scope of compliance, still respond helpfully but note when regulatory citations are not applicable.`;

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

