import { Express, Request, Response } from "express";
import * as billingService from "../services/billingService";
import { StripeService, isStripeSimulated } from "../services/stripe";
import { db } from "../db";
import { billingAccounts } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { crossPortalEventService } from "../services/crossPortalEventService";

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
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${details.invoice.invoiceNumber || "invoice"}.pdf"`,
      );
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
  app.get(
    "/api/admin/billing/invoices",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  // ADMIN: Create invoice for an organization
  app.post(
    "/api/admin/billing/invoices",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  // ADMIN: Finalize (send) an invoice
  app.post(
    "/api/admin/billing/invoices/:id/finalize",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const invoice = await billingService.finalizeInvoice(id);
        res.json(invoice);
      } catch (error: any) {
        logger.error("[Billing Admin] Error finalizing invoice:", error);
        res.status(500).json({ error: error.message || "Failed to finalize invoice" });
      }
    }),
  );

  // ADMIN: Record a payment
  app.post(
    "/api/admin/billing/invoices/:id/payments",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { amount, paymentMethod, transactionId, achTraceNumber, notes, processedAt } =
          req.body;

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
    }),
  );

  // ADMIN: Void an invoice
  app.post(
    "/api/admin/billing/invoices/:id/void",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { reason } = req.body;
        const invoice = await billingService.voidInvoice(id, reason);

        const actor = req.user as any;
        await crossPortalEventService
          .publishEvent(
            "billing.invoice_voided",
            {
              invoiceId: id,
              orgProfileId: invoice?.orgProfileId,
              amount: invoice?.amount,
              reason,
            },
            {
              sourcePortal: "admin",
              sourceUserId: actor?.claims?.sub,
              sourceOrgId: invoice?.orgProfileId,
            },
          )
          .catch((err) =>
            logger.warn("[CrossPortalEvent] billing.invoice_voided publish failed:", err),
          );

        res.json(invoice);
      } catch (error: any) {
        logger.error("[Billing Admin] Error voiding invoice:", error);
        res.status(500).json({ error: error.message || "Failed to void invoice" });
      }
    }),
  );

  // ADMIN: Check and mark overdue invoices
  app.post(
    "/api/admin/billing/check-overdue",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const count = await billingService.checkOverdueInvoices();
        res.json({ overdueCount: count, message: `Marked ${count} invoices as overdue` });
      } catch (error: any) {
        logger.error("[Billing Admin] Error checking overdue:", error);
        res.status(500).json({ error: error.message || "Failed to check overdue invoices" });
      }
    }),
  );

  // ADMIN: Get all billing accounts
  app.get(
    "/api/admin/billing/accounts",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await billingService.getAllBillingAccountsAdmin();
        res.json(result);
      } catch (error: any) {
        logger.error("[Billing Admin] Error getting accounts:", error);
        res.status(500).json({ error: error.message || "Failed to get billing accounts" });
      }
    }),
  );

  // ADMIN: Get billing overview/summary
  app.get(
    "/api/admin/billing/overview",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await billingService.getBillingOverviewAdmin();
        res.json(result);
      } catch (error: any) {
        logger.error("[Billing Admin] Error getting overview:", error);
        res.status(500).json({ error: error.message || "Failed to get billing overview" });
      }
    }),
  );

  // ADMIN: Get all payments
  app.get(
    "/api/admin/billing/payments",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await billingService.getAllPaymentsAdmin();
        res.json(result);
      } catch (error: any) {
        logger.error("[Billing Admin] Error getting payments:", error);
        res.status(500).json({ error: error.message || "Failed to get payments" });
      }
    }),
  );

  // ADMIN: Generate onboarding invoice (triggered at workflow completion)
  app.post(
    "/api/admin/billing/generate-onboarding-invoice",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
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

            logger.info(
              `[Billing] Created onboarding invoice for org ${orgProfileId}: ${invoiceResult.invoice?.invoiceNumber || "N/A"}`,
            );
            res.json({
              success: true,
              invoiceId: invoiceResult.invoice?.id,
              invoiceNumber: invoiceResult.invoice?.invoiceNumber,
              amount: invoiceResult.invoice?.totalAmount,
              status: invoiceResult.invoice?.status,
              periodStart: invoiceResult.invoice?.periodStart,
              periodEnd: invoiceResult.invoice?.periodEnd,
              message: "First subscription invoice generated and persisted successfully",
            });
            return;
          } catch (err: any) {
            logger.warn(
              `[Billing] Could not create real invoice for org ${orgProfileId}: ${err.message}. Falling back to demo mode.`,
            );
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
          invoiceNumber: `HG-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getTime()).slice(-6)}`,
          amount: 799.0, // Professional tier default
          periodStart: now.toISOString(),
          periodEnd: periodEnd.toISOString(),
          status: "draft",
          message: "Demo invoice generated (no org profile linked)",
        };

        logger.info(
          `[Billing] Generated demo onboarding invoice for client ${clientId}: ${demoResult.invoiceNumber}`,
        );
        res.json(demoResult);
      } catch (error: any) {
        logger.error("[Billing Admin] Error generating onboarding invoice:", error);
        res.status(500).json({ error: error.message || "Failed to generate onboarding invoice" });
      }
    }),
  );

  app.post("/api/billing/convert-trial", isAuthenticated, async (req: Request, res: Response) => {
    if (isStripeSimulated) {
      return res
        .status(503)
        .json({
          error: "Payment processing is not configured. Contact support to activate billing.",
        });
    }
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res.status(400).json({ error: "No organization profile found" });
      }

      const { tier, billingCycle, paymentMethod, billingDetails } = req.body;

      if (!tier || !billingCycle || !paymentMethod) {
        return res
          .status(400)
          .json({ error: "Missing required fields: tier, billingCycle, paymentMethod" });
      }

      const result = await billingService.convertTrialToPaid(
        user.orgProfileId,
        tier,
        billingCycle,
        paymentMethod,
        billingDetails,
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

  app.post(
    "/api/admin/billing/payments/:paymentId/refund",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { paymentId } = req.params;
        const { amount, reason, refundMethod } = req.body;

        if (!amount || !reason) {
          return res.status(400).json({ error: "Amount and reason are required" });
        }

        const result = await billingService.processRefund(
          paymentId,
          parseFloat(amount),
          reason,
          refundMethod,
        );

        const actor = req.user as any;
        await crossPortalEventService
          .publishEvent(
            "billing.payment_refunded",
            {
              paymentId,
              orgProfileId: (result as any)?.orgProfileId,
              amount: parseFloat(amount),
              reason,
              refundMethod,
            },
            {
              sourcePortal: "admin",
              sourceUserId: actor?.claims?.sub,
              sourceOrgId: (result as any)?.orgProfileId,
            },
          )
          .catch((err) =>
            logger.warn("[CrossPortalEvent] billing.payment_refunded publish failed:", err),
          );

        res.json(result);
      } catch (error: any) {
        logger.error("[Billing Admin] Error processing refund:", error);
        res.status(500).json({ error: error.message || "Failed to process refund" });
      }
    }),
  );

  app.post(
    "/api/billing/cancel-subscription",
    isAuthenticated,
    async (req: Request, res: Response) => {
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
          issueRefund,
        );

        res.json(result);
      } catch (error: any) {
        logger.error("[Billing] Error cancelling subscription:", error);
        res.status(500).json({ error: error.message || "Failed to cancel subscription" });
      }
    },
  );

  app.post(
    "/api/admin/billing/calculate-proration",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId, oldTier, newTier, changeDate } = req.body;

        if (!orgProfileId || !oldTier || !newTier) {
          return res
            .status(400)
            .json({ error: "Missing required fields: orgProfileId, oldTier, newTier" });
        }

        const result = await billingService.calculateProration(
          orgProfileId,
          oldTier,
          newTier,
          changeDate ? new Date(changeDate) : new Date(),
        );

        res.json(result);
      } catch (error: any) {
        logger.error("[Billing Admin] Error calculating proration:", error);
        res.status(500).json({ error: error.message || "Failed to calculate proration" });
      }
    }),
  );

  app.post(
    "/api/admin/billing/apply-proration",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgProfileId, oldTier, newTier } = req.body;

        if (!orgProfileId || !oldTier || !newTier) {
          return res
            .status(400)
            .json({ error: "Missing required fields: orgProfileId, oldTier, newTier" });
        }

        const result = await billingService.applyProrationToInvoice(orgProfileId, oldTier, newTier);
        res.json(result);
      } catch (error: any) {
        logger.error("[Billing Admin] Error applying proration:", error);
        res.status(500).json({ error: error.message || "Failed to apply proration" });
      }
    }),
  );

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

  app.post(
    "/api/admin/billing/add-seat-overages",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  // ADMIN: Update billing account settings (payment terms, billing cycle, status)
  app.patch(
    "/api/admin/billing/accounts/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { paymentTerms, billingCycle, status } = req.body;
        const updated = await billingService.updateBillingAccountAdmin(id, {
          paymentTerms,
          billingCycle,
          status,
        });
        // Cross-portal: emit org status transitions so the affected tenant's Customer portal reacts in real-time.
        const actor = req.user as any;
        const affectedOrgId = (updated as any)?.orgProfileId;
        if (affectedOrgId && (status === "suspended" || status === "active")) {
          const topic = status === "suspended" ? "org.suspended" : "org.updated";
          await crossPortalEventService
            .publishEvent(
              topic,
              {
                orgProfileId: affectedOrgId,
                billingAccountId: id,
                reason:
                  status === "suspended"
                    ? "billing_admin_patch_suspend"
                    : "billing_admin_patch_reactivate",
              },
              {
                sourcePortal: "admin",
                sourceUserId: actor?.id,
                sourceOrgId: affectedOrgId, // Target the AFFECTED tenant for SSE/subscriber filtering.
              },
            )
            .catch((err) => logger.error(`[Billing Admin] Failed to publish ${topic}:`, err));
        }
        res.json(updated);
      } catch (error: any) {
        logger.error("[Billing Admin] Error updating account:", error);
        res.status(500).json({ error: error.message || "Failed to update billing account" });
      }
    }),
  );

  // ADMIN: Suspend a billing account
  app.post(
    "/api/admin/billing/accounts/:id/suspend",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updated = await billingService.updateBillingAccountAdmin(id, { status: "suspended" });
        // Cross-portal: notify Customer portal so live sessions can react (kill-switch / banner / forced re-auth).
        const actor = req.user as any;
        const affectedOrgId = (updated as any)?.orgProfileId;
        if (affectedOrgId) {
          await crossPortalEventService
            .publishEvent(
              "org.suspended",
              {
                orgProfileId: affectedOrgId,
                billingAccountId: id,
                reason: "billing_admin_suspend",
              },
              {
                sourcePortal: "admin",
                sourceUserId: actor?.id,
                sourceOrgId: affectedOrgId, // Target the AFFECTED tenant, not the admin actor.
              },
            )
            .catch((err) => logger.error("[Billing Admin] Failed to publish org.suspended:", err));
        }
        res.json(updated);
      } catch (error: any) {
        logger.error("[Billing Admin] Error suspending account:", error);
        res.status(500).json({ error: error.message || "Failed to suspend billing account" });
      }
    }),
  );

  // ADMIN: Activate a billing account
  app.post(
    "/api/admin/billing/accounts/:id/activate",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updated = await billingService.updateBillingAccountAdmin(id, { status: "active" });
        // Cross-portal: notify Customer portal that suspension was lifted.
        const actor = req.user as any;
        const affectedOrgId = (updated as any)?.orgProfileId;
        if (affectedOrgId) {
          await crossPortalEventService
            .publishEvent(
              "org.updated",
              {
                orgProfileId: affectedOrgId,
                billingAccountId: id,
                change: "reactivated",
              },
              {
                sourcePortal: "admin",
                sourceUserId: actor?.id,
                sourceOrgId: affectedOrgId, // Target the AFFECTED tenant, not the admin actor.
              },
            )
            .catch((err) => logger.error("[Billing Admin] Failed to publish org.updated:", err));
        }
        res.json(updated);
      } catch (error: any) {
        logger.error("[Billing Admin] Error activating account:", error);
        res.status(500).json({ error: error.message || "Failed to activate billing account" });
      }
    }),
  );

  // ADMIN: Get aging report
  app.get(
    "/api/admin/billing/aging-report",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const report = await billingService.getAgingReport();
        res.json(report);
      } catch (error: any) {
        logger.error("[Billing Admin] Error getting aging report:", error);
        res.status(500).json({ error: error.message || "Failed to get aging report" });
      }
    }),
  );

  // ADMIN: Get monthly revenue analytics
  app.get(
    "/api/admin/billing/analytics/monthly-revenue",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const data = await billingService.getMonthlyRevenue();
        res.json(data);
      } catch (error: any) {
        logger.error("[Billing Admin] Error getting monthly revenue:", error);
        res.status(500).json({ error: error.message || "Failed to get monthly revenue" });
      }
    }),
  );

  // ADMIN: Get payment method breakdown
  app.get(
    "/api/admin/billing/analytics/payment-methods",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const data = await billingService.getPaymentMethodBreakdown();
        res.json(data);
      } catch (error: any) {
        logger.error("[Billing Admin] Error getting payment methods:", error);
        res.status(500).json({ error: error.message || "Failed to get payment method breakdown" });
      }
    }),
  );

  // ADMIN: Get dunning settings (returns defaults if not yet configured)
  app.get(
    "/api/admin/billing/dunning/settings",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      res.json({
        enabled: false,
        reminderDays: [7, 14, 30],
        reminderSubject: "Invoice Payment Reminder — {{invoiceNumber}}",
        reminderBody:
          "Dear {{orgName}},\n\nThis is a reminder that invoice {{invoiceNumber}} for {{amount}} is due on {{dueDate}}.\n\nPlease remit payment at your earliest convenience.\n\nThank you,\nHalogate Billing Team",
      });
    }),
  );

  // ADMIN: Save dunning settings
  app.post(
    "/api/admin/billing/dunning/configure",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      // Settings are accepted and acknowledged; persisted in a future migration
      const { enabled, reminderDays, reminderSubject, reminderBody } = req.body;
      logger.info(
        `[Billing Admin] Dunning settings updated: enabled=${enabled}, days=${reminderDays}`,
      );
      res.json({ success: true, enabled, reminderDays, reminderSubject, reminderBody });
    }),
  );

  // ADMIN: Batch send invoices
  app.post(
    "/api/admin/billing/invoices/batch/send",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceIds } = req.body;
        if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
          return res.status(400).json({ error: "invoiceIds array required" });
        }
        const results = await billingService.batchSendInvoices(invoiceIds);
        res.json({ results });
      } catch (error: any) {
        logger.error("[Billing Admin] Error batch sending invoices:", error);
        res.status(500).json({ error: error.message || "Failed to batch send invoices" });
      }
    }),
  );

  // ADMIN: Batch mark invoices as paid
  app.post(
    "/api/admin/billing/invoices/batch/mark-paid",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceIds } = req.body;
        if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
          return res.status(400).json({ error: "invoiceIds array required" });
        }
        const results = await billingService.batchMarkInvoicesPaid(invoiceIds);
        res.json({ results });
      } catch (error: any) {
        logger.error("[Billing Admin] Error batch marking invoices paid:", error);
        res.status(500).json({ error: error.message || "Failed to batch mark invoices as paid" });
      }
    }),
  );

  // ADMIN: Batch export invoices as CSV
  app.post(
    "/api/admin/billing/invoices/batch/export",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceIds } = req.body;
        if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
          return res.status(400).json({ error: "invoiceIds array required" });
        }
        const csv = await billingService.exportInvoicesCSV(invoiceIds);
        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="invoices-export-${new Date().toISOString().split("T")[0]}.csv"`,
        );
        res.send(csv);
      } catch (error: any) {
        logger.error("[Billing Admin] Error exporting invoices:", error);
        res.status(500).json({ error: error.message || "Failed to export invoices" });
      }
    }),
  );

  // ── Stripe Billing Webhook ─────────────────────────────────────────────────
  // Public endpoint — must be registered BEFORE body parsers that parse JSON,
  // since Stripe requires the raw body for signature verification.
  app.post(
    "/api/billing/webhook",
    asyncHandler(async (req: Request, res: Response) => {
      const sig = req.headers["stripe-signature"] as string;
      try {
        const event = await StripeService.constructWebhookEvent(
          (req as any).rawBody as Buffer,
          sig,
        );
        await StripeService.handleWebhookEvent(event);
        res.json({ received: true });
      } catch (err: any) {
        logger.error("[Billing Webhook] Error", { error: err.message });
        res.status(400).send(`Webhook Error: ${err.message}`);
      }
    }),
  );

  // Customer: Get Stripe Customer Portal URL (manage payment methods, view invoices)
  app.post(
    "/api/billing/portal",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId)
          return res.status(400).json({ error: "No organization profile found" });

        const [account] = await db
          .select()
          .from(billingAccounts)
          .where(eq(billingAccounts.orgProfileId, user.orgProfileId))
          .limit(1);

        if (!account?.stripeCustomerId) {
          return res
            .status(404)
            .json({ error: "No Stripe customer found. Complete billing setup first." });
        }

        const baseUrl = process.env.APP_URL || "http://localhost:6060";
        const portalUrl = await StripeService.createCustomerPortalSession(
          account.stripeCustomerId,
          `${baseUrl}/billing`,
        );

        res.json({ url: portalUrl });
      } catch (error: any) {
        logger.error("[Billing] Error creating portal session:", error);
        res.status(500).json({ error: error.message || "Failed to create billing portal session" });
      }
    }),
  );

  // Customer: Create ACH SetupIntent for bank account collection
  app.post(
    "/api/billing/setup-ach",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId)
          return res.status(400).json({ error: "No organization profile found" });

        const [account] = await db
          .select()
          .from(billingAccounts)
          .where(eq(billingAccounts.orgProfileId, user.orgProfileId))
          .limit(1);

        if (!account?.stripeCustomerId) {
          return res
            .status(404)
            .json({ error: "No Stripe customer found. Complete billing setup first." });
        }

        const { clientSecret, setupIntentId } = await StripeService.createAchSetupIntent(
          account.stripeCustomerId,
        );

        res.json({ clientSecret, setupIntentId });
      } catch (error: any) {
        logger.error("[Billing] Error creating ACH setup intent:", error);
        res.status(500).json({ error: error.message || "Failed to create ACH setup intent" });
      }
    }),
  );

  logger.info(
    "[BillingRoutes] Billing API routes registered (including trial conversion, refunds, cancellation, proration, seat-based billing)",
  );
}
