import { db, withPlatformContext } from "../db";
import { eq, and, or } from "drizzle-orm";
import { 
  jurisdictionNodes, 
  licensingEdges, 
  marketAccessPathways, 
  pathwaySteps,
  type JurisdictionNode,
  type InsertJurisdictionNode,
  type LicensingEdge,
  type InsertLicensingEdge,
  type MarketAccessPathway,
  type InsertMarketAccessPathway,
  type PathwayStep,
  type InsertPathwayStep
} from "@shared/schema/jurisdictionMesh";
import { regulatoryUpdates, regulatoryImpactAnalysis } from "@shared/schema/enterprise-compliance";
import { logger } from "../logger";

export async function getAllJurisdictionNodes(): Promise<JurisdictionNode[]> {
  return await withPlatformContext(async (tx) => {
    return await tx.select().from(jurisdictionNodes).where(eq(jurisdictionNodes.isActive, true));
  });
}

export async function getJurisdictionNodeByCode(code: string): Promise<JurisdictionNode | undefined> {
  return await withPlatformContext(async (tx) => {
    const [node] = await tx.select().from(jurisdictionNodes).where(eq(jurisdictionNodes.code, code));
    return node;
  });
}

export async function getAllLicensingEdges(): Promise<LicensingEdge[]> {
  return await withPlatformContext(async (tx) => {
    return await tx.select().from(licensingEdges).where(eq(licensingEdges.isActive, true));
  });
}

export async function getAllMarketAccessPathways(): Promise<MarketAccessPathway[]> {
  return await withPlatformContext(async (tx) => {
    return await tx.select().from(marketAccessPathways).where(eq(marketAccessPathways.isActive, true));
  });
}

export async function getPathwayWithSteps(pathwayCode: string): Promise<{ pathway: MarketAccessPathway, steps: PathwayStep[] } | undefined> {
  return await withPlatformContext(async (tx) => {
    const [pathway] = await tx.select().from(marketAccessPathways).where(eq(marketAccessPathways.code, pathwayCode));
    if (!pathway) return undefined;

    const steps = await tx.select()
      .from(pathwaySteps)
      .where(eq(pathwaySteps.pathwayCode, pathwayCode))
      .orderBy(pathwaySteps.stepOrder);

    return { pathway, steps };
  });
}

/**
 * Seeds the Jurisdiction Mesh with the US-EU-Africa three-way market access topology.
 */
