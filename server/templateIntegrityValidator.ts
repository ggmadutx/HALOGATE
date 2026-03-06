/**
 * Template Integrity Validator and Auto-Generator
 * 
 * Validates that all relatedTemplates references point to existing templates.
 * When missing references are found, auto-generates placeholder templates
 * and triggers AI content generation.
 */

import OpenAI from "openai";
import { db } from "./db";
import { policyTemplates as policyTemplatesTable } from "@shared/schema";
import { policyTemplates, PolicyTemplate } from "./templateLibrary/policyTemplates";
import { generateTemplateContent } from "./templateContentGenerator";
import { logger } from "./logger";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface MissingReference {
  sourceTemplateId: string;
  sourceTemplateName: string;
  missingRefId: string;
  suggestedDocumentType: "standard" | "procedure" | "guideline" | "work_instruction";
}

export interface IntegrityReport {
  totalTemplates: number;
  templatesWithRelations: number;
  validReferences: number;
  missingReferences: MissingReference[];
  generatedTemplates: string[];
  errors: string[];
}

export interface GeneratedPlaceholderTemplate {
  id: string;
  name: string;
  category: string;
  framework: string;
  documentType: "standard" | "procedure" | "guideline" | "work_instruction";
  description: string;
  complexity: "basic" | "intermediate" | "advanced";
  relatedTemplates: string[];
}

function inferDocumentType(refId: string): "standard" | "procedure" | "guideline" | "work_instruction" {
  if (refId.startsWith("std-")) return "standard";
  if (refId.startsWith("proc-")) return "procedure";
  if (refId.startsWith("guide-")) return "guideline";
  if (refId.startsWith("wi-")) return "work_instruction";
  if (refId.includes("-proc-") || refId.includes("-procedure")) return "procedure";
  if (refId.includes("-std-") || refId.includes("-standard")) return "standard";
  return "procedure";
}

function inferCategory(refId: string): string {
  if (refId.includes("privacy") || refId.includes("consent") || refId.includes("dsar")) return "Privacy";
  if (refId.includes("security") || refId.includes("access") || refId.includes("incident")) return "Security";
  if (refId.includes("vendor") || refId.includes("third-party")) return "Vendor Management";
  if (refId.includes("hr") || refId.includes("employee")) return "HR & Employee";
  if (refId.includes("data") || refId.includes("classification")) return "Data Governance";
  if (refId.includes("blockchain") || refId.includes("crypto") || refId.includes("wallet")) return "Blockchain/Web3";
  if (refId.includes("healthcare") || refId.includes("hipaa") || refId.includes("phi")) return "Healthcare";
  if (refId.includes("financial") || refId.includes("pci") || refId.includes("sox")) return "Financial";
  return "General Compliance";
}

function inferFramework(refId: string): string {
  if (refId.includes("gdpr")) return "GDPR";
  if (refId.includes("ccpa")) return "CCPA";
  if (refId.includes("hipaa")) return "HIPAA";
  if (refId.includes("soc2") || refId.includes("soc-2")) return "SOC 2";
  if (refId.includes("iso27001") || refId.includes("iso-27001")) return "ISO 27001";
  if (refId.includes("mica")) return "MiCA";
  if (refId.includes("dora")) return "DORA";
  if (refId.includes("vasp")) return "VASP";
  if (refId.includes("pci")) return "PCI-DSS";
  if (refId.includes("nist")) return "NIST";
  return "Multi-Framework";
}

function generateReadableName(refId: string): string {
  const cleanId = refId
    .replace(/^(std-|proc-|guide-|wi-|pol-)/, "")
    .replace(/-\d+$/, "")
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  
  const docType = inferDocumentType(refId);
  const typeLabel = docType === "standard" ? "Standard" : 
                    docType === "procedure" ? "Procedure" : 
                    docType === "guideline" ? "Guideline" : "Work Instruction";
  
  return `${cleanId} ${typeLabel}`;
}

export async function validateTemplateIntegrity(): Promise<IntegrityReport> {
  const allTemplateIds = new Set(policyTemplates.map(t => t.id));
  const missingReferences: MissingReference[] = [];
  let validRefs = 0;
  let templatesWithRelations = 0;

  for (const template of policyTemplates) {
    if (template.relatedTemplates && template.relatedTemplates.length > 0) {
      templatesWithRelations++;
      
      for (const refId of template.relatedTemplates) {
        if (allTemplateIds.has(refId)) {
          validRefs++;
        } else {
          missingReferences.push({
            sourceTemplateId: template.id,
            sourceTemplateName: template.name,
            missingRefId: refId,
            suggestedDocumentType: inferDocumentType(refId),
          });
        }
      }
    }
  }

  return {
    totalTemplates: policyTemplates.length,
    templatesWithRelations,
    validReferences: validRefs,
    missingReferences,
    generatedTemplates: [],
    errors: [],
  };
}

