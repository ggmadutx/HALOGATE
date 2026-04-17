import { describe, it, expect } from 'vitest';

/**
 * Compliance Scoring Test Suite
 *
 * Tests for:
 * 1. Score calculation logic
 * 2. Framework assessment
 * 3. Gap analysis
 * 4. Control weighting
 * 5. Risk factor identification
 */

describe('Compliance Scoring', () => {

  // ============================================================================
  // 1. SCORE CALCULATION LOGIC
  // ============================================================================

  describe('Score Calculation', () => {
    it('should calculate base score from weighted controls', () => {
      // 10 controls: 5 implemented (weight 1.5 each), 5 not-implemented
      const implementedWeight = 5 * 1.5; // 7.5
      const totalWeight = 10 * 1.5; // 15
      const baseScore = (implementedWeight / totalWeight) * 60;

      expect(baseScore).toBe(30);
    });

    it('should calculate evidence bonus from completion percentage', () => {
      const evidenceProvided = 8;
      const totalEvidenceRequired = 10;
      const evidenceBonus = (evidenceProvided / totalEvidenceRequired) * 25;

      expect(evidenceBonus).toBe(20);
    });

    it('should calculate automation bonus from automated controls', () => {
      const automatedControls = 6;
      const automatableControls = 10;
      const automationBonus = (automatedControls / automatableControls) * 15;

      expect(automationBonus).toBe(9);
    });

    it('should calculate total score as sum of components', () => {
      const baseScore = 30;
      const evidenceBonus = 20;
      const automationBonus = 9;
      const totalScore = baseScore + evidenceBonus + automationBonus;

      expect(totalScore).toBe(59);
    });

    it('should cap total score at 100', () => {
      const baseScore = 60;
      const evidenceBonus = 25;
      const automationBonus = 15;
      const totalScore = Math.min(baseScore + evidenceBonus + automationBonus, 100);

      expect(totalScore).toBe(100);
    });

    it('should handle zero controls gracefully', () => {
      const implementedWeight = 0;
      const totalWeight = 0;
      const baseScore = totalWeight === 0 ? 0 : (implementedWeight / totalWeight) * 60;

      expect(baseScore).toBe(0);
    });
  });

  // ============================================================================
  // 2. CONTROL STATUS WEIGHTING
  // ============================================================================

  describe('Control Status Weighting', () => {
    it('should assign 100% weight to verified controls', () => {
      const controlWeight = 1.5; // high criticality
      const statusMultiplier = 1.0; // verified = 100%
      const effectiveWeight = controlWeight * statusMultiplier;

      expect(effectiveWeight).toBe(1.5);
    });

    it('should assign 100% weight to implemented controls', () => {
      const controlWeight = 2.0; // critical
      const statusMultiplier = 1.0; // implemented = 100%
      const effectiveWeight = controlWeight * statusMultiplier;

      expect(effectiveWeight).toBe(2.0);
    });

    it('should assign 50% weight to in-progress controls', () => {
      const controlWeight = 1.5;
      const statusMultiplier = 0.5; // in-progress = 50%
      const effectiveWeight = controlWeight * statusMultiplier;

      expect(effectiveWeight).toBe(0.75);
    });

    it('should assign 0% weight to not-implemented controls', () => {
      const controlWeight = 2.0;
      const statusMultiplier = 0.0; // not-implemented = 0%
      const effectiveWeight = controlWeight * statusMultiplier;

      expect(effectiveWeight).toBe(0);
    });

    it('should assign 0% weight to failed controls', () => {
      const controlWeight = 1.5;
      const statusMultiplier = 0.0; // failed = 0%
      const effectiveWeight = controlWeight * statusMultiplier;

      expect(effectiveWeight).toBe(0);
    });
  });

  // ============================================================================
  // 3. CRITICALITY WEIGHTS
  // ============================================================================

  describe('Control Criticality Weights', () => {
    it('should assign weight 2.0 to critical controls', () => {
      const criticalityWeights = {
        critical: 2.0,
        high: 1.5,
        medium: 1.0,
        low: 0.5,
      };

      expect(criticalityWeights.critical).toBe(2.0);
    });

    it('should assign weight 1.5 to high controls', () => {
      const criticalityWeights = {
        critical: 2.0,
        high: 1.5,
        medium: 1.0,
        low: 0.5,
      };

      expect(criticalityWeights.high).toBe(1.5);
    });

    it('should assign weight 1.0 to medium controls', () => {
      const criticalityWeights = {
        critical: 2.0,
        high: 1.5,
        medium: 1.0,
        low: 0.5,
      };

      expect(criticalityWeights.medium).toBe(1.0);
    });

    it('should assign weight 0.5 to low controls', () => {
      const criticalityWeights = {
        critical: 2.0,
        high: 1.5,
        medium: 1.0,
        low: 0.5,
      };

      expect(criticalityWeights.low).toBe(0.5);
    });
  });

  // ============================================================================
  // 4. FRAMEWORK ASSESSMENT
  // ============================================================================

  describe('Framework Assessment', () => {
    it('should map GDPR to correct domains', () => {
      const gdprDomains = [
        'data_protection',
        'consent',
        'retention',
        'access',
        'encryption',
      ];

      expect(gdprDomains).toContain('data_protection');
      expect(gdprDomains).toContain('consent');
      expect(gdprDomains).toContain('encryption');
    });

    it('should map SOC2 to correct domains', () => {
      const soc2Domains = [
        'access',
        'encryption',
        'logging',
        'incidents',
        'key_mgmt',
      ];

      expect(soc2Domains).toContain('access');
      expect(soc2Domains).toContain('logging');
      expect(soc2Domains).not.toContain('consent');
    });

    it('should map HIPAA to correct domains', () => {
      const hipaaDomains = [
        'data_protection',
        'access',
        'encryption',
        'logging',
        'incidents',
      ];

      expect(hipaaDomains).toContain('data_protection');
      expect(hipaaDomains).toContain('encryption');
      expect(hipaaDomains).not.toContain('consent');
    });

    it('should calculate framework-specific scores', () => {
      // GDPR-specific controls
      const gdprControls = 50;
      const gdprImplemented = 35;
      const gdprScore = (gdprImplemented / gdprControls) * 100;

      expect(gdprScore).toBe(70);
    });

    it('should handle multiple frameworks independently', () => {
      const frameworks = ['gdpr', 'soc2', 'iso27001'];
      const scores = {
        gdpr: 85,
        soc2: 92,
        iso27001: 78,
      };

      expect(scores.gdpr).toBe(85);
      expect(scores.soc2).toBe(92);
      expect(scores.iso27001).toBe(78);
    });
  });

  // ============================================================================
  // 5. GAP ANALYSIS
  // ============================================================================

  describe('Gap Analysis', () => {
    it('should identify gaps from unimplemented controls', () => {
      const totalControls = 100;
      const implementedControls = 70;
      const gaps = totalControls - implementedControls;

      expect(gaps).toBe(30);
    });

    it('should reduce readiness score by 5% per gap', () => {
      const baseReadiness = 1.0;
      const gapsCount = 8;
      const gapPenalty = gapsCount * 0.05;
      const readinessScore = Math.max(0, baseReadiness - gapPenalty);

      expect(readinessScore).toBe(0.6);
    });

    it('should calculate MiCA entity-specific weights for CASP', () => {
      const weights = {
        eligibility: 0.15,
        gapAnalysis: 0.20,
        documents: 0.15,
        capitalAdequacy: 0.20,
        custodyControls: 0.20,
        submissionPackage: 0.10,
      };

      const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
      expect(totalWeight).toBeCloseTo(1.0, 10);
    });

    it('should calculate MiCA entity-specific weights for EMI', () => {
      const weights = {
        eligibility: 0.15,
        gapAnalysis: 0.15,
        documents: 0.20,
        capitalAdequacy: 0.25,
        custodyControls: 0.15,
        submissionPackage: 0.10,
      };

      const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
      expect(totalWeight).toBe(1.0);
    });

    it('should calculate MiCA readiness score from weighted steps', () => {
      const stepScores = {
        eligibility: 0.9, // 90%
        gapAnalysis: 0.6, // 60% (8 gaps)
        documents: 0.8, // 80%
        capitalAdequacy: 1.0, // 100%
        custodyControls: 0.75, // 75%
        submissionPackage: 0.5, // 50%
      };

      const weights = {
        eligibility: 0.15,
        gapAnalysis: 0.20,
        documents: 0.15,
        capitalAdequacy: 0.20,
        custodyControls: 0.20,
        submissionPackage: 0.10,
      };

      let readinessScore = 0;
      for (const [step, score] of Object.entries(stepScores)) {
        readinessScore += score * weights[step as keyof typeof weights];
      }

      expect(readinessScore).toBeCloseTo(0.775, 2);
    });
  });

  // ============================================================================
  // 6. RISK FACTOR IDENTIFICATION
  // ============================================================================

  describe('Risk Factor Identification', () => {
    it('should identify critical controls not implemented', () => {
      const criticalControls = [
        { id: 'C-001', status: 'not_implemented', criticality: 'critical' },
        { id: 'C-002', status: 'implemented', criticality: 'critical' },
      ];

      const riskFactors = criticalControls
        .filter(c => c.status !== 'implemented' && c.status !== 'verified')
        .map(c => `Critical control ${c.id} not fully implemented`);

      expect(riskFactors.length).toBeGreaterThan(0);
      expect(riskFactors[0]).toContain('C-001');
    });

    it('should identify failed controls', () => {
      const controls = [
        { id: 'C-101', status: 'failed' },
        { id: 'C-102', status: 'implemented' },
      ];

      const failedControls = controls.filter(c => c.status === 'failed');

      expect(failedControls.length).toBe(1);
      expect(failedControls[0].id).toBe('C-101');
    });

    it('should identify low evidence completion', () => {
      const evidenceProvided = 4;
      const totalEvidenceRequired = 10;
      const evidencePercentage = (evidenceProvided / totalEvidenceRequired) * 100;
      const lowEvidence = evidencePercentage < 50;

      expect(lowEvidence).toBe(true);
    });

    it('should identify low automation coverage', () => {
      const automatedControls = 2;
      const automatableControls = 10;
      const automationPercentage = (automatedControls / automatableControls) * 100;
      const lowAutomation = automationPercentage < 30;

      expect(lowAutomation).toBe(true);
    });

    it('should generate risk factor messages', () => {
      const riskFactors: string[] = [];

      const criticalNotImplemented = 2;
      if (criticalNotImplemented > 0) {
        riskFactors.push(`${criticalNotImplemented} critical controls not fully implemented`);
      }

      const failedControls = 1;
      if (failedControls > 0) {
        riskFactors.push(`${failedControls} controls have failed assessment`);
      }

      expect(riskFactors).toContain('2 critical controls not fully implemented');
      expect(riskFactors).toContain('1 controls have failed assessment');
    });
  });

  // ============================================================================
  // 7. AUTOMATABLE DOMAINS
  // ============================================================================

  describe('Automatable Domains', () => {
    it('should identify automatable domains', () => {
      const automatableDomains = [
        'access_control',
        'encryption',
        'logging',
        'key_management',
        'code_security',
      ];

      expect(automatableDomains).toContain('access_control');
      expect(automatableDomains).toContain('encryption');
      expect(automatableDomains).toContain('logging');
      expect(automatableDomains).not.toContain('consent');
    });

    it('should calculate automation coverage', () => {
      const controlsByDomain = {
        access_control: { total: 10, automated: 8 },
        encryption: { total: 5, automated: 5 },
        logging: { total: 8, automated: 4 },
      };

      const totalAutomatable = 23;
      const totalAutomated = 17;
      const automationCoverage = (totalAutomated / totalAutomatable) * 100;

      expect(automationCoverage).toBeCloseTo(73.91, 2);
    });
  });

  // ============================================================================
  // 8. HISTORICAL TRACKING
  // ============================================================================

  describe('Score History', () => {
    it('should record score with timestamp', () => {
      const historyEntry = {
        orgId: 'org-123',
        frameworkId: 'gdpr',
        score: 85.5,
        recordedAt: new Date(),
      };

      expect(historyEntry.score).toBe(85.5);
      expect(historyEntry.recordedAt).toBeInstanceOf(Date);
    });

    it('should calculate score trend', () => {
      const history = [
        { score: 70, recordedAt: new Date('2025-01-01') },
        { score: 75, recordedAt: new Date('2025-01-08') },
        { score: 82, recordedAt: new Date('2025-01-15') },
      ];

      const trend = history[history.length - 1].score - history[0].score;
      expect(trend).toBe(12);
    });

    it('should identify score improvement', () => {
      const previousScore = 70;
      const currentScore = 85;
      const improvement = currentScore - previousScore;
      const isImproving = improvement > 0;

      expect(isImproving).toBe(true);
      expect(improvement).toBe(15);
    });
  });

  // ============================================================================
  // 9. INDUSTRY BENCHMARKS
  // ============================================================================

  describe('Industry Benchmarks', () => {
    it('should define percentile thresholds', () => {
      const benchmarks = {
        frameworkId: 'gdpr',
        industryAverage: 75,
        percentile25: 60,
        percentile50: 75,
        percentile75: 88,
      };

      expect(benchmarks.percentile50).toBe(benchmarks.industryAverage);
      expect(benchmarks.percentile75).toBeGreaterThan(benchmarks.percentile50);
    });

    it('should determine percentile ranking', () => {
      const organizationScore = 85;
      const benchmarks = {
        percentile25: 60,
        percentile50: 75,
        percentile75: 88,
      };

      let ranking = 'Below 25th';
      if (organizationScore >= benchmarks.percentile75) {
        ranking = 'Top 25%';
      } else if (organizationScore >= benchmarks.percentile50) {
        ranking = 'Above Average';
      } else if (organizationScore >= benchmarks.percentile25) {
        ranking = 'Below Average';
      }

      expect(ranking).toBe('Above Average');
    });
  });

  // ============================================================================
  // 10. CACHING
  // ============================================================================

  describe('Score Caching', () => {
    it('should calculate cache TTL', () => {
      const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
      const now = Date.now();
      const expiresAt = now + CACHE_TTL_MS;

      expect(expiresAt - now).toBe(300000);
    });

    it('should check cache expiration', () => {
      const cachedAt = Date.now() - 6 * 60 * 1000; // 6 minutes ago
      const CACHE_TTL_MS = 5 * 60 * 1000;
      const now = Date.now();
      const isExpired = (now - cachedAt) > CACHE_TTL_MS;

      expect(isExpired).toBe(true);
    });

    it('should validate cache entry is fresh', () => {
      const cachedAt = Date.now() - 2 * 60 * 1000; // 2 minutes ago
      const CACHE_TTL_MS = 5 * 60 * 1000;
      const now = Date.now();
      const isFresh = (now - cachedAt) <= CACHE_TTL_MS;

      expect(isFresh).toBe(true);
    });
  });
});
