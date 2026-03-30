/**
 * Billing API Routes
 *
 * Handles customer billing, invoicing, and subscription management.
 * Includes EU/UK VAT compliance with reverse charge logic.
 * Note: Payment processing is paused pending funding round completion.
 *
 * Routes:
 * - POST /api/billing/account - Create/update billing account
 * - GET /api/billing/account - Get billing account
 * - POST /api/billing/validate-vat - Validate VAT ID
 * - GET /api/billing/subscriptions - Get subscription details
 * - POST /api/billing/subscriptions/upgrade - Upgrade subscription
 * - GET /api/billing/invoices - List invoices
 * - GET /api/billing/invoices/:id - Get specific invoice
 * - GET /api/billing/invoices/:id/pdf - Download invoice PDF
 */

import { Router, type Request, type Response } from 'express';
import { db } from '../db';
import { billingAccounts, invoices, paymentTransactions, billingEvents, orgSubscriptions, orgProfiles } from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import { isAuthenticated, requireRole } from './shared/middleware';
import { vatValidationService } from '../services/vatValidationService';
import { logger } from '../lib/logger';
import { generateInvoicePDF } from '../services/invoicePdfService';
import { sendInvoiceCreated, sendPaymentReceived, sendPaymentFailed } from '../services/emailService';
import { asyncHandler } from "../asyncHandler";

const router = Router();

// ============================================================================
// Billing Account Management
// ============================================================================

/**
 * POST /api/billing/account
 * Create or update billing account with VAT validation
 */
router.post('/account', isAuthenticated, requireRole('admin', 'owner'), asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as any;
  const orgProfileId = user.claims.org_id;

  const {
    isBusinessCustomer,
    companyName,
    billingEmail,
    companyAddress,
    city,
    stateProvince,
    postalCode,
    countryCode,
    taxId,
    taxIdType,
    preferredCurrency,
    invoiceNotes,
    poNumber,
  } = req.body;

  try {
    // Validate VAT if provided
    let vatValidation = null;
    let taxExempt = false;
    let taxExemptReason = null;
    let defaultTaxRate = 0;

    if (taxId && taxIdType) {
      if (taxIdType === 'EU_VAT') {
        vatValidation = await vatValidationService.validateEUVAT(countryCode, taxId);
      } else if (taxIdType === 'UK_VAT') {
        vatValidation = await vatValidationService.validateUKVAT(taxId);
      }

      // Determine tax treatment
      const sellerCountry = process.env.COMPANY_COUNTRY || 'US';
      const taxCalc = vatValidationService.calculateTax({
        sellerCountry,
        buyerCountry: countryCode,
        buyerVATValid: vatValidation?.valid || false,
        isBusinessCustomer,
        amount: 100, // Test amount
      });

      taxExempt = taxCalc.reverseCharge;
      taxExemptReason = taxExempt ? (countryCode === 'GB' ? 'UK_REVERSE_CHARGE' : 'EU_REVERSE_CHARGE') : null;
      defaultTaxRate = taxCalc.taxRate;
    }

    // Check if billing account exists
    const existing = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.orgProfileId, orgProfileId),
    });

    let billingAccount;

    if (existing) {
      // Update existing
      [billingAccount] = await db
        .update(billingAccounts)
        .set({
          isBusinessCustomer,
          companyName,
          billingEmail,
          companyAddress,
          city,
          stateProvince,
          postalCode,
          countryCode,
          taxId: taxId || null,
          taxIdType: taxIdType || null,
          taxIdValidated: vatValidation?.valid || false,
          taxIdValidatedAt: vatValidation ? new Date() : null,
          taxIdValidationResponse: vatValidation ? JSON.parse(JSON.stringify(vatValidation)) : null,
          taxExempt,
          taxExemptReason,
          defaultTaxRate: defaultTaxRate.toString(),
          preferredCurrency: preferredCurrency || 'USDC',
          invoiceNotes,
          poNumber,
          updatedAt: new Date(),
        })
        .where(eq(billingAccounts.id, existing.id))
        .returning();
    } else {
      // Create new
      [billingAccount] = await db.insert(billingAccounts).values({
        orgProfileId,
        isBusinessCustomer,
        companyName,
        billingEmail,
        companyAddress,
        city,
        stateProvince,
        postalCode,
        countryCode,
        taxId: taxId || null,
        taxIdType: taxIdType || null,
        taxIdValidated: vatValidation?.valid || false,
        taxIdValidatedAt: vatValidation ? new Date() : null,
        taxIdValidationResponse: vatValidation ? JSON.parse(JSON.stringify(vatValidation)) : null,
        taxExempt,
        taxExemptReason,
        defaultTaxRate: defaultTaxRate.toString(),
        preferredCurrency: preferredCurrency || 'USDC',
        invoiceNotes,
        poNumber,
      }).returning();
    }

    // Log event
    await db.insert(billingEvents).values({
      orgProfileId,
      eventType: existing ? 'billing_account.updated' : 'billing_account.created',
      eventSource: 'customer',
      eventData: { billingAccountId: billingAccount.id },
      userId: user.claims.sub,
    });

    res.json({
      success: true,
      billingAccount,
      vatValidation,
      taxTreatment: {
        taxExempt,
        taxExemptReason,
        defaultTaxRate,
      },
    });
  } catch (error: any) {
    logger.error('Failed to create/update billing account', { error, orgProfileId });
    res.status(500).json({
      success: false,
      error: 'Failed to create billing account',
    });
  }
}));

