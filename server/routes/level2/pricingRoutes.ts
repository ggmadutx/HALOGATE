/**
 * Public + admin pricing inquiry endpoints.
 *
 * Extracted from server/routes/level2ComplianceAssessments.ts.
 * Registered via registerPricingInquiryRoutes(app).
 */
import type { Express, Request, Response } from "express";
import { z } from "zod";
import crypto from "crypto";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  WidthType,
  AlignmentType,
  HeadingLevel,
  Header,
  Footer,
} from "docx";
import {
  insertPrivacyImpactAssessmentSchema,
  insertDestructionCertificateSchema,
  insertPricingInquirySchema,
} from "@shared/schema";
import { storage } from "../../storage";
import { isAuthenticated, requireRole, validateBody } from "../shared/middleware";
import { enforceUsageLimit, METERED_METRICS } from "../../middleware/usageLimits";
import { logger } from "../../logger";
import { asyncHandler } from "../../asyncHandler";

export function registerPricingInquiryRoutes(app: Express): void {
  // Pricing Inquiries - Public submission
  app.post(
    "/api/pricing/inquiry",
    validateBody(insertPricingInquirySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const inquiry = await storage.createPricingInquiry(req.body);
        res.status(201).json(inquiry);
      } catch (error) {
        logger.error("Error creating pricing inquiry:", error);
        res.status(500).json({ error: "Failed to submit inquiry" });
      }
    }),
  );

  // Pricing Inquiries - Admin access
  app.get(
    "/api/pricing/inquiries",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const inquiries = await storage.getPricingInquiries();
        res.json(inquiries);
      } catch (error) {
        logger.error("Error fetching pricing inquiries:", error);
        res.status(500).json({ error: "Failed to fetch inquiries" });
      }
    }),
  );

  app.patch(
    "/api/pricing/inquiries/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const inquiry = await storage.updatePricingInquiry(req.params.id, req.body);
        if (!inquiry) {
          return res.status(404).json({ error: "Inquiry not found" });
        }
        res.json(inquiry);
      } catch (error) {
        logger.error("Error updating pricing inquiry:", error);
        res.status(500).json({ error: "Failed to update inquiry" });
      }
    }),
  );

  // =====================================================
}
