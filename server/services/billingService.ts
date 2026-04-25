import { db } from "../db";
import {
  invoices,
  invoiceLineItems,
  payments,
  billingAccounts,
  orgProfiles,
  invoiceReminders,
  Invoice,
  Payment,
  BillingAccount,
} from "@shared/schema";
import { eq, desc, and, sql, lte, isNull, inArray } from "drizzle-orm";
import { generateInvoicePDF } from "../documents/invoiceGenerator";
import { addDays, startOfMonth, endOfMonth, format } from "date-fns";
import { nanoid } from "nanoid";
import { logger } from "../logger";
import { StripeService } from "./stripe";
import { createBillingAccountForOrg } from "./billingAccountService";
import { getTenantContext } from "../lib/asyncTenantContext";

// TRADITIONAL TRACK - Standard Compliance
// Annual-only contracts. Monthly figures are for installment billing only.
const TRADITIONAL_TIER_PRICING: Record<
  string,
  { monthly: number; annual: number; name: string; paymentTerms: string }
> = {
  essentials: { monthly: 1667, annual: 20000, name: "Essentials", paymentTerms: "net_30" },
  professional: { monthly: 4500, annual: 54000, name: "Professional", paymentTerms: "net_30" },
  business: { monthly: 9000, annual: 108000, name: "Business", paymentTerms: "net_30" },
  enterprise: { monthly: 18000, annual: 216000, name: "Enterprise", paymentTerms: "net_30" },
  // Legacy/internal tiers — kept for existing contracts
  diy: { monthly: 799, annual: 9588, name: "DIY", paymentTerms: "net_30" },
  starter: { monthly: 1499, annual: 17988, name: "Starter (Legacy)", paymentTerms: "net_30" },
  enterprise_plus: {
    monthly: 11999,
    annual: 143988,
    name: "Enterprise Plus (Legacy)",
    paymentTerms: "net_30",
  },
  custom: { monthly: 18999, annual: 227988, name: "Custom", paymentTerms: "net_60" },
};

// BLOCKCHAIN TRACK - Crypto & Web3 Compliance
const WEB3_TIER_PRICING: Record<
  string,
  { monthly: number; annual: number; name: string; paymentTerms: string }
> = {
  protocol: { monthly: 6250, annual: 75000, name: "Protocol", paymentTerms: "net_15" },
  exchange: { monthly: 12500, annual: 150000, name: "Exchange", paymentTerms: "net_15" },
  global: { monthly: 25000, annual: 300000, name: "Global", paymentTerms: "net_15" },
  // Legacy blockchain tiers — kept for existing contracts
  web3_professional: {
    monthly: 14999,
    annual: 179988,
    name: "Web3 Professional (Legacy)",
    paymentTerms: "net_15",
  },
  web3_enterprise: {
    monthly: 39999,
    annual: 479988,
    name: "Web3 Enterprise (Legacy)",
    paymentTerms: "net_15",
  },
  web3_enterprise_plus: {
    monthly: 69999,
    annual: 839988,
    name: "Web3 Enterprise Plus (Legacy)",
    paymentTerms: "net_15",
  },
  web3_ultimate: {
    monthly: 120000,
    annual: 1440000,
    name: "Web3 Ultimate (Legacy)",
    paymentTerms: "net_15",
  },
};

// Combined pricing lookup
const TIER_PRICING: Record<
  string,
  { monthly: number; annual: number; name: string; paymentTerms?: string }
> = {
  ...TRADITIONAL_TIER_PRICING,
  ...WEB3_TIER_PRICING,
};

const PAYMENT_TERMS_DAYS: Record<string, number> = {
  due_on_receipt: 0,
  net_15: 15,
  net_30: 30,
  net_45: 45,
  net_60: 60,
};

// Tax rates by state abbreviation and country (for US states with SaaS tax)
const US_STATE_TAX_RATES: Record<string, number> = {
  // US States with SaaS tax (using standard 2-letter abbreviations)
  TX: 0.0625, // Texas
  NY: 0.08, // New York
  PA: 0.06, // Pennsylvania
  OH: 0.0575, // Ohio
  WA: 0.065, // Washington
  AZ: 0.056, // Arizona
  CT: 0.0635, // Connecticut
  HI: 0.04, // Hawaii
  NM: 0.05125, // New Mexico
  SD: 0.045, // South Dakota
  TN: 0.07, // Tennessee
  UT: 0.0485, // Utah
  WV: 0.06, // West Virginia
};

// Country tax rates (EU VAT, UK VAT, etc.)
const COUNTRY_TAX_RATES: Record<string, number> = {
  // EU countries (20% standard VAT rate approximation)
  Germany: 0.19,
  France: 0.2,
  Italy: 0.22,
  Spain: 0.21,
  Netherlands: 0.21,
  Belgium: 0.21,
  Austria: 0.2,
  Ireland: 0.23,
  Portugal: 0.23,
  Sweden: 0.25,
  Finland: 0.24,
  Denmark: 0.25,
  Poland: 0.23,
  "Czech Republic": 0.21,
  Greece: 0.24,
  Romania: 0.19,
  Hungary: 0.27,
  Luxembourg: 0.17,
  Estonia: 0.22,
  Latvia: 0.21,
  Lithuania: 0.21,
  Slovenia: 0.22,
  Slovakia: 0.2,
  Croatia: 0.25,
  Bulgaria: 0.2,
  Cyprus: 0.19,
  Malta: 0.18,
  // Non-EU European
  "United Kingdom": 0.2,
  Switzerland: 0.081,
  Norway: 0.25,
  // Other countries (no tax for B2B SaaS by default)
  "United States": 0, // US tax handled by state rates
  Canada: 0, // GST/HST handled differently
  Australia: 0.1, // GST
  Singapore: 0.09, // GST
  Japan: 0.1, // Consumption tax
};

// STRIPE TAX INTEGRATION (Phase 7)
// Automatically calculate tax via Stripe Tax API for Sovereign Enclave customers
async function calculateStripeTax(
  amount: number,
  currency: string,
  location: string | null | undefined,
  taxExempt: boolean | null | undefined,
): Promise<number> {
  if (taxExempt) return 0;
  if (!location || location === "NONE") return 0;

  try {
    const calculation = await StripeService.calculateTax({
      amount: Math.round(amount * 100), // Stripe expects cents
      currency: currency.toLowerCase(),
      location: location as any,
    });

    // Stripe Tax returns amount in cents
    return (calculation as any).tax_amount / 100;
  } catch (error: any) {
    logger.error("[Billing] Stripe Tax calculation failed, falling back to manual rates", {
      error: error.message,
    });
    return -1; // Indicator to use fallback
  }
}

function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const randomPart = nanoid(8).toUpperCase();
  return `INV-${year}-${randomPart}`;
}