const TEMPLATE_GENERATION_PROMPT = `You are an expert compliance template generator. Generate a professional template definition for a missing compliance document.

Given a template ID, infer its purpose and create appropriate metadata. The template should:
1. Have a professional, descriptive name
2. Include a clear 2-3 sentence description
3. Specify applicable regulatory frameworks
4. Define complexity level based on content depth needed
5. List related templates that should be cross-referenced

Return ONLY valid JSON with this structure:
{
  "name": "Template name",
  "description": "2-3 sentence description of template purpose and scope",
  "category": "Category name",
  "framework": "Primary framework",
  "complexity": "basic|intermediate|advanced",
  "tags": ["tag1", "tag2"],
  "requiredFor": ["regulation1", "regulation2"]
}`;

export async function generateMissingTemplate(missingRef: MissingReference): Promise<GeneratedPlaceholderTemplate | null> {
  try {
    const prompt = `${TEMPLATE_GENERATION_PROMPT}

Template ID: ${missingRef.missingRefId}
Document Type: ${missingRef.suggestedDocumentType}
Referenced by: ${missingRef.sourceTemplateName} (${missingRef.sourceTemplateId})

Context: This template is needed to complete the policy hierarchy for ${missingRef.sourceTemplateName}. 
It should be a ${missingRef.suggestedDocumentType} that supports the parent policy.

Generate the template metadata now.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are an expert compliance template generator. Always respond with valid JSON only, no markdown." },
        { role: "user", content: prompt }
      ],
      temperature: 0.5,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content || "{}";
    const cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const metadata = JSON.parse(cleanedContent);

    return {
      id: missingRef.missingRefId,
      name: metadata.name || generateReadableName(missingRef.missingRefId),
      category: metadata.category || inferCategory(missingRef.missingRefId),
      framework: metadata.framework || inferFramework(missingRef.missingRefId),
      documentType: missingRef.suggestedDocumentType,
      description: metadata.description || `Supporting ${missingRef.suggestedDocumentType} for ${missingRef.sourceTemplateName}`,
      complexity: metadata.complexity || "intermediate",
      relatedTemplates: [missingRef.sourceTemplateId],
    };
  } catch (error) {
    logger.error(`Failed to generate template for ${missingRef.missingRefId}`, { error });
    return {
      id: missingRef.missingRefId,
      name: generateReadableName(missingRef.missingRefId),
      category: inferCategory(missingRef.missingRefId),
      framework: inferFramework(missingRef.missingRefId),
      documentType: missingRef.suggestedDocumentType,
      description: `Supporting ${missingRef.suggestedDocumentType} for ${missingRef.sourceTemplateName}`,
      complexity: "intermediate",
      relatedTemplates: [missingRef.sourceTemplateId],
    };
  }
}

export async function generateAndAddMissingTemplates(report: IntegrityReport): Promise<IntegrityReport> {
  const updatedReport = { ...report };
  const uniqueMissingRefs = new Map<string, MissingReference>();
  
  for (const ref of report.missingReferences) {
    if (!uniqueMissingRefs.has(ref.missingRefId)) {
      uniqueMissingRefs.set(ref.missingRefId, ref);
    }
  }

  logger.info(`[TemplateIntegrity] Found ${uniqueMissingRefs.size} unique missing templates to generate`);

  const generatedTemplates: PolicyTemplate[] = [];

  for (const [refId, missingRef] of Array.from(uniqueMissingRefs.entries())) {
    try {
      logger.info(`[TemplateIntegrity] Generating template: ${refId}`);
      const generated = await generateMissingTemplate(missingRef);
      
      if (generated) {
        const newTemplate: PolicyTemplate = {
          id: generated.id,
          name: generated.name,
          category: generated.category,
          subcategory: "Auto-Generated",
          jurisdiction: "Global",
          framework: generated.framework,
          version: "1.0",
          lastUpdated: new Date().toISOString().split('T')[0],
          sections: 8,
          wordCount: 0,
          complexity: generated.complexity,
          description: generated.description,
          applicableTo: ["All Industries"],
          requiredFor: [generated.framework],
          relatedTemplates: generated.relatedTemplates,
          downloadCount: 0,
          rating: 0,
          tags: [generated.framework.toLowerCase(), generated.documentType],
          documentType: generated.documentType,
        };

        generatedTemplates.push(newTemplate);
        updatedReport.generatedTemplates.push(refId);
        logger.info(`[TemplateIntegrity] Generated: ${generated.name}`);
      }
    } catch (error) {
      const errorMsg = `Failed to generate ${refId}: ${error instanceof Error ? error.message : 'Unknown error'}`;
      updatedReport.errors.push(errorMsg);
      logger.error(`[TemplateIntegrity] ${errorMsg}`);
    }
  }

  if (generatedTemplates.length > 0) {
    logger.info(`[TemplateIntegrity] Adding ${generatedTemplates.length} templates to in-memory library...`);
    
    // Add to in-memory array so API immediately sees them
    for (const template of generatedTemplates) {
      policyTemplates.push(template);
    }
    
    logger.info(`[TemplateIntegrity] Saving ${generatedTemplates.length} new templates to database...`);
    await saveTemplatesToDatabase(generatedTemplates);
    
    logger.info(`[TemplateIntegrity] Triggering content generation for new templates...`);
    for (const template of generatedTemplates) {
      try {
        await generateTemplateContent(template.id, "policy");
        logger.info(`[TemplateIntegrity] Content generated for: ${template.name}`);
      } catch (error) {
        logger.error(`[TemplateIntegrity] Content generation failed for ${template.id}`, { error });
      }
    }
  }

  return updatedReport;
}

async function saveTemplatesToDatabase(newTemplates: PolicyTemplate[]): Promise<void> {
  for (const template of newTemplates) {
    try {
      const insertData = {
        name: template.name,
        category: template.category,
        framework: template.framework,
        description: template.description,
        complexity: template.complexity || "intermediate",
        sections: template.sections || 8,
        downloads: 0,
        isBuiltIn: false,
      };

      await db.insert(policyTemplatesTable).values(insertData).onConflictDoNothing();
      logger.info(`[TemplateIntegrity] Saved to database: ${template.name}`);
    } catch (error) {
      logger.error(`[TemplateIntegrity] Failed to save ${template.id}`, { error });
    }
  }
}

export async function runIntegrityCheckAndFix(): Promise<IntegrityReport> {
  logger.info('[TemplateIntegrity] Starting integrity validation...');
  
  const report = await validateTemplateIntegrity();
  
  logger.info(`[TemplateIntegrity] Validation complete:`, {
    totalTemplates: report.totalTemplates,
    templatesWithRelations: report.templatesWithRelations,
    validReferences: report.validReferences,
    missingReferences: report.missingReferences.length
  });

  if (report.missingReferences.length > 0) {
    logger.info('[TemplateIntegrity] Auto-generating missing templates...');
    return await generateAndAddMissingTemplates(report);
  }

  logger.info('[TemplateIntegrity] All references valid. No action needed.');
  return report;
}

/**
 * Generates a single missing template and adds it to the in-memory library.
 * Returns the generated template for immediate use by the client.
 */
export async function generateSingleMissingTemplate(
  missingRefId: string,
  sourceTemplateId?: string,
  sourceTemplateName?: string
): Promise<PolicyTemplate | null> {
  // Check if template already exists
  const existing = policyTemplates.find(t => t.id === missingRefId);
  if (existing) {
    logger.info(`[TemplateIntegrity] Template ${missingRefId} already exists`);
    return existing;
  }

  const missingRef: MissingReference = {
    sourceTemplateId: sourceTemplateId || "unknown",
    sourceTemplateName: sourceTemplateName || "Unknown Template",
    missingRefId,
    suggestedDocumentType: inferDocumentType(missingRefId),
  };

  logger.info(`[TemplateIntegrity] Generating single template: ${missingRefId}`);
  
  try {
    const generated = await generateMissingTemplate(missingRef);
    
    if (!generated) {
      logger.error(`[TemplateIntegrity] Failed to generate: ${missingRefId}`);
      return null;
    }

    const newTemplate: PolicyTemplate = {
      id: generated.id,
      name: generated.name,
      category: generated.category,
      subcategory: "Auto-Generated",
      jurisdiction: "Global",
      framework: generated.framework,
      version: "1.0",
      lastUpdated: new Date().toISOString().split('T')[0],
      sections: 8,
      wordCount: 0,
      complexity: generated.complexity,
      description: generated.description,
      applicableTo: ["All Industries"],
      requiredFor: [generated.framework],
      relatedTemplates: generated.relatedTemplates,
      downloadCount: 0,
      rating: 0,
      tags: [generated.framework.toLowerCase(), generated.documentType],
      documentType: generated.documentType,
    };

    // Add to in-memory array
    policyTemplates.push(newTemplate);
    logger.info(`[TemplateIntegrity] Added to library: ${newTemplate.name}`);

    // Save to database (async, non-blocking)
    saveTemplatesToDatabase([newTemplate]).catch(err => {
      logger.error(`[TemplateIntegrity] DB save failed`, { error: err });
    });

    // Trigger content generation (async, non-blocking)
    generateTemplateContent(newTemplate.id, "policy").catch(err => {
      logger.error(`[TemplateIntegrity] Content gen failed`, { error: err });
    });

    return newTemplate;
  } catch (error) {
    logger.error(`[TemplateIntegrity] Error generating ${missingRefId}`, { error });
    return null;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runIntegrityCheckAndFix()
    .then(report => {
      logger.info('=== Template Integrity Report ===', { report });
      process.exit(report.errors.length > 0 ? 1 : 0);
    })
    .catch(error => {
      logger.error('Integrity check failed', { error });
      process.exit(1);
    });
}
