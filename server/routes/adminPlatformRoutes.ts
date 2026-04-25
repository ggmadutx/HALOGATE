import type { Express, Request, Response } from "express";
import { eq, and, desc, sql as drizzleSql, inArray } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { storage } from "../storage";
import { db } from "../db";
import {
  orgProfiles,
  billingAccounts,
  invoices,
  invoiceLineItems,
  payments,
  PLATFORM_STAFF_PERMISSIONS,
  platformSettings,
  auditLogs,
  platformStaffAuditLog,
} from "@shared/schema";
import {
  insertBillingAccountSchema,
  insertInvoiceSchema,
  insertPaymentSchema,
} from "@shared/schema";
import { nanoid } from "nanoid";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { createBillingAccountForOrg } from "../services/billingAccountService";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { asyncHandler } from "../asyncHandler";

let platformSettingsBootstrapped = false;
async function ensurePlatformSettings(): Promise<void> {
  if (platformSettingsBootstrapped) return;
  await db.execute(`
    CREATE TABLE IF NOT EXISTS platform_settings (
      id VARCHAR(50) PRIMARY KEY DEFAULT 'global',
      maintenance_mode BOOLEAN NOT NULL DEFAULT false,
      maintenance_message TEXT NOT NULL DEFAULT 'The platform is currently undergoing scheduled maintenance. Please check back soon.',
      api_rate_limit INTEGER NOT NULL DEFAULT 1000,
      session_timeout INTEGER NOT NULL DEFAULT 30,
      max_concurrent_users INTEGER NOT NULL DEFAULT 500,
      debug_mode BOOLEAN NOT NULL DEFAULT false,
      log_level VARCHAR(20) NOT NULL DEFAULT 'info',
      backup_frequency VARCHAR(20) NOT NULL DEFAULT 'daily',
      data_retention_days INTEGER NOT NULL DEFAULT 90,
      updated_at TIMESTAMP DEFAULT NOW(),
      updated_by VARCHAR(255)
    )
  `);
  await db.execute(
    `INSERT INTO platform_settings (id) VALUES ('global') ON CONFLICT (id) DO NOTHING`,
  );
  platformSettingsBootstrapped = true;
}

