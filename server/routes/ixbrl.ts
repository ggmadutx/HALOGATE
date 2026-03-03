/**
 * iXBRL Routes
 * 
 * Handles iXBRL (inline XBRL) operations for MiCA compliance:
 * - ESMA taxonomy validation
 * - iXBRL document generation
 * - NCA (National Competent Authority) submissions
 * - White paper validation and management
 */

import { z } from "zod";
import type { Express, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { ixbrlService } from "../services/ixbrlService";
import { logger } from "../logger";

export function registerIxbrlRoutes(app: Express): void {
  logger.info("[Routes] Registering iXBRL routes");

  // ==================== TAXONOMY API ====================
  
  // Get ESMA taxonomy nodes
  app.get("/api/ixbrl/taxonomy", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const taxonomy = ixbrlService.getEsmaTaxonomyNodes();
      res.json(taxonomy);
    } catch (error: any) {
      logger.error("Error fetching ESMA taxonomy:", error);
      res.status(500).json({ error: "Failed to fetch ESMA taxonomy" });
    }
  }));

  // Get ESMA taxonomy validation rules
  app.get("/api/ixbrl/taxonomy/rules", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const rules = ixbrlService.getEsmaTaxonomyRules();
      res.json({ rules, count: rules.length });
    } catch (error: any) {
      logger.error("Error fetching taxonomy rules:", error);
      res.status(500).json({ error: "Failed to fetch taxonomy rules" });
    }
  }));

  // ==================== NCA CODES API ====================
  
  // Get available NCA codes for submission
  app.get("/api/ixbrl/nca-codes", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const ncaCodes = ixbrlService.getNcaCodes();
      res.json({ 
        codes: ncaCodes, 
        count: Object.keys(ncaCodes).length 
      });
    } catch (error: any) {
      logger.error("Error fetching NCA codes:", error);
      res.status(500).json({ error: "Failed to fetch NCA codes" });
    }
  }));

  // ==================== WHITE PAPER VALIDATION API ====================
  
  // Validate a white paper against ESMA taxonomy
  app.post("/api/ixbrl/white-papers/:id/validate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const whitePaperId = req.params.id;
    if (!whitePaperId) {
      res.status(400).json({ error: "White paper ID is required" });
      return;
    }

    try {
      const result = await ixbrlService.validateAgainstEsmaTaxonomy(whitePaperId);
      res.json({
        success: true,
        whitePaperId,
        validation: {
          passed: result.passed,
          failed: result.failed,
          warnings: result.warnings,
          total: result.results.length,
          isValid: result.failed === 0,
        },
        results: result.results,
      });
    } catch (error: any) {
      logger.error("Error validating white paper:", error);
      if (error.message?.includes("not found")) {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ 
        error: "Failed to validate white paper",
        details: error.message 
      });
    }
  }));

  // ==================== IXBRL DOCUMENT GENERATION API ====================
  
  // Generate iXBRL document from white paper
  app.post("/api/ixbrl/white-papers/:id/generate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const whitePaperId = req.params.id;
    if (!whitePaperId) {
      res.status(400).json({ error: "White paper ID is required" });
      return;
    }

    try {
      const ixbrlDocument = await ixbrlService.generateIxbrlDocument(whitePaperId);
      const crypto = require("crypto");
      const hash = crypto.createHash("sha256").update(ixbrlDocument).digest("hex");
      
      res.json({
        success: true,
        whitePaperId,
        document: ixbrlDocument,
        metadata: {
          contentLength: ixbrlDocument.length,
          hash,
          generatedAt: new Date().toISOString(),
          format: "iXBRL",
          taxonomyVersion: "ESMA-ESEF-2024",
        },
      });
    } catch (error: any) {
      logger.error("Error generating iXBRL document:", error);
      if (error.message?.includes("not found")) {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(500).json({ 
        error: "Failed to generate iXBRL document",
        details: error.message 
      });
    }
  }));

  // ==================== NCA SUBMISSION API ====================
  
  // Submit white paper to NCA
  app.post("/api/ixbrl/white-papers/:id/submit", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const whitePaperId = req.params.id;
    const { ncaCode } = req.body;

    if (!whitePaperId) {
      res.status(400).json({ error: "White paper ID is required" });
      return;
    }

    if (!ncaCode || typeof ncaCode !== "string") {
      res.status(400).json({ error: "NCA code is required" });
      return;
    }

    try {
      const result = await ixbrlService.submitToNca(whitePaperId, ncaCode);
      res.json({
        success: true,
        whitePaperId,
        submission: {
          reference: result.submissionRef,
          nca: result.nca,
          submittedAt: result.timestamp,
        },
      });
    } catch (error: any) {
      logger.error("Error submitting to NCA:", error);
      if (error.message?.includes("not found")) {
        res.status(404).json({ error: error.message });
        return;
      }
      if (error.message?.includes("must be validated")) {
        res.status(400).json({ 
          error: "White paper must be validated before submission",
          code: "VALIDATION_REQUIRED",
          details: error.message 
        });
        return;
      }
      if (error.message?.includes("Invalid NCA code")) {
        res.status(400).json({ 
          error: "Invalid NCA code",
          code: "INVALID_NCA_CODE",
          details: error.message 
        });
        return;
      }
      res.status(500).json({ 
        error: "Failed to submit to NCA",
        details: error.message 
      });
    }
  }));

  logger.info("[Routes] iXBRL routes registered successfully");
}
