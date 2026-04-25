/**
 * Assessment Template Content Seed
 *
 * Generates AI-powered content for assessment templates that don't have content yet.
 * Prioritizes audit-readiness templates (NIST, IAM, SOC 2, HIPAA, vendor assessments).
 * Runs in batches of 5 with delays to avoid API rate limits.
 */

import { db } from "../db";
import { templateDocuments } from "@shared/schema";
import { assessmentTemplates } from "../templateLibrary/assessmentTemplates";
import { generateTemplateContent, GenerationResult } from "../documents/templateContentGenerator";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const BATCH_SIZE = 5;
const DELAY_BETWEEN_BATCHES_MS = 5000;

const PRIORITY_TEMPLATE_IDS = [
  "nist-privacy-framework",
  "iam-access-review-readiness",
  "iam-quarterly-certification-assessment",
  "iam-privileged-access-assessment",
  "iam-sod-conflict-assessment",
  "iam-vendor-access-assessment",
  "iam-termination-access-assessment",
  "hipaa-healthcare-assessment",
  "vendor-privacy-due-diligence",
  "cloud-service-provider",
  "sub-processor-assessment",
  "data-subject-rights-assessment",
  "international-transfer-assessment",
  "privacy-program-maturity",
  "dpia-iso29134-high-risk",
  "automated-decision-making-gdpr",
  "ai-system-privacy-assessment",
  "glba-financial-assessment",
  "ccpa-cpra-assessment",
  "algorithmic-impact-assessment",
];

async function getExistingTemplateIds(): Promise<Set<string>> {
  const existing = await db
    .select({ templateId: templateDocuments.templateId })
    .from(templateDocuments)
    .where(eq(templateDocuments.templateType, "assessment"));
  return new Set(existing.map((e) => e.templateId));
}

