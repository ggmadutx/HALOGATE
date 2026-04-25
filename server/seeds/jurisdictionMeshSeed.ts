/**
 * Jurisdiction Mesh Seed
 *
 * Populates the DB-backed jurisdiction mesh tables from the in-memory
 * TypeScript source data in server/compliance-controls/jurisdiction-mesh.ts.
 *
 * All inserts use onConflictDoNothing() for full idempotency.
 * Re-running this seed is safe at any time.
 */

import { db } from "../db";
import {
  jurisdictionNodes,
  licensingEdges,
  marketAccessPathways,
  pathwaySteps,
  jurisdictionFrameworkApplicability,
} from "../../shared/schema";
import {
  JURISDICTION_NODES,
  LICENSING_EDGES,
  MARKET_ACCESS_PATHWAYS,
} from "../compliance-controls/jurisdiction-mesh";
import { logger } from "../logger";

// ---------------------------------------------------------------------------
// Jurisdiction Nodes
// ---------------------------------------------------------------------------

export async function seedJurisdictionNodes() {
  logger.info("  🌍 Seeding jurisdiction nodes...");

  const rows = JURISDICTION_NODES.map((node) => ({
    code: node.id,
    name: node.name,
    shortName: node.shortName,
    region: node.region as any,
    regulatoryBodies: node.regulatoryBodies,
    availableLicences: node.availableLicences,
    euRelationshipType: node.euRelationship.type,
    euRelationshipNotes: node.euRelationship.notes,
    usRelationshipType: node.usRelationship.type,
    usRelationshipNotes: node.usRelationship.notes,
    bridgeRole: node.bridgeRole as any,
    strategicValue: node.strategicValue,
    frameworks: node.frameworks,
    gdprAdequacy: node.euRelationship.type === "adequacy",
    fatfStatus: "clean", // ZA removed from FATF grey list February 2025
    isActive: true,
  }));

  await db.insert(jurisdictionNodes).values(rows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${rows.length} jurisdiction nodes`);
}

// ---------------------------------------------------------------------------
// Licensing Edges
// ---------------------------------------------------------------------------

export async function seedLicensingEdges() {
  logger.info("  🔗 Seeding licensing edges...");

  const rows = LICENSING_EDGES.map((edge) => ({
    code: edge.id,
    fromJurisdiction: edge.fromJurisdiction,
    toJurisdiction: edge.toJurisdiction,
    edgeType: edge.edgeType as any,
    strength: edge.strength as any,
    direction: edge.direction as any,
    legalBasis: edge.legalBasis,
    requirements: edge.requirements,
    limitations: edge.limitations,
    notes: edge.notes,
    isActive: true,
  }));

  await db.insert(licensingEdges).values(rows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${rows.length} licensing edges`);
}

// ---------------------------------------------------------------------------
// Market Access Pathways + Steps
// ---------------------------------------------------------------------------

export async function seedMarketAccessPathways() {
  logger.info("  🗺️  Seeding market access pathways...");

  const pathwayRows = MARKET_ACCESS_PATHWAYS.map((p) => ({
    code: p.id,
    name: p.name,
    description: p.description,
    originRegion: p.originRegion as any,
    targetMarket: p.targetMarket,
    bridgeJurisdictions: p.bridgeJurisdictions,
    rationale: p.rationale,
    totalEstimatedWeeks: p.totalEstimatedWeeks,
    complexity: p.complexity as any,
    valuePropositionOriginFirm: p.valueProposition.originFirm,
    valuePropositionBridgeFirm: p.valueProposition.bridgeFirm ?? null,
    valuePropositionTargetMarket: p.valueProposition.targetMarket,
    valuePropositionHalogate: p.valueProposition.halogate,
    isActive: true,
  }));

  await db.insert(marketAccessPathways).values(pathwayRows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${pathwayRows.length} market access pathways`);

  // Pathway steps
  logger.info("  🪜  Seeding pathway steps...");
  const stepRows = MARKET_ACCESS_PATHWAYS.flatMap((p) =>
    p.steps.map((step) => ({
      pathwayCode: p.id,
      stepOrder: step.order,
      title: step.title,
      description: step.description,
      jurisdictionCode: step.jurisdiction || null,
      framework: step.framework || null,
      estimatedWeeks: step.estimatedWeeks,
      halogateModule: step.halogate_module,
      isRequired: true,
    })),
  );

  await db.insert(pathwaySteps).values(stepRows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${stepRows.length} pathway steps`);
}

// ---------------------------------------------------------------------------
// Jurisdiction-Framework Applicability
// ---------------------------------------------------------------------------

