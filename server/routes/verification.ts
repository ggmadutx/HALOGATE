import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { kycService } from '../services/kycService';
import { pagerDutyService } from '../services/pagerDutyService';
import { logger } from "../logger";

const router = Router();

// ==================== KYC Verification Routes ====================

/**
 * Create KYC verification session
 * POST /api/verification/kyc/session
 */
router.post('/kyc/session', async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      applicantId: z.string(),
      includeDocumentVerification: z.boolean().optional(),
      includeLivenessCheck: z.boolean().optional(),
      webhookUrl: z.string().url().optional()
    });

    const options = schema.parse(req.body);

    if (!kycService.isEnabled()) {
      return res.status(503).json({
        success: false,
        error: 'KYC service not configured',
        message: 'KYC verification is available in Enterprise tier with Onfido/Jumio integration'
      });
    }

    const result = await kycService.createVerificationSession(
      options.applicantId,
      {
        includeDocumentVerification: options.includeDocumentVerification,
        includeLivenessCheck: options.includeLivenessCheck,
        webhookUrl: options.webhookUrl
      }
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error: any) {
    logger.error('Failed to create KYC session:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create KYC session'
    });
  }
});

/**
 * Check liveness verification
 * GET /api/verification/kyc/liveness/:sessionId
 */
router.get('/kyc/liveness/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!kycService.isEnabled()) {
      return res.status(503).json({
        success: false,
        error: 'KYC service not configured',
        message: 'KYC verification is available in Enterprise tier with Onfido/Jumio integration'
      });
    }

    const result = await kycService.checkLivenessSession(sessionId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error: any) {
    logger.error('Failed to check liveness:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to check liveness'
    });
  }
});

/**
 * Verify document
 * GET /api/verification/kyc/document/:sessionId
 */
router.get('/kyc/document/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!kycService.isEnabled()) {
      return res.status(503).json({
        success: false,
        error: 'KYC service not configured',
        message: 'KYC verification is available in Enterprise tier with Onfido/Jumio integration'
      });
    }

    const result = await kycService.verifyDocument(sessionId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error: any) {
    logger.error('Failed to verify document:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to verify document'
    });
  }
});

/**
 * Get KYC check status
 * GET /api/verification/kyc/status/:checkId
 */
router.get('/kyc/status/:checkId', async (req: Request, res: Response) => {
  try {
    const { checkId } = req.params;

    if (!kycService.isEnabled()) {
      return res.status(503).json({
        success: false,
        error: 'KYC service not configured',
        message: 'KYC verification is available in Enterprise tier with Onfido/Jumio integration'
      });
    }

    const result = await kycService.getCheckStatus(checkId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error: any) {
    logger.error('Failed to get check status:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to get check status'
    });
  }
});

/**
 * Get KYC service info
 * GET /api/verification/kyc/info
 */
router.get('/kyc/info', async (req: Request, res: Response) => {
  res.json({
    enabled: kycService.isEnabled(),
    provider: kycService.getProvider(),
    configured: kycService.isEnabled() ? `${kycService.getProvider()} configured` : 'Available in Enterprise tier'
  });
});

// ==================== PagerDuty Routes ====================

/**
 * Trigger PagerDuty alert
 * POST /api/verification/pagerduty/alert
 */
router.post('/pagerduty/alert', async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      title: z.string(),
      description: z.string(),
      severity: z.enum(['critical', 'error', 'warning', 'info']),
      source: z.string().optional(),
      component: z.string().optional(),
      customDetails: z.record(z.any()).optional()
    });

    const alert = schema.parse(req.body);

    if (!pagerDutyService.isEnabled()) {
      return res.status(503).json({
        success: false,
        error: 'PagerDuty service not configured',
        message: 'Alerting integration available in Professional tier and above'
      });
    }

    const result = await pagerDutyService.triggerAlert(alert);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error: any) {
    logger.error('Failed to trigger PagerDuty alert:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to trigger alert'
    });
  }
});

/**
 * Test PagerDuty connection
 * POST /api/verification/pagerduty/test
 */
router.post('/pagerduty/test', async (req: Request, res: Response) => {
  try {
    if (!pagerDutyService.isEnabled()) {
      return res.status(503).json({
        success: false,
        error: 'PagerDuty service not configured',
        message: 'Alerting integration available in Professional tier and above'
      });
    }

    const result = await pagerDutyService.testConnection();

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error: any) {
    logger.error('Failed to test PagerDuty connection:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to test connection'
    });
  }
});

/**
 * Get PagerDuty service status
 * GET /api/verification/pagerduty/status
 */
router.get('/pagerduty/status', async (req: Request, res: Response) => {
  res.json({
    enabled: pagerDutyService.isEnabled(),
    configured: pagerDutyService.isEnabled() ? 'PagerDuty configured' : 'Available in Professional tier and above'
  });
});

// ==================== Service Health Check ====================

/**
 * Get all verification services status
 * GET /api/verification/health
 */
router.get('/health', async (req: Request, res: Response) => {
  res.json({
    services: {
      kyc: {
        enabled: kycService.isEnabled(),
        provider: kycService.getProvider()
      },
      pagerduty: {
        enabled: pagerDutyService.isEnabled(),
        provider: 'PagerDuty'
      }
    },
    healthy: true
  });
});

export default router;