function generateReceiptNumber(): string {
  const year = new Date().getFullYear();
  const randomPart = nanoid(6).toUpperCase();
  return `RCP-${year}-${randomPart}`;
}

export async function createSubscriptionInvoice(
  orgProfileId?: string,
  options?: {
    periodStart?: Date;
    periodEnd?: Date;
    additionalLineItems?: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      lineType?: "subscription" | "overage" | "one_time" | "adjustment" | "discount";
    }>;
  },
): Promise<{ invoice: Invoice; lineItems: any[] }> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, resolvedOrgId));

  if (!org) {
    throw new Error("Organization not found");
  }

  const [billingAccount] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

  if (!billingAccount) {
    throw new Error("Billing account not found. Please set up billing first.");
  }

  const tier = org.subscriptionTier || "essentials";
  const pricing = TIER_PRICING[tier] || TIER_PRICING.essentials;
  const isAnnual = billingAccount.billingCycleFrequency === "annual";
  const basePrice = isAnnual ? pricing.annual : pricing.monthly;

  const now = new Date();
  const periodStart = options?.periodStart || startOfMonth(now);
  const periodEnd = options?.periodEnd || endOfMonth(now);

  const paymentTermDays = PAYMENT_TERMS_DAYS[billingAccount.paymentTerms || "net_30"] || 30;
  const dueDate = addDays(now, paymentTermDays);

  type LineItemData = {
    lineType: "subscription" | "overage" | "one_time" | "adjustment" | "discount";
    description: string;
    quantity: string;
    unitPrice: string;
    amount: string;
  };

  const lineItemsToCreate: LineItemData[] = [];

  if (basePrice > 0) {
    lineItemsToCreate.push({
      lineType: "subscription",
      description: `${pricing.name} Plan - ${isAnnual ? "Annual" : "Monthly"} Subscription (${format(periodStart, "MMM d")} - ${format(periodEnd, "MMM d, yyyy")})`,
      quantity: "1",
      unitPrice: basePrice.toFixed(2),
      amount: basePrice.toFixed(2),
    });
  }

  if (options?.additionalLineItems) {
    for (const item of options.additionalLineItems) {
      const amount = item.quantity * item.unitPrice;
      lineItemsToCreate.push({
        lineType: item.lineType || "one_time",
        description: item.description,
        quantity: item.quantity.toString(),
        unitPrice: item.unitPrice.toFixed(2),
        amount: amount.toFixed(2),
      });
    }
  }

  const subtotal = lineItemsToCreate.reduce((sum, item) => sum + parseFloat(item.amount), 0);

  // Modernized Tax Calculation (Phase 7): Use Stripe Tax for Enclave/Sovereign customers
  let taxAmount = 0;
  if (billingAccount.enclaveLocation && billingAccount.enclaveLocation !== "NONE") {
    const stripeTax = await calculateStripeTax(
      subtotal,
      "usd",
      billingAccount.enclaveLocation,
      billingAccount.taxExempt,
    );

    if (stripeTax !== -1) {
      taxAmount = stripeTax;
      logger.info(
        `[Billing] Stripe Tax calculated: $${taxAmount.toFixed(2)} for ${billingAccount.enclaveLocation}`,
      );
    } else {
      // Fallback to manual if Stripe fails
      const taxRate = getTaxRate(
        billingAccount.billingState,
        billingAccount.billingCountry,
        billingAccount.taxExempt,
      );
      taxAmount = subtotal * taxRate;
    }
  } else {
    const taxRate = getTaxRate(
      billingAccount.billingState,
      billingAccount.billingCountry,
      billingAccount.taxExempt,
    );
    taxAmount = subtotal * taxRate;
  }

  const total = subtotal + taxAmount;

  const [invoice] = await db
    .insert(invoices)
    .values({
      billingAccountId: billingAccount.id,
      orgProfileId: resolvedOrgId,
      invoiceNumber: generateInvoiceNumber(),
      status: "draft",
      issueDate: now,
      dueDate,
      periodStart,
      periodEnd,
      subtotal: subtotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      totalAmount: total.toFixed(2),
      amountDue: total.toFixed(2),
      amountPaid: "0.00",
      paymentTerms: billingAccount.paymentTerms,
      subscriptionTier: tier as any,
    })
    .returning();

  const createdLineItems = [];
  for (let i = 0; i < lineItemsToCreate.length; i++) {
    const [lineItem] = await db
      .insert(invoiceLineItems)
      .values({
        ...lineItemsToCreate[i],
        invoiceId: invoice.id,
        sortOrder: i,
      })
      .returning();
    createdLineItems.push(lineItem);
  }

  logger.info(
    `[Billing] Created invoice ${invoice.invoiceNumber} for org ${resolvedOrgId} - Total: $${total.toFixed(2)}`,
  );

  return { invoice, lineItems: createdLineItems };
}

export async function finalizeInvoice(invoiceId: string): Promise<Invoice> {
  const [updated] = await db
    .update(invoices)
    .set({
      status: "pending",
      sentAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoiceId))
    .returning();

  await scheduleInvoiceReminders(invoiceId);

  logger.info(`[Billing] Finalized invoice ${updated.invoiceNumber}`);
  return updated;
}

async function scheduleInvoiceReminders(invoiceId: string): Promise<void> {
  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));

  if (!invoice || !invoice.dueDate) return;

  const reminders = [
    { type: "upcoming", days: -7 },
    { type: "due_date", days: 0 },
    { type: "overdue_7", days: 7 },
    { type: "overdue_14", days: 14 },
    { type: "overdue_30", days: 30 },
  ];

  for (const reminder of reminders) {
    const scheduledFor = addDays(invoice.dueDate, reminder.days);
    if (scheduledFor > new Date()) {
      await db.insert(invoiceReminders).values({
        invoiceId,
        scheduledFor,
        reminderType: reminder.type,
      });
    }
  }
}

