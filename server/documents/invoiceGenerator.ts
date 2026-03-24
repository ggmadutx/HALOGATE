import crypto from 'crypto';
import PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';
import { format, addDays } from 'date-fns';
import type { Invoice, InvoiceLineItem, BillingAccount } from '@shared/schema';
import { drawHalogateHeader, drawCertificateBorder, drawCertificateFooter, HALOGATE_COLORS } from "./pdfBranding";

// Company information (Halogate)
const COMPANY_INFO = {
  name: 'Halogate',
  tagline: 'Enterprise Privacy Compliance Platform',
  city: 'Dallas',
  state: 'Texas',
  zip: '75228',
  country: 'United States',
  email: 'billing@halogate.io',
  website: 'www.halogate.io',
};

// Payment instructions
const PAYMENT_INSTRUCTIONS = {
  wire: {
    title: 'Wire Transfer (Preferred)',
    bankName: 'Your Bank Name',
    swiftCode: 'BNKUS33XXX',
    routingNumber: 'To be provided',
    accountNumber: 'To be provided',
    note: 'Contact billing@halogate.io for wire instructions',
  },
  ach: {
    title: 'ACH/Bank Transfer',
    bankName: 'Your Bank Name',
    routingNumber: 'To be provided',
    accountNumber: 'To be provided',
    accountType: 'Business Checking',
    note: 'Contact billing@halogate.io for ACH details',
  },
  crypto: {
    title: 'Crypto Payment (Web3 Customers)',
    usdcAddress: 'Contact billing@halogate.io',
    usdtAddress: 'Contact billing@halogate.io',
    networks: 'Ethereum, Polygon, Arbitrum',
    note: 'USDC/USDT stablecoin payments accepted',
  },
};

// Professional color palette
const COLORS = {
  primary: '#1a1a2e',      // Deep navy
  secondary: '#16213e',    // Dark blue
  accent: '#0f3460',       // Blue accent
  text: '#2c3e50',         // Dark gray for body text
  lightText: '#7f8c8d',    // Light gray for secondary text
  border: '#e0e0e0',       // Light border
  background: '#f8f9fa',   // Light background
  success: '#27ae60',      // Green for paid status
  warning: '#f39c12',      // Orange for pending
  danger: '#e74c3c',       // Red for overdue
};

// Subscription tier display names
const TIER_NAMES: Record<string, string> = {
  // Traditional Track
  essentials: 'Essentials',
  professional: 'Professional',
  business: 'Business',
  enterprise: 'Enterprise',
  // Blockchain Track
  protocol: 'Protocol',
  exchange: 'Exchange',
  global: 'Global',
  // Legacy — kept for existing contracts
  diy: 'DIY',
  starter: 'Starter',
  enterprise_plus: 'Enterprise Plus',
  web3_professional: 'Web3 Professional',
  web3_enterprise: 'Web3 Enterprise',
  web3_enterprise_plus: 'Web3 Enterprise Plus',
  web3_ultimate: 'Web3 Ultimate',
  custom: 'Custom',
};

// Payment terms display
const PAYMENT_TERMS_DISPLAY: Record<string, string> = {
  net_15: 'Net 15',
  net_30: 'Net 30',
  net_45: 'Net 45',
  net_60: 'Net 60',
  due_on_receipt: 'Due on Receipt',
};

interface InvoiceData {
  invoice: Invoice;
  lineItems: InvoiceLineItem[];
  billingAccount: BillingAccount;
  organizationName: string;
}

