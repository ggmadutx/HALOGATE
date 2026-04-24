
import { Request, Response, Express } from "express";
import { regulatoryRAGService } from "../services/regulatoryRAGService";
import { isAuthenticated, auditReadSide } from "./shared/middleware";
import { requirePermission } from "../middleware/rbacMiddleware";
import { logger } from "../logger";

/**
 * Regulatory Vault Routes
 * 
 * Exposes the RAG-powered "Ask the Vault" capability to the customer portal.
 */
export function registerVaultRoutes(app: Express): void {
  logger.info("[Routes] Registering Regulatory Vault routes");

  /**
   * POST /api/vault/query
   * Queries the regulatory vault using RAG to provide cited compliance advice.
   */
  app.post(
    "/api/vault/query",
    isAuthenticated,
    auditReadSide("REGULATORY_VAULT"),
    requirePermission("evidence_vault"),
    async (req: Request, res: Response) => {
      try {
        const { query, regulationCode } = req.body;
        
        if (!query) {
          return res.status(400).json({ error: "Query is required" });
        }

        const result = await regulatoryRAGService.getVerifiableAdvice(query, regulationCode);
        
        res.json(result);
      } catch (error) {
        logger.error("[VaultRoutes] Vault query failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
}
