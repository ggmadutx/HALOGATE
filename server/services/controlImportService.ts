/**
 * CONTROL CSV IMPORT SERVICE
 *
 * AI-powered control mapping service that maps legacy controls to 55+ compliance frameworks.
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Control Validation (server/services/controlValidationService.ts)
 * │   → Validates imported mappings with confidence thresholds
 * │   → Routes to auto-approval or expert review
 * │   → API: GET /api/controls/mappings/pending
 * ├─────────────────────────────────────────────────────────────
 * │ Expert Review (server/services/expertReviewService.ts)
 * │   → Reviews low-confidence mappings (<85%)
 * │   → API: POST /api/controls/mappings/:id/review
 * ├─────────────────────────────────────────────────────────────
 * │ Framework Versions (server/services/frameworkVersionService.ts)
 * │   → Checks framework currency and license status
 * │   → Warns on stale frameworks (365+ days)
 * │   → API: GET /api/frameworks/versions
 * ├─────────────────────────────────────────────────────────────
 * │ Compliance Controls (server/compliance-controls.ts)
 * │   → ALL_CONTROLS constant - framework control definitions
 * │   → Provides target control IDs for mapping
 * ├─────────────────────────────────────────────────────────────
 * │ Evidence Management (server/services/evidenceManagementService.ts)
 * │   → Link evidence to imported controls
 * │   → API: POST /api/evidence/control/:controlId
 * └─────────────────────────────────────────────────────────────
 *
 * AWS SERVICES USED:
 * - AWS Bedrock Claude 3.5 Sonnet (primary) - AI-powered mapping
 * - OpenAI GPT-4o (fallback) - Backup AI provider
 *
 * API ENDPOINTS:
 * - POST /api/controls/import/csv - Import CSV file with validation
 *
 * DATABASE TABLES:
 * - control_mappings - Stores AI-generated mappings (if validation enabled)
 * - control_mapping_audit_log - Logs all import actions
 * - framework_versions - Reference for framework currency
 *
 * SUPPORTED FRAMEWORKS (55+):
 * ┌─────────────────────────────────────────────────────────────
 * │ GENERAL COMPLIANCE
 * │ - SOC 2, ISO 27001, GDPR, HIPAA, PCI DSS, NIST CSF
 * │ - CCPA, SOX, GLBA, FERPA, COPPA
 * ├─────────────────────────────────────────────────────────────
 * │ BLOCKCHAIN & CRYPTO
 * │ - MiCA, DORA, VASP, Travel Rule, Stablecoin, DeFi
 * │ - Smart Contract Security, DAO Governance
 * ├─────────────────────────────────────────────────────────────
 * │ REGIONAL
 * │ - APAC: PDPA (Singapore, Thailand), PIPL (China)
 * │ - MENA: Saudi PDPL, UAE PDPL, Qatar PDPL
 * │ - LATAM: LGPD (Brazil), Argentina DPA
 * ├─────────────────────────────────────────────────────────────
 * │ INDUSTRY-SPECIFIC
 * │ - CMMC, TISAX, HITRUST, NERC CIP, FedRAMP
 * │ - PSD2, Open Banking, Prudential Regulation
 * └─────────────────────────────────────────────────────────────
 *
 * KEY FEATURES:
 * - CSV parsing with row-level validation
 * - Multi-framework mapping (maps 1 control → multiple frameworks)
 * - Confidence scoring (0-100% per mapping)
 * - Coverage levels (full, partial, related)
 * - AI reasoning (explains WHY control maps to framework)
 * - Industry detection (blockchain, healthcare, finance, etc.)
 * - Gap analysis (identifies unmapped controls)
 * - Batch processing with configurable parallelism
 * - Validation integration (auto-approval or expert review)
 *
 * IMPORT WORKFLOW:
 * 1. Parse CSV → Extract controls (name, description, objective)
 * 2. AI Mapping → Bedrock Claude 3.5 (fallback: OpenAI GPT-4o)
 * 3. Confidence Scoring → 0-100% per framework mapping
 * 4. Gap Analysis → Identify unmapped controls
 * 5. Validation (optional) → Route to auto-approve or expert review
 * 6. Response → Summary with validation statistics
 *
 * CSV FORMAT:
 * control_name,control_description,control_objective
 * "Access Control","RBAC implementation","Restrict access by role"
 *
 * See also:
 * - CONTROL_MAPPING_VALIDATION.md - Validation system documentation
 * - FEATURE_INDEX.md - Feature interconnections
 * - server/test-data/control-mapping-validation-test.csv - Example CSV
 */

