/**
 * Invoice PDF Generation Service
 *
 * Generates professional PDF invoices with:

 * - EU/UK VAT compliance notation
 * - QR codes for payment links (optional)
 * - Blockchain transaction tracking
 */

import PDFDocument from "pdfkit";
import * as fs from "fs";
import * as path from "path";
import { format } from "date-fns";
import { drawHalogateLogo, HALOGATE_COLORS, HALOGATE_INFO } from "../documents/pdfBranding";
import type { Invoice } from "@shared/schema";

// Company information
const COMPANY_INFO = {
  name: "Halogate",
  address: "123 Main Street",
  city: "Dallas",
  state: "Texas",
  zip: "75228",
  country: "United States",
  email: "billing@halogate.io",
  website: "www.halogate.io",
  taxId: "HALO-TAX-2026-US", // Configured for platform deployment
};

const COLORS = {
  primary: "#0A192F",
  accent: "#64FFDA",
  text: "#2c3e50",
  lightText: "#8892B0",
  border: "#e0e0e0",
  background: "#f8f9fa",
  success: "#27ae60",
  warning: "#f39c12",
  danger: "#e74c3c",
};

interface InvoiceData {
  invoice: Invoice & {
    lineItems: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      amount: number;
      type?: string;
    }>;
  };
  billingAccount: {
    companyName: string;
    billingEmail: string;
    companyAddress: string;
    city: string;
    stateProvince?: string;
    postalCode: string;
    countryCode: string;
    taxId?: string;
    taxIdType?: string;
    taxIdValidated: boolean;
  };
  organizationName: string;
}