/**
 * GET /api/billing/account
 * Get current billing account
 */
router.get('/account', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const orgProfileId = user.claims.org_id;

    const billingAccount = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.orgProfileId, orgProfileId),
    });

    res.json({
      success: true,
      billingAccount: billingAccount || null,
    });
  } catch (error: any) {
    logger.error(`[Billing] Account fetch error: ${error.message}`);
    res.status(500).json({ error: "Failed to fetch billing account" });
  }
});

/**
 * POST /api/billing/validate-vat
 * Validate VAT ID via VIES or HMRC
 */
router.post('/validate-vat', isAuthenticated, async (req: Request, res: Response) => {
  const { countryCode, vatNumber, taxIdType } = req.body;

  try {
    let validation;

    if (taxIdType === 'EU_VAT') {
      validation = await vatValidationService.validateEUVAT(countryCode, vatNumber);
    } else if (taxIdType === 'UK_VAT') {
      validation = await vatValidationService.validateUKVAT(vatNumber);
    } else {
      return res.status(400).json({
        success: false,
        error: 'Unsupported tax ID type. Use "EU_VAT" or "UK_VAT".',
      });
    }

    res.json({
      success: true,
      validation,
    });
  } catch (error: any) {
    logger.error('VAT validation failed', { error, countryCode, vatNumber });
    res.status(500).json({
      success: false,
      error: 'VAT validation failed',
    });
  }
});

// ============================================================================
// Subscription Management
// ============================================================================

/**
 * GET /api/billing/subscriptions
 * Get subscription and billing details
 */
router.get('/subscriptions', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const orgProfileId = user.claims.org_id;

    const subscription = await db.query.orgSubscriptions.findFirst({
      where: eq(orgSubscriptions.orgProfileId, orgProfileId),
    });

    const billingAccount = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.orgProfileId, orgProfileId),
    });

    res.json({
      success: true,
      subscription,
      billingAccount,
    });
  } catch (error: any) {
    logger.error(`[Billing] Subscriptions fetch error: ${error.message}`);
    res.status(500).json({ error: "Failed to fetch subscriptions" });
  }
});

// ============================================================================
// Invoice Management
// ============================================================================

/**
 * GET /api/billing/invoices
 * List all invoices for organization
 */
router.get('/invoices', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const orgProfileId = user.claims.org_id;

    const allInvoices = await db.query.invoices.findMany({
      where: eq(invoices.orgProfileId, orgProfileId),
      orderBy: [desc(invoices.createdAt)],
      limit: 50,
    });

    res.json({
      success: true,
      invoices: allInvoices,
    });
  } catch (error: any) {
    logger.error(`[Billing] Invoices fetch error: ${error.message}`);
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

/**
 * GET /api/billing/invoices/:id
 * Get specific invoice with payment details
 */
router.get('/invoices/:id', isAuthenticated, async (req: Request, res: Response) => {
  const user = req.user as any;
  const orgProfileId = user.claims.org_id;
  const { id } = req.params;

  const invoice = await db.query.invoices.findFirst({
    where: and(
      eq(invoices.id, id),
      eq(invoices.orgProfileId, orgProfileId)
    ),
  });

  if (!invoice) {
    return res.status(404).json({
      success: false,
      error: 'Invoice not found',
    });
  }

  // Get payment transactions
  const payments = await db.query.paymentTransactions.findMany({
    where: eq(paymentTransactions.invoiceId, id),
    orderBy: [desc(paymentTransactions.createdAt)],
  });

  res.json({
    success: true,
    invoice,
    payments,
  });
});

/**
 * GET /api/billing/invoices/:id/pdf
 * Generate and download invoice PDF
 */
router.get('/invoices/:id/pdf', isAuthenticated, async (req: Request, res: Response) => {
  const user = req.user as any;
  const orgProfileId = user.claims.org_id;
  const { id } = req.params;

  try {
    // Get invoice with billing account
    const invoice = await db.query.invoices.findFirst({
      where: and(
        eq(invoices.id, id),
        eq(invoices.orgProfileId, orgProfileId)
      ),
    });

    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }

    const billingAccount = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.orgProfileId, orgProfileId),
    });

    if (!billingAccount) {
      return res.status(400).json({ success: false, error: 'Billing account not found' });
    }

    // Get organization name
    const org = await db.query.orgProfiles.findFirst({
      where: eq(orgProfiles.id, orgProfileId),
    });

    // Generate PDF
    const { generateInvoicePDF } = await import('../services/invoicePdfService');
    const pdfBuffer = await generateInvoicePDF({
      invoice: {
        ...invoice,
        lineItems: invoice.lineItems as any[],
      },
      billingAccount,
      organizationName: org?.orgName || 'Organization',
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice-${invoice.invoiceNumber}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Send PDF
    res.send(pdfBuffer);
  } catch (error: any) {
    logger.error('Failed to generate invoice PDF', { error, invoiceId: id });
    res.status(500).json({
      success: false,
      error: 'Failed to generate PDF',
    });
  }
});

