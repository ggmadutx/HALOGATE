import { complianceContentService } from "../services/complianceContentService";
import { storage } from "../storage";
import type { BlockchainComplianceContent } from "@shared/schema";
import { logger } from "../logger";

type FeatureArea =
  | "ixbrl_whitepaper"
  | "carf_tax"
  | "executive_liability"
  | "travel_rule"
  | "market_abuse"
  | "nca_passport";
type DocumentLevel = "policy" | "standard" | "procedure" | "guideline" | "work_instruction";

interface SeedResult {
  featureArea: FeatureArea;
  workbooks: BlockchainComplianceContent[];
  policies: BlockchainComplianceContent[];
  assessments: BlockchainComplianceContent[];
  checklists: BlockchainComplianceContent[];
  workflows: BlockchainComplianceContent[];
}

interface SeedSummary {
  totalContent: number;
  byFeatureArea: Record<FeatureArea, number>;
  byContentType: {
    workbooks: number;
    policies: number;
    assessments: number;
    checklists: number;
    workflows: number;
  };
  results: SeedResult[];
}

const FEATURE_AREAS: FeatureArea[] = [
  "ixbrl_whitepaper",
  "carf_tax",
  "executive_liability",
  "travel_rule",
  "market_abuse",
  "nca_passport",
];

const CONTENT_CONFIG: Record<
  FeatureArea,
  {
    workbookTopics: string[];
    policyLevels: DocumentLevel[];
    assessmentTypes: string[];
    checklistTypes: string[];
    workflowTypes: string[];
  }
> = {
  ixbrl_whitepaper: {
    workbookTopics: ["esma_taxonomy", "white_paper_drafting"],
    policyLevels: ["policy", "procedure"],
    assessmentTypes: ["mica_article_6_readiness"],
    checklistTypes: ["pre_submission", "nca_documentation"],
    workflowTypes: ["approval", "submission"],
  },
  carf_tax: {
    workbookTopics: ["dac8_reporting", "transaction_classification"],
    policyLevels: ["policy", "procedure"],
    assessmentTypes: ["dac8_readiness"],
    checklistTypes: ["year_end", "user_verification"],
    workflowTypes: ["annual_reporting", "tin_validation"],
  },
  executive_liability: {
    workbookTopics: ["mica_article_91", "personal_accountability"],
    policyLevels: ["policy", "procedure"],
    assessmentTypes: ["personal_liability"],
    checklistTypes: ["quarterly_certification", "evidence_portfolio"],
    workflowTypes: ["attestation", "escalation"],
  },
  travel_rule: {
    workbookTopics: ["fatf_travel_rule", "ivms101"],
    policyLevels: ["policy", "procedure"],
    assessmentTypes: ["travel_rule_readiness"],
    checklistTypes: ["vasp_onboarding", "message_validation"],
    workflowTypes: ["message_flow", "vasp_approval"],
  },
  market_abuse: {
    workbookTopics: ["mar_surveillance", "alert_investigation"],
    policyLevels: ["policy", "procedure"],
    assessmentTypes: ["surveillance_capability"],
    checklistTypes: ["sar_filing", "investigation_documentation"],
    workflowTypes: ["alert_triage", "sar_submission"],
  },
  nca_passport: {
    workbookTopics: ["eu_passporting", "nca_requirements"],
    policyLevels: ["policy", "procedure"],
    assessmentTypes: ["passport_readiness"],
    checklistTypes: ["application", "document_submission"],
    workflowTypes: ["application_process", "nca_communication"],
  },
};

async function seedFeatureAreaContent(
  featureArea: FeatureArea,
  organizationId?: number,
  skipIfExists: boolean = true,
): Promise<SeedResult> {
  const config = CONTENT_CONFIG[featureArea];
  const result: SeedResult = {
    featureArea,
    workbooks: [],
    policies: [],
    assessments: [],
    checklists: [],
    workflows: [],
  };

  // Idempotency check - skip if content already exists for this feature area
  if (skipIfExists) {
    const existingContent = await storage.getContentByFeature(featureArea);
    if (existingContent && existingContent.length > 0) {
      logger.info(`Skipping ${featureArea}: ${existingContent.length} items already exist`);
      return result;
    }
  }

  logger.info(`Seeding content for ${featureArea}...`);

  for (const topic of config.workbookTopics) {
    try {
      const workbook = await complianceContentService.generateWorkbook(
        featureArea,
        topic,
        organizationId,
      );
      result.workbooks.push(workbook);
      logger.info(`  Created workbook: ${workbook.title}`);
    } catch (error) {
      logger.error(`  Failed to create workbook ${topic}:`, error);
    }
  }

  for (const level of config.policyLevels) {
    try {
      const policy = await complianceContentService.generatePolicyDocument(
        featureArea,
        level,
        organizationId,
      );
      result.policies.push(policy);
      logger.info(`  Created policy: ${policy.title}`);
    } catch (error) {
      logger.error(`  Failed to create policy ${level}:`, error);
    }
  }

  for (const type of config.assessmentTypes) {
    try {
      const assessment = await complianceContentService.generateAssessment(
        featureArea,
        type,
        organizationId,
      );
      result.assessments.push(assessment);
      logger.info(`  Created assessment: ${assessment.title}`);
    } catch (error) {
      logger.error(`  Failed to create assessment ${type}:`, error);
    }
  }

  for (const type of config.checklistTypes) {
    try {
      const checklist = await complianceContentService.generateChecklist(
        featureArea,
        type,
        organizationId,
      );
      result.checklists.push(checklist);
      logger.info(`  Created checklist: ${checklist.title}`);
    } catch (error) {
      logger.error(`  Failed to create checklist ${type}:`, error);
    }
  }

  for (const type of config.workflowTypes) {
    try {
      const workflow = await complianceContentService.generateWorkflow(
        featureArea,
        type,
        organizationId,
      );
      result.workflows.push(workflow);
      logger.info(`  Created workflow: ${workflow.title}`);
    } catch (error) {
      logger.error(`  Failed to create workflow ${type}:`, error);
    }
  }

  return result;
}

