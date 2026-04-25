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
import { asyncHandler } from "../asyncHandler";

let whitepaperCommentsBootstrapped = false;
async function ensureWhitepaperCommentsTable(): Promise<void> {
  if (whitepaperCommentsBootstrapped) return;
  await db.execute(`
    CREATE TABLE IF NOT EXISTS whitepaper_comments (
      id VARCHAR(50) PRIMARY KEY,
      whitepaper_slug VARCHAR(255) NOT NULL,
      author VARCHAR(100) NOT NULL DEFAULT 'Anonymous',
      content TEXT NOT NULL,
      email VARCHAR(255),
      status VARCHAR(50) NOT NULL DEFAULT 'pending_moderation',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
  whitepaperCommentsBootstrapped = true;
}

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
router.post(
  "/comments",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const data = commentSchema.parse(req.body);

      const commentId = nanoid();
      const author = data.name || "Anonymous";

      await ensureWhitepaperCommentsTable();
      await db.execute(sql`
      INSERT INTO whitepaper_comments (id, whitepaper_slug, author, content, email, status)
      VALUES (${commentId}, ${data.whitepaperSlug}, ${author}, ${data.content}, ${data.email ?? null}, 'pending_moderation')
    `);

      logger.info("[WhitepaperComments] Comment submitted", {
        commentId,
        whitepaperSlug: data.whitepaperSlug,
        hasEmail: !!data.email,
      });

      res.status(201).json({
        id: commentId,
        author,
        content: data.content,
        timestamp: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
        status: "pending_moderation",
        message:
          "Your comment has been submitted and is pending moderation. Thank you for your feedback!",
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
  }),
);

/**
 * GET /api/whitepaper/comments/:slug
 *
 * Get approved comments for a whitepaper
 * Only returns moderated/approved comments
 */
router.get(
  "/comments/:slug",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const slug = req.params.slug;

      await ensureWhitepaperCommentsTable();
      const rows = await db.execute(sql`
      SELECT id, author, content, created_at
      FROM whitepaper_comments
      WHERE whitepaper_slug = ${slug} AND status = 'approved'
      ORDER BY created_at DESC
    `);
      const comments = (rows as any).rows ?? rows ?? [];
      const formatted = comments.map((r: any) => ({
        id: r.id,
        author: r.author,
        content: r.content,
        timestamp: new Date(r.created_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
      }));

      logger.info("[WhitepaperComments] Fetched comments", { slug, count: formatted.length });

      res.json({
        comments: formatted,
        total: formatted.length,
      });
    } catch (error) {
      logger.error("[WhitepaperComments] Failed to fetch comments", { error });
      res.status(500).json({
        error: "Failed to fetch comments",
      });
    }
  }),
);

export default router;
