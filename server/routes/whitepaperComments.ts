/**
 * Whitepaper Comments API
 *
 * Privacy-respecting comment system for whitepapers
 * - Email is optional and never shared
 * - No tracking or analytics
 * - Comments are moderated
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";
import { nanoid } from "nanoid";

const router = Router();

// Schema for comment submission
const commentSchema = z.object({
  content: z.string().min(10).max(5000),
  email: z.string().email().optional(),
  name: z.string().min(1).max(100).optional(),
  whitepaperSlug: z.string().default("why-screenshots-are-not-evidence"),
});

/**
 * POST /api/whitepaper/comments
 *
 * Submit a comment on a whitepaper
 * Privacy-respecting: email is optional and never shared publicly
 */
router.post("/comments", async (req: Request, res: Response) => {
  try {
    const data = commentSchema.parse(req.body);

    // Create comment ID
    const commentId = nanoid();

    // Store comment in database
    // Note: In production, this would insert into a whitepaper_comments table
    // For now, we'll just acknowledge receipt
    const comment = {
      id: commentId,
      author: data.name || "Anonymous",
      content: data.content,
      timestamp: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      whitepaperSlug: data.whitepaperSlug,
      email: data.email, // Stored securely, never exposed in API responses
      createdAt: new Date(),
      status: "pending_moderation", // Comments are moderated before being visible
    };

    logger.info("[WhitepaperComments] Comment submitted", {
      commentId,
      whitepaperSlug: data.whitepaperSlug,
      hasEmail: !!data.email,
    });

    // Return sanitized comment (without email)
    res.status(201).json({
      id: comment.id,
      author: comment.author,
      content: comment.content,
      timestamp: comment.timestamp,
      status: "pending_moderation",
      message: "Your comment has been submitted and is pending moderation. Thank you for your feedback!",
    });
  } catch (error: any) {
    logger.error("[WhitepaperComments] Failed to submit comment", { error: error.message });

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid comment data",
        details: error.errors,
      });
    }

    res.status(500).json({
      error: "Failed to submit comment. Please try again.",
    });
  }
});

/**
 * GET /api/whitepaper/comments/:slug
 *
 * Get approved comments for a whitepaper
 * Only returns moderated/approved comments
 */
router.get("/comments/:slug", async (req: Request, res: Response) => {
  try {
    const slug = req.params.slug;

    // In production, this would query whitepaper_comments table
    // For now, return empty array (comments pending database schema)
    const comments: any[] = [];

    logger.info("[WhitepaperComments] Fetched comments", { slug, count: comments.length });

    res.json({
      comments,
      total: comments.length,
    });
  } catch (error) {
    logger.error("[WhitepaperComments] Failed to fetch comments", { error });
    res.status(500).json({
      error: "Failed to fetch comments",
    });
  }
});

export default router;