export async function recordPayment(
  invoiceId: string,
  paymentData: {
    amount: number;
    paymentMethod: "ach" | "wire" | "check" | "card";
    transactionId?: string;
    achTraceNumber?: string;
    notes?: string;
    processedAt?: Date;
  },
): Promise<{ payment: Payment; invoice: Invoice }> {
  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));

  if (!invoice) {
    throw new Error("Invoice not found");
  }

  const [payment] = await db
    .insert(payments)
    .values({
      invoiceId,
      billingAccountId: invoice.billingAccountId,
      amount: paymentData.amount.toFixed(2),
      paymentMethod: paymentData.paymentMethod,
      status: "completed",
      transactionId: paymentData.transactionId,
      achTraceNumber: paymentData.achTraceNumber,
      notes: paymentData.notes,
      processedAt: paymentData.processedAt || new Date(),
      settledAt: new Date(),
      receiptNumber: generateReceiptNumber(),
    })
    .returning();

  const currentPaid = parseFloat(invoice.amountPaid || "0");
  const newPaid = currentPaid + paymentData.amount;
  const totalAmount = parseFloat(invoice.totalAmount || "0");
  const newAmountDue = Math.max(0, totalAmount - newPaid);

  let newStatus:
    | "draft"
    | "pending"
    | "paid"
    | "partially_paid"
    | "overdue"
    | "cancelled"
    | "refunded" = invoice.status as any;
  if (newAmountDue <= 0) {
    newStatus = "paid";
  } else if (newPaid > 0) {
    newStatus = "partially_paid";
  }

  const [updatedInvoice] = await db
    .update(invoices)
    .set({
      amountPaid: newPaid.toFixed(2),
      amountDue: newAmountDue.toFixed(2),
      status: newStatus,
      paidDate: newStatus === "paid" ? new Date() : invoice.paidDate,
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoiceId))
    .returning();

  if (newStatus === "paid") {
    await db
      .update(invoiceReminders)
      .set({ cancelled: true })
      .where(and(eq(invoiceReminders.invoiceId, invoiceId), isNull(invoiceReminders.sentAt)));
  }

  logger.info(
    `[Billing] Recorded payment ${payment.receiptNumber} of $${paymentData.amount.toFixed(2)} for invoice ${invoice.invoiceNumber}`,
  );

  return { payment, invoice: updatedInvoice };
}

export async function getInvoicesForOrg(
  orgProfileId?: string,
  options?: {
    status?: string;
    limit?: number;
    offset?: number;
    page?: number;
  },
): Promise<{
  data: Invoice[];
  pagination: {
    totalCount: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const allInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.orgProfileId, resolvedOrgId))
    .orderBy(desc(invoices.issueDate));

  let filtered = allInvoices;
  if (options?.status) {
    filtered = allInvoices.filter((inv) => inv.status === options.status);
  }

  const limit = Math.min(100, Math.max(1, options?.limit || 50));
  const page = Math.max(1, options?.page || 1);
  const offset = options?.offset ?? (page - 1) * limit;
  const paginatedInvoices = filtered.slice(offset, offset + limit);
  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / limit);

  return {
    data: paginatedInvoices,
    pagination: {
      totalCount,
      currentPage: page,
      pageSize: limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getInvoiceWithDetails(invoiceId: string): Promise<{
  invoice: Invoice;
  lineItems: any[];
  payments: Payment[];
  billingAccount: BillingAccount;
  organizationName: string;
} | null> {
  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));

  if (!invoice) return null;

  const lineItems = await db
    .select()
    .from(invoiceLineItems)
    .where(eq(invoiceLineItems.invoiceId, invoiceId))
    .orderBy(invoiceLineItems.sortOrder);

  const invoicePayments = await db
    .select()
    .from(payments)
    .where(eq(payments.invoiceId, invoiceId))
    .orderBy(desc(payments.processedAt));

  const [billingAccount] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.id, invoice.billingAccountId));

  const [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, invoice.orgProfileId));

  return {
    invoice,
    lineItems,
    payments: invoicePayments,
    billingAccount,
    organizationName: org?.name || "Unknown Organization",
  };
}

export async function generateInvoicePDFForDownload(invoiceId: string): Promise<Buffer> {
  const details = await getInvoiceWithDetails(invoiceId);
  if (!details) {
    throw new Error("Invoice not found");
  }

  return generateInvoicePDF({
    invoice: details.invoice,
    lineItems: details.lineItems,
    billingAccount: details.billingAccount,
    organizationName: details.organizationName,
  });
}

