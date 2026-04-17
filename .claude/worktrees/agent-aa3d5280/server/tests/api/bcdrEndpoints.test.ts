import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';

vi.mock('../../db', () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          orderBy: vi.fn().mockResolvedValue([]),
        }),
      }),
    }),
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ id: 'test-plan-1', planName: 'Test Plan', planType: 'disaster_recovery' }]),
      }),
    }),
  },
}));

vi.mock('../../logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

function calculateDashboardStats(plans: any[], tests: any[]) {
  const now = new Date();

  const plansByType: Record<string, number> = {};
  let plansWithOverdueTests = 0;
  let plansWithNoTests = 0;

  for (const plan of plans) {
    const pt = plan.planType || "unknown";
    plansByType[pt] = (plansByType[pt] || 0) + 1;

    const planTests = tests.filter((t: any) => t.planId === plan.id);
    if (planTests.length === 0) {
      plansWithNoTests++;
    }

    if (plan.nextTestDate && new Date(plan.nextTestDate) < now) {
      plansWithOverdueTests++;
    }
  }

  const testsByStatus: Record<string, number> = {};
  for (const test of tests) {
    const status = test.status || "scheduled";
    testsByStatus[status] = (testsByStatus[status] || 0) + 1;
  }

  const gaps: string[] = [];
  if (plansWithNoTests > 0) {
    gaps.push(`${plansWithNoTests} plan(s) have never been tested`);
  }
  if (plansWithOverdueTests > 0) {
    gaps.push(`${plansWithOverdueTests} plan(s) have overdue test dates`);
  }
  const failedTests = testsByStatus["failed"] || 0;
  if (failedTests > 0) {
    gaps.push(`${failedTests} test(s) have failed`);
  }

  return {
    plans: {
      total: plans.length,
      byType: plansByType,
      withOverdueTests: plansWithOverdueTests,
      withNoTests: plansWithNoTests,
    },
    tests: {
      total: tests.length,
      byStatus: testsByStatus,
    },
    gaps,
  };
}

describe('BCDR Dashboard Stats', () => {
  describe('calculateDashboardStats', () => {
    it('should return zero totals for empty data', () => {
      const result = calculateDashboardStats([], []);

      expect(result.plans.total).toBe(0);
      expect(result.tests.total).toBe(0);
      expect(result.gaps).toEqual([]);
    });

    it('should count plans by type', () => {
      const plans = [
        { id: '1', planType: 'disaster_recovery', planName: 'DR Plan' },
        { id: '2', planType: 'business_continuity', planName: 'BC Plan' },
        { id: '3', planType: 'disaster_recovery', planName: 'DR Plan 2' },
      ];

      const result = calculateDashboardStats(plans, []);

      expect(result.plans.total).toBe(3);
      expect(result.plans.byType['disaster_recovery']).toBe(2);
      expect(result.plans.byType['business_continuity']).toBe(1);
    });

    it('should identify plans with no tests', () => {
      const plans = [
        { id: '1', planType: 'disaster_recovery', planName: 'DR Plan' },
        { id: '2', planType: 'business_continuity', planName: 'BC Plan' },
      ];

      const tests = [
        { id: 't1', planId: '1', status: 'completed' },
      ];

      const result = calculateDashboardStats(plans, tests);

      expect(result.plans.withNoTests).toBe(1);
      expect(result.gaps).toContain('1 plan(s) have never been tested');
    });

    it('should identify plans with overdue tests', () => {
      const pastDate = new Date(Date.now() - 86400000).toISOString();
      const plans = [
        { id: '1', planType: 'disaster_recovery', planName: 'DR Plan', nextTestDate: pastDate },
      ];

      const result = calculateDashboardStats(plans, []);

      expect(result.plans.withOverdueTests).toBe(1);
      expect(result.gaps.some((g: string) => g.includes('overdue'))).toBe(true);
    });

    it('should not flag future test dates as overdue', () => {
      const futureDate = new Date(Date.now() + 86400000 * 30).toISOString();
      const plans = [
        { id: '1', planType: 'disaster_recovery', planName: 'DR Plan', nextTestDate: futureDate },
      ];

      const result = calculateDashboardStats(plans, []);

      expect(result.plans.withOverdueTests).toBe(0);
    });

    it('should count tests by status', () => {
      const tests = [
        { id: 't1', planId: '1', status: 'completed' },
        { id: 't2', planId: '1', status: 'completed' },
        { id: 't3', planId: '1', status: 'failed' },
        { id: 't4', planId: '2', status: 'scheduled' },
      ];

      const result = calculateDashboardStats([], tests);

      expect(result.tests.total).toBe(4);
      expect(result.tests.byStatus['completed']).toBe(2);
      expect(result.tests.byStatus['failed']).toBe(1);
      expect(result.tests.byStatus['scheduled']).toBe(1);
    });

    it('should report failed tests in gaps', () => {
      const tests = [
        { id: 't1', planId: '1', status: 'failed' },
        { id: 't2', planId: '1', status: 'failed' },
      ];

      const result = calculateDashboardStats([], tests);

      expect(result.gaps.some((g: string) => g.includes('2 test(s) have failed'))).toBe(true);
    });

    it('should handle plans with unknown type', () => {
      const plans = [
        { id: '1', planName: 'No Type Plan' },
      ];

      const result = calculateDashboardStats(plans, []);

      expect(result.plans.byType['unknown']).toBe(1);
    });

    it('should handle tests with no status', () => {
      const tests = [
        { id: 't1', planId: '1' },
      ];

      const result = calculateDashboardStats([], tests);

      expect(result.tests.byStatus['scheduled']).toBe(1);
    });
  });
});

describe('BCDR Plan Validation', () => {
  const bcdrPlanSchema = z.object({
    planName: z.string().min(1),
    planType: z.string().min(1),
    description: z.string().optional(),
    status: z.string().optional(),
    rto: z.number().optional(),
    rpo: z.number().optional(),
    orgProfileId: z.string().min(1),
  });

  it('should validate valid plan data', () => {
    const result = bcdrPlanSchema.safeParse({
      planName: 'Disaster Recovery Plan',
      planType: 'disaster_recovery',
      description: 'Main DR plan',
      orgProfileId: 'org-123',
    });
    expect(result.success).toBe(true);
  });

  it('should reject missing plan name', () => {
    const result = bcdrPlanSchema.safeParse({
      planType: 'disaster_recovery',
      orgProfileId: 'org-123',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing plan type', () => {
    const result = bcdrPlanSchema.safeParse({
      planName: 'DR Plan',
      orgProfileId: 'org-123',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing org profile id', () => {
    const result = bcdrPlanSchema.safeParse({
      planName: 'DR Plan',
      planType: 'disaster_recovery',
    });
    expect(result.success).toBe(false);
  });

  it('should accept numeric RTO and RPO values', () => {
    const result = bcdrPlanSchema.safeParse({
      planName: 'DR Plan',
      planType: 'disaster_recovery',
      rto: 4,
      rpo: 1,
      orgProfileId: 'org-123',
    });
    expect(result.success).toBe(true);
  });
});
