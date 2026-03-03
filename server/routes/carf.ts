/**
 * CARF/DAC8 Tax Reporting Routes
 * 
 * Handles Crypto-Asset Reporting Framework (CARF) and DAC8 tax reporting endpoints:
 * - CARF report creation and management
 * - Transaction tracking for tax purposes
 * - Tax obligation calculations
 * - DAC8 XML generation and export
 * - Jurisdiction-specific compliance
 * - Report submission to tax authorities
 */

import type { Express, Request, Response } from "express";
import { Router } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import * as carfService from "../services/carfService";
import { carfTaxService } from "../services/carfTaxService";

const router = Router();

export function registerCarfRoutes(app: Express): void {
  logger.info("[Routes] Registering CARF/DAC8 tax reporting routes");

  // ═══════════════════════════════════════════════════════════════════════════
  // CARF/DAC8 TAX REPORTING ROUTES
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/carf/reports - List all CARF reports for organization
  app.get("/api/carf/reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const reports = await storage.getCarfReports(organizationId);
    res.json(reports);
  }));

  // POST /api/carf/reports - Create new CARF report
  app.post("/api/carf/reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const organizationId = user.orgProfileId || user.id;
    const { reportingPeriod, jurisdiction, filingDeadline } = req.body;
    
    if (!reportingPeriod || !jurisdiction) {
      res.status(400).json({ error: "reportingPeriod and jurisdiction are required" });
      return;
    }
    
    const report = await storage.createCarfReport({
      organizationId,
      reportingPeriod,
      jurisdiction,
      filingDeadline: filingDeadline ? new Date(filingDeadline) : null,
      status: "draft",
    });
    res.status(201).json(report);
  }));

  // GET /api/carf/reports/:id - Get specific CARF report
  app.get("/api/carf/reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    res.json(report);
  }));

  // PUT /api/carf/reports/:id - Update CARF report
  app.put("/api/carf/reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { reportingPeriod, jurisdiction, filingDeadline, status } = req.body;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    const updated = await storage.updateCarfReport(id, {
      ...(reportingPeriod && { reportingPeriod }),
      ...(jurisdiction && { jurisdiction }),
      ...(filingDeadline && { filingDeadline: new Date(filingDeadline) }),
      ...(status && { status }),
    });
    res.json(updated);
  }));

  // GET /api/carf/reports/:id/transactions - Get transactions for report
  app.get("/api/carf/reports/:id/transactions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    const transactions = await storage.getCarfTransactions(id);
    res.json(transactions);
  }));

  // POST /api/carf/reports/:id/transactions - Add transaction to report
  app.post("/api/carf/reports/:id/transactions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { transactionHash, transactionType, assetType, amount, fiatValue, fiatCurrency, counterpartyVasp, counterpartyWallet, timestamp, blockNumber, chainId, reportable, costBasis, gainLoss, holdingPeriod } = req.body;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    if (!transactionType || !assetType || !amount || !fiatValue || !fiatCurrency || !timestamp) {
      res.status(400).json({ error: "transactionType, assetType, amount, fiatValue, fiatCurrency, and timestamp are required" });
      return;
    }
    
    const transaction = await storage.createCarfTransaction({
      reportId: id,
      transactionHash,
      transactionType,
      assetType,
      amount: amount.toString(),
      fiatValue: fiatValue.toString(),
      fiatCurrency,
      counterpartyVasp,
      counterpartyWallet,
      timestamp: new Date(timestamp),
      blockNumber,
      chainId,
      reportable: reportable !== false,
      costBasis: costBasis?.toString(),
      gainLoss: gainLoss?.toString(),
      holdingPeriod,
    });
    res.status(201).json(transaction);
  }));

  // POST /api/carf/reports/:id/calculate - Calculate tax obligations
  app.post("/api/carf/reports/:id/calculate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const result = await carfService.calculateTaxableEvents(id);
      res.json({
        reportId: id,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/carf/reports/:id/generate - Generate DAC8 XML report
  app.post("/api/carf/reports/:id/generate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const xml = await carfService.generateDac8Report(id);
      res.json({
        reportId: id,
        documentLength: xml.length,
        document: xml,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // POST /api/carf/reports/:id/submit - Submit report to tax authority
  app.post("/api/carf/reports/:id/submit", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { jurisdiction } = req.body;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const result = await carfService.submitToTaxAuthority(id, jurisdiction || report.jurisdiction);
      res.json({
        reportId: id,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }));

  // GET /api/carf/reports/:id/obligations - Get tax obligations for report
  app.get("/api/carf/reports/:id/obligations", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    const obligations = await storage.getCarfTaxObligations(id);
    res.json(obligations);
  }));

  // GET /api/carf/jurisdictions - Get supported jurisdictions
  app.get("/api/carf/jurisdictions", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    res.json(carfService.getSupportedJurisdictions());
  }));

  // GET /api/carf/reports/:id/users - List reportable users for report
  app.get("/api/carf/reports/:id/users", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    const users = await storage.getCarfReportableUsers(id);
    res.json(users);
  }));

  // GET /api/carf/reports/:id/export - Export DAC8 XML for submission
  app.get("/api/carf/reports/:id/export", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const xml = await carfTaxService.generateCARFXml(id);
      res.setHeader("Content-Type", "application/xml");
      res.setHeader("Content-Disposition", `attachment; filename="carf-dac8-${report.jurisdiction}-${report.reportingPeriod}.xml"`);
      res.send(xml);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }));

  // GET /api/carf/deadlines - Get jurisdiction deadlines
  app.get("/api/carf/deadlines", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const deadlines = carfTaxService.getJurisdictionDeadlines();
    res.json(deadlines);
  }));

  // POST /api/carf/reports/:id/validate - Validate DAC8 compliance
  app.post("/api/carf/reports/:id/validate", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const report = await storage.getCarfReport(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    
    try {
      const result = await carfTaxService.validateDac8Compliance(id);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }));

  logger.info("[Routes] CARF/DAC8 routes registered (15 endpoints)");
}

export default router;