export async function getPaymentHistory(
  orgProfileId?: string,
  options?: { limit?: number; offset?: number; page?: number },
): Promise<{
  data: Payment[];
  pagination: {
    totalCount: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [billingAccount] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

  if (!billingAccount) {
    return {
      data: [],
      pagination: {
        totalCount: 0,
        currentPage: 1,
        pageSize: 50,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }

  const allPayments = await db
    .select()
    .from(payments)
    .where(eq(payments.billingAccountId, billingAccount.id))
    .orderBy(desc(payments.processedAt));

  const limit = Math.min(100, Math.max(1, options?.limit || 50));
  const page = Math.max(1, options?.page || 1);
  const offset = options?.offset ?? (page - 1) * limit;
  const paginatedPayments = allPayments.slice(offset, offset + limit);
  const totalCount = allPayments.length;
  const totalPages = Math.ceil(totalCount / limit);

  return {
    data: paginatedPayments,
    pagination: {
      totalCount,
      currentPage: page,
      pageSize: limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getBillingAccountSummary(orgProfileId?: string): Promise<{
  account: BillingAccount | null;
  outstandingBalance: number;
  totalPaid: number;
  invoiceCount: number;
  overdueCount: number;
}> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [account] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

  if (!account) {
    return {
      account: null,
      outstandingBalance: 0,
      totalPaid: 0,
      invoiceCount: 0,
      overdueCount: 0,
    };
  }

  const orgInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.orgProfileId, resolvedOrgId));

  const outstandingBalance = orgInvoices
    .filter((inv) => inv.status !== "paid" && inv.status !== "cancelled")
    .reduce((sum, inv) => sum + parseFloat(inv.amountDue || "0"), 0);

  const totalPaid = orgInvoices.reduce((sum, inv) => sum + parseFloat(inv.amountPaid || "0"), 0);

  const overdueCount = orgInvoices.filter((inv) => inv.status === "overdue").length;

  return {
    account,
    outstandingBalance,
    totalPaid,
    invoiceCount: orgInvoices.length,
    overdueCount,
  };
}

export async function voidInvoice(invoiceId: string, reason?: string): Promise<Invoice> {
  const [updated] = await db
    .update(invoices)
    .set({
      status: "cancelled",
      notes: reason ? `Voided: ${reason}` : "Voided",
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoiceId))
    .returning();

  await db
    .update(invoiceReminders)
    .set({ cancelled: true })
    .where(eq(invoiceReminders.invoiceId, invoiceId));

  logger.info(`[Billing] Voided invoice ${updated.invoiceNumber}`);
  return updated;
}

export async function getAllInvoicesAdmin(options?: {
  status?: string;
  limit?: number;
  offset?: number;
  page?: number;
}): Promise<{
  data: any[];
  pagination: {
    totalCount: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}> {
  let allInvoices = await db
    .select({
      invoice: invoices,
      orgName: orgProfiles.name,
      billingName: billingAccounts.billingName,
    })
    .from(invoices)
    .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
    .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
    .orderBy(desc(invoices.issueDate));

  if (options?.status) {
    allInvoices = allInvoices.filter((row) => row.invoice.status === options.status);
  }

  const limit = Math.min(100, Math.max(1, options?.limit || 50));
  const page = Math.max(1, options?.page || 1);
  const offset = options?.offset ?? (page - 1) * limit;
  const paginatedInvoices = allInvoices.slice(offset, offset + limit);
  const totalCount = allInvoices.length;
  const totalPages = Math.ceil(totalCount / limit);

  return {
    data: paginatedInvoices.map((row) => ({
      ...row.invoice,
      organizationName: row.orgName || row.billingName || "Unknown",
    })),
    pagination: {
      totalCount,
      currentPage: page,
      pageSize: limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function checkOverdueInvoices(): Promise<number> {
  const now = new Date();

  const result = await db
    .update(invoices)
    .set({
      status: "overdue",
      updatedAt: now,
    })
    .where(and(inArray(invoices.status, ["pending", "partially_paid"]), lte(invoices.dueDate, now)))
    .returning();

  if (result.length > 0) {
    logger.info(`[Billing] Marked ${result.length} invoices as overdue`);
  }

  return result.length;
}

export async function processPaymentReminders(): Promise<{
  processed: number;
  upcoming: number;
  dueToday: number;
  overdue: number;
}> {
  const now = new Date();

  const pendingReminders = await db
    .select({
      reminder: invoiceReminders,
      invoice: invoices,
      account: billingAccounts,
    })
    .from(invoiceReminders)
    .innerJoin(invoices, eq(invoiceReminders.invoiceId, invoices.id))
    .innerJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
    .where(
      and(
        isNull(invoiceReminders.sentAt),
        eq(invoiceReminders.cancelled, false),
        lte(invoiceReminders.scheduledFor, now),
        inArray(invoices.status, ["pending", "partially_paid", "overdue"]),
      ),
    );

  const results = {
    processed: 0,
    upcoming: 0,
    dueToday: 0,
    overdue: 0,
  };

  for (const { reminder, invoice, account } of pendingReminders) {
    const reminderDetails = {
      type: reminder.reminderType,
      invoiceNumber: invoice.invoiceNumber,
      amountDue: invoice.amountDue,
      dueDate: invoice.dueDate,
      billingEmail: account.billingEmail,
      billingName: account.billingName,
    };

    switch (reminder.reminderType) {
      case "upcoming":
        results.upcoming++;
        logger.info(
          `[Billing] Upcoming payment reminder: Invoice ${invoice.invoiceNumber} due ${format(invoice.dueDate!, "MMM d, yyyy")} - Amount: $${invoice.amountDue}`,
        );
        break;
      case "due_date":
        results.dueToday++;
        logger.info(
          `[Billing] Payment due today: Invoice ${invoice.invoiceNumber} - Amount: $${invoice.amountDue} - Email: ${account.billingEmail}`,
        );
        break;
      case "overdue_7":
      case "overdue_14":
      case "overdue_30":
        results.overdue++;
        logger.info(
          `[Billing] Overdue reminder (${reminder.reminderType}): Invoice ${invoice.invoiceNumber} - Amount: $${invoice.amountDue}`,
        );
        break;
    }

    await db
      .update(invoiceReminders)
      .set({ sentAt: now })
      .where(eq(invoiceReminders.id, reminder.id));

    results.processed++;
  }

  if (results.processed > 0) {
    logger.info(
      `[Billing] Processed ${results.processed} payment reminders: ${results.upcoming} upcoming, ${results.dueToday} due today, ${results.overdue} overdue`,
    );
  }

  return results;
}

export async function runBillingAutomation(): Promise<void> {
  logger.info("[Billing] Running billing automation cycle...");

  // Verify Stripe Tax is active for jurisdiction-based invoice calculation
  try {
    const isTaxActive = await StripeService.confirmTaxActivation();
    if (!isTaxActive) {
      logger.warn(
        "[Billing] WARNING: Stripe Tax is not active — automated global compliance tax may be degraded.",
      );
    }
  } catch (err) {
    logger.debug("[Billing] Stripe Tax check skipped during automation.");
  }

  let overdueCount = 0;
  let reminders = { processed: 0 };

  try {
    overdueCount = await checkOverdueInvoices();
  } catch (error) {
    logger.error(
      "[Billing] Error checking overdue invoices (non-critical):",
      (error as Error).message,
    );
  }

  try {
    reminders = await processPaymentReminders();
  } catch (error) {
    const errMsg = (error as Error).message || String(error) || "unknown error";
    logger.debug(`[Billing] Payment reminders skipped (non-critical): ${errMsg}`);
  }

  logger.info(
    `[Billing] Automation complete: ${overdueCount} invoices marked overdue, ${reminders.processed} reminders processed`,
  );
}

export async function getAllBillingAccountsAdmin(): Promise<any[]> {
  const accounts = await db
    .select({
      account: billingAccounts,
      orgName: orgProfiles.name,
    })
    .from(billingAccounts)
    .leftJoin(orgProfiles, eq(billingAccounts.orgProfileId, orgProfiles.id));

  return accounts.map((row) => ({
    id: row.account.id,
    orgProfileId: row.account.orgProfileId,
    billingName: row.account.billingName,
    billingEmail: row.account.billingEmail,
    billingCycle: row.account.billingCycleFrequency,
    status: row.account.status,
    balance: row.account.balance,
    paymentTerms: row.account.paymentTerms,
    lastPaymentDate: row.account.lastPaymentDate,
    createdAt: row.account.createdAt,
    orgName: row.orgName || row.account.billingName || "Unknown",
  }));
}

export async function getBillingOverviewAdmin(): Promise<{
  totalOutstanding: number;
  totalPaid: number;
  pendingInvoices: number;
  overdueInvoices: number;
  monthlyRevenue: number;
  activeAccounts: number;
}> {
  const allInvoices = await db.select().from(invoices);
  const allPayments = await db.select().from(payments);
  const allAccounts = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.status, "active"));

  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const pendingInvoices = allInvoices.filter(
    (i) => i.status === "pending" || i.status === "partially_paid",
  );
  const overdueInvoices = allInvoices.filter((i) => i.status === "overdue");
  const paidThisMonth = allPayments.filter((p) => {
    const processedDate = p.processedAt
      ? new Date(p.processedAt)
      : p.createdAt
        ? new Date(p.createdAt)
        : new Date();
    return processedDate >= firstOfMonth;
  });

  const totalOutstanding =
    pendingInvoices.reduce((sum, inv) => sum + parseFloat(inv.amountDue || "0"), 0) +
    overdueInvoices.reduce((sum, inv) => sum + parseFloat(inv.amountDue || "0"), 0);
  const totalPaid = allPayments.reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0);
  const monthlyRevenue = paidThisMonth.reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0);

  return {
    totalOutstanding,
    totalPaid,
    pendingInvoices: pendingInvoices.length,
    overdueInvoices: overdueInvoices.length,
    monthlyRevenue,
    activeAccounts: allAccounts.length,
  };
}

export async function getAllPaymentsAdmin(): Promise<any[]> {
  const allPayments = await db
    .select({
      payment: payments,
      invoice: invoices,
      orgName: orgProfiles.name,
    })
    .from(payments)
    .leftJoin(invoices, eq(payments.invoiceId, invoices.id))
    .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
    .orderBy(desc(payments.createdAt));

  return allPayments.map((row) => ({
    ...row.payment,
    invoiceNumber: row.invoice?.invoiceNumber,
    orgName: row.orgName || "Unknown",
  }));
}

export async function convertTrialToPaid(
  orgProfileId?: string,
  selectedTier: string,
  billingCycleFrequency: "monthly" | "annual",
  paymentMethod: "ach" | "wire" | "check" | "card",
  billingDetails?: {
    billingName?: string;
    billingEmail?: string;
    billingAddress?: string;
    billingCity?: string;
    billingState?: string;
    billingCountry?: string;
    billingPostalCode?: string;
    taxExempt?: boolean;
  },
): Promise<{ success: boolean; billingAccount: any; firstInvoice: Invoice }> {
  // Validate tier
  const tier = selectedTier || "essentials";
  const pricing = TIER_PRICING[tier] || TIER_PRICING.essentials;

  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Create or update billing account
  const [billingAccount] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

  let account: BillingAccount;

  if (billingAccount) {
    // Update existing billing account
    const [updated] = await db
      .update(billingAccounts)
      .set({
        status: "active",
        billingCycleFrequency,
        billingName: billingDetails?.billingName || billingAccount.billingName,
        billingEmail: billingDetails?.billingEmail || billingAccount.billingEmail,
        billingAddress: billingDetails?.billingAddress || billingAccount.billingAddress,
        billingCity: billingDetails?.billingCity || billingAccount.billingCity,
        billingState: billingDetails?.billingState || billingAccount.billingState,
        billingCountry: billingDetails?.billingCountry || billingAccount.billingCountry,
        billingPostalCode: billingDetails?.billingPostalCode || billingAccount.billingPostalCode,
        taxExempt: billingDetails?.taxExempt ?? billingAccount.taxExempt,
        updatedAt: new Date(),
      })
      .where(eq(billingAccounts.id, billingAccount.id))
      .returning();
    account = updated;
  } else {
    // Create new billing account
    const [created] = await db
      .insert(billingAccounts)
      .values({
        orgProfileId: resolvedOrgId,
        billingName: billingDetails?.billingName,
        billingEmail: billingDetails?.billingEmail,
        billingAddress: billingDetails?.billingAddress,
        billingCity: billingDetails?.billingCity,
        billingState: billingDetails?.billingState,
        billingCountry: billingDetails?.billingCountry,
        billingPostalCode: billingDetails?.billingPostalCode,
        taxExempt: billingDetails?.taxExempt,
        billingCycleFrequency,
        status: "active",
        balance: "0.00",
        paymentTerms: pricing.paymentTerms || "net_30",
      })
      .returning();
    account = created;
  }

  // Update org profile to paid tier
  await db
    .update(orgProfiles)
    .set({
      subscriptionTier: tier as any,
      trialEndsAt: null,
      updatedAt: new Date(),
    })
    .where(eq(orgProfiles.id, resolvedOrgId));

  // ── Stripe: ensure customer record + create subscription ──────────────────
  try {
    const [org] = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, resolvedOrgId))
      .limit(1);
    const customerId = await StripeService.ensureCustomer({
      orgProfileId: resolvedOrgId,
      email: billingDetails?.billingEmail || account.billingEmail || "",
      name: billingDetails?.billingName || account.billingName || org?.name || resolvedOrgId,
      address: {
        line1: billingDetails?.billingAddress || account.billingAddress || undefined,
        city: billingDetails?.billingCity || account.billingCity || undefined,
        state: billingDetails?.billingState || account.billingState || undefined,
        postal_code: billingDetails?.billingPostalCode || account.billingZip || undefined,
        country: billingDetails?.billingCountry || account.billingCountry || "US",
      },
    });

    const stripeResult = await StripeService.createSubscription({
      customerId,
      tier,
      billingCycle: billingCycleFrequency,
      orgProfileId: resolvedOrgId,
      enclaveLocation: account.enclaveLocation || undefined,
    });

    logger.info(
      `[Billing] Stripe subscription created for org ${resolvedOrgId}: ${stripeResult.subscriptionId}`,
    );
  } catch (stripeErr: any) {
    // Stripe subscription creation is non-fatal: local invoice flow continues
    logger.error(`[Billing] Stripe subscription creation failed (non-fatal): ${stripeErr.message}`);
  }

  // Generate first local invoice (kept for audit trail and portal display)
  const { invoice } = await createSubscriptionInvoice(resolvedOrgId);
  await finalizeInvoice(invoice.id);

  logger.info(
    `[Billing] Trial converted to paid: org ${resolvedOrgId}, tier ${tier}, invoice ${invoice.invoiceNumber}`,
  );

  return {
    success: true,
    billingAccount: account,
    firstInvoice: invoice,
  };
}

export async function processRefund(
  paymentId: string,
  amount: number,
  reason: string,
  refundMethod?: "original" | "ach" | "check",
): Promise<{ success: boolean; refund: any; invoice: Invoice }> {
  const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId));

  if (!payment) {
    throw new Error("Payment not found");
  }

  const paymentAmount = parseFloat(payment.amount || "0");
  if (amount > paymentAmount) {
    throw new Error(`Refund amount ($${amount}) exceeds payment amount ($${paymentAmount})`);
  }

  // Create refund record (using negative payment)
  const [refund] = await db
    .insert(payments)
    .values({
      invoiceId: payment.invoiceId,
      billingAccountId: payment.billingAccountId,
      amount: (-amount).toFixed(2),
      paymentMethod: refundMethod || payment.paymentMethod,
      status: "completed",
      notes: `Refund: ${reason}`,
      processedAt: new Date(),
      settledAt: new Date(),
      receiptNumber: generateReceiptNumber(),
    })
    .returning();

  // Update invoice amounts
  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, payment.invoiceId));

  if (invoice) {
    const currentPaid = parseFloat(invoice.amountPaid || "0");
    const newPaid = currentPaid - amount;
    const totalAmount = parseFloat(invoice.totalAmount || "0");
    const newAmountDue = totalAmount - newPaid;

    const newStatus:
      | "draft"
      | "pending"
      | "paid"
      | "partially_paid"
      | "overdue"
      | "cancelled"
      | "refunded" = newPaid <= 0 ? "refunded" : newPaid < totalAmount ? "partially_paid" : "paid";

    const [updatedInvoice] = await db
      .update(invoices)
      .set({
        amountPaid: newPaid.toFixed(2),
        amountDue: newAmountDue.toFixed(2),
        status: newStatus,
        updatedAt: new Date(),
      })
      .where(eq(invoices.id, invoice.id))
      .returning();

    logger.info(
      `[Billing] Refund processed: $${amount.toFixed(2)} for payment ${payment.receiptNumber}, invoice ${invoice.invoiceNumber}`,
    );

    return { success: true, refund, invoice: updatedInvoice };
  }

  return { success: true, refund, invoice };
}