export async function seedBlockchainComplianceContent(
  organizationId?: number,
): Promise<SeedSummary> {
  logger.info("Starting blockchain compliance content seeding...");
  logger.info("================================================");

  const results: SeedResult[] = [];
  const byFeatureArea: Record<FeatureArea, number> = {
    ixbrl_whitepaper: 0,
    carf_tax: 0,
    executive_liability: 0,
    travel_rule: 0,
    market_abuse: 0,
    nca_passport: 0,
  };

  const byContentType = {
    workbooks: 0,
    policies: 0,
    assessments: 0,
    checklists: 0,
    workflows: 0,
  };

  for (const featureArea of FEATURE_AREAS) {
    try {
      const result = await seedFeatureAreaContent(featureArea, organizationId);
      results.push(result);

      const featureTotal =
        result.workbooks.length +
        result.policies.length +
        result.assessments.length +
        result.checklists.length +
        result.workflows.length;

      byFeatureArea[featureArea] = featureTotal;
      byContentType.workbooks += result.workbooks.length;
      byContentType.policies += result.policies.length;
      byContentType.assessments += result.assessments.length;
      byContentType.checklists += result.checklists.length;
      byContentType.workflows += result.workflows.length;

      logger.info(`Completed ${featureArea}: ${featureTotal} items created`);
      logger.info("");
    } catch (error) {
      logger.error(`Failed to seed ${featureArea}:`, error);
    }
  }

  const totalContent = Object.values(byFeatureArea).reduce((sum, count) => sum + count, 0);

  const summary: SeedSummary = {
    totalContent,
    byFeatureArea,
    byContentType,
    results,
  };

  logger.info("================================================");
  logger.info("Blockchain Compliance Content Seeding Complete");
  logger.info(`Total content created: ${totalContent}`);
  logger.info("");
  logger.info("By Feature Area:");
  for (const [area, count] of Object.entries(byFeatureArea)) {
    logger.info(`  ${area}: ${count} items`);
  }
  logger.info("");
  logger.info("By Content Type:");
  logger.info(`  Workbooks: ${byContentType.workbooks}`);
  logger.info(`  Policies: ${byContentType.policies}`);
  logger.info(`  Assessments: ${byContentType.assessments}`);
  logger.info(`  Checklists: ${byContentType.checklists}`);
  logger.info(`  Workflows: ${byContentType.workflows}`);
  logger.info("================================================");

  return summary;
}

export async function seedAllBlockchainContent(): Promise<SeedSummary> {
  return seedBlockchainComplianceContent();
}

export async function seedBlockchainContentForOrganization(
  organizationId: number,
): Promise<SeedSummary> {
  return seedBlockchainComplianceContent(organizationId);
}

export async function seedSingleFeatureArea(
  featureArea: FeatureArea,
  organizationId?: number,
): Promise<SeedResult> {
  logger.info(`Seeding single feature area: ${featureArea}`);
  return seedFeatureAreaContent(featureArea, organizationId);
}

export function getAvailableFeatureAreas(): FeatureArea[] {
  return [...FEATURE_AREAS];
}

export function getContentConfiguration(): typeof CONTENT_CONFIG {
  return CONTENT_CONFIG;
}

export function getExpectedContentCount(): {
  perFeatureArea: number;
  total: number;
  breakdown: {
    workbooks: number;
    policies: number;
    assessments: number;
    checklists: number;
    workflows: number;
  };
} {
  const perArea = {
    workbooks: 2,
    policies: 2,
    assessments: 1,
    checklists: 2,
    workflows: 2,
  };

  const perFeatureArea = Object.values(perArea).reduce((sum, count) => sum + count, 0);

  return {
    perFeatureArea,
    total: perFeatureArea * FEATURE_AREAS.length,
    breakdown: {
      workbooks: perArea.workbooks * FEATURE_AREAS.length,
      policies: perArea.policies * FEATURE_AREAS.length,
      assessments: perArea.assessments * FEATURE_AREAS.length,
      checklists: perArea.checklists * FEATURE_AREAS.length,
      workflows: perArea.workflows * FEATURE_AREAS.length,
    },
  };
}