export function generateInvoicePDF(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const { invoice, lineItems, billingAccount, organizationName } = data;
      
      const doc = new PDFDocument({
        size: 'LETTER',
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        bufferPages: true,
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Page dimensions
      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 100; // 50px margins on each side
      
      // ===== HEADER SECTION =====
      renderHeader(doc, invoice, pageWidth);
      
      // ===== BILLING INFORMATION =====
      renderBillingInfo(doc, billingAccount, organizationName, contentWidth);
      
      // ===== INVOICE DETAILS =====
      renderInvoiceDetails(doc, invoice);
      
      // ===== LINE ITEMS TABLE =====
      renderLineItems(doc, lineItems, contentWidth);
      
      // ===== TOTALS =====
      renderTotals(doc, invoice, contentWidth);
      
      // ===== PAYMENT INSTRUCTIONS =====
      renderPaymentInstructions(doc, billingAccount, contentWidth, invoice);

      // ===== FOOTER =====
      renderFooter(doc, invoice, pageWidth);
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function renderHeader(doc: PDFKit.PDFDocument, invoice: Invoice, pageWidth: number) {
  const startY = 50;
  const logoX = 50;
  const logoY = startY;
  const logoHeight = 28;
  const logoPath = path.join(process.cwd(), 'attached_assets', 'logo.png');
  
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, logoX, logoY, { height: logoHeight });
  }
  
  doc.fontSize(24)
     .fillColor(HALOGATE_COLORS.deepNavy)
     .font('Helvetica-Bold')
     .text('HALOGATE', logoX + 170, startY);
  
  doc.fontSize(10)
     .fillColor(HALOGATE_COLORS.lightGray)
     .font('Helvetica')
     .text(COMPANY_INFO.tagline, logoX + 170, startY + 28);
  
  // Invoice title and number (right side)
  const rightX = pageWidth - 200;
  
  doc.fontSize(28)
     .fillColor(COLORS.primary)
     .font('Helvetica-Bold')
     .text('INVOICE', rightX, startY, { width: 150, align: 'right' });
  
  doc.fontSize(11)
     .fillColor(COLORS.text)
     .font('Helvetica')
     .text(`#${invoice.invoiceNumber}`, rightX, startY + 32, { width: 150, align: 'right' });
  
  // Status badge
  const statusColors: Record<string, string> = {
    draft: COLORS.lightText,
    pending: COLORS.warning,
    paid: COLORS.success,
    partially_paid: COLORS.warning,
    overdue: COLORS.danger,
    cancelled: COLORS.lightText,
    refunded: COLORS.accent,
  };
  
  const statusColor = statusColors[invoice.status || 'pending'] || COLORS.lightText;
  const statusText = (invoice.status || 'pending').toUpperCase().replace('_', ' ');
  
  doc.fontSize(10)
     .fillColor(statusColor)
     .font('Helvetica-Bold')
     .text(statusText, rightX, startY + 48, { width: 150, align: 'right' });
  
  // Horizontal divider
  doc.moveTo(50, startY + 75)
     .lineTo(pageWidth - 50, startY + 75)
     .strokeColor(COLORS.border)
     .lineWidth(1)
     .stroke();
  
  doc.y = startY + 90;
}

function renderBillingInfo(doc: PDFKit.PDFDocument, billingAccount: BillingAccount, orgName: string, contentWidth: number) {
  const startY = doc.y;
  const colWidth = contentWidth / 2 - 20;
  
  // From (Halogate)
  doc.fontSize(10)
     .fillColor(COLORS.lightText)
     .font('Helvetica-Bold')
     .text('FROM', 50, startY);
  
  doc.fontSize(11)
     .fillColor(COLORS.text)
     .font('Helvetica-Bold')
     .text(COMPANY_INFO.name, 50, startY + 15);
  
  doc.fontSize(10)
     .font('Helvetica')
     .text(`${COMPANY_INFO.city}, ${COMPANY_INFO.state} ${COMPANY_INFO.zip}`, 50, startY + 30)
     .text(COMPANY_INFO.country, 50, startY + 42)
     .text(COMPANY_INFO.email, 50, startY + 60);
  
  // Bill To (Customer)
  const rightCol = 50 + colWidth + 40;
  
  doc.fontSize(10)
     .fillColor(COLORS.lightText)
     .font('Helvetica-Bold')
     .text('BILL TO', rightCol, startY);
  
  doc.fontSize(11)
     .fillColor(COLORS.text)
     .font('Helvetica-Bold')
     .text(billingAccount.billingName || orgName, rightCol, startY + 15, { width: colWidth });
  
  doc.fontSize(10)
     .font('Helvetica');
  
  let yPos = startY + 30;
  
  if (billingAccount.billingAddress) {
    doc.text(billingAccount.billingAddress, rightCol, yPos, { width: colWidth });
    yPos += 12;
  }
  
  const cityStateZip = [
    billingAccount.billingCity,
    billingAccount.billingState,
    billingAccount.billingZip,
  ].filter(Boolean).join(', ');
  
  if (cityStateZip) {
    doc.text(cityStateZip, rightCol, yPos, { width: colWidth });
    yPos += 12;
  }
  
  if (billingAccount.billingCountry && billingAccount.billingCountry !== 'United States') {
    doc.text(billingAccount.billingCountry, rightCol, yPos, { width: colWidth });
    yPos += 12;
  }
  
  if (billingAccount.billingEmail) {
    doc.text(billingAccount.billingEmail, rightCol, yPos + 6, { width: colWidth });
    yPos += 18;
  }
  
  if (billingAccount.taxId) {
    doc.text(`Tax ID: ${billingAccount.taxId}`, rightCol, yPos + 6, { width: colWidth });
  }
  
  doc.y = startY + 110;
}

function renderInvoiceDetails(doc: PDFKit.PDFDocument, invoice: Invoice) {
  const startY = doc.y + 10;
  const boxHeight = 70;
  const boxWidth = 120;
  const spacing = 15;
  
  // Detail boxes
  const details = [
    { label: 'Invoice Date', value: format(new Date(invoice.issueDate), 'MMM d, yyyy') },
    { label: 'Due Date', value: format(new Date(invoice.dueDate), 'MMM d, yyyy') },
    { label: 'Billing Period', value: `${format(new Date(invoice.periodStart), 'MMM d')} - ${format(new Date(invoice.periodEnd), 'MMM d, yyyy')}` },
    { label: 'Payment Terms', value: PAYMENT_TERMS_DISPLAY[invoice.paymentTerms || 'net_30'] || 'Net 30' },
  ];
  
  let x = 50;
  
  details.forEach((detail, index) => {
    const width = index === 2 ? boxWidth + 40 : boxWidth; // Billing period needs more space
    
    // Box background
    doc.rect(x, startY, width, boxHeight)
       .fillColor(COLORS.background)
       .fill();
    
    // Label
    doc.fontSize(9)
       .fillColor(COLORS.lightText)
       .font('Helvetica')
       .text(detail.label, x + 10, startY + 15, { width: width - 20 });
    
    // Value
    doc.fontSize(11)
       .fillColor(COLORS.text)
       .font('Helvetica-Bold')
       .text(detail.value, x + 10, startY + 32, { width: width - 20 });
    
    x += width + spacing;
  });
  
  // PO Number and Contract Reference (if provided)
  const yAfterBoxes = startY + boxHeight + 15;
  
  if (invoice.poNumber || invoice.contractReference) {
    doc.fontSize(9)
       .fillColor(COLORS.lightText)
       .font('Helvetica');
    
    let refText = '';
    if (invoice.poNumber) refText += `PO: ${invoice.poNumber}`;
    if (invoice.poNumber && invoice.contractReference) refText += '  |  ';
    if (invoice.contractReference) refText += `Contract: ${invoice.contractReference}`;
    
    doc.text(refText, 50, yAfterBoxes);
    doc.y = yAfterBoxes + 20;
  } else {
    doc.y = yAfterBoxes;
  }
  
  // Subscription tier info
  if (invoice.subscriptionTier) {
    doc.fontSize(10)
       .fillColor(COLORS.accent)
       .font('Helvetica-Bold')
       .text(`${TIER_NAMES[invoice.subscriptionTier] || invoice.subscriptionTier} Plan`, 50, doc.y);
    doc.y += 20;
  }
}

function renderLineItems(doc: PDFKit.PDFDocument, lineItems: InvoiceLineItem[], contentWidth: number) {
  const startY = doc.y + 10;
  const tableTop = startY;
  
  // Table header
  const columns = {
    description: { x: 50, width: contentWidth * 0.45 },
    quantity: { x: 50 + contentWidth * 0.45, width: contentWidth * 0.15 },
    unitPrice: { x: 50 + contentWidth * 0.60, width: contentWidth * 0.18 },
    amount: { x: 50 + contentWidth * 0.78, width: contentWidth * 0.22 },
  };
  
  // Header background
  doc.rect(50, tableTop, contentWidth, 25)
     .fillColor(COLORS.primary)
     .fill();
  
  // Header text
  doc.fontSize(9)
     .fillColor('#ffffff')
     .font('Helvetica-Bold');
  
  doc.text('Description', columns.description.x + 10, tableTop + 8, { width: columns.description.width - 20 });
  doc.text('Qty', columns.quantity.x, tableTop + 8, { width: columns.quantity.width, align: 'center' });
  doc.text('Unit Price', columns.unitPrice.x, tableTop + 8, { width: columns.unitPrice.width, align: 'right' });
  doc.text('Amount', columns.amount.x, tableTop + 8, { width: columns.amount.width - 10, align: 'right' });
  
  // Table rows
  let y = tableTop + 30;
  const sortedItems = [...lineItems].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  
  sortedItems.forEach((item, index) => {
    // Alternating row background
    if (index % 2 === 0) {
      doc.rect(50, y - 5, contentWidth, 28)
         .fillColor(COLORS.background)
         .fill();
    }
    
    doc.fontSize(10)
       .fillColor(COLORS.text)
       .font('Helvetica');
    
    // Description with line type indicator
    const typeIndicator = getLineTypeIndicator(item.lineType || 'subscription');
    doc.text(item.description, columns.description.x + 10, y, { width: columns.description.width - 20 });
    
    // Show usage details if present
    if (item.usageActual !== null && item.usageIncluded !== null) {
      doc.fontSize(8)
         .fillColor(COLORS.lightText)
         .text(`(${item.usageActual} used / ${item.usageIncluded} included)`, columns.description.x + 10, y + 12, { width: columns.description.width - 20 });
    }
    
    // Quantity
    doc.fontSize(10)
       .fillColor(COLORS.text)
       .text(formatNumber(Number(item.quantity)), columns.quantity.x, y, { width: columns.quantity.width, align: 'center' });
    
    // Unit price
    doc.text(formatCurrency(Number(item.unitPrice)), columns.unitPrice.x, y, { width: columns.unitPrice.width, align: 'right' });
    
    // Amount
    const amount = Number(item.amount);
    const amountColor = item.lineType === 'discount' || item.lineType === 'adjustment' && amount < 0 ? COLORS.success : COLORS.text;
    doc.fillColor(amountColor)
       .text(formatCurrency(amount), columns.amount.x, y, { width: columns.amount.width - 10, align: 'right' });
    
    y += (item.usageActual !== null ? 35 : 28);
  });
  
  // Table bottom border
  doc.moveTo(50, y + 5)
     .lineTo(50 + contentWidth, y + 5)
     .strokeColor(COLORS.border)
     .lineWidth(1)
     .stroke();
  
  doc.y = y + 15;
}

function getLineTypeIndicator(lineType: string): string {
  const indicators: Record<string, string> = {
    subscription: '',
    overage: '(Usage)',
    one_time: '(One-time)',
    adjustment: '(Adjustment)',
    discount: '(Discount)',
  };
  return indicators[lineType] || '';
}

function renderTotals(doc: PDFKit.PDFDocument, invoice: Invoice, contentWidth: number) {
  const startY = doc.y + 10;
  const rightEdge = 50 + contentWidth;
  const labelWidth = 120;
  const valueWidth = 100;
  const labelX = rightEdge - labelWidth - valueWidth - 10;
  const valueX = rightEdge - valueWidth;
  
  let y = startY;
  const lineHeight = 22;
  
  // Subtotal
  doc.fontSize(10)
     .fillColor(COLORS.text)
     .font('Helvetica')
     .text('Subtotal', labelX, y, { width: labelWidth, align: 'right' })
     .text(formatCurrency(Number(invoice.subtotal)), valueX, y, { width: valueWidth, align: 'right' });
  
  y += lineHeight;
  
  // Discount (if any)
  if (Number(invoice.discountAmount) > 0) {
    doc.fillColor(COLORS.success)
       .text('Discount', labelX, y, { width: labelWidth, align: 'right' })
       .text(`-${formatCurrency(Number(invoice.discountAmount))}`, valueX, y, { width: valueWidth, align: 'right' });
    y += lineHeight;
  }
  
  // Tax
  doc.fillColor(COLORS.text)
     .text('Tax', labelX, y, { width: labelWidth, align: 'right' })
     .text(formatCurrency(Number(invoice.taxAmount)), valueX, y, { width: valueWidth, align: 'right' });
  
  y += lineHeight + 5;
  
  // Divider
  doc.moveTo(labelX, y)
     .lineTo(rightEdge, y)
     .strokeColor(COLORS.border)
     .lineWidth(1)
     .stroke();
  
  y += 10;
  
  // Total
  doc.fontSize(14)
     .fillColor(COLORS.primary)
     .font('Helvetica-Bold')
     .text('Total', labelX, y, { width: labelWidth, align: 'right' })
     .text(formatCurrency(Number(invoice.totalAmount)), valueX, y, { width: valueWidth, align: 'right' });
  
  y += lineHeight + 5;
  
  // Amount paid (if any)
  if (Number(invoice.amountPaid) > 0) {
    doc.fontSize(10)
       .fillColor(COLORS.success)
       .font('Helvetica')
       .text('Amount Paid', labelX, y, { width: labelWidth, align: 'right' })
       .text(`-${formatCurrency(Number(invoice.amountPaid))}`, valueX, y, { width: valueWidth, align: 'right' });
    y += lineHeight;
  }
  
  // Amount due
  const amountDue = Number(invoice.amountDue);
  const dueColor = invoice.status === 'overdue' ? COLORS.danger : COLORS.primary;
  
  doc.fontSize(14)
     .fillColor(dueColor)
     .font('Helvetica-Bold')
     .text('Amount Due', labelX, y, { width: labelWidth, align: 'right' })
     .text(formatCurrency(amountDue), valueX, y, { width: valueWidth, align: 'right' });
  
  doc.y = y + 40;
}

function renderPaymentInstructions(doc: PDFKit.PDFDocument, billingAccount: BillingAccount, contentWidth: number, invoice?: any) {
  // Check if we need a new page
  if (doc.y > 600) {
    doc.addPage();
    doc.y = 50;
  }

  const startY = doc.y;

  // Section title
  doc.fontSize(12)
     .fillColor(COLORS.primary)
     .font('Helvetica-Bold')
     .text('Payment Instructions', 50, startY);

  doc.y = startY + 25;

  // Determine payment methods based on tier
  const isWeb3Customer = invoice?.subscriptionTier?.startsWith('web3_');
  const methods = isWeb3Customer ? ['wire', 'crypto'] : ['wire', 'ach'] as const;
  const boxWidth = (contentWidth - 30) / 2;
  let x = 50;
  
  methods.forEach((method) => {
    const info = PAYMENT_INSTRUCTIONS[method];
    
    // Box
    doc.rect(x, doc.y, boxWidth, 85)
       .strokeColor(COLORS.border)
       .lineWidth(1)
       .stroke();
    
    // Title
    doc.fontSize(10)
       .fillColor(COLORS.primary)
       .font('Helvetica-Bold')
       .text(info.title, x + 10, doc.y + 10, { width: boxWidth - 20 });
    
    // Details
    doc.fontSize(9)
       .fillColor(COLORS.text)
       .font('Helvetica');
    
    let detailY = doc.y + 28;
    
    if (method === 'ach') {
      const achInfo = PAYMENT_INSTRUCTIONS.ach;
      doc.text(`Bank: ${achInfo.bankName}`, x + 10, detailY, { width: boxWidth - 20 });
      detailY += 12;
      doc.text(`${achInfo.note}`, x + 10, detailY, { width: boxWidth - 20 });
    } else if (method === 'wire') {
      const wireInfo = PAYMENT_INSTRUCTIONS.wire;
      doc.text(`${wireInfo.note}`, x + 10, detailY, { width: boxWidth - 20 });
      detailY += 14;
      doc.fillColor(COLORS.lightText)
         .text('Preferred for enterprise customers', x + 10, detailY, { width: boxWidth - 20 });
    } else if (method === 'crypto') {
      const cryptoInfo = PAYMENT_INSTRUCTIONS.crypto;
      doc.text(`${cryptoInfo.note}`, x + 10, detailY, { width: boxWidth - 20 });
      detailY += 12;
      doc.text(`Networks: ${cryptoInfo.networks}`, x + 10, detailY, { width: boxWidth - 20 });
      detailY += 12;
      doc.fillColor(COLORS.lightText)
         .text(`${cryptoInfo.usdcAddress}`, x + 10, detailY, { width: boxWidth - 20 });
    }
    
    x += boxWidth + 15;
  });
  
  doc.y += 100;
  
  // Reference note
  doc.fontSize(9)
     .fillColor(COLORS.lightText)
     .font('Helvetica-Oblique')
     .text('Please include your invoice number as a reference when making payment.', 50, doc.y, { width: contentWidth, align: 'center' });
  
  doc.y += 30;
}

function renderFooter(doc: PDFKit.PDFDocument, invoice: Invoice, pageWidth: number) {
  const pageHeight = doc.page.height;
  const footerY = pageHeight - 100;
  
  // Move to footer position
  doc.y = footerY;
  
  // Divider
  doc.moveTo(50, footerY)
     .lineTo(pageWidth - 50, footerY)
     .strokeColor(COLORS.border)
     .lineWidth(1)
     .stroke();
  
  // Thank you message (customizable)
  const thankYouMessage = invoice.footerMessage || 
    'Thank you for your continued partnership with Halogate. We are committed to providing you with exceptional privacy compliance solutions and look forward to serving your organization.';
  
  doc.fontSize(10)
     .fillColor(COLORS.text)
     .font('Helvetica-Oblique')
     .text(thankYouMessage, 50, footerY + 15, { width: pageWidth - 100, align: 'center' });
  
  // Contact info
  doc.fontSize(9)
     .fillColor(COLORS.lightText)
     .font('Helvetica')
     .text(`Questions? Contact us at ${COMPANY_INFO.email}`, 50, footerY + 50, { width: pageWidth - 100, align: 'center' });
  
  // Website
  doc.text(COMPANY_INFO.website, 50, footerY + 65, { width: pageWidth - 100, align: 'center' });
}

// Utility functions
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatNumber(num: number): string {
  if (num === Math.floor(num)) {
    return num.toString();
  }
  return num.toFixed(2);
}

// Generate invoice number
export function generateInvoiceNumber(orgPrefix: string = 'HG'): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const random = (crypto.randomBytes(2).readUInt16BE(0) % 10000).toString().padStart(4, '0');
  return `${orgPrefix}-${year}${month}-${random}`;
}