export async function generateInvoicePDF(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const { invoice, billingAccount, organizationName } = data;

      const doc = new PDFDocument({
        size: "LETTER",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        bufferPages: true,
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 100;

      // ===== HEADER =====
      renderHeader(doc, invoice, pageWidth);

      // ===== BILLING INFORMATION =====
      renderBillingInfo(doc, billingAccount, organizationName, contentWidth);

      // ===== INVOICE DETAILS =====
      renderInvoiceDetails(doc, invoice, contentWidth);

      // ===== LINE ITEMS TABLE =====
      renderLineItems(doc, invoice.lineItems, contentWidth);

      // ===== TOTALS =====
      renderTotals(doc, invoice, contentWidth);

      // ===== VAT/TAX NOTES =====
      if (invoice.reverseChargeApplied || invoice.taxNote) {
        renderVatNotes(doc, invoice, contentWidth);
      }

      // ===== PAYMENT INSTRUCTIONS =====
      renderPaymentInstructions(doc, contentWidth, invoice);

      // ===== FOOTER =====
      renderFooter(doc, invoice, pageWidth);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function renderHeader(doc: PDFKit.PDFDocument, invoice: any, pageWidth: number) {
  const startY = 50;
  const logoX = 50;

  // Logo
  const logoPath = path.join(process.cwd(), "attached_assets", "logo.png");
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, logoX, startY, { height: 28 });
  }

  // Company name and tagline
  doc
    .fontSize(24)
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .text("HALOGATE", logoX + 170, startY);

  doc
    .fontSize(10)
    .fillColor(COLORS.lightText)
    .font("Helvetica")
    .text("Enterprise Privacy Compliance Platform", logoX + 170, startY + 28);

  // Invoice title and number (right aligned)
  const rightX = pageWidth - 200;

  doc
    .fontSize(28)
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .text("INVOICE", rightX, startY, { width: 150, align: "right" });

  doc
    .fontSize(11)
    .fillColor(COLORS.text)
    .font("Helvetica")
    .text(`#${invoice.invoiceNumber}`, rightX, startY + 32, { width: 150, align: "right" });

  // Status badge
  const statusColor = getStatusColor(invoice.status);
  const statusText = (invoice.status || "open").toUpperCase();

  doc
    .fontSize(10)
    .fillColor(statusColor)
    .font("Helvetica-Bold")
    .text(statusText, rightX, startY + 48, { width: 150, align: "right" });

  // Horizontal divider
  doc
    .moveTo(50, startY + 75)
    .lineTo(pageWidth - 50, startY + 75)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  doc.y = startY + 90;
}

function renderBillingInfo(
  doc: PDFKit.PDFDocument,
  billingAccount: any,
  orgName: string,
  contentWidth: number,
) {
  const startY = doc.y;
  const colWidth = contentWidth / 2 - 20;

  // From (Halogate)
  doc.fontSize(10).fillColor(COLORS.lightText).font("Helvetica-Bold").text("FROM", 50, startY);

  doc
    .fontSize(11)
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .text(COMPANY_INFO.name, 50, startY + 15);

  doc
    .fontSize(10)
    .font("Helvetica")
    .text(COMPANY_INFO.address, 50, startY + 30)
    .text(`${COMPANY_INFO.city}, ${COMPANY_INFO.state} ${COMPANY_INFO.zip}`, 50, startY + 42)
    .text(COMPANY_INFO.country, 50, startY + 54)
    .text(COMPANY_INFO.email, 50, startY + 72);

  // Bill To (Customer)
  const rightCol = 50 + colWidth + 40;

  doc
    .fontSize(10)
    .fillColor(COLORS.lightText)
    .font("Helvetica-Bold")
    .text("BILL TO", rightCol, startY);

  doc
    .fontSize(11)
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .text(billingAccount.companyName || orgName, rightCol, startY + 15, { width: colWidth });

  doc.fontSize(10).font("Helvetica");

  let yPos = startY + 30;

  if (billingAccount.companyAddress) {
    doc.text(billingAccount.companyAddress, rightCol, yPos, { width: colWidth });
    yPos += 12;
  }

  const cityStateZip = [
    billingAccount.city,
    billingAccount.stateProvince,
    billingAccount.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  if (cityStateZip) {
    doc.text(cityStateZip, rightCol, yPos, { width: colWidth });
    yPos += 12;
  }

  // Country code to name
  const countryName = getCountryName(billingAccount.countryCode);
  if (countryName) {
    doc.text(countryName, rightCol, yPos, { width: colWidth });
    yPos += 12;
  }

  if (billingAccount.billingEmail) {
    doc.text(billingAccount.billingEmail, rightCol, yPos + 6, { width: colWidth });
    yPos += 18;
  }

  // VAT/Tax ID
  if (billingAccount.taxId) {
    const taxLabel =
      billingAccount.taxIdType === "EU_VAT"
        ? "VAT ID"
        : billingAccount.taxIdType === "UK_VAT"
          ? "VAT Registration No."
          : "Tax ID";

    doc.text(`${taxLabel}: ${billingAccount.taxId}`, rightCol, yPos + 6, { width: colWidth });

    if (billingAccount.taxIdValidated) {
      doc
        .fontSize(8)
        .fillColor(COLORS.success)
        .text("✓ Verified", rightCol, yPos + 18, { width: colWidth });
    }
  }

  doc.y = startY + 110;
}

function renderInvoiceDetails(doc: PDFKit.PDFDocument, invoice: any, contentWidth: number) {
  const startY = doc.y + 10;
  const boxHeight = 65;
  const boxWidth = 120;
  const spacing = 15;

  const details = [
    { label: "Invoice Date", value: format(new Date(invoice.invoiceDate), "MMM d, yyyy") },
    { label: "Due Date", value: format(new Date(invoice.dueDate), "MMM d, yyyy") },
    {
      label: "Billing Period",
      value: `${format(new Date(invoice.billingPeriodStart), "MMM d")} - ${format(new Date(invoice.billingPeriodEnd), "MMM d, yyyy")}`,
    },
  ];

  let x = 50;

  details.forEach((detail, index) => {
    const width = index === 2 ? boxWidth + 60 : boxWidth;

    // Box background
    doc.rect(x, startY, width, boxHeight).fillColor(COLORS.background).fill();

    // Label
    doc
      .fontSize(9)
      .fillColor(COLORS.lightText)
      .font("Helvetica")
      .text(detail.label, x + 10, startY + 15, { width: width - 20 });

    // Value
    doc
      .fontSize(11)
      .fillColor(COLORS.text)
      .font("Helvetica-Bold")
      .text(detail.value, x + 10, startY + 32, { width: width - 20 });

    x += width + spacing;
  });

  doc.y = startY + boxHeight + 20;
}

function renderLineItems(doc: PDFKit.PDFDocument, lineItems: any[], contentWidth: number) {
  const startY = doc.y + 10;

  // Table header
  const columns = {
    description: { x: 50, width: contentWidth * 0.5 },
    quantity: { x: 50 + contentWidth * 0.5, width: contentWidth * 0.12 },
    unitPrice: { x: 50 + contentWidth * 0.62, width: contentWidth * 0.18 },
    amount: { x: 50 + contentWidth * 0.8, width: contentWidth * 0.2 },
  };

  // Header background
  doc.rect(50, startY, contentWidth, 25).fillColor(COLORS.primary).fill();

  // Header text
  doc.fontSize(9).fillColor("#ffffff").font("Helvetica-Bold");

  doc.text("Description", columns.description.x + 10, startY + 8, {
    width: columns.description.width - 20,
  });
  doc.text("Qty", columns.quantity.x + 5, startY + 8, {
    width: columns.quantity.width - 10,
    align: "center",
  });
  doc.text("Unit Price", columns.unitPrice.x, startY + 8, {
    width: columns.unitPrice.width,
    align: "right",
  });
  doc.text("Amount", columns.amount.x, startY + 8, {
    width: columns.amount.width - 10,
    align: "right",
  });

  // Table rows
  let y = startY + 30;

  lineItems.forEach((item, index) => {
    // Alternating row background
    if (index % 2 === 0) {
      doc
        .rect(50, y - 5, contentWidth, 28)
        .fillColor(COLORS.background)
        .fill();
    }

    doc.fontSize(10).fillColor(COLORS.text).font("Helvetica");

    // Description
    doc.text(item.description, columns.description.x + 10, y, {
      width: columns.description.width - 20,
    });

    // Quantity
    doc.text(item.quantity.toString(), columns.quantity.x + 5, y, {
      width: columns.quantity.width - 10,
      align: "center",
    });

    // Unit price
    doc.text(formatCurrency(item.unitPrice), columns.unitPrice.x, y, {
      width: columns.unitPrice.width,
      align: "right",
    });

    // Amount
    doc.text(formatCurrency(item.amount), columns.amount.x, y, {
      width: columns.amount.width - 10,
      align: "right",
    });

    y += 28;
  });

  // Table bottom border
  doc
    .moveTo(50, y + 5)
    .lineTo(50 + contentWidth, y + 5)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  doc.y = y + 15;
}

function renderTotals(doc: PDFKit.PDFDocument, invoice: any, contentWidth: number) {
  const startY = doc.y + 10;
  const rightEdge = 50 + contentWidth;
  const labelWidth = 150;
  const valueWidth = 120;
  const labelX = rightEdge - labelWidth - valueWidth - 10;
  const valueX = rightEdge - valueWidth;

  let y = startY;
  const lineHeight = 22;

  // Subtotal
  doc
    .fontSize(10)
    .fillColor(COLORS.text)
    .font("Helvetica")
    .text("Subtotal", labelX, y, { width: labelWidth, align: "right" })
    .text(formatCurrency(parseFloat(invoice.subtotal)), valueX, y, {
      width: valueWidth,
      align: "right",
    });

  y += lineHeight;

  // Discount (if any)
  if (parseFloat(invoice.discountAmount) > 0) {
    doc
      .fillColor(COLORS.success)
      .text("Discount", labelX, y, { width: labelWidth, align: "right" })
      .text(`-${formatCurrency(parseFloat(invoice.discountAmount))}`, valueX, y, {
        width: valueWidth,
        align: "right",
      });
    y += lineHeight;
  }

  // Tax
  const taxLabel = invoice.reverseChargeApplied ? "VAT (0% - Reverse Charge)" : "Tax";
  doc
    .fillColor(COLORS.text)
    .text(taxLabel, labelX, y, { width: labelWidth, align: "right" })
    .text(formatCurrency(parseFloat(invoice.taxAmount || 0)), valueX, y, {
      width: valueWidth,
      align: "right",
    });

  y += lineHeight + 5;

  // Divider
  doc.moveTo(labelX, y).lineTo(rightEdge, y).strokeColor(COLORS.border).lineWidth(1).stroke();

  y += 10;

  // Total
  doc
    .fontSize(14)
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .text("Total", labelX, y, { width: labelWidth, align: "right" })
    .text(formatCurrency(parseFloat(invoice.total)), valueX, y, {
      width: valueWidth,
      align: "right",
    });

  y += lineHeight + 5;

  // Amount paid (if any)
  if (parseFloat(invoice.amountPaid || 0) > 0) {
    doc
      .fontSize(10)
      .fillColor(COLORS.success)
      .font("Helvetica")
      .text("Amount Paid", labelX, y, { width: labelWidth, align: "right" })
      .text(`-${formatCurrency(parseFloat(invoice.amountPaid))}`, valueX, y, {
        width: valueWidth,
        align: "right",
      });
    y += lineHeight;
  }

  // Amount due
  const amountDue = parseFloat(invoice.amountDue);
  const dueColor = invoice.status === "overdue" ? COLORS.danger : COLORS.primary;

  doc
    .fontSize(14)
    .fillColor(dueColor)
    .font("Helvetica-Bold")
    .text("Amount Due", labelX, y, { width: labelWidth, align: "right" })
    .text(formatCurrency(amountDue), valueX, y, { width: valueWidth, align: "right" });

  doc.y = y + 40;
}

function renderVatNotes(doc: PDFKit.PDFDocument, invoice: any, contentWidth: number) {
  const startY = doc.y;

  // Box
  doc.rect(50, startY, contentWidth, 60).fillColor("#FFF8E1").fill();

  doc.rect(50, startY, contentWidth, 60).strokeColor("#FFC107").lineWidth(1).stroke();

  // Title
  doc
    .fontSize(10)
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .text("VAT / Tax Information", 60, startY + 10, { width: contentWidth - 20 });

  // Content
  doc.fontSize(9).fillColor(COLORS.text).font("Helvetica");

  if (invoice.reverseChargeApplied) {
    doc.text(
      "VAT Reverse Charge Applies - Article 44 of EU VAT Directive 2006/112/EC or UK VAT Act 1994.",
      60,
      startY + 26,
      { width: contentWidth - 20 },
    );
    doc.text(
      "As a business customer, you are responsible for accounting for VAT in your jurisdiction.",
      60,
      startY + 40,
      { width: contentWidth - 20 },
    );
  }

  if (invoice.taxNote) {
    doc.text(invoice.taxNote, 60, startY + (invoice.reverseChargeApplied ? 52 : 26), {
      width: contentWidth - 20,
    });
  }

  doc.y = startY + 75;
}

function renderPaymentInstructions(doc: PDFKit.PDFDocument, contentWidth: number, invoice?: any) {
  // Check if we need a new page
  if (doc.y > 550) {
    doc.addPage();
    doc.y = 50;
  }

  const startY = doc.y;

  // Section title
  doc
    .fontSize(12)
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .text("Payment Instructions", 50, startY);

  doc.y = startY + 25;

  // Payment instructions
  const boxWidth = contentWidth;

  doc.rect(50, doc.y, boxWidth, 80).fillColor("#E8F5E9").fill();

  doc.rect(50, doc.y, boxWidth, 80).strokeColor(COLORS.accent).lineWidth(2).stroke();

  // Title
  doc
    .fontSize(12)
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .text("Payment Methods", 60, doc.y + 15, { width: boxWidth - 20 });

  doc
    .fontSize(9)
    .fillColor(COLORS.text)
    .font("Helvetica")
    .text(
      "For wire transfer, ACH, or cryptocurrency payment instructions, please contact billing@halogate.io",
      60,
      doc.y + 35,
      { width: boxWidth - 20 },
    );

  doc
    .fontSize(9)
    .fillColor(COLORS.lightText)
    .text(
      "Enterprise customers: Contact your account manager for customized payment terms.",
      60,
      doc.y + 52,
      { width: boxWidth - 20 },
    );

  doc.y += 95;

  doc.y += 35;

  // Reference note
  doc
    .fontSize(9)
    .fillColor(COLORS.lightText)
    .font("Helvetica-Oblique")
    .text(
      `Please include invoice number ${invoice?.invoiceNumber} as a reference when making payment.`,
      50,
      doc.y,
      { width: contentWidth, align: "center" },
    );

  doc.y += 30;
}

function renderFooter(doc: PDFKit.PDFDocument, invoice: any, pageWidth: number) {
  const pageHeight = doc.page.height;
  const footerY = pageHeight - 100;

  // Divider
  doc
    .moveTo(50, footerY)
    .lineTo(pageWidth - 50, footerY)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  // Thank you message
  doc
    .fontSize(10)
    .fillColor(COLORS.text)
    .font("Helvetica-Oblique")
    .text(
      invoice.customerNotes ||
        "Thank you for your business! We appreciate your partnership with Halogate.",
      50,
      footerY + 15,
      { width: pageWidth - 100, align: "center" },
    );

  // Contact info
  doc
    .fontSize(9)
    .fillColor(COLORS.lightText)
    .font("Helvetica")
    .text(`Questions? Contact us at ${COMPANY_INFO.email}`, 50, footerY + 45, {
      width: pageWidth - 100,
      align: "center",
    });

  // Website
  doc.text(COMPANY_INFO.website, 50, footerY + 60, { width: pageWidth - 100, align: "center" });
}

// Utility functions
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: COLORS.lightText,
    open: COLORS.warning,
    paid: COLORS.success,
    overdue: COLORS.danger,
    void: COLORS.lightText,
  };
  return colors[status] || COLORS.lightText;
}

function getCountryName(code: string): string {
  const countries: Record<string, string> = {
    US: "United States",
    GB: "United Kingdom",
    DE: "Germany",
    FR: "France",
    CA: "Canada",
    AU: "Australia",
    NL: "Netherlands",
    BE: "Belgium",
    ES: "Spain",
    IT: "Italy",
    IE: "Ireland",
    SE: "Sweden",
    DK: "Denmark",
    NO: "Norway",
    FI: "Finland",
  };
  return countries[code] || code;
}