function sortByPriority(templateIds: string[]): string[] {
  const prioritySet = new Set(PRIORITY_TEMPLATE_IDS);
  const priority: string[] = [];
  const nonPriority: string[] = [];

  for (const id of templateIds) {
    if (prioritySet.has(id)) {
      priority.push(id);
    } else {
      nonPriority.push(id);
    }
  }

  priority.sort((a, b) => {
    const aIdx = PRIORITY_TEMPLATE_IDS.indexOf(a);
    const bIdx = PRIORITY_TEMPLATE_IDS.indexOf(b);
    return aIdx - bIdx;
  });

  return [...priority, ...nonPriority];
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface AssessmentSeedResult {
  totalTemplates: number;
  existingTemplates: number;
  templatesGenerated: number;
  templatesFailed: number;
  skipped: number;
  results: { templateId: string; success: boolean; error?: string; wordCount?: number }[];
}

export async function seedAssessmentTemplateContent(
  options: {
    maxTemplates?: number;
    dryRun?: boolean;
  } = {},
): Promise<AssessmentSeedResult> {
  const { maxTemplates = 25, dryRun = false } = options;

  logger.info("[AssessmentTemplateSeed] Starting assessment template content generation...");
  logger.info(`[AssessmentTemplateSeed] Options: maxTemplates=${maxTemplates}, dryRun=${dryRun}`);

  const allTemplateIds = assessmentTemplates.map((t) => t.id);
  const existingIds = await getExistingTemplateIds();

  logger.info(`[AssessmentTemplateSeed] Total assessment templates: ${allTemplateIds.length}`);
  logger.info(`[AssessmentTemplateSeed] Already generated: ${existingIds.size}`);

  const missingIds = allTemplateIds.filter((id) => !existingIds.has(id));
  const sortedMissingIds = sortByPriority(missingIds);
  const templatesToGenerate = sortedMissingIds.slice(0, maxTemplates);

  logger.info(`[AssessmentTemplateSeed] Templates needing generation: ${missingIds.length}`);
  logger.info(`[AssessmentTemplateSeed] Will generate (capped): ${templatesToGenerate.length}`);

  if (templatesToGenerate.length === 0) {
    logger.info("[AssessmentTemplateSeed] No templates need generation. Skipping.");
    return {
      totalTemplates: allTemplateIds.length,
      existingTemplates: existingIds.size,
      templatesGenerated: 0,
      templatesFailed: 0,
      skipped: missingIds.length,
      results: [],
    };
  }

  if (dryRun) {
    logger.info("[AssessmentTemplateSeed] DRY RUN - Would generate:");
    templatesToGenerate.forEach((id, idx) => {
      const isPriority = PRIORITY_TEMPLATE_IDS.includes(id);
      logger.info(`  ${idx + 1}. ${id}${isPriority ? " [PRIORITY]" : ""}`);
    });
    return {
      totalTemplates: allTemplateIds.length,
      existingTemplates: existingIds.size,
      templatesGenerated: 0,
      templatesFailed: 0,
      skipped: templatesToGenerate.length,
      results: [],
    };
  }

  const results: { templateId: string; success: boolean; error?: string; wordCount?: number }[] =
    [];
  let generatedCount = 0;
  let failedCount = 0;

  const batches: string[][] = [];
  for (let i = 0; i < templatesToGenerate.length; i += BATCH_SIZE) {
    batches.push(templatesToGenerate.slice(i, i + BATCH_SIZE));
  }

  logger.info(
    `[AssessmentTemplateSeed] Processing ${batches.length} batches of up to ${BATCH_SIZE} templates each`,
  );

  for (let batchIdx = 0; batchIdx < batches.length; batchIdx++) {
    const batch = batches[batchIdx];
    logger.info(
      `\n[AssessmentTemplateSeed] Batch ${batchIdx + 1}/${batches.length}: ${batch.join(", ")}`,
    );

    for (const templateId of batch) {
      try {
        logger.info(`  [${templateId}] Generating content...`);
        const result: GenerationResult = await generateTemplateContent(templateId, "assessment");

        if (result.success) {
          generatedCount++;
          logger.info(
            `  [${templateId}] Success - ${result.sectionsGenerated} sections, ${result.totalWordCount} words`,
          );
          results.push({
            templateId,
            success: true,
            wordCount: result.totalWordCount,
          });
        } else {
          failedCount++;
          logger.info(`  [${templateId}] Failed - ${result.error}`);
          results.push({
            templateId,
            success: false,
            error: result.error,
          });
        }
      } catch (error: any) {
        failedCount++;
        const errorMsg = error.message || "Unknown error";
        logger.info(`  [${templateId}] Error - ${errorMsg}`);
        results.push({
          templateId,
          success: false,
          error: errorMsg,
        });
      }
    }

    if (batchIdx < batches.length - 1) {
      logger.info(
        `[AssessmentTemplateSeed] Waiting ${DELAY_BETWEEN_BATCHES_MS}ms before next batch...`,
      );
      await delay(DELAY_BETWEEN_BATCHES_MS);
    }
  }

  logger.info(`\n[AssessmentTemplateSeed] Generation complete:`);
  logger.info(`  - Total templates: ${allTemplateIds.length}`);
  logger.info(`  - Previously existing: ${existingIds.size}`);
  logger.info(`  - Generated this run: ${generatedCount}`);
  logger.info(`  - Failed this run: ${failedCount}`);
  logger.info(`  - Remaining to generate: ${missingIds.length - generatedCount}`);

  return {
    totalTemplates: allTemplateIds.length,
    existingTemplates: existingIds.size,
    templatesGenerated: generatedCount,
    templatesFailed: failedCount,
    skipped: missingIds.length - templatesToGenerate.length,
    results,
  };
}

export async function seedAssessmentTemplateContentOnStartup(): Promise<void> {
  try {
    const existingIds = await getExistingTemplateIds();
    const allTemplateIds = assessmentTemplates.map((t) => t.id);
    const missingCount = allTemplateIds.filter((id) => !existingIds.has(id)).length;

    if (missingCount === 0) {
      logger.info("[AssessmentTemplateSeed] All assessment templates have content. Skipping.");
      return;
    }

    logger.info(
      `[AssessmentTemplateSeed] Found ${missingCount} assessment templates without content.`,
    );
    logger.info(
      "[AssessmentTemplateSeed] Starting background content generation (25 templates max)...",
    );

    seedAssessmentTemplateContent({ maxTemplates: 25 }).catch((err) => {
      logger.error("[AssessmentTemplateSeed] Background generation failed:", err.message);
    });
  } catch (error: any) {
    logger.error("[AssessmentTemplateSeed] Startup check failed:", error.message);
  }
}