export function registerAdminPlatformRoutes(app: Express): void {
  logger.info("[Routes] Registering admin platform routes");

  // ============================================
  // ENTITLEMENTS & USAGE ENFORCEMENT API
  // ============================================

  // GET /api/entitlements - Get current organization's entitlements and usage
  app.get("/api/entitlements", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user!;
      const orgProfileId = user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization not found for user" });
      }

      const { getOrgEntitlements } = await import("../operations/entitlements");
      const entitlements = await getOrgEntitlements(orgProfileId);

      res.json(entitlements);
    } catch (error) {
      logger.error("Error fetching entitlements:", error);
      res.status(500).json({ error: "Failed to fetch entitlements" });
    }
  });

  // GET /api/entitlements/check/:metric - Check if usage is allowed for specific metric
  app.get(
    "/api/entitlements/check/:metric",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user!;
        const orgProfileId = user?.orgProfileId;
        const { metric } = req.params;
        const amount = parseInt(req.query.amount as string) || 1;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization not found for user" });
        }

        const validMetrics = [
          "dsars",
          "data_items",
          "regulations",
          "integrations",
          "users",
          "ai_queries",
        ];
        if (!validMetrics.includes(metric)) {
          return res.status(400).json({ error: "Invalid metric type" });
        }

        const { checkUsage } = await import("../operations/entitlements");
        const result = await checkUsage(orgProfileId, metric as any, amount);

        res.json(result);
      } catch (error) {
        logger.error("Error checking entitlement:", error);
        res.status(500).json({ error: "Failed to check entitlement" });
      }
    },
  );

  // POST /api/entitlements/record/:metric - Record usage for a metric
  app.post(
    "/api/entitlements/record/:metric",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user!;
        const orgProfileId = user?.orgProfileId;
        const { metric } = req.params;
        const { amount } = req.body;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization not found for user" });
        }

        const validMetrics = [
          "dsars",
          "data_items",
          "regulations",
          "integrations",
          "users",
          "ai_queries",
        ];
        if (!validMetrics.includes(metric)) {
          return res.status(400).json({ error: "Invalid metric type" });
        }

        const { recordUsage } = await import("../operations/entitlements");
        const result = await recordUsage(orgProfileId, metric as any, amount || 1);

        res.json(result);
      } catch (error) {
        logger.error("Error recording usage:", error);
        res.status(500).json({ error: "Failed to record usage" });
      }
    },
  );

  // GET /api/entitlements/tier-info - Get tier caps and pricing info
  app.get("/api/entitlements/tier-info", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { TIER_CAPS, OVERAGE_PRICING } = await import("@shared/schema");
      res.json({
        tiers: TIER_CAPS,
        overagePricing: OVERAGE_PRICING,
      });
    } catch (error) {
      logger.error("Error fetching tier info:", error);
      res.status(500).json({ error: "Failed to fetch tier info" });
    }
  });

  // POST /api/admin/subscriptions/:orgId/upgrade - Upgrade organization tier (admin only)
  app.post(
    "/api/admin/subscriptions/:orgId/upgrade",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgId } = req.params;
        const { tier, reason } = req.body;
        const user = req.user!;

        const validTiers = ["diy", "starter", "professional", "enterprise", "custom"];
        if (!validTiers.includes(tier)) {
          return res.status(400).json({ error: "Invalid tier" });
        }

        const { updateSubscriptionTier } = await import("../operations/entitlements");
        const updated = await updateSubscriptionTier(orgId, tier, user?.id, reason);

        res.json({
          success: true,
          subscription: updated,
        });
      } catch (error: any) {
        // MEDIUM FIX #10: Handle subscription downgrade validation errors
        if (
          error.message === "Subscription downgrade blocked due to usage limits" &&
          error.validationErrors
        ) {
          return res.status(400).json({
            error: "Downgrade blocked",
            message:
              "Current usage exceeds target tier limits. Please reduce usage before downgrading.",
            validationErrors: error.validationErrors,
            currentUsage: error.currentUsage,
            newTierLimits: error.newTierLimits,
          });
        }

        logger.error("Error upgrading subscription:", error);
        res.status(500).json({ error: "Failed to upgrade subscription" });
      }
    }),
  );

  // ============================================================================
  // BILLING SYSTEM ROUTES - Invoice, Payment, and Billing Account Management
  // ============================================================================

  // Billing Data Seeding Function - Creates sample billing data for demos
  async function seedBillingData(): Promise<{ success: boolean; message: string; stats?: any }> {
    try {
      const existingInvoices = await db
        .select({ count: drizzleSql<number>`count(*)` })
        .from(invoices);
      if (Number(existingInvoices[0]?.count || 0) > 0) {
        return { success: false, message: "Billing data already exists. Seeding skipped." };
      }

      const existingOrgs = await db.select().from(orgProfiles).limit(10);

      const demoCompanies = [
        { name: "Acme DeFi Protocol", industry: "defi", size: "medium", tier: "enterprise" },
        {
          name: "BlockChain Ventures Inc",
          industry: "fintech",
          size: "large",
          tier: "professional",
        },
        { name: "Crypto Shield Security", industry: "cybersecurity", size: "small", tier: "diy" },
        {
          name: "Digital Asset Management Co",
          industry: "finance",
          size: "enterprise",
          tier: "enterprise",
        },
        {
          name: "Web3 Innovation Labs",
          industry: "technology",
          size: "startup",
          tier: "professional",
        },
      ];

      const orgsToUse: Array<{ id: string; name: string; tier: string }> = [];

      if (existingOrgs.length >= 5) {
        for (let i = 0; i < 5; i++) {
          orgsToUse.push({
            id: existingOrgs[i].id,
            name: existingOrgs[i].name,
            tier: demoCompanies[i].tier,
          });
        }
      } else {
        for (const org of existingOrgs) {
          orgsToUse.push({ id: org.id, name: org.name, tier: "professional" });
        }
        for (let i = existingOrgs.length; i < 5; i++) {
          const demo = demoCompanies[i];
          const [newOrg] = await db
            .insert(orgProfiles)
            .values({
              name: demo.name,
              industry: demo.industry,
              size: demo.size,
              subscriptionTier: demo.tier as any,
            })
            .returning();
          orgsToUse.push({ id: newOrg.id, name: newOrg.name, tier: demo.tier });
        }
      }

      const billingDefaults = [
        {
          address: "1200 Enterprise Way",
          city: "San Francisco",
          state: "CA",
          zip: "94105",
          taxId: "45-1234567",
          terms: "net_30",
          credit: "50000",
        },
        {
          address: "800 Broadway Ave",
          city: "New York",
          state: "NY",
          zip: "10012",
          taxId: "22-7654321",
          terms: "net_45",
          credit: "100000",
        },
        {
          address: "500 Tech Blvd",
          city: "Austin",
          state: "TX",
          zip: "78701",
          taxId: "74-2345678",
          terms: "net_15",
          credit: "10000",
        },
        {
          address: "2400 Innovation Dr",
          city: "Seattle",
          state: "WA",
          zip: "98101",
          taxId: "91-3456789",
          terms: "net_30",
          credit: "25000",
        },
        {
          address: "900 Startup Ln",
          city: "Denver",
          state: "CO",
          zip: "80202",
          taxId: "84-4567890",
          terms: "net_30",
          credit: "25000",
        },
      ];
      const accountValues = orgsToUse.map((org, idx) => {
        const bd = billingDefaults[idx % billingDefaults.length];
        return {
          orgProfileId: org.id,
          billingName: org.name,
          billingEmail: `billing@${org.name.toLowerCase().replace(/\s+/g, "")}.com`,
          billingAddress: bd.address,
          billingCity: bd.city,
          billingState: bd.state,
          billingZip: bd.zip,
          billingCountry: "United States",
          taxId: bd.taxId,
          paymentTerms: bd.terms as any,
          currency: "USD",
          status: "active",
          creditLimit: bd.credit,
          currentBalance: "0",
        };
      });
      const insertedAccounts = await db.insert(billingAccounts).values(accountValues).returning();
      const createdAccounts = insertedAccounts.map((account, i) => ({
        id: account.id,
        orgId: orgsToUse[i].id,
        orgName: orgsToUse[i].name,
        tier: orgsToUse[i].tier,
      }));

      const tierPricing: Record<string, number> = {
        diy: 419,
        starter: 1119,
        professional: 1499,
        enterprise: 4999,
        custom: 12999,
      };

      const invoiceStatuses: Array<"draft" | "pending" | "paid" | "overdue" | "partially_paid"> = [
        "paid",
        "paid",
        "paid",
        "paid",
        "paid",
        "pending",
        "pending",
        "pending",
        "overdue",
        "overdue",
        "partially_paid",
        "partially_paid",
        "draft",
      ];

      const now = new Date();
      let invoiceCounter = 1;
      const createdInvoices: Array<{
        id: string;
        accountId: string;
        total: number;
        status: string;
        amountPaid: number;
      }> = [];

      // Fixed invoice templates per account index: [monthsAgo, dayOfMonth, statusIdx]
      const invoiceTemplates = [
        [
          { monthsAgo: 5, day: 1, statusIdx: 0 },
          { monthsAgo: 4, day: 1, statusIdx: 0 },
          { monthsAgo: 3, day: 1, statusIdx: 5 },
        ],
        [
          { monthsAgo: 5, day: 1, statusIdx: 0 },
          { monthsAgo: 4, day: 1, statusIdx: 0 },
          { monthsAgo: 3, day: 1, statusIdx: 8 },
        ],
        [
          { monthsAgo: 5, day: 1, statusIdx: 0 },
          { monthsAgo: 4, day: 1, statusIdx: 0 },
          { monthsAgo: 3, day: 1, statusIdx: 0 },
        ],
        [
          { monthsAgo: 5, day: 1, statusIdx: 0 },
          { monthsAgo: 4, day: 1, statusIdx: 0 },
          { monthsAgo: 3, day: 1, statusIdx: 10 },
        ],
        [
          { monthsAgo: 5, day: 1, statusIdx: 0 },
          { monthsAgo: 4, day: 1, statusIdx: 0 },
          { monthsAgo: 3, day: 1, statusIdx: 5 },
        ],
      ];
      // Fixed extra line items per invoice index (beyond base subscription)
      const extraItems: Array<Array<{ desc: string; type: string; price: number; qty: number }>> = [
        [
          { desc: "Implementation Fee", type: "one_time", price: 1500, qty: 1 },
          { desc: "Annual Discount", type: "discount", price: -150, qty: 1 },
        ],
        [
          { desc: "Training Session (2 hours)", type: "one_time", price: 800, qty: 1 },
          { desc: "DSAR Processing Overage", type: "overage", price: 150, qty: 10 },
        ],
        [
          { desc: "Premium Support Package", type: "subscription", price: 300, qty: 1 },
          { desc: "Early Payment Credit", type: "adjustment", price: -75, qty: 1 },
        ],
      ];

      for (let accountIdx = 0; accountIdx < createdAccounts.length; accountIdx++) {
        const account = createdAccounts[accountIdx];
        const templates = invoiceTemplates[accountIdx % invoiceTemplates.length];
        const invoiceCount = templates.length;

        for (let i = 0; i < invoiceCount; i++) {
          const tmpl = templates[i];
          const issueDate = new Date(now);
          issueDate.setMonth(issueDate.getMonth() - tmpl.monthsAgo);
          issueDate.setDate(tmpl.day);

          const periodStart = new Date(issueDate);
          periodStart.setDate(1);
          const periodEnd = new Date(periodStart);
          periodEnd.setMonth(periodEnd.getMonth() + 1);
          periodEnd.setDate(0);

          const dueDate = new Date(issueDate);
          dueDate.setDate(dueDate.getDate() + 30);

          const status = invoiceStatuses[tmpl.statusIdx] || "paid";
          const basePrice = tierPricing[account.tier] || tierPricing.professional;

          const selectedItems: Array<{ desc: string; type: string; price: number; qty: number }> =
            [];
          selectedItems.push({
            desc: "Monthly Platform Subscription",
            type: "subscription",
            price: basePrice,
            qty: 1,
          });
          const extras = extraItems[i % extraItems.length];
          selectedItems.push(...extras);

          const subtotal = selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
          const taxRate = 0.0875;
          const taxAmount = Math.max(0, Math.round(subtotal * taxRate * 100) / 100);
          const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

          let amountPaid = 0;
          let amountDue = totalAmount;
          let paidDate = null;

          if (status === "paid") {
            amountPaid = totalAmount;
            amountDue = 0;
            paidDate = new Date(dueDate);
            paidDate.setDate(paidDate.getDate() - 5);
          } else if (status === "partially_paid") {
            amountPaid = Math.round(totalAmount * 0.5 * 100) / 100;
            amountDue = Math.round((totalAmount - amountPaid) * 100) / 100;
          }

          const invoiceNumber = `INV-${now.getFullYear()}-${String(invoiceCounter++).padStart(5, "0")}`;

          const [newInvoice] = await db
            .insert(invoices)
            .values({
              billingAccountId: account.id,
              orgProfileId: account.orgId,
              invoiceNumber,
              periodStart,
              periodEnd,
              issueDate,
              dueDate,
              paidDate,
              subtotal: String(subtotal),
              taxAmount: String(taxAmount),
              taxRate: String(taxRate * 100),
              discountAmount: "0",
              totalAmount: String(totalAmount),
              amountPaid: String(amountPaid),
              amountDue: String(amountDue),
              currency: "USD",
              status,
              paymentTerms: "net_30",
              notes: status === "overdue" ? "Payment reminder sent" : null,
            })
            .returning();

          for (let k = 0; k < selectedItems.length; k++) {
            const item = selectedItems[k];
            await db.insert(invoiceLineItems).values({
              invoiceId: newInvoice.id,
              lineType: item.type as any,
              description: item.desc,
              quantity: String(item.qty),
              unitPrice: String(item.price),
              amount: String(item.price * item.qty),
              sortOrder: k,
            });
          }

          createdInvoices.push({
            id: newInvoice.id,
            accountId: account.id,
            total: totalAmount,
            status,
            amountPaid,
          });
        }
      }

      const paidInvoices = createdInvoices.filter(
        (inv) => inv.status === "paid" || inv.status === "partially_paid",
      );
      const paymentCount = Math.min(paidInvoices.length, 10);

      const fixedPaymentMethods: Array<"ach" | "wire" | "check"> = [
        "ach",
        "wire",
        "ach",
        "ach",
        "wire",
        "ach",
        "check",
        "ach",
        "ach",
        "wire",
      ];
      for (let i = 0; i < paymentCount; i++) {
        const invoice = paidInvoices[i];
        const paymentMethod = fixedPaymentMethods[i % fixedPaymentMethods.length];
        const processedDate = new Date(now);
        processedDate.setDate(processedDate.getDate() - (i * 7 + 5));

        await db.insert(payments).values({
          invoiceId: invoice.id,
          billingAccountId: invoice.accountId,
          amount: String(invoice.amountPaid),
          paymentMethod,
          status: "completed",
          transactionId: `TXN-${nanoid(12).toUpperCase()}`,
          achTraceNumber:
            paymentMethod === "ach" ? `ACH${String(100000000 + i * 13579).padStart(9, "0")}` : null,
          initiatedAt: processedDate,
          processedAt: processedDate,
          settledAt: new Date(
            processedDate.getTime() + (paymentMethod === "wire" ? 86400000 : 172800000),
          ),
          receiptNumber: `RCP-${nanoid(8).toUpperCase()}`,
        });
      }

      return {
        success: true,
        message: "Billing data seeded successfully",
        stats: {
          billingAccounts: createdAccounts.length,
          invoices: createdInvoices.length,
          payments: paymentCount,
          totalRevenue: createdInvoices
            .filter((i) => i.status === "paid")
            .reduce((sum, i) => sum + i.amountPaid, 0),
        },
      };
    } catch (error) {
      logger.error("Error seeding billing data:", error);
      return { success: false, message: `Seeding failed: ${error}` };
    }
  }

  // GET /api/admin/billing/seed - Trigger billing data seeding
  app.get(
    "/api/admin/billing/seed",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const result = await seedBillingData();
        if (result.success) {
          res.json(result);
        } else {
          res.status(400).json(result);
        }
      } catch (error) {
        logger.error("Error in billing seed endpoint:", error);
        res.status(500).json({ error: "Failed to seed billing data" });
      }
    }),
  );
  // POST /api/admin/billing/accounts - Create billing account for an org
  app.post(
    "/api/admin/billing/accounts",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const accountData = insertBillingAccountSchema.parse(req.body);
        const [newAccount] = await db.insert(billingAccounts).values(accountData).returning();
        res.status(201).json(newAccount);
      } catch (error) {
        logger.error("Error creating billing account:", error);
        res.status(500).json({ error: "Failed to create billing account" });
      }
    }),
  );

  // PATCH /api/admin/billing/accounts/:id - Update billing account
  app.patch(
    "/api/admin/billing/accounts/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updates = req.body;
        const [updated] = await db
          .update(billingAccounts)
          .set({ ...updates, updatedAt: new Date() })
          .where(eq(billingAccounts.id, id));
        if (!updated) return res.status(404).json({ error: "Billing account not found" });
        res.json(updated);
      } catch (error) {
        logger.error("Error updating billing account:", error);
        res.status(500).json({ error: "Failed to update billing account" });
      }
    }),
  );

  // POST /api/admin/billing/accounts/create-for-org/:orgId - Create billing account for existing org (idempotent)
  app.post(
    "/api/admin/billing/accounts/create-for-org/:orgId",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgId } = req.params;

        // Verify org exists
        const org = await storage.getOrgProfile(orgId);
        if (!org) {
          return res.status(404).json({ error: "Organization not found" });
        }

        // Create billing account (function is idempotent)
        const result = await createBillingAccountForOrg(orgId, org.subscriptionTier, org.name);

        if (result.created) {
          res
            .status(201)
            .json({
              message: "Billing account created",
              billingAccount: result.billingAccount,
              created: true,
            });
        } else {
          res.json({
            message: "Billing account already exists",
            billingAccount: result.billingAccount,
            created: false,
          });
        }
      } catch (error) {
        logger.error("Error creating billing account for org:", error);
        res.status(500).json({ error: "Failed to create billing account" });
      }
    }),
  );
  // GET /api/admin/billing/invoices/:id - Get single invoice with line items
  app.get(
    "/api/admin/billing/invoices/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const invoice = await db
          .select({ invoice: invoices, organization: orgProfiles, billingAccount: billingAccounts })
          .from(invoices)
          .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
          .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
          .where(eq(invoices.id, id))
          .limit(1);

        if (invoice.length === 0) return res.status(404).json({ error: "Invoice not found" });

        const lineItems = await db
          .select()
          .from(invoiceLineItems)
          .where(eq(invoiceLineItems.invoiceId, id))
          .orderBy(invoiceLineItems.sortOrder);
        res.json({ ...invoice[0], lineItems });
      } catch (error) {
        logger.error("Error fetching invoice:", error);
        res.status(500).json({ error: "Failed to fetch invoice" });
      }
    }),
  );
  // PATCH /api/admin/billing/invoices/:id - Update invoice
  app.patch(
    "/api/admin/billing/invoices/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const updates = req.body;
        const [updated] = await db
          .update(invoices)
          .set({ ...updates, updatedAt: new Date() })
          .where(eq(invoices.id, id));
        if (!updated) return res.status(404).json({ error: "Invoice not found" });
        res.json(updated);
      } catch (error) {
        logger.error("Error updating invoice:", error);
        res.status(500).json({ error: "Failed to update invoice" });
      }
    }),
  );

  // POST /api/admin/billing/invoices/:id/send - Mark invoice as sent
  app.post(
    "/api/admin/billing/invoices/:id/send",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const [updated] = await db
          .update(invoices)
          .set({ status: "pending", sentAt: new Date(), updatedAt: new Date() })
          .where(eq(invoices.id, id));
        if (!updated) return res.status(404).json({ error: "Invoice not found" });
        res.json(updated);
      } catch (error) {
        logger.error("Error sending invoice:", error);
        res.status(500).json({ error: "Failed to send invoice" });
      }
    }),
  );

  // PATCH /api/admin/billing/invoices/:id/void - Mark invoice as cancelled/void
  app.patch(
    "/api/admin/billing/invoices/:id/void",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
        if (!invoice) return res.status(404).json({ error: "Invoice not found" });
        if (invoice.status === "paid")
          return res.status(400).json({ error: "Cannot void a paid invoice" });

        const [updated] = await db
          .update(invoices)
          .set({
            status: "cancelled",
            updatedAt: new Date(),
          })
          .where(eq(invoices.id, id));

        res.json(updated);
      } catch (error) {
        logger.error("Error voiding invoice:", error);
        res.status(500).json({ error: "Failed to void invoice" });
      }
    }),
  );

  // GET /api/admin/billing/invoices/:id/pdf - Generate invoice PDF
  app.get(
    "/api/admin/billing/invoices/:id/pdf",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const invoiceResult = await db
          .select({ invoice: invoices, billingAccount: billingAccounts, organization: orgProfiles })
          .from(invoices)
          .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
          .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
          .where(eq(invoices.id, id))
          .limit(1);

        if (invoiceResult.length === 0) return res.status(404).json({ error: "Invoice not found" });

        const lineItems = await db
          .select()
          .from(invoiceLineItems)
          .where(eq(invoiceLineItems.invoiceId, id))
          .orderBy(invoiceLineItems.sortOrder);
        const { generateInvoicePDF } = await import("../documents/invoiceGenerator");
        const pdfBuffer = await generateInvoicePDF({
          invoice: invoiceResult[0].invoice,
          lineItems,
          billingAccount: invoiceResult[0].billingAccount!,
          organizationName: invoiceResult[0].organization?.company || "Customer",
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="invoice-${invoiceResult[0].invoice.invoiceNumber}.pdf"`,
        );
        res.send(pdfBuffer);
      } catch (error) {
        logger.error("Error generating invoice PDF:", error);
        res.status(500).json({ error: "Failed to generate invoice PDF" });
      }
    }),
  );

  // POST /api/admin/billing/invoices/batch/send - Batch send invoices
  app.post(
    "/api/admin/billing/invoices/batch/send",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceIds } = req.body;
        if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
          return res.status(400).json({ error: "invoiceIds array is required" });
        }

        const results: { success: string[]; failed: { id: string; reason: string }[] } = {
          success: [],
          failed: [],
        };

        for (const id of invoiceIds) {
          const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
          if (!invoice) {
            results.failed.push({ id, reason: "Invoice not found" });
            continue;
          }
          if (invoice.status !== "draft" && invoice.status !== "pending") {
            results.failed.push({
              id,
              reason: `Cannot send invoice with status: ${invoice.status}`,
            });
            continue;
          }
          await db
            .update(invoices)
            .set({ status: "pending", sentAt: new Date(), updatedAt: new Date() })
            .where(eq(invoices.id, id));
          results.success.push(id);
        }

        res.json({
          message: `Successfully sent ${results.success.length} invoice(s)`,
          results,
        });
      } catch (error) {
        logger.error("Error batch sending invoices:", error);
        res.status(500).json({ error: "Failed to batch send invoices" });
      }
    }),
  );

  // POST /api/admin/billing/invoices/batch/mark-paid - Batch mark invoices as paid
  app.post(
    "/api/admin/billing/invoices/batch/mark-paid",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceIds } = req.body;
        if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
          return res.status(400).json({ error: "invoiceIds array is required" });
        }

        const results: { success: string[]; failed: { id: string; reason: string }[] } = {
          success: [],
          failed: [],
        };

        for (const id of invoiceIds) {
          const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
          if (!invoice) {
            results.failed.push({ id, reason: "Invoice not found" });
            continue;
          }
          if (invoice.status === "paid") {
            results.failed.push({ id, reason: "Invoice already paid" });
            continue;
          }
          if (invoice.status === "cancelled") {
            results.failed.push({ id, reason: "Cannot mark cancelled invoice as paid" });
            continue;
          }
          await db
            .update(invoices)
            .set({ status: "paid", paidAt: new Date(), amountDue: "0", updatedAt: new Date() })
            .where(eq(invoices.id, id));
          results.success.push(id);
        }

        res.json({
          message: `Successfully marked ${results.success.length} invoice(s) as paid`,
          results,
        });
      } catch (error) {
        logger.error("Error batch marking invoices as paid:", error);
        res.status(500).json({ error: "Failed to batch mark invoices as paid" });
      }
    }),
  );

  // POST /api/admin/billing/invoices/batch/export - Export selected invoices as CSV
  app.post(
    "/api/admin/billing/invoices/batch/export",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { invoiceIds } = req.body;
        if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
          return res.status(400).json({ error: "invoiceIds array is required" });
        }

        const selectedInvoices = await db
          .select({
            invoice: invoices,
            organization: orgProfiles,
          })
          .from(invoices)
          .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
          .where(drizzleSql`${invoices.id} IN ${invoiceIds}`);

        if (selectedInvoices.length === 0) {
          return res.status(404).json({ error: "No invoices found for the provided IDs" });
        }

        const csvHeader = "Invoice Number,Organization,Amount,Due Date,Status,Created At,Paid At\n";
        const csvRows = selectedInvoices
          .map((row) => {
            const inv = row.invoice;
            const org = row.organization;
            return [
              inv.invoiceNumber,
              org?.company || "Unknown",
              inv.totalAmount,
              inv.dueDate ? new Date(inv.dueDate).toISOString().split("T")[0] : "",
              inv.status,
              inv.createdAt ? new Date(inv.createdAt).toISOString().split("T")[0] : "",
              inv.paidAt ? new Date(inv.paidAt).toISOString().split("T")[0] : "",
            ]
              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
              .join(",");
          })
          .join("\n");

        const csvContent = csvHeader + csvRows;

        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="invoices-export-${new Date().toISOString().split("T")[0]}.csv"`,
        );
        res.send(csvContent);
      } catch (error) {
        logger.error("Error exporting invoices:", error);
        res.status(500).json({ error: "Failed to export invoices" });
      }
    }),
  );
  // POST /api/admin/billing/payments - Record a payment
  app.post(
    "/api/admin/billing/payments",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const paymentData = insertPaymentSchema.parse(req.body);
        const receiptNumber = "RCP-" + Date.now().toString(36).toUpperCase();

        const [newPayment] = await db
          .insert(payments)
          .values({
            ...paymentData,
            receiptNumber,
            status: "completed",
            processedAt: new Date(),
            settledAt: new Date(),
          })
          .returning();

        if (paymentData.invoiceId) {
          const [invoice] = await db
            .select()
            .from(invoices)
            .where(eq(invoices.id, paymentData.invoiceId))
            .limit(1);
          if (invoice) {
            const newAmountPaid = Number(invoice.amountPaid) + Number(paymentData.amount);
            const newAmountDue = Number(invoice.totalAmount) - newAmountPaid;
            const newStatus: "paid" | "partially_paid" =
              newAmountDue <= 0 ? "paid" : "partially_paid";

            await db
              .update(invoices)
              .set({
                amountPaid: newAmountPaid.toString(),
                amountDue: Math.max(0, newAmountDue).toString(),
                status: newStatus,
                paidDate: newStatus === "paid" ? new Date() : null,
                updatedAt: new Date(),
              })
              .where(eq(invoices.id, paymentData.invoiceId));
          }
        }

        res.status(201).json(newPayment);
      } catch (error) {
        logger.error("Error recording payment:", error);
        res.status(500).json({ error: "Failed to record payment" });
      }
    }),
  );

  // GET /api/admin/billing/payments/:id/receipt - Generate receipt PDF
  app.get(
    "/api/admin/billing/payments/:id/receipt",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const paymentResult = await db
          .select({
            payment: payments,
            invoice: invoices,
            billingAccount: billingAccounts,
            organization: orgProfiles,
          })
          .from(payments)
          .leftJoin(invoices, eq(payments.invoiceId, invoices.id))
          .leftJoin(billingAccounts, eq(payments.billingAccountId, billingAccounts.id))
          .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
          .where(eq(payments.id, id))
          .limit(1);

        if (paymentResult.length === 0) return res.status(404).json({ error: "Payment not found" });

        const { generateReceiptPDF } = await import("../documents/invoiceGenerator");
        const pdfBuffer = await generateReceiptPDF({
          payment: paymentResult[0].payment,
          invoice: paymentResult[0].invoice!,
          billingAccount: paymentResult[0].billingAccount!,
          organizationName: paymentResult[0].organization?.company || "Customer",
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="receipt-${paymentResult[0].payment.receiptNumber}.pdf"`,
        );
        res.send(pdfBuffer);
      } catch (error) {
        logger.error("Error generating receipt PDF:", error);
        res.status(500).json({ error: "Failed to generate receipt PDF" });
      }
    }),
  );

  // GET /api/admin/billing/aging-report - Get aging report
  app.get(
    "/api/admin/billing/aging-report",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

        const unpaidInvoices = await db
          .select({ invoice: invoices, organization: orgProfiles })
          .from(invoices)
          .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
          .where(inArray(invoices.status, ["pending", "overdue"]))
          .orderBy(invoices.dueDate);

        const aging = {
          current: { count: 0, amount: 0, invoices: [] as any[] },
          thirtyDays: { count: 0, amount: 0, invoices: [] as any[] },
          sixtyDays: { count: 0, amount: 0, invoices: [] as any[] },
          ninetyPlusDays: { count: 0, amount: 0, invoices: [] as any[] },
        };

        unpaidInvoices.forEach((item) => {
          const dueDate = new Date(item.invoice.dueDate);
          const amountDue = Number(item.invoice.amountDue);
          const flatInvoice = {
            id: item.invoice.id,
            invoiceNumber: item.invoice.invoiceNumber,
            orgName: item.organization?.company || "Unknown Organization",
            status: item.invoice.status,
            dueDate: item.invoice.dueDate,
            totalAmount: item.invoice.totalAmount,
            amountPaid: item.invoice.amountPaid,
            amountDue: item.invoice.amountDue,
          };
          if (dueDate >= now) {
            aging.current.count++;
            aging.current.amount += amountDue;
            aging.current.invoices.push(flatInvoice);
          } else if (dueDate >= thirtyDaysAgo) {
            aging.thirtyDays.count++;
            aging.thirtyDays.amount += amountDue;
            aging.thirtyDays.invoices.push(flatInvoice);
          } else if (dueDate >= sixtyDaysAgo) {
            aging.sixtyDays.count++;
            aging.sixtyDays.amount += amountDue;
            aging.sixtyDays.invoices.push(flatInvoice);
          } else {
            aging.ninetyPlusDays.count++;
            aging.ninetyPlusDays.amount += amountDue;
            aging.ninetyPlusDays.invoices.push(flatInvoice);
          }
        });

        res.json(aging);
      } catch (error) {
        logger.error("Error fetching aging report:", error);
        res.status(500).json({ error: "Failed to fetch aging report" });
      }
    }),
  );

  // GET /api/admin/billing/analytics/monthly-revenue - Get monthly revenue for last 6 months
  app.get(
    "/api/admin/billing/analytics/monthly-revenue",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const now = new Date();
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

        const paidPayments = await db
          .select({
            amount: payments.amount,
            processedAt: payments.processedAt,
          })
          .from(payments)
          .where(
            and(
              eq(payments.status, "completed"),
              drizzleSql`${payments.processedAt} >= ${sixMonthsAgo.toISOString()}`,
            ),
          );

        const monthlyData: { month: string; revenue: number; monthIndex: number }[] = [];

        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthName = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
          monthlyData.push({
            month: monthName,
            revenue: 0,
            monthIndex: date.getMonth() + date.getFullYear() * 12,
          });
        }

        paidPayments.forEach((payment) => {
          if (!payment.processedAt) return;
          const paymentDate = new Date(payment.processedAt);
          const paymentMonthIndex = paymentDate.getMonth() + paymentDate.getFullYear() * 12;

          const monthEntry = monthlyData.find((m) => m.monthIndex === paymentMonthIndex);
          if (monthEntry) {
            monthEntry.revenue += Number(payment.amount) || 0;
          }
        });

        res.json(monthlyData.map(({ month, revenue }) => ({ month, revenue })));
      } catch (error) {
        logger.error("Error fetching monthly revenue:", error);
        res.status(500).json({ error: "Failed to fetch monthly revenue" });
      }
    }),
  );

  // GET /api/admin/billing/analytics/payment-methods - Get payment method distribution
  app.get(
    "/api/admin/billing/analytics/payment-methods",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const allPayments = await db
          .select({
            paymentMethod: payments.paymentMethod,
            amount: payments.amount,
          })
          .from(payments)
          .where(eq(payments.status, "completed"));

        const methodCounts: Record<string, { count: number; amount: number }> = {};

        allPayments.forEach((payment) => {
          const method = payment.paymentMethod || "Other";
          if (!methodCounts[method]) {
            methodCounts[method] = { count: 0, amount: 0 };
          }
          methodCounts[method].count++;
          methodCounts[method].amount += Number(payment.amount) || 0;
        });

        const result = Object.entries(methodCounts).map(([method, data]) => ({
          method,
          count: data.count,
          amount: data.amount,
        }));

        res.json(result);
      } catch (error) {
        logger.error("Error fetching payment methods:", error);
        res.status(500).json({ error: "Failed to fetch payment methods" });
      }
    }),
  );

  // ===== Platform Staff Management (Halogate Admin Portal IAM) =====
  // Middleware to verify platform staff access
  const isPlatformStaff = async (req: Request, res: Response, next: Function) => {
    const sessionUser = req.user as any;
    // Email can be in claims (from session) or directly on user (from database lookup)
    const email = sessionUser?.claims?.email || sessionUser?.email;
    const firstName = sessionUser?.claims?.first_name || sessionUser?.firstName || "Platform";
    const lastName = sessionUser?.claims?.last_name || sessionUser?.lastName || "Staff";
    const role = sessionUser?.role;

    if (!email) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    let staffMember = await storage.getPlatformStaffByEmail(email);

    // Auto-create platform staff entry for users with platform roles
    if (!staffMember && (role === "halogate_admin" || role === "halogate_support")) {
      const roleMapping: Record<string, "owner" | "operator" | "readonly"> = {
        halogate_admin: "owner",
        halogate_support: "operator",
      };
      staffMember = await storage.createPlatformStaff({
        email: email,
        firstName: firstName,
        lastName: lastName,
        role: roleMapping[role] || "readonly",
        isActive: true,
      });
    }

    if (!staffMember || !staffMember.isActive) {
      return res.status(403).json({ error: "Access denied - not a platform staff member" });
    }
    req.platformStaff = staffMember;
    next();
  };

  // Middleware to check specific permissions
  const requiresPermission = (permission: keyof (typeof PLATFORM_STAFF_PERMISSIONS)["owner"]) => {
    return async (req: Request, res: Response, next: Function) => {
      const staffMember = req.platformStaff;
      if (!staffMember) {
        return res.status(403).json({ error: "Platform staff access required" });
      }
      const permissions =
        PLATFORM_STAFF_PERMISSIONS[staffMember.role as keyof typeof PLATFORM_STAFF_PERMISSIONS];
      if (!permissions || !permissions[permission]) {
        return res.status(403).json({ error: `Permission denied: ${permission}` });
      }
      next();
    };
  };

  // GET /api/admin/platform-staff - List all platform staff
  app.get(
    "/api/admin/platform-staff",
    isAuthenticated,
    isPlatformStaff,
    requiresPermission("canViewHealthDashboard"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const staff = await storage.getPlatformStaff();
        res.json(staff);
      } catch (error) {
        logger.error("Error fetching platform staff:", error);
        res.status(500).json({ error: "Failed to fetch platform staff" });
      }
    }),
  );

  // GET /api/admin/platform-staff/me - Get current staff member info
  app.get(
    "/api/admin/platform-staff/me",
    isAuthenticated,
    isPlatformStaff,
    async (req: Request, res: Response) => {
      try {
        const staffMember = req.platformStaff;
        const permissions =
          PLATFORM_STAFF_PERMISSIONS[staffMember.role as keyof typeof PLATFORM_STAFF_PERMISSIONS];
        res.json({ ...staffMember, permissions });
      } catch (error) {
        logger.error("Error fetching staff member:", error);
        res.status(500).json({ error: "Failed to fetch staff member" });
      }
    },
  );

  // GET /api/admin/platform-settings - Get platform configuration settings
  app.get(
    "/api/admin/platform-settings",
    isAuthenticated,
    isPlatformStaff,
    async (req: Request, res: Response) => {
      try {
        await ensurePlatformSettings();
        const [row] = await db
          .select()
          .from(platformSettings)
          .where(eq(platformSettings.id, "global"))
          .limit(1);
        res.json(row);
      } catch (error) {
        logger.error("Error fetching platform settings:", error);
        res.status(500).json({ error: "Failed to fetch platform settings" });
      }
    },
  );

  // PUT /api/admin/platform-settings - Update platform configuration settings
  app.put(
    "/api/admin/platform-settings",
    isAuthenticated,
    isPlatformStaff,
    async (req: Request, res: Response) => {
      try {
        await ensurePlatformSettings();
        const allowed = [
          "maintenanceMode",
          "maintenanceMessage",
          "apiRateLimit",
          "sessionTimeout",
          "maxConcurrentUsers",
          "debugMode",
          "logLevel",
          "backupFrequency",
          "dataRetentionDays",
        ];
        const updates: Record<string, unknown> = {};
        for (const key of allowed) {
          if (req.body[key] !== undefined) updates[key] = req.body[key];
        }
        if (Object.keys(updates).length === 0) {
          return res.status(400).json({ error: "No valid settings provided" });
        }
        const user = req.user!;
        updates.updatedAt = new Date();
        updates.updatedBy = user?.email ?? "unknown";
        const [updated] = await db
          .update(platformSettings)
          .set(updates)
          .where(eq(platformSettings.id, "global"))
          .returning();
        await db.insert(auditLogs).values({
          action: "update",
          resourceType: "platform_settings",
          resourceName: "Platform Settings",
          details: {
            updatedKeys: Object.keys(updates).filter((k) => k !== "updatedAt" && k !== "updatedBy"),
          },
          userName: user?.email ?? "unknown",
          userId: String(user?.id ?? ""),
          severity: "info",
        });
        res.json({ success: true, settings: updated });
      } catch (error) {
        logger.error("Error updating platform settings:", error);
        res.status(500).json({ error: "Failed to update platform settings" });
      }
    },
  );

  // GET /api/admin/audit-log/recent - Get recent admin audit log entries
  app.get(
    "/api/admin/audit-log/recent",
    isAuthenticated,
    isPlatformStaff,
    async (req: Request, res: Response) => {
      try {
        const limit = Math.min(parseInt(req.query.limit as string) || 10, 100);

        const rows = await db
          .select()
          .from(auditLogs)
          .orderBy(desc(auditLogs.createdAt))
          .limit(limit);

        const formatted = rows.map((row) => ({
          id: row.id,
          action: row.action,
          resource: row.resourceName ?? row.resourceType,
          timestamp: row.createdAt?.toISOString() ?? new Date().toISOString(),
          details:
            typeof row.details === "string"
              ? row.details
              : row.details
                ? JSON.stringify(row.details)
                : `${row.action} on ${row.resourceName ?? row.resourceType}`,
          status:
            row.severity === "error" ? "error" : row.severity === "warning" ? "warning" : "success",
          user: row.userName ?? undefined,
        }));

        res.json(formatted);
      } catch (error) {
        logger.error("Error fetching audit log:", error);
        res.status(500).json({ error: "Failed to fetch audit log" });
      }
    },
  );
  // POST /api/admin/platform-staff - Create new platform staff member
  app.post(
    "/api/admin/platform-staff",
    isAuthenticated,
    isPlatformStaff,
    requiresPermission("canManageStaff"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const currentStaff = req.platformStaff;
        const { email, firstName, lastName, role } = req.body;

        if (!email || !firstName || !lastName) {
          return res.status(400).json({ error: "Email, first name, and last name are required" });
        }

        // Check if email already exists
        const existing = await storage.getPlatformStaffByEmail(email);
        if (existing) {
          return res.status(409).json({ error: "Staff member with this email already exists" });
        }

        // Only owner can create other owners
        if (role === "owner" && currentStaff.role !== "owner") {
          return res.status(403).json({ error: "Only owners can create owner accounts" });
        }

        const newStaff = await storage.createPlatformStaff({
          email,
          firstName,
          lastName,
          role: role || "readonly",
          isActive: true,
          createdById: currentStaff.id,
        });

        emitPlatformEvent(PLATFORM_EVENTS.STAFF_CREATED, "system", {
          staffId: newStaff.id,
          username: `${newStaff.firstName} ${newStaff.lastName}`,
          role: newStaff.role,
          performedBy: `${currentStaff.firstName} ${currentStaff.lastName}`,
        });
        await db.insert(auditLogs).values({
          action: "create",
          resourceType: "platform_staff",
          resourceName: `${newStaff.firstName} ${newStaff.lastName}`,
          details: { email: newStaff.email, role: newStaff.role },
          userName: `${currentStaff.firstName} ${currentStaff.lastName}`,
          userId: String(currentStaff.id ?? ""),
          severity: "info",
        });
        await db.insert(platformStaffAuditLog).values({
          targetStaffId: newStaff.id,
          performedById: currentStaff.id,
          performedByEmail: currentStaff.email,
          action: "created",
          newValue: newStaff.role,
        });

        res.status(201).json(newStaff);
      } catch (error) {
        logger.error("Error creating platform staff:", error);
        res.status(500).json({ error: "Failed to create platform staff" });
      }
    }),
  );

  // PATCH /api/admin/platform-staff/:id - Update platform staff member
  app.patch(
    "/api/admin/platform-staff/:id",
    isAuthenticated,
    isPlatformStaff,
    requiresPermission("canManageStaff"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const currentStaff = req.platformStaff;
        const { firstName, lastName, role, isActive } = req.body;

        const targetStaff = await storage.getPlatformStaffMember(id);
        if (!targetStaff) {
          return res.status(404).json({ error: "Staff member not found" });
        }

        // Cannot modify own owner status or deactivate self
        if (targetStaff.id === currentStaff.id) {
          if (role && role !== currentStaff.role) {
            return res.status(403).json({ error: "Cannot change your own role" });
          }
          if (isActive === false) {
            return res.status(403).json({ error: "Cannot deactivate your own account" });
          }
        }

        // Only owner can modify owner accounts or promote to owner
        if ((targetStaff.role === "owner" || role === "owner") && currentStaff.role !== "owner") {
          return res.status(403).json({ error: "Only owners can modify owner accounts" });
        }

        const updateData: any = {};
        if (firstName) updateData.firstName = firstName;
        if (lastName) updateData.lastName = lastName;
        if (role) updateData.role = role;
        if (typeof isActive === "boolean") updateData.isActive = isActive;

        const updated = await storage.updatePlatformStaff(id, updateData);

        if (role && role !== targetStaff.role) {
          emitPlatformEvent(PLATFORM_EVENTS.STAFF_ROLE_CHANGED, "system", {
            staffId: updated.id,
            username: `${updated.firstName} ${updated.lastName}`,
            role: updated.role,
            previousRole: targetStaff.role,
            performedBy: `${currentStaff.firstName} ${currentStaff.lastName}`,
          });
          await db.insert(platformStaffAuditLog).values({
            targetStaffId: updated.id,
            performedById: currentStaff.id,
            performedByEmail: currentStaff.email,
            action: "role_changed",
            previousValue: targetStaff.role,
            newValue: updated.role,
          });
        }
        if (typeof isActive === "boolean" && isActive !== targetStaff.isActive) {
          await db.insert(platformStaffAuditLog).values({
            targetStaffId: updated.id,
            performedById: currentStaff.id,
            performedByEmail: currentStaff.email,
            action: isActive ? "activated" : "deactivated",
            previousValue: String(targetStaff.isActive),
            newValue: String(isActive),
          });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating platform staff:", error);
        res.status(500).json({ error: "Failed to update platform staff" });
      }
    }),
  );

  // DELETE /api/admin/platform-staff/:id - Deactivate platform staff member
  app.delete(
    "/api/admin/platform-staff/:id",
    isAuthenticated,
    isPlatformStaff,
    requiresPermission("canManageStaff"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const currentStaff = req.platformStaff;

        if (id === currentStaff.id) {
          return res.status(403).json({ error: "Cannot deactivate your own account" });
        }

        const targetStaff = await storage.getPlatformStaffMember(id);
        if (!targetStaff) {
          return res.status(404).json({ error: "Staff member not found" });
        }

        // Only owner can deactivate owners
        if (targetStaff.role === "owner" && currentStaff.role !== "owner") {
          return res.status(403).json({ error: "Only owners can deactivate owner accounts" });
        }

        const deactivated = await storage.deactivatePlatformStaff(id);

        emitPlatformEvent(PLATFORM_EVENTS.STAFF_DEACTIVATED, "system", {
          staffId: deactivated.id,
          username: `${deactivated.firstName} ${deactivated.lastName}`,
          role: deactivated.role,
          performedBy: `${currentStaff.firstName} ${currentStaff.lastName}`,
        });
        await db.insert(platformStaffAuditLog).values({
          targetStaffId: deactivated.id,
          performedById: currentStaff.id,
          performedByEmail: currentStaff.email,
          action: "deactivated",
          previousValue: "true",
          newValue: "false",
        });
        res.json(deactivated);
      } catch (error) {
        logger.error("Error deactivating platform staff:", error);
        res.status(500).json({ error: "Failed to deactivate platform staff" });
      }
    }),
  );

  // POST /api/admin/platform-staff/:id/reactivate - Reactivate platform staff member
  app.post(
    "/api/admin/platform-staff/:id/reactivate",
    isAuthenticated,
    isPlatformStaff,
    requiresPermission("canManageStaff"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const currentStaff = req.platformStaff;

        const targetStaff = await storage.getPlatformStaffMember(id);
        if (!targetStaff) {
          return res.status(404).json({ error: "Staff member not found" });
        }

        // Only owner can reactivate owner accounts
        if (targetStaff.role === "owner" && currentStaff.role !== "owner") {
          return res.status(403).json({ error: "Only owners can reactivate owner accounts" });
        }
        const reactivated = await storage.updatePlatformStaff(id, { isActive: true });

        emitPlatformEvent(PLATFORM_EVENTS.STAFF_REACTIVATED, "system", {
          staffId: reactivated.id,
          username: `${reactivated.firstName} ${reactivated.lastName}`,
          role: reactivated.role,
          performedBy: `${currentStaff.firstName} ${currentStaff.lastName}`,
        });
        await db.insert(platformStaffAuditLog).values({
          targetStaffId: reactivated.id,
          performedById: currentStaff.id,
          performedByEmail: currentStaff.email,
          action: "activated",
          previousValue: "false",
          newValue: "true",
        });
        res.json(reactivated);
      } catch (error) {
        logger.error("Error reactivating platform staff:", error);
        res.status(500).json({ error: "Failed to reactivate platform staff" });
      }
    }),
  );

  // GET /api/admin/platform-staff/:id/audit-log - Retrieve audit trail for a staff member
  app.get(
    "/api/admin/platform-staff/:id/audit-log",
    isAuthenticated,
    isPlatformStaff,
    requiresPermission("canManageStaff"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const entries = await db
          .select()
          .from(platformStaffAuditLog)
          .where(eq(platformStaffAuditLog.targetStaffId, id))
          .orderBy(platformStaffAuditLog.createdAt);
        res.json(entries);
      } catch (error) {
        logger.error("Error fetching platform staff audit log:", error);
        res.status(500).json({ error: "Failed to fetch audit log" });
      }
    }),
  );

  // ============================================
  // SANCTIONS SCREENING API
  // ============================================

  app.get(
    "/api/admin/sanctions-screenings",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { sanctionsScreeningService } = await import("../services/sanctionsScreeningService");

        const user = req.user!;
        const orgProfileId = user?.orgProfileId || "1";

        const history = await sanctionsScreeningService.getScreeningHistory(orgProfileId);

        const screenings = history.map((entry: any, index: number) => ({
          id: index + 1,
          entityName: entry.entityIdentifier || `Entity-${index + 1}`,
          entityType:
            entry.entityType === "wallet_address"
              ? "Wallet Address"
              : entry.entityType === "individual"
                ? "Individual"
                : entry.entityType === "entity"
                  ? "Organization"
                  : entry.entityType || "Unknown",
          screeningResult:
            entry.actionTaken === "cleared"
              ? ("clear" as const)
              : entry.actionTaken === "flagged" || entry.actionTaken === "blocked"
                ? ("match" as const)
                : entry.actionTaken === "escalated"
                  ? ("potential_match" as const)
                  : ("pending" as const),
          sanctionsList: entry.sanctionsList || "OFAC SDN List",
          country: entry.country || "United States",
          screenedAt: entry.screenedAt
            ? new Date(entry.screenedAt).toISOString()
            : new Date().toISOString(),
          screenedBy: entry.reviewedBy || "Compliance System",
          notes: entry.matchDetails || undefined,
        }));

        if (screenings.length > 0) {
          return res.json(screenings);
        }

        const seedData = [
          {
            id: 1,
            entityName: "Acme Trading Corp",
            entityType: "Organization",
            screeningResult: "clear" as const,
            sanctionsList: "OFAC SDN List",
            country: "United States",
            screenedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
            screenedBy: "Compliance Officer",
            notes: "Annual re-screening completed",
          },
          {
            id: 2,
            entityName: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
            entityType: "Wallet Address",
            screeningResult: "clear" as const,
            sanctionsList: "OFAC Consolidated Sanctions List",
            country: "Global",
            screenedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            screenedBy: "Automated Scanner",
          },
          {
            id: 3,
            entityName: "Nova Financial Services Ltd",
            entityType: "Organization",
            screeningResult: "potential_match" as const,
            sanctionsList: "EU Consolidated Financial Sanctions",
            country: "United Kingdom",
            screenedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            screenedBy: "Risk Analyst",
            notes: "Name similarity flagged for manual review",
          },
          {
            id: 4,
            entityName: "John Smith",
            entityType: "Individual",
            screeningResult: "clear" as const,
            sanctionsList: "UN Security Council Consolidated List",
            country: "Canada",
            screenedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
            screenedBy: "KYC Team",
          },
          {
            id: 5,
            entityName: "Darknet Exchange LLC",
            entityType: "Organization",
            screeningResult: "match" as const,
            sanctionsList: "OFAC SDN List",
            country: "Russia",
            screenedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
            screenedBy: "Compliance Officer",
            notes: "Direct match found - entity blocked",
          },
          {
            id: 6,
            entityName: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
            entityType: "Wallet Address",
            screeningResult: "clear" as const,
            sanctionsList: "UK HMT Financial Sanctions",
            country: "Global",
            screenedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
            screenedBy: "Automated Scanner",
          },
          {
            id: 7,
            entityName: "Marie Dupont",
            entityType: "Individual",
            screeningResult: "pending" as const,
            sanctionsList: "FATF High-Risk Jurisdictions",
            country: "France",
            screenedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
            screenedBy: "KYC Team",
            notes: "Awaiting additional documentation",
          },
          {
            id: 8,
            entityName: "Pacific Rim Holdings",
            entityType: "Organization",
            screeningResult: "clear" as const,
            sanctionsList: "OFAC SDN List",
            country: "Singapore",
            screenedAt: new Date(Date.now() - 86400000 * 8).toISOString(),
            screenedBy: "Compliance Officer",
          },
          {
            id: 9,
            entityName: "Chen Wei",
            entityType: "Individual",
            screeningResult: "potential_match" as const,
            sanctionsList: "UN Security Council Consolidated List",
            country: "China",
            screenedAt: new Date(Date.now() - 86400000 * 9).toISOString(),
            screenedBy: "Risk Analyst",
            notes: "Common name - requires additional verification",
          },
          {
            id: 10,
            entityName: "Global Crypto Exchange",
            entityType: "Organization",
            screeningResult: "clear" as const,
            sanctionsList: "EU Consolidated Financial Sanctions",
            country: "Germany",
            screenedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
            screenedBy: "Automated Scanner",
          },
        ];

        res.json(seedData);
      } catch (error) {
        logger.error("Error fetching sanctions screenings:", error);
        res.status(500).json({ error: "Failed to fetch sanctions screenings" });
      }
    },
  );

  app.post(
    "/api/admin/sanctions-screenings/run",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { sanctionsScreeningService } = await import("../services/sanctionsScreeningService");
        const user = req.user!;
        const orgProfileId = user?.orgProfileId || "1";
        const { entityName, entityType } = req.body;

        if (!entityName || !entityType) {
          return res.status(400).json({ error: "entityName and entityType are required" });
        }

        let result;
        if (entityType === "wallet_address") {
          result = await sanctionsScreeningService.screenWalletAddress(entityName, orgProfileId);
        } else {
          result = await sanctionsScreeningService.screenEntity(
            entityName,
            entityType === "individual" ? "individual" : "entity",
            orgProfileId,
          );
        }

        res.status(201).json({
          id: Date.now(),
          entityName: result.entityIdentifier,
          entityType:
            entityType === "wallet_address"
              ? "Wallet Address"
              : entityType === "individual"
                ? "Individual"
                : "Organization",
          screeningResult:
            result.actionTaken === "cleared"
              ? "clear"
              : result.actionTaken === "flagged" || result.actionTaken === "blocked"
                ? "match"
                : result.actionTaken === "escalated"
                  ? "potential_match"
                  : "pending",
          sanctionsList: result.sanctionsList || "OFAC SDN List",
          country: "Unknown",
          screenedAt: result.screenedAt.toISOString(),
          screenedBy: "Compliance System",
          notes: result.matchDetails,
        });
      } catch (error) {
        logger.error("Error running sanctions screening:", error);
        res.status(500).json({ error: "Failed to run sanctions screening" });
      }
    },
  );
}
