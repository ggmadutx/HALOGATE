import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../db', () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      }),
    }),
    query: {
      evidenceItems: { findMany: vi.fn().mockResolvedValue([]) },
      policies: { findMany: vi.fn().mockResolvedValue([]) },
      complianceControls: { findMany: vi.fn().mockResolvedValue([]) },
      trainingProgress: { findMany: vi.fn().mockResolvedValue([]) },
      vendorRegistry: { findMany: vi.fn().mockResolvedValue([]) },
      auditFindings: { findMany: vi.fn().mockResolvedValue([]) },
      evidenceRequirements: { findMany: vi.fn().mockResolvedValue([]) },
      capaRegister: { findMany: vi.fn().mockResolvedValue([]) },
      bcdrPlans: { findMany: vi.fn().mockResolvedValue([]) },
      bcdrTests: { findMany: vi.fn().mockResolvedValue([]) },
      incidents: { findMany: vi.fn().mockResolvedValue([]) },
    },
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

import { calculateAuditReadiness } from '../../services/auditReadinessCalculator';

describe('Audit Readiness Calculator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('calculateAuditReadiness', () => {
    it('should return a score between 0 and 100', async () => {
      const result = await calculateAuditReadiness(1);

      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);
    });

    it('should return all required categories', async () => {
      const result = await calculateAuditReadiness(1);

      expect(result.categories).toHaveProperty('evidence');
      expect(result.categories).toHaveProperty('policies');
      expect(result.categories).toHaveProperty('controls');
      expect(result.categories).toHaveProperty('training');
      expect(result.categories).toHaveProperty('vendors');
      expect(result.categories).toHaveProperty('capa');
      expect(result.categories).toHaveProperty('bcdr');
      expect(result.categories).toHaveProperty('documents');
    });

    it('should have valid category structure for each category', async () => {
      const result = await calculateAuditReadiness(1);

      Object.values(result.categories).forEach((category) => {
        expect(category).toHaveProperty('completed');
        expect(category).toHaveProperty('total');
        expect(category).toHaveProperty('percentage');
        expect(category).toHaveProperty('status');
        expect(typeof category.completed).toBe('number');
        expect(typeof category.total).toBe('number');
        expect(typeof category.percentage).toBe('number');
        expect(['good', 'warning', 'critical']).toContain(category.status);
      });
    });

    it('should have valid category percentages', async () => {
      const result = await calculateAuditReadiness(1);

      Object.values(result.categories).forEach((category) => {
        expect(category.percentage).toBeGreaterThanOrEqual(0);
        expect(category.percentage).toBeLessThanOrEqual(100);
      });
    });

    it('should return valid overall status', async () => {
      const result = await calculateAuditReadiness(1);

      expect(['audit_ready', 'needs_work', 'critical_gaps']).toContain(result.overallStatus);
    });

    it('should return blockers as an array', async () => {
      const result = await calculateAuditReadiness(1);

      expect(Array.isArray(result.blockers)).toBe(true);
    });

    it('should return framework readiness as an array', async () => {
      const result = await calculateAuditReadiness(1);

      expect(Array.isArray(result.frameworkReadiness)).toBe(true);
    });

    it('should return upcoming deadlines as an array', async () => {
      const result = await calculateAuditReadiness(1);

      expect(Array.isArray(result.upcomingDeadlines)).toBe(true);
    });

    it('should return recent progress as an array', async () => {
      const result = await calculateAuditReadiness(1);

      expect(Array.isArray(result.recentProgress)).toBe(true);
    });

    it('should map overall score to correct status thresholds', async () => {
      const result = await calculateAuditReadiness(1);

      if (result.overallScore >= 85) {
        expect(result.overallStatus).toBe('audit_ready');
      } else if (result.overallScore >= 60) {
        expect(result.overallStatus).toBe('needs_work');
      } else {
        expect(result.overallStatus).toBe('critical_gaps');
      }
    });

    it('should calculate overall score as average of 8 categories', async () => {
      const result = await calculateAuditReadiness(1);

      const categoryValues = Object.values(result.categories);
      expect(categoryValues.length).toBe(8);

      const sum = categoryValues.reduce((acc, cat) => acc + cat.percentage, 0);
      const expectedScore = Math.round(sum / 8);
      expect(result.overallScore).toBe(expectedScore);
    });
  });

  describe('Error Handling', () => {
    it('should return safe defaults when database query fails', async () => {
      const { db } = await import('../../db');
      (db.select as any).mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockRejectedValue(new Error('DB connection failed')),
        }),
      });

      const result = await calculateAuditReadiness(999);

      expect(result.overallScore).toBe(0);
      expect(result.overallStatus).toBe('needs_work');
      expect(result.blockers).toEqual([]);
    });
  });
});
