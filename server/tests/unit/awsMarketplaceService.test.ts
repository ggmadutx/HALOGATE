/**
 * Unit tests for awsMarketplaceService.ts
 *
 * Tests the pure utility functions and the DB-driven subscription notification
 * handler. AWS SDK calls are mocked so no real AWS credentials are required.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ── AWS SDK mocks ──────────────────────────────────────────────────────────────

// vi.hoisted ensures mock variables are initialised before vi.mock factories run
const { mockMeteringSend, mockEntitlementSend } = vi.hoisted(() => ({
  mockMeteringSend: vi.fn(),
  mockEntitlementSend: vi.fn(),
}));

vi.mock('@aws-sdk/client-marketplace-metering', () => ({
  // Must use regular function (not arrow) so it can be called with `new`
  MarketplaceMeteringClient: vi.fn(function() { return { send: mockMeteringSend }; }),
  BatchMeterUsageCommand: vi.fn(function(input: any) { return { input }; }),
  ResolveCustomerCommand: vi.fn(function(input: any) { return { input }; }),
  UsageRecord: {},
}));

vi.mock('@aws-sdk/client-marketplace-entitlement-service', () => ({
  MarketplaceEntitlementServiceClient: vi.fn(function() { return { send: mockEntitlementSend }; }),
  GetEntitlementsCommand: vi.fn(function(input: any) { return { input }; }),
}));

// ── DB mock ────────────────────────────────────────────────────────────────────
// Path is relative to this test file: ../../db resolves to server/db (same as
// what awsMarketplaceService.ts imports via "../db" relative to server/services/)

const { mockDbUpdate } = vi.hoisted(() => ({ mockDbUpdate: vi.fn() }));

vi.mock('../../db', () => ({
  db: {
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: mockDbUpdate,
      })),
    })),
  },
}));

vi.mock('../../lib/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock('@shared/schema', () => ({
  marketplaceSubscriptions: {
    awsCustomerIdentifier: 'aws_customer_identifier',
  },
  eq: vi.fn(),
}));

import {
  isMarketplaceConfigured,
  getMarketplaceStatus,
  hasActiveSubscription,
  handleSubscriptionNotification,
  resolveCustomer,
} from '../../services/awsMarketplaceService';

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('isMarketplaceConfigured', () => {
  const origEnv = process.env;

  beforeEach(() => {
    process.env = { ...origEnv };
  });

  afterEach(() => {
    process.env = origEnv;
  });

  it('returns true when required env vars are set', () => {
    process.env.AWS_MARKETPLACE_PRODUCT_CODE = 'prod-code-123';
    process.env.AWS_REGION = 'us-east-1';
    expect(isMarketplaceConfigured()).toBe(true);
  });

  it('returns false when AWS_MARKETPLACE_PRODUCT_CODE is missing', () => {
    delete process.env.AWS_MARKETPLACE_PRODUCT_CODE;
    process.env.AWS_REGION = 'us-east-1';
    expect(isMarketplaceConfigured()).toBe(false);
  });

  it('returns false when AWS_REGION is missing', () => {
    process.env.AWS_MARKETPLACE_PRODUCT_CODE = 'prod-code-123';
    delete process.env.AWS_REGION;
    expect(isMarketplaceConfigured()).toBe(false);
  });

  it('returns false when both env vars are missing', () => {
    delete process.env.AWS_MARKETPLACE_PRODUCT_CODE;
    delete process.env.AWS_REGION;
    expect(isMarketplaceConfigured()).toBe(false);
  });
});

describe('getMarketplaceStatus', () => {
  const origEnv = process.env;

  beforeEach(() => {
    process.env = { ...origEnv };
  });

  afterEach(() => {
    process.env = origEnv;
  });

  it('returns NOT_SET defaults when env vars are absent', () => {
    delete process.env.AWS_MARKETPLACE_PRODUCT_CODE;
    delete process.env.AWS_REGION;
    const status = getMarketplaceStatus();
    expect(status.productCode).toBe('NOT_SET');
    expect(status.region).toBe('NOT_SET');
    expect(status.configured).toBe(false);
  });

  it('reflects actual env var values', () => {
    process.env.AWS_MARKETPLACE_PRODUCT_CODE = 'my-product';
    process.env.AWS_REGION = 'eu-west-1';
    const status = getMarketplaceStatus();
    expect(status.productCode).toBe('my-product');
    expect(status.region).toBe('eu-west-1');
    expect(status.configured).toBe(true);
  });
});

describe('resolveCustomer', () => {
  const origEnv = process.env;
  const origNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    process.env = { ...origEnv };
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env = origEnv;
    process.env.NODE_ENV = origNodeEnv;
  });

  it('returns mock customer data in development mode', async () => {
    process.env.NODE_ENV = 'development';
    process.env.AWS_MARKETPLACE_PRODUCT_CODE = 'dev-product';

    const customer = await resolveCustomer('any-token');

    expect(customer.customerIdentifier).toBeDefined();
    expect(customer.customerAWSAccountId).toBe('123456789012');
  });
});

describe('hasActiveSubscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear module-level env var check for product code
    process.env.AWS_MARKETPLACE_PRODUCT_CODE = 'test-product';
  });

  it('returns true when a valid non-expired entitlement exists', async () => {
    const futureDate = new Date(Date.now() + 30 * 86400000); // 30 days from now
    mockEntitlementSend.mockResolvedValueOnce({
      Entitlements: [
        {
          ProductCode: 'test-product',
          Dimension: 'FreeTier',
          Value: { IntegerValue: 1 },
          ExpirationDate: futureDate,
        },
      ],
    });

    const result = await hasActiveSubscription('cust-001');
    expect(result).toBe(true);
  });

  it('returns true when entitlement has no expiration date', async () => {
    mockEntitlementSend.mockResolvedValueOnce({
      Entitlements: [
        {
          ProductCode: 'test-product',
          Dimension: 'FreeTier',
          Value: { IntegerValue: 0 },
          // No ExpirationDate
        },
      ],
    });

    const result = await hasActiveSubscription('cust-002');
    expect(result).toBe(true);
  });

  it('returns false when no entitlements exist', async () => {
    mockEntitlementSend.mockResolvedValueOnce({ Entitlements: [] });

    const result = await hasActiveSubscription('cust-003');
    expect(result).toBe(false);
  });

  it('returns false when all entitlements are expired', async () => {
    const pastDate = new Date(Date.now() - 86400000); // yesterday
    mockEntitlementSend.mockResolvedValueOnce({
      Entitlements: [
        {
          ProductCode: 'test-product',
          Dimension: 'FreeTier',
          Value: { IntegerValue: 1 },
          ExpirationDate: pastDate,
        },
      ],
    });

    const result = await hasActiveSubscription('cust-004');
    expect(result).toBe(false);
  });

  it('returns false when getEntitlements throws', async () => {
    mockEntitlementSend.mockRejectedValueOnce(new Error('AWS API error'));

    const result = await hasActiveSubscription('cust-005');
    expect(result).toBe(false);
  });
});

describe('handleSubscriptionNotification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbUpdate.mockResolvedValue([{}]);
  });

  it('calls DB update for subscribe-success', async () => {
    await handleSubscriptionNotification({
      action: 'subscribe-success',
      customerIdentifier: 'cust-abc',
      productCode: 'prod-xyz',
    });

    expect(mockDbUpdate).toHaveBeenCalledOnce();
  });

  it('calls DB update for subscribe-fail', async () => {
    await handleSubscriptionNotification({
      action: 'subscribe-fail',
      customerIdentifier: 'cust-abc',
      productCode: 'prod-xyz',
    });

    expect(mockDbUpdate).toHaveBeenCalledOnce();
  });

  it('calls DB update for unsubscribe-pending', async () => {
    await handleSubscriptionNotification({
      action: 'unsubscribe-pending',
      customerIdentifier: 'cust-abc',
      productCode: 'prod-xyz',
    });

    expect(mockDbUpdate).toHaveBeenCalledOnce();
  });

  it('calls DB update for unsubscribe-success', async () => {
    await handleSubscriptionNotification({
      action: 'unsubscribe-success',
      customerIdentifier: 'cust-abc',
      productCode: 'prod-xyz',
    });

    expect(mockDbUpdate).toHaveBeenCalledOnce();
  });

  it('re-throws when DB update fails', async () => {
    mockDbUpdate.mockRejectedValueOnce(new Error('DB error'));

    await expect(
      handleSubscriptionNotification({
        action: 'subscribe-success',
        customerIdentifier: 'cust-fail',
        productCode: 'prod-xyz',
      })
    ).rejects.toThrow('DB error');
  });
});