import { parse } from "csv-parse/sync";
import { logger } from "../logger";
import awsBedrockService from "../aws/awsBedrockService";
import { ALL_CONTROLS } from "../compliance-controls";
import OpenAI from "openai";

// Lazy-initialize OpenAI as fallback
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (!openai && (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY)) {
    openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openai;
}

export interface ImportedControl {
  rowNumber: number;
  controlName: string;
  controlDescription: string;
  controlObjective?: string;
  originalData: Record<string, any>;
}

export interface ControlMapping {
  framework: string;
  controlId: string;
  controlName: string;
  confidence: number; // 0-100
  reasoning: string;
  coverageLevel: "full" | "partial" | "related";
}

export interface MappingResult {
  importedControl: ImportedControl;
  mappings: ControlMapping[];
  status: "mapped" | "needs_review" | "unmapped";
  detectedIndustry: string | null;
  recommendedFrameworks: string[];
  gapAnalysis: string | null;
  overallConfidence: number; // Average of top mappings
}

export interface ImportSummary {
  totalRows: number;
  successfulMappings: number;
  needsReview: number;
  unmapped: number;
  detectedIndustries: string[];
  recommendedFrameworks: string[];
  processingTimeMs: number;
}

export interface ImportResponse {
  summary: ImportSummary;
  results: MappingResult[];
  timestamp: string;
}

/**
 * Parse CSV buffer and extract control data
 */