export async function seedJurisdictionMesh(): Promise<void> {
  logger.info("Starting Jurisdiction Mesh seeding...");

  const nodes: InsertJurisdictionNode[] = [
    {
      code: "US",
      name: "United States",
      shortName: "USA",
      region: "us",
      regulatoryBodies: ["SEC", "CFTC", "FinCEN", "OCC"],
      availableLicences: ["MSB", "MTL", "RIA"],
      bridgeRole: "us_gateway",
      strategicValue: "Primary target market for liquidity and capital flows.",
      fatfStatus: "clean",
      gdprAdequacy: false, // US-EU Data Privacy Framework is specific
    },
    {
      code: "EU",
      name: "European Union",
      shortName: "EU",
      region: "eu",
      regulatoryBodies: ["ESMA", "EBA", "ECB"],
      availableLicences: ["CASP", "EMI", "PI"],
      bridgeRole: "eu_gateway",
      strategicValue: "MiCA-aligned internal market with passporting capabilities.",
      fatfStatus: "clean",
      gdprAdequacy: true,
    },
    {
      code: "MU",
      name: "Mauritius",
      shortName: "Mauritius",
      region: "africa",
      regulatoryBodies: ["FSC", "BOM"],
      availableLicences: ["VAITOS", "Investment Dealer", "Global Business"],
      bridgeRole: "africa_gateway",
      strategicValue: "Key bridge jurisdiction for Africa-EU-US corridors. GDPR adequacy and FATF white-listed.",
      fatfStatus: "clean",
      gdprAdequacy: true,
    },
    {
      code: "ZA",
      name: "South Africa",
      shortName: "SA",
      region: "africa",
      regulatoryBodies: ["FSCA", "SARB", "FIC"],
      availableLicences: ["CASP", "FSP"],
      bridgeRole: "africa_gateway",
      strategicValue: "Dominant African financial hub with emerging digital asset framework.",
      fatfStatus: "grey_list",
      gdprAdequacy: false,
    }
  ];

  const edges: InsertLicensingEdge[] = [
    {
      code: "MU-EU-GDPR-ADEQUACY",
      fromJurisdiction: "MU",
      toJurisdiction: "EU",
      edgeType: "gdpr_adequacy",
      strength: "strong",
      direction: "bidirectional",
      legalBasis: "EU Commission Adequacy Decision for Mauritius (Pending/Strategic)",
      requirements: ["DPA 2017 Alignment", "Enforced ROPAs"],
      notes: "Mauritius maintains the highest privacy alignment in the region."
    },
    {
      code: "MU-EU-MICA-BRIDGE",
      fromJurisdiction: "MU",
      toJurisdiction: "EU",
      edgeType: "mou",
      strength: "moderate",
      direction: "unidirectional",
      legalBasis: "VAITOS 2021 framework alignment with MiCA Title V",
      requirements: ["Local Physical Presence", "Capital Adequacy"],
      notes: "Strategic pathway for African firms to access EU markets via Mauritius CASP status."
    },
    {
      code: "MU-US-MARKET-ACCESS",
      fromJurisdiction: "MU",
      toJurisdiction: "US",
      edgeType: "market_access",
      strength: "moderate",
      direction: "unidirectional",
      legalBasis: "Investment Dealer (Full Service) Reciprocity",
      requirements: ["SEC Registration", "FinCEN MSB for Ramps"],
      notes: "Leverages Mauritius tax treaty network for efficient capital repatriation."
    }
  ];

  const pathways: InsertMarketAccessPathway[] = [
    {
      code: "AFRICA-EU-US-BRIDGE",
      name: "Africa-EU-US Regulatory Bridge",
      description: "A three-way regulatory corridor enabling African fintechs to scale to the EU and US markets using Mauritius as a compliance nexus.",
      originRegion: "africa",
      targetMarket: "EU/US",
      bridgeJurisdictions: ["MU"],
      rationale: "Minimizes regulatory friction by utilizing Mauritius' existing adequacy and MOU frameworks.",
      complexity: "high",
      valuePropositionHalogate: "Automates the evidence mapping between VAITOS, MiCA, and US MSB requirements."
    }
  ];

  const steps: InsertPathwayStep[] = [
    {
      pathwayCode: "AFRICA-EU-US-BRIDGE",
      stepOrder: 1,
      title: "Establish Mauritius Nexus",
      description: "Incorporate a GBC and apply for VAITOS Class M License.",
      jurisdictionCode: "MU",
      framework: "VAITOS 2021",
      estimatedWeeks: 12
    },
    {
      pathwayCode: "AFRICA-EU-US-BRIDGE",
      stepOrder: 2,
      title: "Align EU MiCA Gap",
      description: "Execute AI gap analysis between VAITOS controls and MiCA Title V.",
      jurisdictionCode: "EU",
      framework: "MiCA",
      estimatedWeeks: 4,
      halogateModule: "Neural Ingestion Service"
    },
    {
      pathwayCode: "AFRICA-EU-US-BRIDGE",
      stepOrder: 3,
      title: "US MSB Onboarding",
      description: "Register with FinCEN and establish US banking relationship.",
      jurisdictionCode: "US",
      framework: "FinCEN MSB",
      estimatedWeeks: 8
    }
  ];

  await withPlatformContext(async (tx) => {
    // Clean and insert nodes
    for (const node of nodes) {
      await tx.insert(jurisdictionNodes).values(node).onConflictDoUpdate({
        target: jurisdictionNodes.code,
        set: { ...node, updatedAt: new Date() }
      });
    }

    // Clean and insert edges
    for (const edge of edges) {
      await tx.insert(licensingEdges).values(edge).onConflictDoUpdate({
        target: licensingEdges.code,
        set: { ...edge, updatedAt: new Date() }
      });
    }

    // Clean and insert pathways
    for (const pathway of pathways) {
      await tx.insert(marketAccessPathways).values(pathway).onConflictDoUpdate({
        target: marketAccessPathways.code,
        set: { ...pathway, updatedAt: new Date() }
      });
    }

    // Clean and insert steps
    for (const step of steps) {
      // Steps don't have a unique code in the schema, but we can manage by pathwayCode/stepOrder
      await tx.insert(pathwaySteps).values(step);
    }

    // Seed initial Regulatory Updates and Impacts for Neural Feed
    const [micaUpdate] = await tx.insert(regulatoryUpdates).values({
      regulation: 'mica',
      title: 'ESMA Finalizes MiCA Technical Standards for CASPs',
      summary: 'ESMA has released the final report on technical standards for Crypto-Asset Service Providers under MiCA.',
      impactLevel: 'high',
      regions: ['EU'],
      tags: ['MiCA', 'CASP', 'Technical Standards'],
      status: 'acknowledged',
      publishedDate: new Date('2026-05-01')
    }).returning();

    if (micaUpdate) {
      await tx.insert(regulatoryImpactAnalysis).values({
        updateId: micaUpdate.id,
        riskAssessment: 'High impact on firms currently operating under national frameworks. Transition planning required.',
        status: 'completed',
        actionRequired: true,
        actionDescription: 'Review Class M license alignment with new technical standards.'
      });
    }

    const [africaUpdate] = await tx.insert(regulatoryUpdates).values({
      regulation: 'vaitos',
      title: 'Mauritius FSC Updates VAITOS AML/CFT Guidance',
      summary: 'New guidance for Virtual Asset Service Providers on enhanced due diligence for cross-border transactions.',
      impactLevel: 'medium',
      regions: ['Africa', 'MU'],
      tags: ['AML', 'CFT', 'VAITOS', 'Mauritius'],
      status: 'acknowledged',
      publishedDate: new Date('2026-05-10')
    }).returning();

    if (africaUpdate) {
      await tx.insert(regulatoryImpactAnalysis).values({
        updateId: africaUpdate.id,
        riskAssessment: 'Moderate impact on compliance onboarding workflows.',
        status: 'completed',
        actionRequired: true,
        actionDescription: 'Update AML/CFT internal procedures to align with new FSC guidance.'
      });
    }
  });

  logger.info("Jurisdiction Mesh seeding completed successfully.");
}
