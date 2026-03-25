import { seedSoxControls, seedSoxControlsToComplianceControls } from "./soxControlsSeed";
import { seedFedrampControlsToComplianceControls } from "./fedrampControlsSeed";
import { seedIndustryControlsToComplianceControls } from "./industryFrameworksSeed";
import { seedApacMenaControlsToComplianceControls, seedApacMenaFrameworks } from "./apacMenaControlsSeed";
import { seedAsiaControlsToComplianceControls, seedAsiaFrameworks } from "./asiaControlsSeed";
import { seedKoreaAustraliaControlsToComplianceControls, seedKoreaAustraliaFrameworks } from "./koreaAustraliaControlsSeed";
import { seedApacTier3ControlsToComplianceControls, seedApacTier3Frameworks } from "./apacTier3ControlsSeed";
import { seedNzLatamControlsToComplianceControls, seedNzLatamFrameworks } from "./nzLatamControlsSeed";
import { seedUSRegulatoryFrameworks, seedUSRegulatoryControlsToComplianceControls } from "./usRegulatoryFrameworksSeed";
import { seedGlobalFrameworksExpansion, seedGlobalExpansionControlsToComplianceControls } from "./globalFrameworksExpansion";
import { seedGeniusActFramework, seedGeniusActControlsToComplianceControls } from "./geniusActSeed";
import { seedGeniusActReadinessPath, seedGeniusActPlaybook } from "./geniusActReadinessPathSeed";
import { seedMifidIIFramework, seedMifidIIControlsToComplianceControls } from "./mifidIISeed";
import { seedDltPilotFramework, seedDltPilotControlsToComplianceControls } from "./dltPilotRegimeSeed";
import { seedOCCBankingFrameworks, seedOCCBankingControlsToComplianceControls } from "./occBankingFrameworksSeed";
import { seedOCCBankingReadinessPaths, seedOCCBankingPlaybook } from "./occBankingReadinessPathsSeed";
import { seedJurisdictionMesh } from "./jurisdictionMeshSeed";
import { seedRegulationRegistry } from "./regulationRegistrySeed";
import { seedCrossMappings } from "./crossMappingsSeed";
import { logger } from "../logger";

/**
 * Comprehensive Compliance Frameworks Seed Orchestrator
 * 
 * This orchestrator seeds all compliance framework controls to the appropriate tables:
 * - SOX 404 controls → sox_controls table AND compliance_controls table
 * - FedRAMP/NIST 800-53 controls → compliance_controls table
 * - Industry frameworks (CMMC, TISAX, HITRUST, NERC CIP, COPPA) → compliance_controls table
 * - APAC-MENA frameworks (Singapore MAS/PDPA, UAE VARA/ADGM) → compliance_controls table
 * - Asia frameworks (Hong Kong SFC/PDPO, Japan FSA/APPI) → compliance_controls table
 * - Korea & Australia frameworks (South Korea PIPA/FSC, Australia Privacy Act/ASIC) → compliance_controls table
 * - APAC Tier 3 frameworks (China PIPL, India DPDPA, Thailand PDPA) → compliance_controls table
 * - NZ & LATAM frameworks (New Zealand Privacy Act 2020, Mexico LFPDPPP) → compliance_controls table
 * - US Regulatory frameworks (SEC, FinCEN, CFTC, OCC, NY BitLicense, State MTL) → compliance_controls table
 * - Global Expansion frameworks (Brazil LGPD, Canada PIPEDA, Argentina PDPA, Colombia Law 1581,
 *   Switzerland FADP, South Africa POPIA, Israel PPL, Indonesia PDP, Malaysia PDPA, Vietnam PDPD) → compliance_controls table
 * - GENIUS Act (US Federal Stablecoin Framework) → compliance_controls table
 * - MiFID II (EU Investment Services Regulation) → compliance_controls table
 * - DLT Pilot Regime (EU Regulation 2022/858 - Tokenized Securities) → compliance_controls table
 * 
 * All seeds use onConflictDoNothing() for idempotency.
 */
