import { pgTable, varchar, text, timestamp, integer, numeric, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { orgProfiles } from "./enterprise";

/**
 * ESG Metrics Table
 * Enables 2026 mandatory sustainability and ethical governance tracking.
 */
export const esgMetrics = pgTable(
  "esg_metrics",
  {
    id: varchar("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Environmental
    carbonFootprint: numeric("carbon_footprint"), // MT CO2e
    renewableEnergyPercent: integer("renewable_energy_percent").default(0),
    wasteDiversionRate: integer("waste_diversion_rate").default(0),

    // Social & Ethics
    diversityScore: integer("diversity_score"), // 1-100
    payEquityRatio: numeric("pay_equity_ratio"),
    laborViolationsCount: integer("labor_violations_count").default(0),
    communityInvestmentValue: numeric("community_investment_value"),

    // Governance
    ethicalHealthScore: integer("ethical_health_score").default(100),
    boardIndependencePercent: integer("board_independence_percent"),
    antiCorruptionAuditDate: timestamp("anti_corruption_audit_date"),

    // Interconnected Bridge Data
    jurisdictionalLaborCompliance: text("jurisdictional_labor_compliance").array(), // e.g., ["NG_MINIMUM_WAGE_COMPLIANT", "EU_WHISTLEBLOWER_PROTECTED"]

    status: varchar("status").default("active"),
    updatedAt: timestamp("updated_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("esg_metrics_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    ethicalScoreIdx: index("esg_metrics_ethical_score_idx").on(table.ethicalHealthScore),
  }),
);

export const insertEsgMetricSchema = createInsertSchema(esgMetrics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type EsgMetric = typeof esgMetrics.$inferSelect;
export type InsertEsgMetric = z.infer<typeof insertEsgMetricSchema>;