export async function cancelSubscription(
  orgProfileId?: string,
  reason: string,
  effectiveDate?: Date,
  issueRefund?: boolean,
): Promise<{ success: boolean; message: string }> {
  const effective = effectiveDate || new Date();

  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  // Update billing account to cancelled
  await db
    .update(billingAccounts)
    .set({
      status: "suspended",
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

  // Update org profile
  await db
    .update(orgProfiles)
    .set({
      subscriptionTier: null,
      updatedAt: new Date(),
    })
    .where(eq(orgProfiles.id, resolvedOrgId));

  // Cancel all pending invoices
  await db
    .update(invoices)
    .set({
      status: "cancelled",
      notes: `Subscription cancelled: ${reason}`,
      updatedAt: new Date(),
    })
    .where(
      and(eq(invoices.orgProfileId, resolvedOrgId), inArray(invoices.status, ["draft", "pending"])),
    );

  // Cancel Stripe subscription if one exists
  try {
    const [account] = await db
      .select({ stripeSubscriptionId: billingAccounts.stripeSubscriptionId })
      .from(billingAccounts)
      .where(eq(billingAccounts.orgProfileId, resolvedOrgId))
      .limit(1);

    if (account?.stripeSubscriptionId) {
      await StripeService.cancelSubscription(account.stripeSubscriptionId, !effectiveDate);
      logger.info(`[Billing] Stripe subscription cancelled: ${account.stripeSubscriptionId}`);
    }
  } catch (stripeErr: any) {
    logger.error(`[Billing] Stripe cancellation failed (non-fatal): ${stripeErr.message}`);
  }

  logger.info(`[Billing] Subscription cancelled: org ${resolvedOrgId}, reason: ${reason}`);

  return {
    success: true,
    message: `Subscription cancelled effective ${effective.toISOString()}. ${issueRefund ? "Refund will be processed separately." : ""}`,
  };
}

export async function calculateProration(
  orgProfileId?: string,
  oldTier: string,
  newTier: string,
  changeDate: Date,
): Promise<{
  creditAmount: number;
  chargeAmount: number;
  netAmount: number;
  daysRemaining: number;
  description: string;
}> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const [billingAccount] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

  if (!billingAccount) {
    throw new Error("Billing account not found");
  }

  const isAnnual = billingAccount.billingCycleFrequency === "annual";
  const oldPricing = TIER_PRICING[oldTier];
  const newPricing = TIER_PRICING[newTier];

  if (!oldPricing || !newPricing) {
    throw new Error("Invalid tier for proration calculation");
  }

  const oldPrice = isAnnual ? oldPricing.annual : oldPricing.monthly;
  const newPrice = isAnnual ? newPricing.annual : newPricing.monthly;

  // Calculate days in billing cycle and days remaining
  const now = changeDate;
  const periodStart = startOfMonth(now);
  const periodEnd = endOfMonth(now);
  const daysInCycle = Math.ceil(
    (periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24),
  );
  const daysElapsed = Math.ceil((now.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = daysInCycle - daysElapsed;

  // Calculate prorated amounts
  const dailyOldRate = oldPrice / daysInCycle;
  const dailyNewRate = newPrice / daysInCycle;

  const creditAmount = dailyOldRate * daysRemaining; // Credit for unused portion of old tier
  const chargeAmount = dailyNewRate * daysRemaining; // Charge for new tier for remaining days
  const netAmount = chargeAmount - creditAmount;

  const description =
    netAmount >= 0
      ? `Upgrade from ${oldPricing.name} to ${newPricing.name}: Credit $${creditAmount.toFixed(2)}, Charge $${chargeAmount.toFixed(2)}`
      : `Downgrade from ${oldPricing.name} to ${newPricing.name}: Credit $${creditAmount.toFixed(2)}, Refund $${Math.abs(netAmount).toFixed(2)}`;

  return {
    creditAmount,
    chargeAmount,
    netAmount,
    daysRemaining,
    description,
  };
}

export async function applyProrationToInvoice(
  orgProfileId?: string,
  oldTier: string,
  newTier: string,
): Promise<{ invoice: Invoice; prorationApplied: boolean }> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

  const proration = await calculateProration(resolvedOrgId, oldTier, newTier, new Date());

  // Create invoice with proration line items
  const additionalLineItems = [
    {
      description: `Proration credit: Unused ${oldTier} subscription (${proration.daysRemaining} days)`,
      quantity: 1,
      unitPrice: -proration.creditAmount,
      lineType: "adjustment" as const,
    },
    {
      description: `Proration charge: ${newTier} subscription (${proration.daysRemaining} days)`,
      quantity: 1,
      unitPrice: proration.chargeAmount,
      lineType: "adjustment" as const,
    },
  ];

  const { invoice } = await createSubscriptionInvoice(resolvedOrgId, {
    additionalLineItems,
  });

  // Update Stripe subscription to the new tier
  try {
    const [account] = await db
      .select({
        stripeSubscriptionId: billingAccounts.stripeSubscriptionId,
        billingCycleFrequency: billingAccounts.billingCycleFrequency,
      })
      .from(billingAccounts)
      .where(eq(billingAccounts.orgProfileId, resolvedOrgId))
      .limit(1);

    if (account?.stripeSubscriptionId) {
      const cycle = account.billingCycleFrequency === "annual" ? "annual" : "monthly";
      await StripeService.updateSubscriptionTier(account.stripeSubscriptionId, newTier, cycle);
      logger.info(`[Billing] Stripe subscription updated to tier ${newTier}`);
    }
  } catch (stripeErr: any) {
    logger.error(`[Billing] Stripe tier update failed (non-fatal): ${stripeErr.message}`);
  }

  logger.info(
    `[Billing] Proration applied: ${proration.description}, net: $${proration.netAmount.toFixed(2)}`,
  );

  return { invoice, prorationApplied: true };
}

export async function calculateSeatOverages(orgProfileId: string): Promise<{
  specialistOverages: number;
  datastewardOverages: number;
  totalOverageCharge: number;
  details: Array<{ role: string; used: number; allowed: number; overage: number; charge: number }>;
}> {
  const SPECIALIST_OVERAGE_RATE = 150.0; // $150/month per additional specialist seat
  const DATASTEWARD_OVERAGE_RATE = 75.0; // $75/month per additional data steward seat

  // Get org profile to determine tier
  const [org] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, orgProfileId));

  if (!org) {
    throw new Error("Organization not found");
  }

  // Import TIER_SEAT_CONFIG from schema
  const { TIER_SEAT_CONFIG } = await import("@shared/schema");
  const tierConfig =
    TIER_SEAT_CONFIG[org.subscriptionTier as keyof typeof TIER_SEAT_CONFIG] ||
    TIER_SEAT_CONFIG.starter;

  // Count actual specialist and data steward roles in use
  const allUsers = await db
    .select()
    .from(await import("@shared/schema").then((m) => m.users))
    .where(eq((await import("@shared/schema").then((m) => m.users)).orgProfileId, orgProfileId));

  const specialistRoles = ["dpo", "privacy_manager", "security_architect", "executive_sponsor"];
  const datastewardRoles = ["data_steward"];

  const specialistsUsed = allUsers.filter((u) => specialistRoles.includes(u.role as string)).length;
  const datastewardsUsed = allUsers.filter((u) =>
    datastewardRoles.includes(u.role as string),
  ).length;

  const specialistOverages = Math.max(0, specialistsUsed - tierConfig.specialistSeats);
  const datastewardOverages = Math.max(0, datastewardsUsed - tierConfig.datastewardSeats);

  const specialistCharge = specialistOverages * SPECIALIST_OVERAGE_RATE;
  const datastewardCharge = datastewardOverages * DATASTEWARD_OVERAGE_RATE;
  const totalOverageCharge = specialistCharge + datastewardCharge;

  const details = [];

  if (specialistOverages > 0) {
    details.push({
      role: "Specialist Seats (DPO, Privacy Manager, etc.)",
      used: specialistsUsed,
      allowed: tierConfig.specialistSeats,
      overage: specialistOverages,
      charge: specialistCharge,
    });
  }

  if (datastewardOverages > 0) {
    details.push({
      role: "Data Steward Seats",
      used: datastewardsUsed,
      allowed: tierConfig.datastewardSeats,
      overage: datastewardOverages,
      charge: datastewardCharge,
    });
  }

  return {
    specialistOverages,
    datastewardOverages,
    totalOverageCharge,
    details,
  };
}

