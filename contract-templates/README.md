# Halogate Contract Templates

This directory contains production-ready contract templates for both Traditional and Web3 compliance tracks.

## Files

1. **TRADITIONAL_TRACK_CONTRACT.md** - For standard compliance customers (GDPR, SOC 2, ISO 27001, etc.)
2. **WEB3_TRACK_CONTRACT.md** - For blockchain compliance customers (Travel Rule, MiCA, crypto-shredding, etc.)

## How to Use

### Step 1: Select the Right Template

- **Traditional Track:** Use for companies with NO blockchain operations
  - Price range: $974/mo - $9,099/mo
  - Payment terms: Net 30
  - Payment methods: Wire transfer, ACH, check

- **Web3 Track:** Use for crypto exchanges, DeFi, stablecoins, DAOs
  - Price range: $14,999/mo - $120,000/mo
  - Payment terms: Net 15
  - Payment methods: Wire transfer, USDC/USDT stablecoins

### Step 2: Fill in Customer Details

Replace all placeholders in SQUARE BRACKETS with actual information:

```
[COMPANY LEGAL NAME] → "Acme Crypto Exchange, Inc."
[ADDRESS LINE 1] → "123 Main Street, Suite 500"
[CITY, STATE ZIP, COUNTRY] → "Singapore 048619, Singapore"
[CUSTOMER EMAIL] → "legal@acmecrypto.com"
[TAX ID] → "123-45-6789" or "VAT: GB123456789"
[TIER NAME] → "Web3 Enterprise"
[AMOUNT] → "$39,999"
[START DATE] → "February 1, 2026"
[NUMBER] → Actual number based on tier (e.g., "25 user seats")
```

### Step 3: Select Checkboxes

Mark appropriate options with ☑ instead of ☐:

```
☐ Monthly billing → ☑ Monthly billing
☐ Wire Transfer → ☑ Wire Transfer
☐ 12 months (Annual Contract) → ☑ 12 months (Annual Contract)
```

### Step 4: Customize Terms (Optional)

You may adjust:

- Billing cycles (monthly, quarterly, annual)
- Payment discounts
- Usage limits (seats, storage, API calls)
- Support SLA response times
- Custom terms for enterprise customers

### Step 5: Add Exhibits

Attach the following documents as exhibits:

- **Exhibit A:** Data Processing Agreement (DPA)
- **Exhibit B:** Service Level Agreement (SLA) Details
- **Exhibit C:** Acceptable Use Policy
- **Exhibit D:** Security and Compliance Documentation
- **Exhibit E:** (Web3 only) Crypto-Shredding Technical Specifications
- **Exhibit F:** (Web3 only) Travel Rule Implementation Guide
- **Exhibit G:** (Web3 only) Stablecoin Payment Instructions

### Step 6: Legal Review

**IMPORTANT:** Have contracts reviewed by your legal counsel before signing. These templates are starting points, not legal advice.

### Step 7: Electronic Signature

Use DocuSign, Adobe Sign, or similar e-signature platform for execution:

1. Upload completed contract
2. Add signature fields for both parties
3. Send to customer for signature
4. Store signed contract securely

## Payment Terms Summary

| Track           | Monthly Price      | Payment Terms | Methods          | Discount (Annual) |
| --------------- | ------------------ | ------------- | ---------------- | ----------------- |
| **Traditional** | $974 - $9,099      | Net 30        | Wire, ACH        | 10-20%            |
| **Web3**        | $14,999 - $120,000 | Net 15        | Wire, USDC, USDT | 10%               |

## Key Differences: Traditional vs Web3

| Feature                   | Traditional Track | Web3 Track          |
| ------------------------- | ----------------- | ------------------- |
| **Payment Terms**         | Net 30            | Net 15              |
| **Renewal Notice**        | 30 days           | 60 days             |
| **Price Increase Cap**    | 10%/year          | 15%/year            |
| **SLA Uptime**            | 99.5%             | 99.5-99.99%         |
| **Support Hours**         | Business hours    | 24/7 (Ultimate)     |
| **Late Payment Interest** | 1.5%/month        | 2%/month            |
| **Crypto Payments**       | No                | Yes (USDC/USDT)     |
| **Regulatory Rep**        | No                | Yes (Ultimate only) |

