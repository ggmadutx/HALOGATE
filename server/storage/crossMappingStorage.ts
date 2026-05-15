import { db } from "../db";
import { crossFrameworkMappings, type CrossFrameworkMapping, type InsertCrossFrameworkMapping } from "@shared/schema/crossMappings";
import { eq, and, or, sql } from "drizzle-orm";

/**
 * Cross-Framework Mapping Storage
 * 
 * Manages the global reference data for control equivalences between frameworks.
 */
export class CrossMappingStorage {
  /** Get all active mappings */
  async getAllMappings(): Promise<CrossFrameworkMapping[]> {
    return await db.select().from(crossFrameworkMappings).where(eq(crossFrameworkMappings.isActive, true));
  }

  /** Get mappings filtered by criteria */
  async getMappings(filters: {
    sourceFramework?: string;
    targetFramework?: string;
    strength?: "strong" | "moderate" | "weak";
    sourceControlId?: string;
  }): Promise<CrossFrameworkMapping[]> {
    const conditions = [eq(crossFrameworkMappings.isActive, true)];
    
    if (filters.sourceFramework) conditions.push(eq(crossFrameworkMappings.sourceFramework, filters.sourceFramework));
    if (filters.targetFramework) conditions.push(eq(crossFrameworkMappings.targetFramework, filters.targetFramework));
    if (filters.strength)        conditions.push(eq(crossFrameworkMappings.mappingStrength, filters.strength));
    if (filters.sourceControlId) conditions.push(eq(crossFrameworkMappings.sourceControlId, filters.sourceControlId));

    return await db.select().from(crossFrameworkMappings).where(and(...conditions));
  }

  /** Get bidirectional mappings between two frameworks */
  async getMappingPair(frameworkA: string, frameworkB: string): Promise<CrossFrameworkMapping[]> {
    return await db.select().from(crossFrameworkMappings).where(
      and(
        eq(crossFrameworkMappings.isActive, true),
        or(
          and(eq(crossFrameworkMappings.sourceFramework, frameworkA), eq(crossFrameworkMappings.targetFramework, frameworkB)),
          and(eq(crossFrameworkMappings.sourceFramework, frameworkB), eq(crossFrameworkMappings.targetFramework, frameworkA))
        )
      )
    );
  }

  /** Get distinct framework names */
  async getAvailableFrameworks(): Promise<string[]> {
    const result = await db.execute(
      sql`SELECT DISTINCT source_framework AS framework FROM cross_framework_mappings WHERE is_active = true
          UNION
          SELECT DISTINCT target_framework FROM cross_framework_mappings WHERE is_active = true
          ORDER BY framework`
    );
    return (result.rows as { framework: string }[]).map(r => r.framework);
  }

  /** Idempotent seeding of cross-framework mappings */
  async seedMappings(): Promise<void> {
    console.log("Seeding Cross-Framework Mappings...");
    
    const seedData: InsertCrossFrameworkMapping[] = [
      // MiCA vs DORA (Sovereign Infrastructure)
      {
        sourceFramework: "MICA",
        sourceControlId: "ART_60_THIRD_COUNTRY",
        targetFramework: "DORA",
        targetControlId: "ART_5_GOVERNANCE",
        mappingStrength: "strong",
        notes: "MiCA Art 60 requirements for third-country entities align with DORA's overall ICT governance framework."
      },
      {
        sourceFramework: "MICA",
        sourceControlId: "ART_70_CYBER_RESILIENCE",
        targetFramework: "DORA",
        targetControlId: "ART_24_INCIDENT_REPORTING",
        mappingStrength: "moderate",
        notes: "Specific cyber resilience mandates in MiCA are covered by DORA's unified incident reporting."
      },
      
      // SOC2 vs ISO 27001 (Global Enterprise)
      {
        sourceFramework: "SOC2",
        sourceControlId: "CC6.1_ACCESS_MANAGEMENT",
        targetFramework: "ISO27001",
        targetControlId: "A.9.1_USER_ACCESS_PROVISIONING",
        mappingStrength: "strong",
        notes: "Core identity and access management equivalency."
      },
      {
        sourceFramework: "SOC2",
        sourceControlId: "CC7.1_SYSTEM_MONITORING",
        targetFramework: "ISO27001",
        targetControlId: "A.12.4.1_EVENT_LOGGING",
        mappingStrength: "strong",
        notes: "Security monitoring and logging alignment."
      },

      // MiCA vs GDPR (Privacy in Digital Finance)
      {
        sourceFramework: "MICA",
        sourceControlId: "ART_71_DATA_PROTECTION",
        targetFramework: "GDPR",
        targetControlId: "ART_25_PRIVACY_BY_DESIGN",
        mappingStrength: "strong",
        notes: "MiCA explicitly defers to GDPR for CASP data handling."
      }
    ];

    for (const mapping of seedData) {
      // Use source/target pairs for idempotency check
      const existing = await db.select()
        .from(crossFrameworkMappings)
        .where(
          and(
            eq(crossFrameworkMappings.sourceFramework, mapping.sourceFramework),
            eq(crossFrameworkMappings.sourceControlId, mapping.sourceControlId),
            eq(crossFrameworkMappings.targetFramework, mapping.targetFramework),
            eq(crossFrameworkMappings.targetControlId, mapping.targetControlId)
          )
        )
        .limit(1);

      if (existing.length === 0) {
        await db.insert(crossFrameworkMappings).values(mapping);
        console.log(`Inserted mapping: ${mapping.sourceFramework} -> ${mapping.targetFramework}`);
      }
    }
  }
}

export const crossMappingStorage = new CrossMappingStorage();