export async function addSeatOveragesToInvoice(
  orgProfileId: string,
  invoiceId?: string,
): Promise<{ invoice: Invoice; seatOveragesAdded: boolean; overage: any }> {
  const overage = await calculateSeatOverages(orgProfileId);

  if (overage.totalOverageCharge === 0) {
    logger.info(`[Billing] No seat overages for org ${orgProfileId}`);
    return {
      invoice: null as any,
      seatOveragesAdded: false,
      overage,
    };
  }

  // Add seat overage line items to invoice
  const additionalLineItems = overage.details.map((detail) => ({
    description: `${detail.role} Overage: ${detail.overage} seat(s) over limit`,
    quantity: detail.overage,
    unitPrice: detail.charge / detail.overage,
    lineType: "overage" as const,
  }));

  let invoice: Invoice;

  if (invoiceId) {
    // Add to existing invoice
    [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    // Create line items
    for (const item of additionalLineItems) {
      await db.insert(invoiceLineItems).values({
        invoiceId: invoice.id,
        lineType: item.lineType,
        description: item.description,
        quantity: item.quantity.toString(),
        unitPrice: item.unitPrice.toFixed(2),
        amount: (item.quantity * item.unitPrice).toFixed(2),
        sortOrder: 999, // Add at end
      });
    }

    // Recalculate invoice totals
    const allLineItems = await db
      .select()
      .from(invoiceLineItems)
      .where(eq(invoiceLineItems.invoiceId, invoice.id));

    const subtotal = allLineItems.reduce((sum, li) => sum + parseFloat(li.amount || "0"), 0);
    const [billingAccount] = await db
      .select()
      .from(billingAccounts)
      .where(eq(billingAccounts.id, invoice.billingAccountId));

    const taxRate = getTaxRate(
      billingAccount?.billingState,
      billingAccount?.billingCountry,
      billingAccount?.taxExempt,
    );
    const taxAmount = subtotal * taxRate;
    const total = subtotal + taxAmount;

    [invoice] = await db
      .update(invoices)
      .set({
        subtotal: subtotal.toFixed(2),
        taxAmount: taxAmount.toFixed(2),
        totalAmount: total.toFixed(2),
        amountDue: total.toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(invoices.id, invoice.id))
      .returning();
  } else {
    // Create new invoice with seat overages
    const result = await createSubscriptionInvoice(orgProfileId, {
      additionalLineItems,
    });
    invoice = result.invoice;
  }

  logger.info(
    `[Billing] Seat overages added to invoice ${invoice.invoiceNumber}: ` +
      `${overage.specialistOverages} specialist(s), ${overage.datastewardOverages} data steward(s), ` +
      `total charge: $${overage.totalOverageCharge.toFixed(2)}`,
  );

  return {
    invoice,
    seatOveragesAdded: true,
    overage,
  };
}

/**
 * Gets a billing account for an organization.
 *
 * @param orgProfileId - The organization profile ID
 * @returns The billing account or undefined if not found
 */
export async function getBillingAccount(orgProfileId: string): Promise<BillingAccount | undefined> {
  const [account] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, orgProfileId))
    .limit(1);
  return account;
}

