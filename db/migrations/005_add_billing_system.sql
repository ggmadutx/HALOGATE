-- Migration 005: Add Billing System with BitPay & VAT Support
-- Created: 2026-01-18
-- Purpose: Add customer billing accounts, invoicing, and cryptocurrency payment processing

-- ============================================================================
-- Billing Accounts Table
-- ============================================================================
-- Stores company billing information, VAT/tax details, and payment preferences

CREATE TABLE IF NOT EXISTS billing_accounts (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR NOT NULL UNIQUE REFERENCES org_profiles(id) ON DELETE CASCADE,

  -- Business Information
  is_business_customer BOOLEAN NOT NULL DEFAULT true,
  company_name TEXT NOT NULL,
  billing_email VARCHAR(255) NOT NULL,
  company_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state_province VARCHAR(100),
  postal_code VARCHAR(20) NOT NULL,
  country_code VARCHAR(2) NOT NULL, -- ISO 3166-1 alpha-2

  -- VAT/Tax Information
  tax_id_type VARCHAR(20), -- "EU_VAT", "UK_VAT", "US_EIN", etc.
  tax_id VARCHAR(50),
  tax_id_validated BOOLEAN DEFAULT false,
  tax_id_validated_at TIMESTAMP,
  tax_id_validation_response JSONB,

  -- Tax Treatment
  tax_exempt BOOLEAN DEFAULT false,
  tax_exempt_reason VARCHAR(50),
  default_tax_rate DECIMAL(5,2) DEFAULT 0.00,

  -- BitPay Integration
  bitpay_customer_id VARCHAR(100),

  -- Payment Preferences
  preferred_currency VARCHAR(10) DEFAULT 'USDC',
  auto_pay_enabled BOOLEAN DEFAULT false,

  -- Invoice Settings
  invoice_notes TEXT,
  po_number VARCHAR(50),

  -- Metadata
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX billing_accounts_org_profile_id_idx ON billing_accounts(org_profile_id);
CREATE INDEX billing_accounts_country_idx ON billing_accounts(country_code);

COMMENT ON TABLE billing_accounts IS 'Customer billing information with VAT/tax compliance';
COMMENT ON COLUMN billing_accounts.tax_exempt IS 'True if EU/UK reverse charge applies';
COMMENT ON COLUMN billing_accounts.preferred_currency IS 'BTC, ETH, USDC, USDT, DAI, or USD';

-- ============================================================================
-- Invoices Table
-- ============================================================================
-- Subscription invoices with VAT/tax calculations and BitPay payment links

CREATE TABLE IF NOT EXISTS invoices (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number VARCHAR(50) NOT NULL UNIQUE,

  -- Relationships
  org_subscription_id VARCHAR NOT NULL REFERENCES org_subscriptions(id) ON DELETE CASCADE,
  billing_account_id VARCHAR NOT NULL REFERENCES billing_accounts(id) ON DELETE CASCADE,
  org_profile_id VARCHAR NOT NULL REFERENCES org_profiles(id) ON DELETE CASCADE,

  -- Invoice Details
  status VARCHAR(20) NOT NULL DEFAULT 'draft',

  -- Billing Period
  billing_period_start TIMESTAMP NOT NULL,
  billing_period_end TIMESTAMP NOT NULL,

  -- Amounts (USD)
  subtotal DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) DEFAULT 0.00,
  overage_charges DECIMAL(10,2) DEFAULT 0.00,
  tax_amount DECIMAL(10,2) DEFAULT 0.00,
  total DECIMAL(10,2) NOT NULL,
  amount_paid DECIMAL(10,2) DEFAULT 0.00,
  amount_due DECIMAL(10,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD' NOT NULL,

  -- Tax Information
  tax_id_used VARCHAR(50),
  tax_rate DECIMAL(5,2) DEFAULT 0.00,
  tax_exempt BOOLEAN DEFAULT false,
  reverse_charge_applied BOOLEAN DEFAULT false,
  tax_note TEXT,

  -- Dates
  invoice_date TIMESTAMP NOT NULL DEFAULT NOW(),
  due_date TIMESTAMP NOT NULL,
  paid_at TIMESTAMP,
  voided_at TIMESTAMP,

  -- Line Items
  line_items JSONB NOT NULL,

  -- Payment
  payment_method VARCHAR(50),
  payment_currency VARCHAR(10),

  -- PDF
  pdf_url TEXT,
  pdf_generated_at TIMESTAMP,

  -- Notes
  customer_notes TEXT,
  internal_notes TEXT,

  -- Metadata
  attempt_count INTEGER DEFAULT 0,
  last_attempt_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX invoices_invoice_number_idx ON invoices(invoice_number);
CREATE INDEX invoices_org_profile_id_idx ON invoices(org_profile_id);
CREATE INDEX invoices_org_subscription_id_idx ON invoices(org_subscription_id);
CREATE INDEX invoices_status_idx ON invoices(status);
CREATE INDEX invoices_due_date_idx ON invoices(due_date);
CREATE INDEX invoices_org_status_idx ON invoices(org_profile_id, status);

COMMENT ON TABLE invoices IS 'Subscription invoices with VAT and cryptocurrency payment support';
COMMENT ON COLUMN invoices.reverse_charge_applied IS 'True if EU/UK B2B reverse charge applied';
COMMENT ON COLUMN invoices.line_items IS 'Array of {description, quantity, unitPrice, amount, type}';

-- ============================================================================
-- Payment Transactions Table
-- ============================================================================
-- Records all cryptocurrency payment attempts via BitPay

CREATE TABLE IF NOT EXISTS payment_transactions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id VARCHAR NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  billing_account_id VARCHAR NOT NULL REFERENCES billing_accounts(id) ON DELETE CASCADE,
  org_profile_id VARCHAR NOT NULL REFERENCES org_profiles(id) ON DELETE CASCADE,

  -- BitPay Details
  bitpay_invoice_id VARCHAR(100) NOT NULL UNIQUE,
  bitpay_invoice_url TEXT,
  bitpay_status VARCHAR(50) NOT NULL,

  -- Payment Details
  payment_currency VARCHAR(10) NOT NULL,
  amount_requested DECIMAL(20,8) NOT NULL,
  amount_paid DECIMAL(20,8),
  usd_equivalent DECIMAL(10,2) NOT NULL,
  exchange_rate DECIMAL(20,8),

  -- Blockchain Transaction
  transaction_id VARCHAR(200),
  blockchain_network VARCHAR(50),
  confirmations INTEGER DEFAULT 0,

  -- Timing
  requested_at TIMESTAMP NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMP,
  confirmed_at TIMESTAMP,
  expires_at TIMESTAMP,

  -- Webhook Data
  webhook_data JSONB,

  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX payment_transactions_invoice_id_idx ON payment_transactions(invoice_id);
CREATE INDEX payment_transactions_org_profile_id_idx ON payment_transactions(org_profile_id);
CREATE UNIQUE INDEX payment_transactions_bitpay_invoice_id_idx ON payment_transactions(bitpay_invoice_id);
CREATE INDEX payment_transactions_status_idx ON payment_transactions(bitpay_status);
CREATE INDEX payment_transactions_transaction_id_idx ON payment_transactions(transaction_id);

COMMENT ON TABLE payment_transactions IS 'Cryptocurrency payment records with blockchain transaction details';
COMMENT ON COLUMN payment_transactions.bitpay_status IS 'new, paid, confirmed, complete, expired, invalid';

-- ============================================================================
-- Billing Events Table
-- ============================================================================
-- Audit log for all billing-related events

CREATE TABLE IF NOT EXISTS billing_events (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR NOT NULL REFERENCES org_profiles(id) ON DELETE CASCADE,

  -- Event Details
  event_type VARCHAR(50) NOT NULL,
  event_source VARCHAR(50) NOT NULL,

  -- Related Entities
  invoice_id VARCHAR REFERENCES invoices(id) ON DELETE SET NULL,
  subscription_id VARCHAR REFERENCES org_subscriptions(id) ON DELETE SET NULL,
  payment_transaction_id VARCHAR REFERENCES payment_transactions(id) ON DELETE SET NULL,

  -- Event Data
  event_data JSONB,

  -- Metadata
  ip_address VARCHAR(45),
  user_agent TEXT,
  user_id VARCHAR,

  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX billing_events_org_profile_id_idx ON billing_events(org_profile_id);
CREATE INDEX billing_events_event_type_idx ON billing_events(event_type);
CREATE INDEX billing_events_created_at_idx ON billing_events(created_at);

COMMENT ON TABLE billing_events IS 'Audit trail for billing events (payments, subscriptions, refunds)';
COMMENT ON COLUMN billing_events.event_type IS 'invoice.created, payment.succeeded, subscription.upgraded, etc.';

-- ============================================================================
-- Functions & Triggers
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_billing_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER billing_accounts_updated_at
  BEFORE UPDATE ON billing_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_billing_updated_at();

CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_billing_updated_at();

CREATE TRIGGER payment_transactions_updated_at
  BEFORE UPDATE ON payment_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_billing_updated_at();

-- ============================================================================
-- Seed Data (Optional)
-- ============================================================================

-- Example invoice number sequence (you can implement your own logic)
-- Format: INV-YYYY-NNNNN

COMMENT ON DATABASE postgres IS 'Billing system migration complete - BitPay + VAT support active';
