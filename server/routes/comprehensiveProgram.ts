/**
 * Comprehensive Program Routes
 *
 * API endpoints for generating and managing comprehensive compliance programs
 * based on questionnaire responses.
 */

import type { Express, Request, Response } from 'express';
import { isAuthenticated } from '../replit_integrations/auth';
import { logger } from "../logger";
import {
  generateComprehensiveProgram,
  getProgramPreview,
  exportProgramToCSV,
  exportProgramToJSON,
  calculateComplianceHealth,
  getNextRecommendedActions,
  type QuestionnaireResponses,
} from '../services/comprehensiveProgramGenerator';
import { asyncHandler } from "../asyncHandler";

export function registerComprehensiveProgramRoutes(app: Express) {
  /**
   * POST /api/comprehensive-program/generate
   * Generate a comprehensive compliance program based on questionnaire responses
   */
  app.post('/api/comprehensive-program/generate', isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const responses: QuestionnaireResponses = req.body;

      if (!responses.org_industry) {
        return res.status(400).json({
          error: 'Missing required field: org_industry',
        });
      }

      const program = generateComprehensiveProgram(responses);

      return res.json({
        success: true,
        program,
      });
    } catch (error) {
      logger.error('Error generating comprehensive program:', error);
      return res.status(500).json({
        error: 'Failed to generate comprehensive program',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }));

  /**
   * POST /api/comprehensive-program/preview
   * Get a preview of what the program will include before full generation
   */
  app.post('/api/comprehensive-program/preview', isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const { org_industry, additional_services } = req.body;

      if (!org_industry) {
        return res.status(400).json({
          error: 'Missing required field: org_industry',
        });
      }

      const preview = getProgramPreview(org_industry, additional_services || []);

      return res.json({
        success: true,
        preview,
      });
    } catch (error) {
      logger.error('Error generating program preview:', error);
      return res.status(500).json({
        error: 'Failed to generate program preview',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }));

  /**
   * POST /api/comprehensive-program/export
   * Export a program to CSV or JSON format
   */
  app.post('/api/comprehensive-program/export', isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const { program, format } = req.body;

      if (!program) {
        return res.status(400).json({
          error: 'Missing required field: program',
        });
      }

      if (format === 'csv') {
        const csv = exportProgramToCSV(program);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="compliance-program.csv"');
        return res.send(csv);
      } else if (format === 'json') {
        const json = exportProgramToJSON(program);
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename="compliance-program.json"');
        return res.send(json);
      } else {
        return res.status(400).json({
          error: 'Invalid format. Must be "csv" or "json"',
        });
      }
    } catch (error) {
      logger.error('Error exporting program:', error);
      return res.status(500).json({
        error: 'Failed to export program',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }));

  /**
   * POST /api/comprehensive-program/health
   * Calculate compliance health score based on completed items
   */
  app.post('/api/comprehensive-program/health', isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const { program, completedItemIds } = req.body;

      if (!program) {
        return res.status(400).json({
          error: 'Missing required field: program',
        });
      }

      const health = calculateComplianceHealth(program, completedItemIds || []);

      return res.json({
        success: true,
        health,
      });
    } catch (error) {
      logger.error('Error calculating compliance health:', error);
      return res.status(500).json({
        error: 'Failed to calculate compliance health',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }));

  /**
   * POST /api/comprehensive-program/next-actions
   * Get next recommended actions based on completed items
   */
  app.post('/api/comprehensive-program/next-actions', isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      const { program, completedItemIds, limit } = req.body;

      if (!program) {
        return res.status(400).json({
          error: 'Missing required field: program',
        });
      }

      const nextActions = getNextRecommendedActions(
        program,
        completedItemIds || [],
        limit || 5
      );

      return res.json({
        success: true,
        nextActions,
      });
    } catch (error) {
      logger.error('Error getting next actions:', error);
      return res.status(500).json({
        error: 'Failed to get next recommended actions',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }));
}