export async function seedComplianceFrameworks() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🔐 COMPLIANCE FRAMEWORKS SEED ORCHESTRATOR");
  logger.info("═══════════════════════════════════════════════════════════════");
  
  try {
    // Seed SOX 404 controls to both sox_controls and compliance_controls tables
    logger.info("\n📋 Phase 1: SOX 404 Controls");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedSoxControls();
    await seedSoxControlsToComplianceControls();
    
    // Seed FedRAMP/NIST 800-53 controls to compliance_controls table
    logger.info("\n📋 Phase 2: FedRAMP/NIST 800-53 Controls");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedFedrampControlsToComplianceControls();
    
    // Seed Industry Framework controls (CMMC, TISAX, HITRUST, NERC CIP, COPPA) to compliance_controls table
    logger.info("\n📋 Phase 3: Industry Framework Controls");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedIndustryControlsToComplianceControls();
    
    // Seed APAC-MENA Framework controls (Singapore MAS/PDPA, UAE VARA/ADGM) to compliance_controls table
    logger.info("\n📋 Phase 4: APAC-MENA Framework Controls (Singapore & UAE)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedApacMenaFrameworks();
    await seedApacMenaControlsToComplianceControls();
    
    // Seed Asia Framework controls (Hong Kong SFC/PDPO, Japan FSA/APPI) to compliance_controls table
    logger.info("\n📋 Phase 5: Asia Framework Controls (Hong Kong & Japan)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedAsiaFrameworks();
    await seedAsiaControlsToComplianceControls();
    
    // Seed Korea & Australia Framework controls (PIPA/FSC, Privacy Act/ASIC) to compliance_controls table
    logger.info("\n📋 Phase 6: Korea & Australia Framework Controls (Tier 2 Markets)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedKoreaAustraliaFrameworks();
    await seedKoreaAustraliaControlsToComplianceControls();
    
    // Seed APAC Tier 3 Framework controls (China PIPL, India DPDPA, Thailand PDPA) to compliance_controls table
    logger.info("\n📋 Phase 7: APAC Tier 3 Framework Controls (China, India, Thailand)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedApacTier3Frameworks();
    await seedApacTier3ControlsToComplianceControls();
    
    // Seed NZ & LATAM Framework controls (New Zealand Privacy Act 2020, Mexico LFPDPPP) to compliance_controls table
    logger.info("\n📋 Phase 8: NZ & LATAM Framework Controls (New Zealand, Mexico)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedNzLatamFrameworks();
    await seedNzLatamControlsToComplianceControls();
    
    // Seed US Regulatory Framework controls (SEC, FinCEN, CFTC, OCC, NY BitLicense, State MTL) to compliance_controls table
    logger.info("\n📋 Phase 9: US Regulatory Framework Controls (SEC, FinCEN, CFTC, OCC, BitLicense, MTL)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedUSRegulatoryFrameworks();
    await seedUSRegulatoryControlsToComplianceControls();
    
    // Seed Global Expansion Framework controls (Brazil, Canada, Argentina, Colombia, Switzerland, South Africa, Israel, Indonesia, Malaysia, Vietnam)
    logger.info("\n📋 Phase 10: Global Expansion Framework Controls (Americas, EMEA, APAC)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedGlobalFrameworksExpansion();
    await seedGlobalExpansionControlsToComplianceControls();
    
    // Seed GENIUS Act (US Federal Stablecoin Framework - July 2025)
    logger.info("\n📋 Phase 11: GENIUS Act Stablecoin Compliance (US Federal)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedGeniusActFramework();
    await seedGeniusActControlsToComplianceControls();
    await seedGeniusActReadinessPath();
    await seedGeniusActPlaybook();
    
    // Seed MiFID II (EU Investment Services Regulation)
    logger.info("\n📋 Phase 12: MiFID II Investment Services Regulation (EU)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedMifidIIFramework();
    await seedMifidIIControlsToComplianceControls();
    
    // Seed DLT Pilot Regime (EU Regulation 2022/858 - Tokenized Securities Sandbox)
    logger.info("\n📋 Phase 13: DLT Pilot Regime - Tokenized Securities (EU)");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedDltPilotFramework();
    await seedDltPilotControlsToComplianceControls();
    
    // Seed OCC Banking frameworks (NIST 800-57, OCC IL, 12 CFR Part 9, OCC Custody HB, OCC Heightened, US Consumer, OCC SSDA)
    logger.info("\n📋 Phase 14: OCC Banking & Traditional Financial Institution Frameworks");
    logger.info("─────────────────────────────────────────────────────────────");
    await seedOCCBankingFrameworks();
    await seedOCCBankingControlsToComplianceControls();
    await seedOCCBankingReadinessPaths();
    await seedOCCBankingPlaybook();
    
    // Seed Jurisdiction Mesh (US-EU-Africa topology)
    await seedJurisdictionMesh();

    // Seed Regulation Citation Registry
    await seedRegulationRegistry();

    // Seed Cross-Framework Control Mappings
    await seedCrossMappings();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ COMPLIANCE FRAMEWORKS SEED COMPLETE");
    logger.info("   All framework controls seeded successfully.");
    logger.info("   75+ frameworks | ~2,016+ controls platform-wide");
    logger.info("   Includes OCC Banking, Jurisdiction Mesh, Regulation Registry,");
    logger.info("   and Cross-Framework Mappings");
    logger.info("═══════════════════════════════════════════════════════════════\n");
    
  } catch (error) {
    logger.error("\n❌ COMPLIANCE FRAMEWORKS SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}

