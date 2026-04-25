import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { travelRuleService } from "../services/travelRuleService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerPersistentTravelRuleDemoRoutes(app: Express): void {
  // ===== TRAVEL RULE DEMO ROUTES (WITH DATABASE PERSISTENCE) =====
  // POST /api/demos/travel-rule/session - Create new transaction session
  app.post(
    "/api/demos/travel-rule/session",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const {
          originatorName,
          originatorWallet,
          originatorCountry,
          beneficiaryName,
          beneficiaryWallet,
          beneficiaryCountry,
          amount,
          assetType,
          counterpartyVasp,
        } = req.body;

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Organization profile ID not found for user" });
        }

        const originatorInfo = {
          name: originatorName || "Alice Johnson",
          wallet: originatorWallet || "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
          country: originatorCountry || "US",
        };

        const beneficiaryInfo = {
          name: beneficiaryName || "Bob Smith",
          wallet: beneficiaryWallet || "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
          country: beneficiaryCountry || "US",
        };

        const { sessionId, session } = await travelRuleService.createTransaction(
          originatorInfo,
          beneficiaryInfo,
          parseFloat(amount) || 15000,
          assetType || "USDT",
          orgProfileId,
          counterpartyVasp,
        );

        res.json({
          success: true,
          sessionId,
          transferConfig: {
            transferId: `TXN-${sessionId.split("-").pop()?.toUpperCase()}`,
            amount: parseFloat(amount) || 15000,
            assetType: assetType || "USDT",
            originator: originatorInfo,
            beneficiary: beneficiaryInfo,
            counterpartyVasp: travelRuleService
              .getAvailableVASPs()
              .find((v) => v.id === counterpartyVasp),
            travelRuleRequired: (parseFloat(amount) || 15000) >= 1000,
            timestamp: new Date().toISOString(),
          },
          session,
        });
      } catch (error) {
        logger.error("Travel Rule session creation error:", error);
        res.status(500).json({ error: "Failed to create Travel Rule session" });
      }
    }),
  );

  // POST /api/demos/travel-rule/discover-vasp - VASP discovery lookup
  app.post(
    "/api/demos/travel-rule/discover-vasp",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, vaspId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, vaspRecord, verification } = await travelRuleService.discoverVASP(
          sessionId,
          vaspId,
          orgProfileId,
        );

        res.json({
          success: true,
          sessionId,
          directoryLookup: {
            queryId: session.vaspDiscoveryResult?.queryId,
            directoryService: session.vaspDiscoveryResult?.directoryService,
            queryTimestamp: session.vaspDiscoveryResult?.queryTimestamp,
            responseLatency: session.vaspDiscoveryResult?.responseLatency,
            vaspRecord,
            verification,
          },
          verifiedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("VASP discovery error:", error);
        res.status(500).json({ error: "Failed to discover VASP" });
      }
    }),
  );

  // POST /api/demos/travel-rule/select-protocol - Protocol selection
  app.post(
    "/api/demos/travel-rule/select-protocol",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, protocol } = req.body;

        if (!sessionId || !protocol) {
          return res.status(400).json({ error: "sessionId and protocol are required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, protocolDetails, supportedProtocols } =
          await travelRuleService.selectProtocol(sessionId, protocol, orgProfileId);

        res.json({
          success: true,
          sessionId,
          protocol,
          protocolDetails,
          supportedProtocols,
        });
      } catch (error) {
        logger.error("Protocol selection error:", error);
        res.status(500).json({ error: "Failed to select protocol" });
      }
    }),
  );

  // POST /api/demos/travel-rule/generate-message - Generate IVMS101 message
  app.post(
    "/api/demos/travel-rule/generate-message",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, ivms101Message, messageStats } =
          await travelRuleService.generateIVMS101Message(sessionId, orgProfileId);

        res.json({
          success: true,
          sessionId,
          ivms101Message,
          messageStats,
          generatedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("IVMS101 message generation error:", error);
        res.status(500).json({ error: "Failed to generate IVMS101 message" });
      }
    }),
  );

  // POST /api/demos/travel-rule/send - Simulate protocol transmission
  app.post(
    "/api/demos/travel-rule/send",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, transmissionResult } = await travelRuleService.sendTravelRuleMessage(
          sessionId,
          orgProfileId,
        );

        res.json({
          success: true,
          sessionId,
          secureTransmission: transmissionResult,
          transmittedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Travel Rule transmission error:", error);
        res.status(500).json({ error: "Failed to transmit Travel Rule message" });
      }
    }),
  );

  // POST /api/demos/travel-rule/confirm - Get confirmation
  app.post(
    "/api/demos/travel-rule/confirm",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, confirmation } = await travelRuleService.confirmReceipt(
          sessionId,
          orgProfileId,
        );

        res.json({
          success: true,
          sessionId,
          confirmation,
          confirmedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Travel Rule confirmation error:", error);
        res.status(500).json({ error: "Failed to confirm Travel Rule receipt" });
      }
    }),
  );

  // GET /api/demos/travel-rule/proof/:sessionId - Export compliance proof
  app.get(
    "/api/demos/travel-rule/proof/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const { format } = req.query;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const session = await travelRuleService.getSession(sessionId, orgProfileId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }

        // If proof doesn't exist yet, generate it
        let complianceProof = session.complianceProof;
        if (!complianceProof) {
          const result = await travelRuleService.generateComplianceProof(sessionId, orgProfileId);
          complianceProof = result.complianceProof;
        }

        if (format === "json") {
          res.setHeader("Content-Type", "application/json");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="travel-rule-proof-${sessionId}.json"`,
          );
          return res.json(complianceProof);
        }

        res.json({
          success: true,
          complianceProof,
        });
      } catch (error) {
        logger.error("Compliance proof export error:", error);
        res.status(500).json({ error: "Failed to export compliance proof" });
      }
    }),
  );

  // POST /api/demos/travel-rule/compliance-proof - Generate compliance proof (legacy endpoint)
  app.post(
    "/api/demos/travel-rule/compliance-proof",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, complianceProof } = await travelRuleService.generateComplianceProof(
          sessionId,
          orgProfileId,
        );

        res.json({
          success: true,
          complianceProof,
        });
      } catch (error) {
        logger.error("Compliance proof generation error:", error);
        res.status(500).json({ error: "Failed to generate compliance proof" });
      }
    }),
  );

  // POST /api/demos/travel-rule/originator - Set originator VASP and customer details
  app.post(
    "/api/demos/travel-rule/originator",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, originator } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, validationResult } = await travelRuleService.updateOriginator(
          sessionId,
          {
            name: originator?.name || "",
            wallet: originator?.wallet || "",
            country: originator?.country || "US",
            address: originator?.address,
            nationalId: originator?.nationalId,
            dateOfBirth: originator?.dateOfBirth,
            placeOfBirth: originator?.placeOfBirth,
          },
          orgProfileId,
        );

        res.json({
          success: true,
          sessionId,
          originator: session.originatorData,
          validation: validationResult,
        });
      } catch (error) {
        logger.error("Originator update error:", error);
        res.status(500).json({ error: "Failed to update originator details" });
      }
    }),
  );

  // POST /api/demos/travel-rule/beneficiary - Set beneficiary VASP and customer details
  app.post(
    "/api/demos/travel-rule/beneficiary",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, beneficiary } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, validationResult } = await travelRuleService.updateBeneficiary(
          sessionId,
          {
            name: beneficiary?.name || "",
            wallet: beneficiary?.wallet || "",
            country: beneficiary?.country || "US",
            address: beneficiary?.address,
          },
          orgProfileId,
        );

        res.json({
          success: true,
          sessionId,
          beneficiary: session.beneficiaryData,
          validation: validationResult,
        });
      } catch (error) {
        logger.error("Beneficiary update error:", error);
        res.status(500).json({ error: "Failed to update beneficiary details" });
      }
    }),
  );

  // POST /api/demos/travel-rule/protocol-handshake - Simulate TRISA/Notabene handshake
  app.post(
    "/api/demos/travel-rule/protocol-handshake",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, handshakeResult } = await travelRuleService.performProtocolHandshake(
          sessionId,
          orgProfileId,
        );

        res.json({
          success: true,
          sessionId,
          handshake: handshakeResult,
          protocolDetails: session.protocolDetails,
        });
      } catch (error) {
        logger.error("Protocol handshake error:", error);
        res.status(500).json({ error: "Failed to perform protocol handshake" });
      }
    }),
  );

  // POST /api/demos/travel-rule/transmit - Transmit message (simulation)
  app.post(
    "/api/demos/travel-rule/transmit",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;

        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const { session, transmissionResult } = await travelRuleService.sendTravelRuleMessage(
          sessionId,
          orgProfileId,
        );

        const protocol = session.selectedProtocol || "TRISA";
        const protocolSpecificMessage = session.ivms101Message
          ? travelRuleService.generateProtocolSpecificMessage(
              session.ivms101Message as Record<string, any>,
              protocol,
            )
          : null;

        res.json({
          success: true,
          sessionId,
          secureTransmission: transmissionResult,
          protocolMessage: protocolSpecificMessage,
          transmittedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Message transmission error:", error);
        res.status(500).json({ error: "Failed to transmit message" });
      }
    }),
  );

  // GET /api/demos/travel-rule/compliance-proof/:sessionId/download - Download compliance proof package
  app.get(
    "/api/demos/travel-rule/compliance-proof/:sessionId/download",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const session = await travelRuleService.getSession(sessionId, orgProfileId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }

        let complianceProof = session.complianceProof;
        if (!complianceProof) {
          const result = await travelRuleService.generateComplianceProof(sessionId, orgProfileId);
          complianceProof = result.complianceProof;
        }

        const proofPackage = {
          metadata: {
            packageType: "FATF_TRAVEL_RULE_COMPLIANCE_PROOF",
            version: "1.0.0",
            generatedAt: new Date().toISOString(),
            sessionId,
          },
          session: {
            id: session.id,
            status: session.status,
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
          },
          transfer: {
            amount: session.amount,
            asset: session.asset,
            originator: session.originatorData,
            beneficiary: session.beneficiaryData,
          },
          protocol: {
            name: session.selectedProtocol,
            details: session.protocolDetails,
          },
          ivms101Message: session.ivms101Message,
          transmissionResult: session.transmissionResult,
          confirmationData: session.confirmationData,
          complianceProof,
          auditTrail: session.auditTrail,
          validationInfo: session.ivms101Message
            ? travelRuleService.validateIVMS101Message(
                session.ivms101Message as Record<string, any>,
              )
            : null,
        };

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="travel-rule-compliance-package-${sessionId}.json"`,
        );
        res.json(proofPackage);
      } catch (error) {
        logger.error("Compliance proof download error:", error);
        res.status(500).json({ error: "Failed to generate compliance proof package" });
      }
    }),
  );

  // GET /api/demos/travel-rule/validate/:sessionId - Validate IVMS101 message
  app.get(
    "/api/demos/travel-rule/validate/:sessionId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;

        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;

        if (!orgProfileId) {
          return res.status(401).json({ error: "Unauthorized" });
        }

        const session = await travelRuleService.getSession(sessionId, orgProfileId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }

        if (!session.ivms101Message) {
          return res.status(400).json({ error: "No IVMS101 message generated for this session" });
        }

        const validation = travelRuleService.validateIVMS101Message(
          session.ivms101Message as Record<string, any>,
        );

        res.json({
          success: true,
          sessionId,
          validation,
          messageId: (session.ivms101Message as any)?.messageId,
        });
      } catch (error) {
        logger.error("IVMS101 validation error:", error);
        res.status(500).json({ error: "Failed to validate IVMS101 message" });
      }
    }),
  );
}