/**
 * Updates a billing account for an organization.
 * Maintains RLS-compliance by using the orgProfileId for scoping.
 *
 * @param orgProfileId - The organization profile ID
 * @param data - The billing account data to update
 * @returns The updated billing account
 */
export async function updateBillingAccount(
  orgProfileId: string,
  data: Partial<BillingAccount>,
): Promise<BillingAccount> {
  const [existing] = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.orgProfileId, orgProfileId))
    .limit(1);

  if (!existing) {
    // If it doesn't exist, create it (idempotent)
    const { billingAccount } = await createBillingAccountForOrg(orgProfileId, "diy");
    const [updated] = await db
      .update(billingAccounts)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(billingAccounts.id, billingAccount.id))
      .returning();

    logger.info(`[Billing] Created and updated billing account for org ${orgProfileId}`);
    return updated;
  }

  const [updated] = await db
    .update(billingAccounts)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.id, existing.id))
    .returning();

  logger.info(`[Billing] Updated billing account ${updated.id} for org ${orgProfileId}`);
  return updated;
}

// ─── Admin Analytics ─────────────────────────────────────────────────────────

export async function getAgingReport(): Promise<{
  current: number;
  thirtyDays: number;
  sixtyDays: number;
  ninetyPlusDays: number;
  totalOutstanding: number;
  accountsBreakdown: Array<{
    orgId: string;
    orgName: string;
    current: number;
    thirtyDays: number;
    sixtyDays: number;
    ninetyPlusDays: number;
    total: number;
  }>;
}> {
  const now = new Date();
  const allInvoices = await db
    .select({ invoice: invoices, orgName: orgProfiles.name, orgId: orgProfiles.id })
    .from(invoices)
    .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
    .where(sql`${invoices.status} IN ('pending', 'partially_paid', 'overdue')`);

  const buckets = { current: 0, thirtyDays: 0, sixtyDays: 0, ninetyPlusDays: 0 };
  const byOrg: Record<
    string,
    {
      orgId: string;
      orgName: string;
      current: number;
      thirtyDays: number;
      sixtyDays: number;
      ninetyPlusDays: number;
    }
  > = {};

  for (const row of allInvoices) {
    const inv = row.invoice;
    const amount = parseFloat(inv.amountDue || "0");
    const dueDate = inv.dueDate ? new Date(inv.dueDate) : new Date(inv.createdAt || now);
    const daysOverdue = Math.max(
      0,
      Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)),
    );

    const orgId = row.orgId || inv.orgProfileId || "unknown";
    const orgName = row.orgName || "Unknown";
    if (!byOrg[orgId])
      byOrg[orgId] = { orgId, orgName, current: 0, thirtyDays: 0, sixtyDays: 0, ninetyPlusDays: 0 };

    if (daysOverdue === 0) {
      buckets.current += amount;
      byOrg[orgId].current += amount;
    } else if (daysOverdue <= 30) {
      buckets.thirtyDays += amount;
      byOrg[orgId].thirtyDays += amount;
    } else if (daysOverdue <= 60) {
      buckets.sixtyDays += amount;
      byOrg[orgId].sixtyDays += amount;
    } else {
      buckets.ninetyPlusDays += amount;
      byOrg[orgId].ninetyPlusDays += amount;
    }
  }

  const totalOutstanding =
    buckets.current + buckets.thirtyDays + buckets.sixtyDays + buckets.ninetyPlusDays;
  const accountsBreakdown = Object.values(byOrg)
    .map((a) => ({ ...a, total: a.current + a.thirtyDays + a.sixtyDays + a.ninetyPlusDays }))
    .filter((a) => a.total > 0)
    .sort((a, b) => b.total - a.total);

  return { ...buckets, totalOutstanding, accountsBreakdown };
}