// Generate receipt PDF
export function generateReceiptPDF(data: {
  payment: any;
  invoice: Invoice;
  billingAccount: BillingAccount;
  organizationName: string;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const { payment, invoice, billingAccount, organizationName } = data;
      
      const doc = new PDFDocument({
        size: 'LETTER',
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;
      
      // Header with logo
      const logoPath = path.join(process.cwd(), 'attached_assets', 'logo.png');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 50, { height: 28 });
      }
      
      doc.fontSize(24)
         .fillColor(HALOGATE_COLORS.deepNavy)
         .font('Helvetica-Bold')
         .text('HALOGATE', 220, 50);
      
      doc.fontSize(10)
         .fillColor(HALOGATE_COLORS.lightGray)
         .font('Helvetica')
         .text(COMPANY_INFO.tagline, 220, 78);
      
      // Receipt title
      doc.fontSize(28)
         .fillColor(COLORS.success)
         .font('Helvetica-Bold')
         .text('PAYMENT RECEIPT', pageWidth - 250, 50, { width: 200, align: 'right' });
      
      doc.fontSize(11)
         .fillColor(COLORS.text)
         .font('Helvetica')
         .text(`Receipt #${payment.receiptNumber}`, pageWidth - 250, 82, { width: 200, align: 'right' });
      
      // Divider
      doc.moveTo(50, 110)
         .lineTo(pageWidth - 50, 110)
         .strokeColor(COLORS.border)
         .lineWidth(1)
         .stroke();
      
      // Payment confirmation message
      doc.fontSize(14)
         .fillColor(COLORS.success)
         .font('Helvetica-Bold')
         .text('Payment Received - Thank You!', 50, 130, { width: pageWidth - 100, align: 'center' });
      
      // Payment details
      const detailsY = 170;
      const leftCol = 50;
      const rightCol = pageWidth / 2 + 20;
      
      const paymentDate = payment.settledAt || payment.processedAt || payment.initiatedAt;
      
      const details = [
        { label: 'Payment Date', value: format(new Date(paymentDate), 'MMMM d, yyyy') },
        { label: 'Payment Method', value: payment.paymentMethod?.toUpperCase() || 'ACH' },
        { label: 'Amount Paid', value: formatCurrency(Number(payment.amount)) },
        { label: 'Invoice Reference', value: `#${invoice.invoiceNumber}` },
        { label: 'Transaction ID', value: payment.transactionId || 'N/A' },
      ];
      
      let y = detailsY;
      details.forEach((detail, index) => {
        const x = index % 2 === 0 ? leftCol : rightCol;
        if (index > 0 && index % 2 === 0) y += 40;
        
        doc.fontSize(9)
           .fillColor(COLORS.lightText)
           .font('Helvetica')
           .text(detail.label, x, y);
        
        doc.fontSize(12)
           .fillColor(COLORS.text)
           .font('Helvetica-Bold')
           .text(detail.value, x, y + 14);
      });
      
      // Customer info
      y += 80;
      doc.fontSize(10)
         .fillColor(COLORS.lightText)
         .font('Helvetica-Bold')
         .text('RECEIVED FROM', 50, y);
      
      doc.fontSize(12)
         .fillColor(COLORS.text)
         .font('Helvetica-Bold')
         .text(billingAccount.billingName || organizationName, 50, y + 18);
      
      doc.fontSize(10)
         .font('Helvetica')
         .text(billingAccount.billingEmail || '', 50, y + 34);
      
      // Footer message
      const footerY = doc.page.height - 150;
      
      doc.moveTo(50, footerY)
         .lineTo(pageWidth - 50, footerY)
         .strokeColor(COLORS.border)
         .stroke();
      
      doc.fontSize(11)
         .fillColor(COLORS.text)
         .font('Helvetica-Oblique')
         .text(
           'We appreciate your prompt payment and continued trust in Halogate. This receipt confirms that your payment has been successfully processed and applied to your account.',
           50, footerY + 20,
           { width: pageWidth - 100, align: 'center' }
         );
      
      doc.fontSize(9)
         .fillColor(COLORS.lightText)
         .font('Helvetica')
         .text(`Questions? Contact us at ${COMPANY_INFO.email}`, 50, footerY + 60, { width: pageWidth - 100, align: 'center' });
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
