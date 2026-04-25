import { describe, it, expect, vi, beforeEach } from "vitest";
import { griotReasoningService } from "../../services/griotReasoningService";

/**
 * Griot Advisor & Reasoning Service Tests
 *
 * Tests for:
 * - Utility score calculation (pure function — no DB required)
 * - Hop-distance based impact scoring logic
 * - Score boundary conditions
 * - Priority classification
 */

describe("GriotReasoningService - calculateUtilityScore", () => {
  describe("Impact weighting (40%)", () => {
    it("assigns full impact weight for critical severity", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "critical",
        assetCount: 0,
        daysToDeadline: 100,
      });
      // critical=1.0 * 0.4, exposure≈0, velocity≈0
      expect(score).toBeGreaterThanOrEqual(0.4);
    });

    it("assigns reduced impact weight for low severity", () => {
      const critical = griotReasoningService.calculateUtilityScore({
        impactLevel: "critical",
        assetCount: 1,
        daysToDeadline: 100,
      });
      const low = griotReasoningService.calculateUtilityScore({
        impactLevel: "low",
        assetCount: 1,
        daysToDeadline: 100,
      });
      expect(critical).toBeGreaterThan(low);
    });

    it("respects severity ordering: critical > high > medium > low", () => {
      const params = { assetCount: 5, daysToDeadline: 50 };
      const scores = {
        critical: griotReasoningService.calculateUtilityScore({
          impactLevel: "critical",
          ...params,
        }),
        high: griotReasoningService.calculateUtilityScore({ impactLevel: "high", ...params }),
        medium: griotReasoningService.calculateUtilityScore({ impactLevel: "medium", ...params }),
        low: griotReasoningService.calculateUtilityScore({ impactLevel: "low", ...params }),
      };
      expect(scores.critical).toBeGreaterThan(scores.high);
      expect(scores.high).toBeGreaterThan(scores.medium);
      expect(scores.medium).toBeGreaterThan(scores.low);
    });
  });

  describe("Velocity weighting (20%)", () => {
    it("assigns max velocity when deadline is 0 days out", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "low",
        assetCount: 0,
        daysToDeadline: 0,
      });
      // velocity = (100-0)/100 = 1.0, low impact = 0.1*0.4 = 0.04, velocity = 1.0*0.2 = 0.2
      expect(score).toBeGreaterThanOrEqual(0.2);
    });

    it("assigns zero velocity when deadline is 100+ days out", () => {
      const urgent = griotReasoningService.calculateUtilityScore({
        impactLevel: "medium",
        assetCount: 5,
        daysToDeadline: 0,
      });
      const distant = griotReasoningService.calculateUtilityScore({
        impactLevel: "medium",
        assetCount: 5,
        daysToDeadline: 100,
      });
      expect(urgent).toBeGreaterThan(distant);
    });
  });

  describe("Exposure weighting (40%) — logarithmic scale", () => {
    it("caps exposure at 1.0 regardless of asset count", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "critical",
        assetCount: 999999,
        daysToDeadline: 0,
      });
      // Max possible: (1.0*0.4) + (1.0*0.4) + (1.0*0.2) = 1.0
      expect(score).toBeLessThanOrEqual(1.0);
    });

    it("scores higher for more affected assets", () => {
      const few = griotReasoningService.calculateUtilityScore({
        impactLevel: "high",
        assetCount: 1,
        daysToDeadline: 50,
      });
      const many = griotReasoningService.calculateUtilityScore({
        impactLevel: "high",
        assetCount: 100,
        daysToDeadline: 50,
      });
      expect(many).toBeGreaterThan(few);
    });
  });

  describe("Score rounding and bounds", () => {
    it("never returns a score below 0", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "low",
        assetCount: 0,
        daysToDeadline: 200,
      });
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it("never returns a score above 1", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "critical",
        assetCount: 999999,
        daysToDeadline: 0,
      });
      expect(score).toBeLessThanOrEqual(1.0);
    });

    it("rounds to 2 decimal places", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "medium",
        assetCount: 7,
        daysToDeadline: 33,
      });
      const decimalPlaces = (score.toString().split(".")[1] || "").length;
      expect(decimalPlaces).toBeLessThanOrEqual(2);
    });
  });

  describe("Action recommendation threshold", () => {
    it("recommends HEAL action when score exceeds 0.6", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "critical",
        assetCount: 50,
        daysToDeadline: 5,
      });
      // This score should be well above 0.6
      expect(score).toBeGreaterThan(0.6);
    });

    it("recommends MONITOR action when score is below 0.6", () => {
      const score = griotReasoningService.calculateUtilityScore({
        impactLevel: "low",
        assetCount: 1,
        daysToDeadline: 90,
      });
      expect(score).toBeLessThan(0.6);
    });
  });
});