export async function getMonthlyRevenue(): Promise<
  Array<{ month: string; revenue: number; invoiced: number }>
> {
  const allPayments = await db.select().from(payments).orderBy(desc(payments.createdAt));
  const allInvoices = await db.select().from(invoices).orderBy(desc(invoices.issueDate));

  const monthMap: Record<string, { revenue: number; invoiced: number }> = {};
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = format(d, "MMM yyyy");
    monthMap[key] = { revenue: 0, invoiced: 0 };
  }

  for (const p of allPayments) {
    const d = p.processedAt ? new Date(p.processedAt) : p.createdAt ? new Date(p.createdAt) : null;
    if (!d) continue;
    const key = format(d, "MMM yyyy");
    if (key in monthMap) monthMap[key].revenue += parseFloat(p.amount || "0");
  }

  for (const inv of allInvoices) {
    const d = inv.issueDate ? new Date(inv.issueDate) : null;
    if (!d) continue;
    const key = format(d, "MMM yyyy");
    if (key in monthMap) monthMap[key].invoiced += parseFloat(inv.totalAmount || "0");
  }

  return Object.entries(monthMap).map(([month, vals]) => ({ month, ...vals }));
}

export async function getPaymentMethodBreakdown(): Promise<
  Array<{ method: string; count: number; total: number }>
> {
  const allPayments = await db.select().from(payments);
  const methodMap: Record<string, { count: number; total: number }> = {};
  for (const p of allPayments) {
    const method = p.paymentMethod || "unknown";
    if (!methodMap[method]) methodMap[method] = { count: 0, total: 0 };
    methodMap[method].count += 1;
    methodMap[method].total += parseFloat(p.amount || "0");
  }
  return Object.entries(methodMap).map(([method, vals]) => ({ method, ...vals }));
}

export async function updateBillingAccountAdmin(
  accountId: string,
  data: { paymentTerms?: string; billingCycle?: string; status?: string },
): Promise<any> {
  const updateData: Record<string, any> = { updatedAt: new Date() };
  if (data.paymentTerms) updateData.paymentTerms = data.paymentTerms;
  if (data.billingCycle) updateData.billingCycleFrequency = data.billingCycle;
  if (data.status) updateData.status = data.status;

  const [updated] = await db
    .update(billingAccounts)
    .set(updateData)
    .where(eq(billingAccounts.id, accountId))
    .returning();

  if (!updated) throw new Error("Billing account not found");
  logger.info(`[Billing Admin] Updated account ${accountId}`);
  return updated;
}

export async function batchSendInvoices(
  invoiceIds: string[],
): Promise<{ success: string[]; failed: string[] }> {
  const success: string[] = [];
  const failed: string[] = [];
  for (const id of invoiceIds) {
    try {
      await finalizeInvoice(id);
      success.push(id);
    } catch {
      failed.push(id);
    }
  }
  return { success, failed };
}

export async function batchMarkInvoicesPaid(
  invoiceIds: string[],
): Promise<{ success: string[]; failed: string[] }> {
  const success: string[] = [];
  const failed: string[] = [];
  const now = new Date();
  for (const id of invoiceIds) {
    try {
      const [inv] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
      if (!inv) {
        failed.push(id);
        continue;
      }
      await db.update(invoices).set({ status: "paid", updatedAt: now }).where(eq(invoices.id, id));
      success.push(id);
    } catch {
      failed.push(id);
    }
  }
  return { success, failed };
}

export async function exportInvoicesCSV(invoiceIds: string[]): Promise<string> {
  const rows = await db
    .select({ invoice: invoices, orgName: orgProfiles.name })
    .from(invoices)
    .leftJoin(orgProfiles, eq(invoices.orgProfileId, orgProfiles.id))
    .where(inArray(invoices.id, invoiceIds));

  const header = "Invoice Number,Organization,Issue Date,Due Date,Amount,Status";
  const lines = rows.map((r) => {
    const inv = r.invoice;
    return [
      inv.invoiceNumber || "",
      (r.orgName || "").replace(/,/g, ";"),
      inv.issueDate ? format(new Date(inv.issueDate), "yyyy-MM-dd") : "",
      inv.dueDate ? format(new Date(inv.dueDate), "yyyy-MM-dd") : "",
      inv.totalAmount || "0",
      inv.status || "",
    ].join(",");
  });

  return [header, ...lines].join("\n");
}

logger.info("[BillingService] Invoice-based billing service initialized");
