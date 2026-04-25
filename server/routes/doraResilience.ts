import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { doraResilienceService } from "../services/doraResilienceService";
import { vaspLicensingService } from "../services/vaspLicensingService";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerDoraResilienceDemoRoutes(app: Express): void {
  // ===== DORA RESILIENCE DEMO ROUTES (with database persistence) =====

  // Step 1: Entity Classification - Create session
  app.post(
    "/api/dora-resilience-demo/classify-entity",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { entityType, entityName } = req.body;
        if (!entityType) {
          return res.status(400).json({ error: "entityType is required" });
        }

        const session = await doraResilienceService.createSession(entityType, entityName);
        res.json({
          sessionId: session.id,
          entityType: session.entityType,
          entityName: session.entityName,
          ...(session.entityClassification as any),
          classificationDate: session.createdAt,
          status: "classified",
        });
      } catch (error) {
        logger.error("DORA classify entity error:", error);
        res.status(500).json({ error: "Failed to classify entity" });
      }
    }),
  );

  // Step 2: ICT Risk Assessment
  app.post(
    "/api/dora-resilience-demo/ict-risk-assessment",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, entityType } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const result = await doraResilienceService.assessIctRisk(sessionId, entityType);
        res.json(result);
      } catch (error) {
        logger.error("DORA ICT risk assessment error:", error);
        res.status(500).json({ error: "Failed to assess ICT risk" });
      }
    }),
  );

  // Step 3: Third-Party Dependency Map
  app.post(
    "/api/dora-resilience-demo/third-party-map",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, entityType } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const result = await doraResilienceService.assessThirdParty(sessionId, entityType);
        res.json(result);
      } catch (error) {
        logger.error("DORA third-party map error:", error);
        res.status(500).json({ error: "Failed to map third-party dependencies" });
      }
    }),
  );

  // Step 4: Incident Response Readiness
  app.post(
    "/api/dora-resilience-demo/incident-readiness",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, entityType } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const result = await doraResilienceService.runIncidentTest(sessionId, entityType);
        res.json(result);
      } catch (error) {
        logger.error("DORA incident readiness error:", error);
        res.status(500).json({ error: "Failed to assess incident readiness" });
      }
    }),
  );

  // Step 5: Business Continuity Test (BC/DR)
  app.post(
    "/api/dora-resilience-demo/business-continuity",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, entityType } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const result = await doraResilienceService.validateBcdr(sessionId, entityType);
        res.json(result);
      } catch (error) {
        logger.error("DORA business continuity error:", error);
        res.status(500).json({ error: "Failed to test business continuity" });
      }
    }),
  );

  // Step 6: Penetration Test / Stress Test Results
  app.post(
    "/api/dora-resilience-demo/penetration-test",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, entityType } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const result = await doraResilienceService.executeStressTest(sessionId, entityType);
        res.json(result);
      } catch (error) {
        logger.error("DORA penetration test error:", error);
        res.status(500).json({ error: "Failed to execute stress test" });
      }
    }),
  );

  // Step 7: Generate Resilience Certificate
  app.post(
    "/api/dora-resilience-demo/generate-certificate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "sessionId is required" });
        }

        const certificate = await doraResilienceService.generateCertificate(sessionId);
        res.json(certificate);
      } catch (error) {
        logger.error("DORA certificate generation error:", error);
        res.status(500).json({ error: "Failed to generate certificate" });
      }
    }),
  );

  // GET: Retrieve session and certificate by ID
  app.get(
    "/api/dora-resilience-demo/session/:sessionId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const session = await doraResilienceService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        res.json(session);
      } catch (error) {
        logger.error("DORA get session error:", error);
        res.status(500).json({ error: "Failed to get session" });
      }
    }),
  );

  // VASP Licensing Demo Routes - Service-based implementation
  app.post(
    "/api/demos/vasp/session",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { jurisdictions, entityName, entityType } = req.body;
        if (!jurisdictions || !Array.isArray(jurisdictions) || jurisdictions.length === 0) {
          return res.status(400).json({ error: "At least one jurisdiction is required" });
        }
        const session = await vaspLicensingService.createSession(
          jurisdictions,
          entityName,
          entityType,
        );
        res.json({
          success: true,
          sessionId: session.id,
          jurisdictionAnalysis: session.targetJurisdictions,
        });
      } catch (error) {
        logger.error("VASP session creation error:", error);
        res.status(500).json({ error: "Failed to create VASP licensing session" });
      }
    }),
  );

  app.post(
    "/api/demos/vasp/jurisdiction",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "Session ID is required" });
        }
        const session = await vaspLicensingService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        const serviceMapping = vaspLicensingService.generateServiceMapping(jurisdictions);
        await vaspLicensingService.updateSession(sessionId, { serviceMapping });
        res.json({ success: true, serviceMapping });
      } catch (error) {
        logger.error("VASP jurisdiction update error:", error);
        res.status(500).json({ error: "Failed to update jurisdictions" });
      }
    }),
  );

  app.post(
    "/api/demos/vasp/aml-assessment",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "Session ID is required" });
        }
        const session = await vaspLicensingService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        const amlProgram = vaspLicensingService.generateAmlAssessment(jurisdictions);
        await vaspLicensingService.updateSession(sessionId, { amlProgram, status: "aml_assessed" });
        res.json({ success: true, amlProgram });
      } catch (error) {
        logger.error("VASP AML assessment error:", error);
        res.status(500).json({ error: "Failed to generate AML assessment" });
      }
    }),
  );

  app.post(
    "/api/demos/vasp/document-checklist",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "Session ID is required" });
        }
        const session = await vaspLicensingService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        const documentChecklist = vaspLicensingService.generateDocumentChecklist(jurisdictions);
        await vaspLicensingService.updateSession(sessionId, {
          documentChecklist,
          status: "documents_prepared",
        });
        res.json({ success: true, documentChecklist });
      } catch (error) {
        logger.error("VASP document checklist error:", error);
        res.status(500).json({ error: "Failed to generate document checklist" });
      }
    }),
  );

  app.post(
    "/api/demos/vasp/fit-proper",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.body;
        if (!sessionId) {
          return res.status(400).json({ error: "Session ID is required" });
        }
        const session = await vaspLicensingService.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }
        const fitProperPersons = vaspLicensingService.generateFitProperAssessment();
        await vaspLicensingService.updateSession(sessionId, {
          fitProperPersons,
          status: "fit_proper_assessed",
        });
        res.json({ success: true, fitProperPersons });
      } catch (error) {
        logger.error("VASP fit & proper error:", error);
        res.status(500).json({ error: "Failed to generate fit & proper assessment" });
      }
    }),
  );

  app.get(
    "/api/demos/vasp/readiness/:sessionId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId } = req.params;
        const report = await vaspLicensingService.generateReadinessReport(sessionId);
        res.json({ success: true, ...report });
      } catch (error) {
        logger.error("VASP readiness report error:", error);
        res.status(500).json({ error: "Failed to generate readiness report" });
      }
    }),
  );

  // Legacy routes for backward compatibility with existing frontend
  app.post(
    "/api/vasp-licensing-demo/start",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { jurisdictions, entityName, entityType } = req.body;
        if (!jurisdictions || !Array.isArray(jurisdictions) || jurisdictions.length === 0) {
          return res.status(400).json({ error: "At least one jurisdiction is required" });
        }
        const session = await vaspLicensingService.createSession(
          jurisdictions,
          entityName,
          entityType,
        );
        res.json({
          sessionId: session.id,
          jurisdictionAnalysis: session.targetJurisdictions,
          selectedJurisdictions: jurisdictions,
        });
      } catch (error) {
        logger.error("VASP demo start error:", error);
        res.status(500).json({ error: "Failed to start VASP licensing demo" });
      }
    }),
  );

  app.post(
    "/api/vasp-licensing-demo/service-mapping",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        const serviceMapping = vaspLicensingService.generateServiceMapping(jurisdictions);
        if (sessionId) {
          await vaspLicensingService.updateSession(sessionId, { serviceMapping });
        }
        res.json(serviceMapping);
      } catch (error) {
        logger.error("VASP service mapping error:", error);
        res.status(500).json({ error: "Failed to generate service mapping" });
      }
    }),
  );

  app.post(
    "/api/vasp-licensing-demo/aml-assessment",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        const amlProgram = vaspLicensingService.generateAmlAssessment(jurisdictions);
        if (sessionId) {
          await vaspLicensingService.updateSession(sessionId, {
            amlProgram,
            status: "aml_assessed",
          });
        }
        res.json(amlProgram);
      } catch (error) {
        logger.error("VASP AML assessment error:", error);
        res.status(500).json({ error: "Failed to generate AML assessment" });
      }
    }),
  );

  app.post(
    "/api/vasp-licensing-demo/capital-requirements",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        const capitalRequirements = vaspLicensingService.generateCapitalRequirements(jurisdictions);
        if (sessionId) {
          await vaspLicensingService.updateSession(sessionId, { capitalRequirements });
        }
        res.json(capitalRequirements);
      } catch (error) {
        logger.error("VASP capital requirements error:", error);
        res.status(500).json({ error: "Failed to generate capital requirements" });
      }
    }),
  );

  app.post(
    "/api/vasp-licensing-demo/documentation-checklist",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        const documentChecklist = vaspLicensingService.generateDocumentChecklist(jurisdictions);
        if (sessionId) {
          await vaspLicensingService.updateSession(sessionId, {
            documentChecklist,
            status: "documents_prepared",
          });
        }
        res.json(documentChecklist);
      } catch (error) {
        logger.error("VASP documentation checklist error:", error);
        res.status(500).json({ error: "Failed to generate documentation checklist" });
      }
    }),
  );

  app.post(
    "/api/vasp-licensing-demo/readiness-score",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, jurisdictions } = req.body;
        if (sessionId) {
          const report = await vaspLicensingService.generateReadinessReport(sessionId);
          const jurisdictionScores = Object.entries(report.certificate.jurisdictionScores).map(
            ([jId, data]: [string, any]) => ({
              jurisdiction: jId,
              ...data,
            }),
          );
          res.json({
            reportId: report.certificate.certificateNumber,
            generatedAt: report.certificate.issuedAt,
            overallScore: report.certificate.overallScore,
            overallStatus: report.certificate.status,
            jurisdictionScores,
            priorityItems: report.certificate.nextSteps.length,
            estimatedTimeline:
              report.regulatoryTimeline?.overallTimeline?.estimatedEndDate || "TBD",
            priorityActions: report.certificate.nextSteps.map((step: string, i: number) => ({
              priority: i + 1,
              action: step,
              impact: i < 2 ? "HIGH" : "MEDIUM",
              effort: "MEDIUM",
            })),
            nextSteps: report.certificate.nextSteps,
            halogateSupport: {
              documentsGenerated: Object.values(
                report.documentChecklist?.jurisdictions || {},
              ).reduce((acc: number, j: any) => acc + (j.documents?.length || 0), 0),
              complianceControlsMapped: 150,
              automatedChecks: 28,
              regulatoryUpdatesTracked: true,
            },
          });
        } else {
          res.status(400).json({ error: "Session ID is required" });
        }
      } catch (error) {
        logger.error("VASP readiness score error:", error);
        res.status(500).json({ error: "Failed to generate readiness score" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/configure-token",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { tokenType, symbol, supply } = req.body;
        const sessionId = `stablecoin-demo-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;

        const tokenConfig = {
          sessionId,
          tokenType: tokenType || "EMT",
          symbol: symbol || "EURH",
          totalSupply: supply || 50000000,
          decimals: 18,
          contractAddress: `0x${crypto.randomBytes(20).toString("hex")}`,
          chain: "Ethereum",
          issuer: "Demo Stablecoin Issuer",
          regulatoryStatus:
            tokenType === "ART"
              ? "Asset-Referenced Token (MiCA Art. 16)"
              : "E-Money Token (MiCA Art. 48)",
          createdAt: new Date().toISOString(),
        };

        res.json({
          success: true,
          ...tokenConfig,
          message: `${tokenType} token "${symbol}" configured with ${(supply / 1e6).toFixed(1)}M supply`,
        });
      } catch (error) {
        logger.error("Error configuring token:", error);
        res.status(500).json({ error: "Failed to configure token" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/import-reserves",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, tokenType, totalSupply } = req.body;
        const reserveMultiplier = tokenType === "ART" ? 1.02 : 1.0;
        const reserveAmount = totalSupply * reserveMultiplier;

        const reserveData = {
          importedAt: new Date().toISOString(),
          source: "Bank of Europe - Custody Report",
          reportDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          totalReserves: reserveAmount,
          currency: "EUR",
          custodians: [
            { name: "Deutsche Bank AG", amount: reserveAmount * 0.4, type: "Primary Custodian" },
            { name: "BNP Paribas", amount: reserveAmount * 0.35, type: "Secondary Custodian" },
            { name: "Clearstream", amount: reserveAmount * 0.25, type: "Securities Depository" },
          ],
          auditFirm: "PricewaterhouseCoopers LLP",
          lastAudit: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          attestationFrequency: "Monthly",
        };

        res.json({
          success: true,
          reserves: reserveData,
          reserveRatio: ((reserveAmount / totalSupply) * 100).toFixed(2),
        });
      } catch (error) {
        logger.error("Error importing reserves:", error);
        res.status(500).json({ error: "Failed to import reserve data" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/chain-verification",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, totalSupply, totalReserves, contractAddress } = req.body;

        const onChainData = {
          verifiedAt: new Date().toISOString(),
          blockNumber: 19234567 + Math.floor(Math.random() * 10000),
          blockHash: `0x${crypto.randomBytes(32).toString("hex")}`,
          onChainSupply: totalSupply,
          statedReserves: totalReserves,
          reserveRatio: ((totalReserves / totalSupply) * 100).toFixed(4),
          contractAddress,
          verificationStatus:
            totalReserves >= totalSupply ? "FULLY_BACKED" : "UNDER_COLLATERALIZED",
          discrepancy: totalReserves - totalSupply,
          discrepancyPercent: (((totalReserves - totalSupply) / totalSupply) * 100).toFixed(4),
          checks: [
            {
              name: "Supply Match",
              status: "PASSED",
              detail: "On-chain supply matches reported supply",
            },
            {
              name: "Reserve Coverage",
              status: totalReserves >= totalSupply ? "PASSED" : "FAILED",
              detail: `${((totalReserves / totalSupply) * 100).toFixed(2)}% backing`,
            },
            {
              name: "Contract Verified",
              status: "PASSED",
              detail: "Smart contract source code verified",
            },
            {
              name: "No Pending Mints",
              status: "PASSED",
              detail: "No unauthorized minting detected",
            },
          ],
        };

        res.json({
          success: true,
          verification: onChainData,
        });
      } catch (error) {
        logger.error("Error verifying chain:", error);
        res.status(500).json({ error: "Failed to verify on-chain data" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/reserve-composition",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { totalReserves, tokenType } = req.body;

        const composition =
          tokenType === "ART"
            ? {
                assets: [
                  {
                    type: "Cash & Bank Deposits",
                    amount: totalReserves * 0.3,
                    percentage: 30,
                    liquidityScore: 100,
                    maturity: "Overnight",
                  },
                  {
                    type: "Treasury Bills (<90d)",
                    amount: totalReserves * 0.35,
                    percentage: 35,
                    liquidityScore: 95,
                    maturity: "30-90 days",
                  },
                  {
                    type: "Reverse Repos",
                    amount: totalReserves * 0.2,
                    percentage: 20,
                    liquidityScore: 90,
                    maturity: "Overnight-7 days",
                  },
                  {
                    type: "Money Market Funds",
                    amount: totalReserves * 0.1,
                    percentage: 10,
                    liquidityScore: 85,
                    maturity: "T+1",
                  },
                  {
                    type: "Corporate Bonds (AAA)",
                    amount: totalReserves * 0.05,
                    percentage: 5,
                    liquidityScore: 70,
                    maturity: "< 1 year",
                  },
                ],
                diversificationScore: 85,
                weightedLiquidityScore: 92.25,
                micaCompliance: { cashEquivalentRatio: 65, article16Compliant: true },
              }
            : {
                assets: [
                  {
                    type: "Cash & Bank Deposits",
                    amount: totalReserves * 0.5,
                    percentage: 50,
                    liquidityScore: 100,
                    maturity: "Overnight",
                  },
                  {
                    type: "Central Bank Deposits",
                    amount: totalReserves * 0.3,
                    percentage: 30,
                    liquidityScore: 100,
                    maturity: "Overnight",
                  },
                  {
                    type: "Short-term Government Bonds",
                    amount: totalReserves * 0.2,
                    percentage: 20,
                    liquidityScore: 95,
                    maturity: "< 90 days",
                  },
                ],
                diversificationScore: 75,
                weightedLiquidityScore: 99.0,
                micaCompliance: { cashEquivalentRatio: 100, article48Compliant: true },
              };

        res.json({
          success: true,
          composition,
          analysisTimestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error analyzing composition:", error);
        res.status(500).json({ error: "Failed to analyze reserve composition" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/stress-test",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { totalReserves, composition } = req.body;

        const scenarios = [
          {
            scenario: "10% Redemption",
            redemptionPercent: 10,
            redemptionAmount: totalReserves * 0.1,
            liquidityAvailable:
              composition?.weightedLiquidityScore >= 95
                ? totalReserves * 0.65
                : totalReserves * 0.5,
            coverageRatio: 6.5,
            timeToSettle: "< 1 hour",
            status: "PASS",
            residualReserveRatio: 91.8,
          },
          {
            scenario: "25% Redemption",
            redemptionPercent: 25,
            redemptionAmount: totalReserves * 0.25,
            liquidityAvailable:
              composition?.weightedLiquidityScore >= 95
                ? totalReserves * 0.65
                : totalReserves * 0.5,
            coverageRatio: 2.6,
            timeToSettle: "< 4 hours",
            status: "PASS",
            residualReserveRatio: 76.5,
          },
          {
            scenario: "50% Redemption (Stress)",
            redemptionPercent: 50,
            redemptionAmount: totalReserves * 0.5,
            liquidityAvailable:
              composition?.weightedLiquidityScore >= 95
                ? totalReserves * 0.85
                : totalReserves * 0.7,
            coverageRatio: 1.7,
            timeToSettle: "< 24 hours",
            status: composition?.weightedLiquidityScore >= 90 ? "PASS" : "WARNING",
            residualReserveRatio: 51.0,
          },
        ];

        const overallRiskScore =
          composition?.weightedLiquidityScore >= 95
            ? "LOW"
            : composition?.weightedLiquidityScore >= 80
              ? "MEDIUM"
              : "HIGH";

        res.json({
          success: true,
          stressTest: {
            executedAt: new Date().toISOString(),
            scenarios,
            overallRiskScore,
            maxRedemptionCapacity: `${composition?.weightedLiquidityScore || 85}% within 24 hours`,
            recommendation:
              overallRiskScore === "LOW"
                ? "Reserve composition supports high-stress redemption scenarios"
                : "Consider increasing liquid asset allocation",
          },
        });
      } catch (error) {
        logger.error("Error running stress test:", error);
        res.status(500).json({ error: "Failed to run stress test" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/generate-attestation",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { sessionId, tokenConfig, reserves, verification, composition, stressTest } =
          req.body;

        const attestationId = `ATT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
        const dataHash = `0x${crypto.randomBytes(32).toString("hex")}`;

        const leafHashes = [
          { field: "totalSupply", hash: `0x${crypto.randomBytes(32).toString("hex")}` },
          { field: "totalReserves", hash: `0x${crypto.randomBytes(32).toString("hex")}` },
          { field: "reserveRatio", hash: `0x${crypto.randomBytes(32).toString("hex")}` },
          { field: "composition", hash: `0x${crypto.randomBytes(32).toString("hex")}` },
          { field: "stressTest", hash: `0x${crypto.randomBytes(32).toString("hex")}` },
        ];

        const merkleRoot = `0x${crypto.randomBytes(32).toString("hex")}`;

        const attestation = {
          attestationId,
          generatedAt: new Date().toISOString(),
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          token: {
            symbol: tokenConfig?.symbol,
            type: tokenConfig?.tokenType,
            contractAddress: tokenConfig?.contractAddress,
            chain: tokenConfig?.chain,
          },
          reserves: {
            total: reserves?.totalReserves,
            currency: "EUR",
            reserveRatio: verification?.verification?.reserveRatio,
            backingStatus: verification?.verification?.verificationStatus,
          },
          liquidityScore: composition?.composition?.weightedLiquidityScore,
          stressTestResult: stressTest?.stressTest?.overallRiskScore,
          merkleTree: {
            root: merkleRoot,
            leaves: leafHashes,
            algorithm: "keccak256",
            treeDepth: 3,
          },
          cryptographicProof: {
            dataHash,
            signature: `0x${crypto.randomBytes(65).toString("hex")}`,
            signingKey: "Halogate Attestation Authority",
            algorithm: "ECDSA-secp256k1",
          },
          auditor: {
            firm: reserves?.reserves?.auditFirm || "PricewaterhouseCoopers LLP",
            attestationType: "Proof of Reserves",
            standard: "ISAE 3000 (Revised)",
          },
        };

        res.json({
          success: true,
          attestation,
        });
      } catch (error) {
        logger.error("Error generating attestation:", error);
        res.status(500).json({ error: "Failed to generate attestation" });
      }
    }),
  );

  app.post(
    "/api/stablecoin-reserve-demo/publish-onchain",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { attestation, tokenConfig } = req.body;

        const txHash = `0x${crypto.randomBytes(32).toString("hex")}`;
        const blockNumber = 19234567 + Math.floor(Math.random() * 10000);
        const blockHash = `0x${crypto.randomBytes(32).toString("hex")}`;

        await new Promise((resolve) => setTimeout(resolve, 1500));

        const publication = {
          transactionHash: txHash,
          blockNumber,
          blockHash,
          timestamp: new Date().toISOString(),
          gasUsed: 85432 + Math.floor(Math.random() * 10000),
          effectiveGasPrice: "25.5 gwei",
          status: "CONFIRMED",
          confirmations: 12,
          contract: {
            address: tokenConfig?.contractAddress,
            method: "publishAttestation(bytes32,uint256,bytes)",
            attestationHash: attestation?.merkleTree?.root,
          },
          eventLogs: [
            {
              event: "AttestationPublished",
              args: {
                attestationId: attestation?.attestationId,
                merkleRoot: attestation?.merkleTree?.root,
                timestamp: Math.floor(Date.now() / 1000),
                reserveRatio: Math.round(
                  parseFloat(attestation?.reserves?.reserveRatio || "100") * 100,
                ),
              },
            },
          ],
          explorer: {
            url: `https://etherscan.io/tx/${txHash}`,
            network: "Ethereum Mainnet",
          },
          verification: {
            hashVerified: true,
            signatureVerified: true,
            timestampVerified: true,
            immutabilityGuaranteed: true,
          },
        };

        res.json({
          success: true,
          publication,
          message: "Attestation successfully published to blockchain",
        });
      } catch (error) {
        logger.error("Error publishing on-chain:", error);
        res.status(500).json({ error: "Failed to publish attestation on-chain" });
      }
    }),
  );
}