export async function seedJurisdictionFrameworkApplicability() {
  logger.info("  📋 Seeding jurisdiction-framework applicability...");

  const rows: {
    jurisdictionCode: string;
    frameworkId: string;
    applicabilityType: "mandatory" | "recommended" | "optional";
    notes?: string;
  }[] = [
    // Mauritius
    {
      jurisdictionCode: "MU",
      frameworkId: "MU-VAITOS",
      applicabilityType: "mandatory",
      notes: "Primary licensing framework for VASPs in Mauritius",
    },
    {
      jurisdictionCode: "MU",
      frameworkId: "AML-KYC",
      applicabilityType: "mandatory",
      notes: "FATF-compliant AML/CFT required by FSC",
    },
    {
      jurisdictionCode: "MU",
      frameworkId: "TravelRule",
      applicabilityType: "mandatory",
      notes: "FATF Rec 16 — Travel Rule required",
    },
    {
      jurisdictionCode: "MU",
      frameworkId: "GDPR",
      applicabilityType: "recommended",
      notes: "GDPR adequacy decision — EU data flows require alignment",
    },
    {
      jurisdictionCode: "MU",
      frameworkId: "MiCA",
      applicabilityType: "recommended",
      notes: "MiCA Article 60 third-country pathway — MiCA alignment recommended",
    },
    // South Africa
    {
      jurisdictionCode: "ZA",
      frameworkId: "ZA-FSCA",
      applicabilityType: "mandatory",
      notes: "FSCA FAIS licence required for crypto assets",
    },
    {
      jurisdictionCode: "ZA",
      frameworkId: "ZA-POPIA",
      applicabilityType: "mandatory",
      notes: "POPIA — SA data protection law",
    },
    {
      jurisdictionCode: "ZA",
      frameworkId: "AML-KYC",
      applicabilityType: "mandatory",
      notes: "FIC Act AML/CFT compliance required",
    },
    { jurisdictionCode: "ZA", frameworkId: "TravelRule", applicabilityType: "mandatory" },
    {
      jurisdictionCode: "ZA",
      frameworkId: "MiCA",
      applicabilityType: "recommended",
      notes: "MiCA Art 60 — SA firms can apply for EU third-country recognition",
    },
    // Kenya
    {
      jurisdictionCode: "KE",
      frameworkId: "KE-VASP",
      applicabilityType: "mandatory",
      notes: "Kenya VASP Act 2025 — CMA/CBK dual-regulator",
    },
    {
      jurisdictionCode: "KE",
      frameworkId: "KE-DPA",
      applicabilityType: "mandatory",
      notes: "Kenya Data Protection Act 2019",
    },
    { jurisdictionCode: "KE", frameworkId: "AML-KYC", applicabilityType: "mandatory" },
    { jurisdictionCode: "KE", frameworkId: "TravelRule", applicabilityType: "mandatory" },
    // Nigeria
    {
      jurisdictionCode: "NG",
      frameworkId: "NG-SEC-VASP",
      applicabilityType: "mandatory",
      notes: "SEC Nigeria VASP/ARIP licence",
    },
    {
      jurisdictionCode: "NG",
      frameworkId: "NG-NDPA",
      applicabilityType: "mandatory",
      notes: "Nigeria Data Protection Act 2023",
    },
    { jurisdictionCode: "NG", frameworkId: "AML-KYC", applicabilityType: "mandatory" },
    { jurisdictionCode: "NG", frameworkId: "TravelRule", applicabilityType: "mandatory" },
    // Rwanda
    { jurisdictionCode: "RW", frameworkId: "AML-KYC", applicabilityType: "mandatory" },
    { jurisdictionCode: "RW", frameworkId: "TravelRule", applicabilityType: "mandatory" },
    // EU
    {
      jurisdictionCode: "EU",
      frameworkId: "MiCA",
      applicabilityType: "mandatory",
      notes: "MiCA CASP authorisation — passports across all 27 member states",
    },
    {
      jurisdictionCode: "EU",
      frameworkId: "DORA",
      applicabilityType: "mandatory",
      notes: "ICT resilience regulation for financial entities",
    },
    { jurisdictionCode: "EU", frameworkId: "GDPR", applicabilityType: "mandatory" },
    {
      jurisdictionCode: "EU",
      frameworkId: "AML-KYC",
      applicabilityType: "mandatory",
      notes: "6AMLD compliance required",
    },
    {
      jurisdictionCode: "EU",
      frameworkId: "TravelRule",
      applicabilityType: "mandatory",
      notes: "EU Transfer of Funds Regulation (TFR) — FATF R16 implementation",
    },
    {
      jurisdictionCode: "EU",
      frameworkId: "MiFID II",
      applicabilityType: "mandatory",
      notes: "For investment services in addition to crypto assets",
    },
    // US
    {
      jurisdictionCode: "US",
      frameworkId: "US-FINCEN",
      applicabilityType: "mandatory",
      notes: "FinCEN MSB registration required for money transmission",
    },
    {
      jurisdictionCode: "US",
      frameworkId: "US-SEC",
      applicabilityType: "mandatory",
      notes: "SEC registration for securities-related crypto activities",
    },
    {
      jurisdictionCode: "US",
      frameworkId: "AML-KYC",
      applicabilityType: "mandatory",
      notes: "BSA AML programme required",
    },
    {
      jurisdictionCode: "US",
      frameworkId: "TravelRule",
      applicabilityType: "mandatory",
      notes: "FinCEN Travel Rule — 31 CFR 1010.410",
    },
    {
      jurisdictionCode: "US",
      frameworkId: "NY-BITLICENSE",
      applicabilityType: "recommended",
      notes: "Required for NY operations — mandatory if serving NY customers",
    },
    {
      jurisdictionCode: "US",
      frameworkId: "US-GENIUS",
      applicabilityType: "recommended",
      notes: "Federal stablecoin framework — mandatory for stablecoin issuers",
    },
  ];

  await db.insert(jurisdictionFrameworkApplicability).values(rows).onConflictDoNothing();
  logger.info(`  ✅ Seeded ${rows.length} jurisdiction-framework applicability records`);
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

export async function seedJurisdictionMesh() {
  logger.info("\n📋 Phase 15: Jurisdiction Mesh (US-EU-Africa Topology)");
  logger.info("─────────────────────────────────────────────────────────────");
  await seedJurisdictionNodes();
  await seedLicensingEdges();
  await seedMarketAccessPathways();
  await seedJurisdictionFrameworkApplicability();
  logger.info("  ✅ Jurisdiction mesh seeded successfully");
}