## Pricing Tier Quick Reference

### Traditional Track

- **Essentials:** $974/mo - 1 seat, basic frameworks
- **DIY:** $1,299/mo - 2 seats, self-serve
- **Starter:** $2,499/mo - 8 seats, guided onboarding
- **Professional:** $4,999/mo - 25 seats, premium features
- **Enterprise:** $6,999/mo - 75 seats, dedicated support
- **Enterprise Plus:** $9,099/mo - 200 seats, white-glove service

### Web3 Track

- **Web3 Professional:** $14,999/mo - Blockchain essentials
- **Web3 Enterprise:** $39,999/mo - Full blockchain suite
- **Web3 Enterprise Plus:** $69,999/mo - Advanced DeFi + DAO
- **Web3 Ultimate:** $120,000/mo - Regulatory representation

## Tips for High-Value Contracts ($40k+/mo)

For Web3 Enterprise and above:

1. **Recommend annual contracts** - Better cash flow, 10% discount
2. **Offer quarterly payments** - For Web3 Ultimate, suggest $360k/quarter
3. **Include executive sponsor** - Assign dedicated Halogate executive
4. **Customize SLA** - Negotiate uptime guarantees and response times
5. **Add regulatory rep** - Web3 Ultimate includes meeting attendance
6. **Private deployment option** - On-premise or dedicated cloud for Ultimate

## Common Customizations

### For Startups (Traditional Track)

- Monthly billing (no annual commitment)
- Graduated pricing (start low, scale up)
- Extended payment terms (Net 45 for early-stage)

### For Enterprise (Traditional Track)

- Annual contracts with quarterly invoicing
- Volume discounts for multi-year commitments
- Custom SLA with financial penalties
- Dedicated account manager

### For Crypto Exchanges (Web3 Track)

- Quarterly billing for cash flow optimization
- Stablecoin payment option
- 24/7 support with 1-hour response SLA
- Regulatory meeting attendance (Ultimate)

### For DeFi Protocols (Web3 Track)

- DAO-friendly payment structures
- Multi-signature wallet integration
- On-chain payment verification
- Token holder compliance tracking

## Invoicing Process

1. **Generate Invoice:**
   - Use invoice generator at `server/invoiceGenerator.ts`
   - Includes wire/ACH/crypto payment instructions
   - Includes contract reference number

2. **Send Invoice:**
   - Email to customer billing contact
   - Include payment instructions
   - Set calendar reminder for Net 15/30 due date

3. **Payment Confirmation:**
   - Mark invoice as paid in billing system
   - Send payment receipt
   - Update customer subscription status

4. **Late Payment Follow-Up:**
   - Day 16/31: Friendly reminder email
   - Day 23/38: Second notice with late fees
   - Day 30/45: Final notice before suspension
   - Day 37/52: Service suspension + reinstatement fee

## Bank Account Setup

Before using these contracts, ensure you have:

1. **Business Bank Account**
   - Mercury, Brex, or traditional bank
   - Wire transfer capabilities
   - ACH payment processing

2. **Bank Details for Invoices**
   - Bank name
   - Routing number
   - Account number
   - SWIFT code (for international)

3. **Crypto Wallet (Web3 customers only)**
   - USDC/USDT wallet addresses
   - Separate addresses for Ethereum, Polygon, Arbitrum
   - Cold storage for received payments

## Accounting Integration

Compatible with:

- QuickBooks Online
- Xero
- Wave Accounting
- FreshBooks
- NetSuite (for enterprise)

Export invoice data as CSV or integrate via API.

## Legal Disclaimers

**THESE TEMPLATES ARE PROVIDED FOR INFORMATIONAL PURPOSES ONLY.**

- Not a substitute for legal advice
- Consult qualified legal counsel before use
- Adapt to your specific business needs
- Comply with local contract law requirements
- Update regularly to reflect regulatory changes

**Halogate makes no warranties regarding the legal sufficiency of these templates.**

## Questions?

- **Sales:** sales@halogate.io
- **Legal:** legal@halogate.io
- **Billing:** billing@halogate.io
- **Web3 Support:** support@halogate.io

---

**Last Updated:** January 2026
**Version:** 1.0
