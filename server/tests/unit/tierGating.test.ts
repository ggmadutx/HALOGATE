import { describe, it, expect } from "vitest";
import {
  isConnectorAvailableForTier,
  TIER_SEAT_CONFIG,
  type SubscriptionTier,
} from "../../../shared/schema/core";

/**
 * Tier Gating Tests
 *
 * Tests for:
 * - Connector access by subscription tier
 * - Corridor US tier configurations
 * - Identity connectors ungated to essentials_us
 * - Security tools remain gated at higher tiers
 * - Seat count and role availability per tier
 */

describe("Connector Tier Gating", () => {
  describe("Identity connectors — ungated at essentials_us", () => {
    const identityConnectors = [
      "okta",
      "azure_ad",
      "auth0",
      "onelogin",
      "ping_identity",
      "jumpcloud",
    ];

    it.each(identityConnectors)("%s is available on essentials_us", (connector) => {
      expect(isConnectorAvailableForTier(connector, "essentials_us")).toBe(true);
    });

    it.each(identityConnectors)("%s is available on all higher tiers", (connector) => {
      const higherTiers: SubscriptionTier[] = [
        "corridor_us_starter",
        "business_global",
        "exchange_web3",
        "global_sov",
      ];
      higherTiers.forEach((tier) => {
        expect(isConnectorAvailableForTier(connector, tier)).toBe(true);
      });
    });
  });

  describe("Communication connectors — available at all tiers", () => {
    it("Slack is available on essentials_us", () => {
      expect(isConnectorAvailableForTier("slack", "essentials_us")).toBe(true);
    });
    it("Microsoft Teams is available on essentials_us", () => {
      expect(isConnectorAvailableForTier("microsoft_teams", "essentials_us")).toBe(true);
    });
  });

  describe("Cloud connectors — require business_global", () => {
    const cloudConnectors = ["aws", "azure", "gcp"];

    it.each(cloudConnectors)("%s is NOT available on essentials_us", (connector) => {
      expect(isConnectorAvailableForTier(connector, "essentials_us")).toBe(false);
    });

    it.each(cloudConnectors)("%s is available on business_global", (connector) => {
      expect(isConnectorAvailableForTier(connector, "business_global")).toBe(true);
    });
  });

  describe("Security tools — require exchange_web3 or higher", () => {
    const securityTools = ["crowdstrike", "splunk", "palo_alto", "zscaler"];

    it.each(securityTools)("%s is NOT available on business_global", (connector) => {
      expect(isConnectorAvailableForTier(connector, "business_global")).toBe(false);
    });

    it.each(securityTools)("%s IS available on exchange_web3", (connector) => {
      expect(isConnectorAvailableForTier(connector, "exchange_web3")).toBe(true);
    });

    it.each(securityTools)("%s IS available on global_sov", (connector) => {
      expect(isConnectorAvailableForTier(connector, "global_sov")).toBe(true);
    });
  });

  describe("Sovereign-only tools", () => {
    const sovereignTools = ["qualys", "tenable", "varonis", "bigid"];

    it.each(sovereignTools)("%s is NOT available on exchange_web3", (connector) => {
      expect(isConnectorAvailableForTier(connector, "exchange_web3")).toBe(false);
    });

    it.each(sovereignTools)("%s IS available on global_sov", (connector) => {
      expect(isConnectorAvailableForTier(connector, "global_sov")).toBe(true);
    });
  });

  describe("Unknown connectors", () => {
    it("returns false for connectors not in the registry", () => {
      expect(isConnectorAvailableForTier("nonexistent_tool", "global_sov")).toBe(false);
    });
  });
});

describe("Corridor US Tier Configurations", () => {
  describe("corridor_us_starter ($49k/yr)", () => {
    const tier = TIER_SEAT_CONFIG.corridor_us_starter;

    it("has correct monthly price ($4,083)", () => {
      expect(tier.monthlyPrice).toBe(4083);
    });

    it("supports up to 15 seats", () => {
      expect(tier.totalSeats).toBe(15);
    });

    it("includes admin and compliance_officer roles", () => {
      expect(tier.availableRoles).toContain("admin");
      expect(tier.availableRoles).toContain("compliance_officer");
    });

    it("does NOT include dpo or executive_sponsor roles", () => {
      expect(tier.availableRoles).not.toContain("dpo");
      expect(tier.availableRoles).not.toContain("executive_sponsor");
    });
  });

  describe("corridor_us_pro ($108k/yr)", () => {
    const tier = TIER_SEAT_CONFIG.corridor_us_pro;

    it("has correct monthly price ($9,000)", () => {
      expect(tier.monthlyPrice).toBe(9000);
    });

    it("supports up to 50 seats", () => {
      expect(tier.totalSeats).toBe(50);
    });

    it("includes specialist roles (dpo, privacy_manager)", () => {
      expect(tier.availableRoles).toContain("dpo");
      expect(tier.availableRoles).toContain("privacy_manager");
    });

    it("has at least 3 specialist seats", () => {
      expect(tier.specialistSeats).toBeGreaterThanOrEqual(3);
    });
  });

  describe("corridor_us_enterprise ($216k/yr)", () => {
    const tier = TIER_SEAT_CONFIG.corridor_us_enterprise;

    it("has correct monthly price ($18,000)", () => {
      expect(tier.monthlyPrice).toBe(18000);
    });

    it("supports near-unlimited seats (999)", () => {
      expect(tier.totalSeats).toBeGreaterThanOrEqual(999);
    });

    it("includes all roles including executive_sponsor and data_steward", () => {
      expect(tier.availableRoles).toContain("executive_sponsor");
      expect(tier.availableRoles).toContain("data_steward");
      expect(tier.availableRoles).toContain("privacy_analyst");
    });

    it("has 10 specialist seats for DPO/architect assignments", () => {
      expect(tier.specialistSeats).toBe(10);
    });
  });

  describe("Tier pricing progression is logical", () => {
    it("corridor_us_enterprise costs more than corridor_us_pro", () => {
      expect(TIER_SEAT_CONFIG.corridor_us_enterprise.monthlyPrice).toBeGreaterThan(
        TIER_SEAT_CONFIG.corridor_us_pro.monthlyPrice,
      );
    });

    it("corridor_us_pro costs more than corridor_us_starter", () => {
      expect(TIER_SEAT_CONFIG.corridor_us_pro.monthlyPrice).toBeGreaterThan(
        TIER_SEAT_CONFIG.corridor_us_starter.monthlyPrice,
      );
    });

    it("corridor_us_enterprise seats exceed corridor_us_pro seats", () => {
      expect(TIER_SEAT_CONFIG.corridor_us_enterprise.totalSeats).toBeGreaterThan(
        TIER_SEAT_CONFIG.corridor_us_pro.totalSeats,
      );
    });
  });
});
