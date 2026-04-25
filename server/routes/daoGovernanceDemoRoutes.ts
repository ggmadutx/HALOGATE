import type { Express, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { createValidateBody as validateBody } from "../security/inputValidation";
import { daoGovernanceService } from "../services/daoGovernanceService";

const demoRateLimits = new Map<string, { count: number; resetTime: number }>();
const DEMO_RATE_LIMIT = 10;
const DEMO_WINDOW_MS = 60000;

const demoRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const record = demoRateLimits.get(ip);

  if (!record || now > record.resetTime) {
    demoRateLimits.set(ip, { count: 1, resetTime: now + DEMO_WINDOW_MS });
    return next();
  }

  if (record.count >= DEMO_RATE_LIMIT) {
    return res.status(429).json({
      error: "Too many requests to demo endpoints. Please wait before trying again.",
      retryAfter: Math.ceil((record.resetTime - now) / 1000),
    });
  }

  record.count++;
  return next();
};

const daoConfigureSchema = z.object({
  name: z.string().max(255).optional(),
  chain: z.string().max(100).optional(),
  governanceType: z.string().max(100).optional(),
  legalWrapper: z.string().max(100).optional(),
  tokenSymbol: z.string().max(20).optional(),
  treasuryValue: z.union([z.string(), z.number()]).optional(),
  memberCount: z.union([z.string(), z.number()]).optional(),
});

const daoSessionSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required").max(255),
  daoConfig: z.record(z.unknown()).optional(),
});

const daoGeneratePolicySchema = z.object({
  sessionId: z.string().min(1).max(255),
  daoConfig: z.record(z.unknown()).optional(),
  proposalAnalysis: z.record(z.unknown()).optional(),
  votingCompliance: z.record(z.unknown()).optional(),
  legalAssessment: z.record(z.unknown()).optional(),
});

const daoCertificateSchema = z.object({
  sessionId: z.string().min(1).max(255),
  daoConfig: z.record(z.unknown()).optional(),
  governancePolicy: z.record(z.unknown()).optional(),
});

export function registerDaoGovernanceDemoRoutes(app: Express) {
  app.post(
    "/api/dao-governance-demo/configure",
    demoRateLimiter,
    validateBody(daoConfigureSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const {
          name,
          chain,
          governanceType,
          legalWrapper,
          tokenSymbol,
          treasuryValue,
          memberCount,
        } = req.body;
        const session = await daoGovernanceService.createSession({
          name: name || "Unnamed DAO",
          chain: chain || "Ethereum",
          governanceType: governanceType || "token",
          legalWrapper: legalWrapper || "none",
          tokenSymbol: tokenSymbol || "TOKEN",
          treasuryValue: parseFloat(treasuryValue) || 0,
          memberCount: parseInt(memberCount) || 0,
        });
        res.json({
          success: true,
          sessionId: session.id,
          daoConfig: session.daoConfig,
        });
      } catch (error) {
        logger.error("Error configuring DAO:", error);
        res.status(500).json({ error: "Failed to configure DAO" });
      }
    }),
  );

  app.post(
    "/api/dao-governance-demo/analyze-proposal",
    demoRateLimiter,
    validateBody(daoSessionSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, daoConfig } = req.body;
        const proposalAnalysis = await daoGovernanceService.analyzeProposal(sessionId, daoConfig);
        res.json({ success: true, proposalAnalysis });
      } catch (error) {
        logger.error("Error analyzing proposal:", error);
        res.status(500).json({ error: "Failed to analyze proposal" });
      }
    }),
  );

  app.post(
    "/api/dao-governance-demo/voting-compliance",
    demoRateLimiter,
    validateBody(daoSessionSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, daoConfig } = req.body;
        const votingCompliance = await daoGovernanceService.checkVotingCompliance(
          sessionId,
          daoConfig,
        );
        res.json({ success: true, votingCompliance });
      } catch (error) {
        logger.error("Error checking voting compliance:", error);
        res.status(500).json({ error: "Failed to check voting compliance" });
      }
    }),
  );

  app.post(
    "/api/dao-governance-demo/legal-assessment",
    demoRateLimiter,
    validateBody(daoSessionSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, daoConfig } = req.body;
        const legalAssessment = await daoGovernanceService.assessLegalWrapper(sessionId, daoConfig);
        res.json({ success: true, legalAssessment });
      } catch (error) {
        logger.error("Error assessing legal wrapper:", error);
        res.status(500).json({ error: "Failed to assess legal wrapper" });
      }
    }),
  );

  app.post(
    "/api/dao-governance-demo/generate-policy",
    demoRateLimiter,
    validateBody(daoGeneratePolicySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, daoConfig, proposalAnalysis, votingCompliance, legalAssessment } =
          req.body;
        const governancePolicy = await daoGovernanceService.generateGovernancePolicy(
          sessionId,
          daoConfig,
          proposalAnalysis,
          votingCompliance,
          legalAssessment,
        );
        res.json({ success: true, governancePolicy });
      } catch (error) {
        logger.error("Error generating governance policy:", error);
        res.status(500).json({ error: "Failed to generate governance policy" });
      }
    }),
  );

  app.post(
    "/api/dao-governance-demo/issue-certificate",
    demoRateLimiter,
    validateBody(daoCertificateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, daoConfig, governancePolicy } = req.body;
        const certificate = await daoGovernanceService.issueCertificate(
          sessionId,
          daoConfig,
          governancePolicy,
        );
        res.json({ success: true, certificate });
      } catch (error) {
        logger.error("Error issuing certificate:", error);
        res.status(500).json({ error: "Failed to issue certificate" });
      }
    }),
  );
}
