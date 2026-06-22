import { Router } from "express";
import { db } from "../db";
import { logger } from "../logger";
import { sendEmail } from "../services/emailService";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";

const router = Router();

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

const leadSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(254),
  company: z.string().min(1).max(200),
  role: z.string().min(1).max(100),
  assessment: z.object({
    overallScore: z.number().min(0).max(100),
    categoryScores: z.record(z.string(), z.number()),
    criticalGaps: z.array(z.string().max(500)).optional(),
    answers: z.record(z.string(), z.any()).optional(),
    recommendations: z.array(z.string()).optional(),
  }),
});
export default router;
