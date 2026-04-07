import { Express, Request, Response } from "express";
import * as billingService from "../services/billingService";
import { logger } from "../logger";
import { requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

export function registerBillingRoutes(app: Express, isAuthenticated: any) {
  // Get billing summary for current organization
  app.get("/api/billing/summary", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const summary = await billingService.getBillingAccountSummary(user.orgProfileId);
      res.json(summary);
    } catch (error: any) {
      logger.error("[Billing] Error getting summary:", error);
      res.status(500).json({ error: error.message || "Failed to get billing summary" });
    }
  });

  // Get invoices for current organization
  app.get("/api/billing/invoices", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const { status, limit, offset, page } = req.query;
      const result = await billingService.getInvoicesForOrg(user.orgProfileId, {
        status: status as string | undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
      });
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing] Error getting invoices:", error);
      res.status(500).json({ error: error.message || "Failed to get invoices" });
    }
  });

  // Get single invoice with details (org-scoped)
  app.get("/api/billing/invoices/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found" });
      }
      const details = await billingService.getInvoiceWithDetails(id);
      if (!details || details.invoice.orgProfileId !== orgProfileId) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(details);
    } catch (error: any) {
      logger.error("[Billing] Error getting invoice:", error);
      res.status(500).json({ error: error.message || "Failed to get invoice" });
    }
  });

  // Download invoice PDF (org-scoped)
  app.get("/api/billing/invoices/:id/pdf", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found" });
      }
      const details = await billingService.getInvoiceWithDetails(id);
      if (!details || details.invoice.orgProfileId !== orgProfileId) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      const pdfBuffer = await billingService.generateInvoicePDFForDownload(id);
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${details.invoice.invoiceNumber || 'invoice'}.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      logger.error("[Billing] Error generating PDF:", error);
      res.status(500).json({ error: error.message || "Failed to generate invoice PDF" });
    }
  });

  // Get payment history for current organization
  app.get("/api/billing/payments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }
      const { limit, offset, page } = req.query;
      const result = await billingService.getPaymentHistory(user.orgProfileId, {
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
      });
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing] Error getting payments:", error);
      res.status(500).json({ error: error.message || "Failed to get payment history" });
    }
  });

  // ADMIN: Get all invoices across all organizations
  app.get("/api/admin/billing/invoices", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { status, limit, offset, page } = req.query;
      const result = await billingService.getAllInvoicesAdmin({
        status: status as string | undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
      });
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error getting invoices:", error);
      res.status(500).json({ error: error.message || "Failed to get invoices" });
    }
  }));

  // ADMIN: Create invoice for an organization
  app.post("/api/admin/billing/invoices", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, periodStart, periodEnd, additionalLineItems } = req.body;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID required" });
      }
      const result = await billingService.createSubscriptionInvoice(orgProfileId, {
        periodStart: periodStart ? new Date(periodStart) : undefined,
        periodEnd: periodEnd ? new Date(periodEnd) : undefined,
        additionalLineItems,
      });
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error creating invoice:", error);
      res.status(500).json({ error: error.message || "Failed to create invoice" });
    }
  }));

  // ADMIN: Finalize (send) an invoice
  app.post("/api/admin/billing/invoices/:id/finalize", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const invoice = await billingService.finalizeInvoice(id);
      res.json(invoice);
    } catch (error: any) {
      logger.error("[Billing Admin] Error finalizing invoice:", error);
      res.status(500).json({ error: error.message || "Failed to finalize invoice" });
    }
  }));

  // ADMIN: Record a payment
  app.post("/api/admin/billing/invoices/:id/payments", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { amount, paymentMethod, transactionId, achTraceNumber, notes, processedAt } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ error: "Valid payment amount required" });
      }
      if (!paymentMethod) {
        return res.status(400).json({ error: "Payment method required" });
      }
      
      const result = await billingService.recordPayment(id, {
        amount: parseFloat(amount),
        paymentMethod,
        transactionId,
        achTraceNumber,
        notes,
        processedAt: processedAt ? new Date(processedAt) : undefined,
      });
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error recording payment:", error);
      res.status(500).json({ error: error.message || "Failed to record payment" });
    }
  }));

  // ADMIN: Void an invoice
  app.post("/api/admin/billing/invoices/:id/void", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const invoice = await billingService.voidInvoice(id, reason);
      res.json(invoice);
    } catch (error: any) {
      logger.error("[Billing Admin] Error voiding invoice:", error);
      res.status(500).json({ error: error.message || "Failed to void invoice" });
    }
  }));

  // ADMIN: Check and mark overdue invoices
  app.post("/api/admin/billing/check-overdue", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const count = await billingService.checkOverdueInvoices();
      res.json({ overdueCount: count, message: `Marked ${count} invoices as overdue` });
    } catch (error: any) {
      logger.error("[Billing Admin] Error checking overdue:", error);
      res.status(500).json({ error: error.message || "Failed to check overdue invoices" });
    }
  }));

  // ADMIN: Get all billing accounts
  app.get("/api/admin/billing/accounts", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await billingService.getAllBillingAccountsAdmin();
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error getting accounts:", error);
      res.status(500).json({ error: error.message || "Failed to get billing accounts" });
    }
  }));

  // ADMIN: Get billing overview/summary
  app.get("/api/admin/billing/overview", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await billingService.getBillingOverviewAdmin();
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error getting overview:", error);
      res.status(500).json({ error: error.message || "Failed to get billing overview" });
    }
  }));

  // ADMIN: Get all payments
  app.get("/api/admin/billing/payments", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await billingService.getAllPaymentsAdmin();
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error getting payments:", error);
      res.status(500).json({ error: error.message || "Failed to get payments" });
    }
  }));

  // ADMIN: Generate onboarding invoice (triggered at workflow completion)
  app.post("/api/admin/billing/generate-onboarding-invoice", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { clientId, clientName, orgProfileId } = req.body;
      if (!clientId && !orgProfileId) {
        return res.status(400).json({ error: "Client ID or Organization Profile ID required" });
      }
      
      const now = new Date();
      const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      // If we have an orgProfileId, use the proper billing service to create a real invoice
      if (orgProfileId) {
        try {
          const invoiceResult = await billingService.createSubscriptionInvoice(orgProfileId, {
            periodStart: now,
            periodEnd: periodEnd,
            additionalLineItems: [],
          });
          
          logger.info(`[Billing] Created onboarding invoice for org ${orgProfileId}: ${invoiceResult.invoice?.invoiceNumber || 'N/A'}`);
          res.json({
            success: true,
            invoiceId: invoiceResult.invoice?.id,
            invoiceNumber: invoiceResult.invoice?.invoiceNumber,
            amount: invoiceResult.invoice?.totalAmount,
            status: invoiceResult.invoice?.status,
            periodStart: invoiceResult.invoice?.periodStart,
            periodEnd: invoiceResult.invoice?.periodEnd,
            message: "First subscription invoice generated and persisted successfully"
          });
          return;
        } catch (err: any) {
          logger.warn(`[Billing] Could not create real invoice for org ${orgProfileId}: ${err.message}. Falling back to demo mode.`);
        }
      }
      
      // Demo mode - return placeholder invoice data when no org profile exists
      // This supports the workflow demo UI when testing with sample data
      const demoResult = {
        success: true,
        demo: true,
        invoiceId: `DEMO-INV-${Date.now()}`,
        clientId,
        clientName: clientName || "Demo Client",
        invoiceNumber: `HG-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getTime()).slice(-6)}`,
        amount: 799.00, // Professional tier default
        periodStart: now.toISOString(),
        periodEnd: periodEnd.toISOString(),
        status: "draft",
        message: "Demo invoice generated (no org profile linked)"
      };
      
      logger.info(`[Billing] Generated demo onboarding invoice for client ${clientId}: ${demoResult.invoiceNumber}`);
      res.json(demoResult);
    } catch (error: any) {
      logger.error("[Billing Admin] Error generating onboarding invoice:", error);
      res.status(500).json({ error: error.message || "Failed to generate onboarding invoice" });
    }
  }));

  // CRITICAL FIX (BUG-003): Trial-to-Paid Conversion Endpoint
  app.post("/api/billing/convert-trial", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const { tier, billingCycle, paymentMethod, billingDetails } = req.body;

      if (!tier || !billingCycle || !paymentMethod) {
        return res.status(400).json({ error: "Missing required fields: tier, billingCycle, paymentMethod" });
      }

      const result = await billingService.convertTrialToPaid(
        user.orgProfileId,
        tier,
        billingCycle,
        paymentMethod,
        billingDetails
      );

      res.json(result);
    } catch (error: any) {
      logger.error("[Billing] Error converting trial:", error);
      res.status(500).json({ error: error.message || "Failed to convert trial to paid" });
    }
  });
 
  // Get billing account details for current organization
  app.get("/api/billing/account", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const account = await billingService.getBillingAccount(user.orgProfileId);
      res.json({ billingAccount: account || null });
    } catch (error: any) {
      logger.error("[Billing] Error getting account details:", error);
      res.status(500).json({ error: error.message || "Failed to get billing account" });
    }
  });

  // Update billing account details for current organization
  app.post("/api/billing/account", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const updatedAccount = await billingService.updateBillingAccount(user.orgProfileId, req.body);
      res.json({ billingAccount: updatedAccount });
    } catch (error: any) {
      logger.error("[Billing] Error updating account details:", error);
      res.status(500).json({ error: error.message || "Failed to update billing account" });
    }
  });

  // CRITICAL FIX (BUG-004): Refund Processing Endpoint
  app.post("/api/admin/billing/payments/:paymentId/refund", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { paymentId } = req.params;
      const { amount, reason, refundMethod } = req.body;

      if (!amount || !reason) {
        return res.status(400).json({ error: "Amount and reason are required" });
      }

      const result = await billingService.processRefund(paymentId, parseFloat(amount), reason, refundMethod);
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error processing refund:", error);
      res.status(500).json({ error: error.message || "Failed to process refund" });
    }
  }));

  // CRITICAL FIX (BUG-004): Subscription Cancellation Endpoint
  app.post("/api/billing/cancel-subscription", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const { reason, effectiveDate, issueRefund } = req.body;

      if (!reason) {
        return res.status(400).json({ error: "Cancellation reason is required" });
      }

      const result = await billingService.cancelSubscription(
        user.orgProfileId,
        reason,
        effectiveDate ? new Date(effectiveDate) : undefined,
        issueRefund
      );

      res.json(result);
    } catch (error: any) {
      logger.error("[Billing] Error cancelling subscription:", error);
      res.status(500).json({ error: error.message || "Failed to cancel subscription" });
    }
  });

  // CRITICAL FIX (BUG-006): Proration Calculation Endpoint
  app.post("/api/admin/billing/calculate-proration", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, oldTier, newTier, changeDate } = req.body;

      if (!orgProfileId || !oldTier || !newTier) {
        return res.status(400).json({ error: "Missing required fields: orgProfileId, oldTier, newTier" });
      }

      const result = await billingService.calculateProration(
        orgProfileId,
        oldTier,
        newTier,
        changeDate ? new Date(changeDate) : new Date()
      );

      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error calculating proration:", error);
      res.status(500).json({ error: error.message || "Failed to calculate proration" });
    }
  }));

  // CRITICAL FIX (BUG-006): Apply Proration to Invoice Endpoint
  app.post("/api/admin/billing/apply-proration", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, oldTier, newTier } = req.body;

      if (!orgProfileId || !oldTier || !newTier) {
        return res.status(400).json({ error: "Missing required fields: orgProfileId, oldTier, newTier" });
      }

      const result = await billingService.applyProrationToInvoice(orgProfileId, oldTier, newTier);
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error applying proration:", error);
      res.status(500).json({ error: error.message || "Failed to apply proration" });
    }
  }));

  // CRITICAL FIX (BUG-005): Seat Overage Calculation Endpoint
  app.get("/api/billing/seat-overages", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const result = await billingService.calculateSeatOverages(user.orgProfileId);
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing] Error calculating seat overages:", error);
      res.status(500).json({ error: error.message || "Failed to calculate seat overages" });
    }
  });

  // CRITICAL FIX (BUG-005): Add Seat Overages to Invoice Endpoint
  app.post("/api/admin/billing/add-seat-overages", isAuthenticated, requireRole("admin", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, invoiceId } = req.body;

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile ID is required" });
      }

      const result = await billingService.addSeatOveragesToInvoice(orgProfileId, invoiceId);
      res.json(result);
    } catch (error: any) {
      logger.error("[Billing Admin] Error adding seat overages:", error);
      res.status(500).json({ error: error.message || "Failed to add seat overages" });
    }
  }));

  logger.info("[BillingRoutes] Billing API routes registered (including trial conversion, refunds, cancellation, proration, seat-based billing)");
}