export function parseControlCSV(buffer: Buffer): ImportedControl[] {
  try {
    const records = parse(buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relaxColumnCount: true,
    });

    return records.map((record: any, index: number) => {
      // Flexible column name matching
      const getName = () =>
        record["control_name"] ||
        record["controlName"] ||
        record["name"] ||
        record["Control Name"] ||
        record["Name"] ||
        record["control"] ||
        "";

      const getDescription = () =>
        record["control_description"] ||
        record["controlDescription"] ||
        record["description"] ||
        record["Control Description"] ||
        record["Description"] ||
        record["details"] ||
        "";

      const getObjective = () =>
        record["control_objective"] ||
        record["controlObjective"] ||
        record["objective"] ||
        record["Control Objective"] ||
        record["Objective"] ||
        record["purpose"] ||
        null;

      return {
        rowNumber: index + 2, // +2 because row 1 is headers, array is 0-indexed
        controlName: getName(),
        controlDescription: getDescription(),
        controlObjective: getObjective(),
        originalData: record,
      };
    });
  } catch (error) {
    logger.error("[ControlImport] CSV parsing failed:", error);
    throw new Error(
      `CSV parsing failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Unified AI invocation (Bedrock primary, OpenAI fallback)
 */
async function invokeAI(options: {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const { systemPrompt, userPrompt, maxTokens = 2048, temperature = 0.3 } = options;

  // Try Bedrock first
  if (awsBedrockService.hasCredentials() && awsBedrockService.isInitialized()) {
    try {
      logger.info("[ControlImport] Using AWS Bedrock Claude 3.5 Sonnet");
      const combinedPrompt = `${systemPrompt}\n\n${userPrompt}`;
      const response = await awsBedrockService.invokeClaudeModel(combinedPrompt, {
        maxTokens,
        temperature,
      });
      return response.content;
    } catch (error) {
      logger.warn("[ControlImport] Bedrock failed, falling back to OpenAI:", error);
    }
  }

  // Fallback to OpenAI
  if (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY) {
    const client = getOpenAI();
    if (client) {
      const response = await client.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: maxTokens,
        temperature,
      });
      return response.choices[0]?.message?.content || "";
    }
  }

  throw new Error("No AI provider available (Bedrock or OpenAI)");
}

/**
 * Map a single control to Halogate's 55+ frameworks using AI
 */
export async function mapControlToFrameworks(control: ImportedControl): Promise<MappingResult> {
  try {
    // Prepare control library context (sample of available frameworks)
    const frameworkSummary = Object.keys(ALL_CONTROLS).slice(0, 25).join(", ");
    const fullFrameworkList = Object.keys(ALL_CONTROLS).join(", ");

    const systemPrompt = `You are an expert compliance analyst with deep knowledge of 55+ security and privacy frameworks including:
- General: SOC 2, ISO 27001, GDPR, HIPAA, PCI DSS, NIST CSF, CCPA, ISO 27701, FedRAMP
- Blockchain/Crypto: MiCA, DORA, VASP, Travel Rule, Crypto-Shred, Smart Contract, DeFi, Stablecoin, DAO Governance, AML-KYC, GENIUS Act
- Regional APAC/MENA: Singapore MAS-PSA, SG-PDPA, UAE-VARA, ADGM-FSRA, HK-SFC, HK-PDPO, JP-FSA, JP-APPI, KR-PIPA, KR-FSC, AU-Privacy, AU-ASIC, CN-PIPL, IN-DPDPA, TH-PDPA, NZ Privacy Act
- Regional Other: MX-LFPDPPP, BR-LGPD, CA-PIPEDA, AR-PDPA, CO-Law1581, CH-FADP, ZA-POPIA
- US Regulatory: SEC Digital Asset Securities, FinCEN BSA/AML, CFTC Crypto Derivatives, OCC Bank Crypto Custody, NY BitLicense, US State Money Transmitter
- Industry Specific: CMMC 2.0, TISAX, HITRUST, NERC CIP, COPPA, MiFID II, DLT Pilot Regime
- Emerging: NIS2, EU AI Act

Your task is to map legacy controls to the most relevant frameworks with confidence scores.`;

    const userPrompt = `Map this legacy control to applicable frameworks from the list above:

**Control Name:** ${control.controlName}
**Description:** ${control.controlDescription}
${control.controlObjective ? `**Objective:** ${control.controlObjective}` : ""}

Analyze the control and provide your response in this exact JSON format:
{
  "mappings": [
    {
      "framework": "Framework name from the list (e.g., 'SOC2', 'MiCA', 'GDPR')",
      "controlId": "Specific control ID (e.g., 'CC6.1', 'Art32', 'MiCA-GOV-03')",
      "controlName": "Control title",
      "confidence": 85,
      "reasoning": "Why this control maps here",
      "coverageLevel": "full or partial or related"
    }
  ],
  "detectedIndustry": "blockchain, healthcare, finance, general, or null",
  "recommendedFrameworks": ["Top 3-5 frameworks this organization should prioritize"],
  "gapAnalysis": "Brief analysis if confidence is low or control doesn't map well"
}

Provide top 5 best matches, sorted by confidence (highest first). Only include frameworks from the available list: ${fullFrameworkList}`;

    const content = await invokeAI({
      systemPrompt,
      userPrompt,
      maxTokens: 2000,
      temperature: 0.3,
    });

    // Parse AI response
    let parsed: {
      mappings?: ControlMapping[];
      detectedIndustry?: string;
      recommendedFrameworks?: string[];
      gapAnalysis?: string;
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch (parseError) {
      logger.warn("[ControlImport] Failed to parse AI response, using fallback");
      parsed = {};
    }

    const mappings = parsed.mappings || [];
    const overallConfidence =
      mappings.length > 0
        ? mappings.slice(0, 3).reduce((sum, m) => sum + m.confidence, 0) /
          Math.min(3, mappings.length)
        : 0;

    // Determine status
    let status: "mapped" | "needs_review" | "unmapped";
    if (overallConfidence >= 75) {
      status = "mapped";
    } else if (overallConfidence >= 40) {
      status = "needs_review";
    } else {
      status = "unmapped";
    }

    return {
      importedControl: control,
      mappings,
      status,
      detectedIndustry: parsed.detectedIndustry || null,
      recommendedFrameworks: parsed.recommendedFrameworks || [],
      gapAnalysis:
        parsed.gapAnalysis ||
        (status === "unmapped"
          ? "This control does not have clear matches in standard frameworks. Consider if this is a custom organizational control."
          : null),
      overallConfidence: Math.round(overallConfidence),
    };
  } catch (error) {
    logger.error(`[ControlImport] Mapping failed for control "${control.controlName}":`, error);

    // Return unmapped result on error
    return {
      importedControl: control,
      mappings: [],
      status: "unmapped",
      detectedIndustry: null,
      recommendedFrameworks: [],
      gapAnalysis: `Error during mapping: ${error instanceof Error ? error.message : "Unknown error"}`,
      overallConfidence: 0,
    };
  }
}

/**
 * Process entire CSV import with parallel mapping and validation
 */
export async function processControlImport(
  csvBuffer: Buffer,
  options?: {
    maxParallel?: number;
    orgProfileId?: number;
    userId?: number;
    enableValidation?: boolean;
  },
): Promise<ImportResponse & { validationSummary?: any }> {
  const startTime = Date.now();
  const maxParallel = options?.maxParallel || 5;
  const enableValidation = options?.enableValidation !== false; // Default to true

  logger.info("[ControlImport] Starting control import process");

  // Parse CSV
  const controls = parseControlCSV(csvBuffer);
  logger.info(`[ControlImport] Parsed ${controls.length} controls from CSV`);

  if (controls.length === 0) {
    throw new Error("CSV file contains no valid control data");
  }

  // Process in batches for parallelization
  const results: MappingResult[] = [];
  for (let i = 0; i < controls.length; i += maxParallel) {
    const batch = controls.slice(i, i + maxParallel);
    logger.info(
      `[ControlImport] Processing batch ${Math.floor(i / maxParallel) + 1} (${batch.length} controls)`,
    );

    const batchResults = await Promise.all(batch.map((control) => mapControlToFrameworks(control)));

    results.push(...batchResults);
  }

  // Generate summary
  const mapped = results.filter((r) => r.status === "mapped").length;
  const needsReview = results.filter((r) => r.status === "needs_review").length;
  const unmapped = results.filter((r) => r.status === "unmapped").length;

  const allIndustries = results
    .map((r) => r.detectedIndustry)
    .filter((industry): industry is string => industry !== null);
  const detectedIndustries = Array.from(new Set(allIndustries));

  const allRecommendedFrameworks = results.flatMap((r) => r.recommendedFrameworks);
  const frameworkCounts = allRecommendedFrameworks.reduce(
    (acc, fw) => {
      acc[fw] = (acc[fw] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const recommendedFrameworks = Object.entries(frameworkCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([fw]) => fw);

  const processingTimeMs = Date.now() - startTime;

  logger.info(
    `[ControlImport] Import complete: ${mapped} mapped, ${needsReview} needs review, ${unmapped} unmapped`,
  );

  // Store mappings in validation system if enabled and credentials provided
  let validationSummary: any = undefined;
  if (enableValidation && options?.orgProfileId && options?.userId) {
    try {
      const { ControlValidationService } = await import("./controlValidationService");
      const { nanoid } = await import("nanoid");

      const importBatchId = nanoid();

      // Convert mapping results to control mappings for storage
      const mappingsToStore = results.flatMap((result) =>
        result.mappings.map((mapping) => ({
          orgProfileId: options.orgProfileId!,
          importBatchId,
          sourceControlName: result.importedControl.controlName,
          sourceControlDescription: result.importedControl.controlDescription,
          sourceControlObjective: result.importedControl.controlObjective || null,
          targetFramework: mapping.framework,
          targetFrameworkVersion: null, // Will be determined by framework version service
          targetControlId: mapping.controlId,
          targetControlName: mapping.controlName,
          targetControlDescription: null,
          confidenceScore: mapping.confidence,
          coverageLevel: mapping.coverageLevel,
          aiReasoning: mapping.reasoning,
          detectedIndustry: result.detectedIndustry,
          gapAnalysis: result.gapAnalysis,
          requiresReview: false, // Will be determined by validation service
          metadata: {
            originalRowNumber: result.importedControl.rowNumber,
            importTimestamp: new Date().toISOString(),
          },
        })),
      );

      // Bulk validate and store mappings
      const validationResults = await ControlValidationService.bulkValidateMappings(
        mappingsToStore,
        options.userId,
      );

      const autoApproved = validationResults.filter((r) => r.decision.autoApproved).length;
      const pendingReview = validationResults.filter((r) => r.decision.requiresReview).length;
      const totalMappings = validationResults.length;

      validationSummary = {
        importBatchId,
        totalMappings,
        autoApproved,
        pendingReview,
        autoApprovalRate: Math.round((autoApproved / totalMappings) * 100),
        message: `${autoApproved} mappings auto-approved, ${pendingReview} pending expert review`,
      };

      logger.info(
        `[ControlImport] Validation complete: ${autoApproved} auto-approved, ${pendingReview} pending review`,
      );
    } catch (error) {
      logger.error("[ControlImport] Validation failed, continuing without validation:", error);
      // Don't fail the entire import if validation fails
    }
  }

  return {
    summary: {
      totalRows: controls.length,
      successfulMappings: mapped,
      needsReview,
      unmapped,
      detectedIndustries,
      recommendedFrameworks,
      processingTimeMs,
    },
    results,
    validationSummary,
    timestamp: new Date().toISOString(),
  };
}