/**
 * POST /api/billing/invoices/:id/pay
 * Payment processing endpoint - Currently paused
 */
router.post('/invoices/:id/pay', isAuthenticated, async (req: Request, res: Response) => {
  // Payment processing is paused pending funding round completion
  // When ready, integrate with chosen payment provider
  res.status(503).json({
    success: false,
    error: 'Payment processing is temporarily paused',
    message: 'New customer signups are paused pending funding round completion. Contact sales@halogate.io for enterprise inquiries.',
  });
});

// ============================================================================
// Email Helper Functions
// ============================================================================

/**
 * Send invoice email with payment instructions
 */
async function sendInvoiceEmail(
  email: string,
  invoice: any,
  billingAccount: any
) {
  try {
    // Generate PDF
    const org = await db.query.orgProfiles.findFirst({
      where: eq(orgProfiles.id, invoice.orgProfileId),
    });

    const pdfBuffer = await generateInvoicePDF({
      invoice: {
        ...invoice,
        lineItems: invoice.lineItems as any[],
      },
      billingAccount,
      organizationName: org?.orgName || 'Organization',
    });

    // Send email with PDF attachment
    await sendInvoiceCreated(
      email,
      {
        invoiceNumber: invoice.invoiceNumber,
        total: invoice.total,
        currency: invoice.currency || 'USD',
        dueDate: invoice.dueDate,
        companyName: billingAccount.companyName,
      },
      pdfBuffer
    );

    logger.info('Invoice email sent', { invoiceId: invoice.id, email });
  } catch (error) {
    logger.error('Failed to send invoice email', { error, invoiceId: invoice.id });
    throw error;
  }
}

/**
 * Send payment received confirmation email
 */
async function sendPaymentReceivedEmail(paymentTx: any) {
  try {
    // Get invoice and billing account
    const invoice = await db.query.invoices.findFirst({
      where: eq(invoices.id, paymentTx.invoiceId),
    });

    if (!invoice) {
      logger.warn('Invoice not found for payment email', { paymentTxId: paymentTx.id });
      return;
    }

    const billingAccount = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.id, invoice.billingAccountId),
    });

    if (!billingAccount) {
      logger.warn('Billing account not found for payment email', { paymentTxId: paymentTx.id });
      return;
    }

    // Send email
    await sendPaymentReceived(
      billingAccount.billingEmail,
      {
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.total,
        currency: invoice.currency || 'USD',
        paymentCurrency: paymentTx.paymentCurrency,
        transactionId: paymentTx.transactionId,
        paidAt: paymentTx.paidAt || new Date().toISOString(),
        companyName: billingAccount.companyName,
      }
    );

    logger.info('Payment received email sent', { paymentTxId: paymentTx.id, email: billingAccount.billingEmail });
  } catch (error) {
    logger.error('Failed to send payment received email', { error, paymentTxId: paymentTx.id });
    throw error;
  }
}

/**
 * Send payment failed email
 */
async function sendPaymentFailedEmail(paymentTx: any) {
  try {
    // Get invoice and billing account
    const invoice = await db.query.invoices.findFirst({
      where: eq(invoices.id, paymentTx.invoiceId),
    });

    if (!invoice) {
      logger.warn('Invoice not found for payment failed email', { paymentTxId: paymentTx.id });
      return;
    }

    const billingAccount = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.id, invoice.billingAccountId),
    });

    if (!billingAccount) {
      logger.warn('Billing account not found for payment failed email', { paymentTxId: paymentTx.id });
      return;
    }

    // Send email
    await sendPaymentFailed(
      billingAccount.billingEmail,
      {
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.amountDue,
        currency: invoice.currency || 'USD',
        reason: 'Payment failed',
      }
    );

    logger.info('Payment failed email sent', { paymentTxId: paymentTx.id, email: billingAccount.billingEmail });
  } catch (error) {
    logger.error('Failed to send payment failed email', { error, paymentTxId: paymentTx.id });
    throw error;
  }
}

export default router;
