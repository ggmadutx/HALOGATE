/**
 * Template Content Generator Service
 *
 * Generates production-ready compliance document content using OpenAI.
 * Creates professional, legally-sound policy and assessment documents
 * with proper sections and customizable placeholders.
 */

import OpenAI from "openai";
import { db } from "../db";
import {
  templateDocuments,
  templateSections,
  templateGenerationJobs,
  InsertTemplateDocument,
  InsertTemplateSection,
  TemplateDocument,
  TemplateSection,
} from "@shared/schema";
import { eq, and, asc, inArray } from "drizzle-orm";
import { policyTemplates, PolicyTemplate } from "../templateLibrary/policyTemplates";
import { assessmentTemplates, AssessmentTemplate } from "../templateLibrary/assessmentTemplates";
import { logger } from "../logger";
import {
  executeAICallWithResilience,
  initializeAIServiceResilience,
  isAIServiceAvailable,
  createFallbackTemplateSection,
} from "../ai/aiServiceResilience";
import {
  validatePolicyContent,
  type ValidationResult,
} from "../services/aiOutputValidationService";

// Lazy-initialize OpenAI to avoid crash when API key is missing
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

initializeAIServiceResilience();

export interface GeneratedSection {
  heading: string;
  subheading?: string;
  content: string;
  wordCount: number;
  placeholders: string[];
  guidance: string;
}

export interface GenerationResult {
  success: boolean;
  documentId?: string;
  templateId: string;
  templateType: string;
  sectionsGenerated: number;
  totalWordCount: number;
  error?: string;
}

export interface DocumentWithSections {
  document: TemplateDocument;
  sections: TemplateSection[];
}

const COMMON_PLACEHOLDERS = [
  "[Organization Name]",
  "[Effective Date]",
  "[DPO Contact]",
  "[Legal Entity Name]",
  "[Data Protection Officer Email]",
  "[Privacy Team Contact]",
  "[Company Address]",
  "[Last Review Date]",
  "[Next Review Date]",
  "[Document Owner]",
  "[Approved By]",
  "[Version Number]",
];

const POLICY_CONTENT_PROMPT = `You are an expert compliance document author with extensive experience writing enterprise-grade privacy and security policies for Fortune 500 companies and regulated industries.

Generate professional, legally-sound policy content for the given section. Your content must:

1. LANGUAGE & TONE:
   - Use formal, professional language appropriate for enterprise compliance documents
   - Be clear, precise, and unambiguous
   - Avoid marketing language or informal expressions
   - Write in third person (e.g., "The Organization shall..." not "We will...")

2. REGULATORY ALIGNMENT:
   - Include specific regulatory references where applicable (e.g., "pursuant to GDPR Article 17...")
   - Reference industry standards (ISO 27001, NIST, SOC 2) when relevant
   - Ensure compliance with stated framework requirements

3. CONTENT STRUCTURE:
   - For the Purpose and Scope section only, start with a purpose/scope statement. For all other sections, begin directly with the section's substantive content
   - Include clear requirements using "shall", "must", "should" terminology
   - Provide specific procedural guidance
   - End with accountability/responsibility statements where appropriate
   - Do NOT use any markdown formatting in your output - no hash symbols (#, ##, ###, ####), no asterisks for bold (**text**), no underscores for emphasis
   - Use plain text only. For sub-headings within a section, use UPPERCASE text on its own line
   - Do NOT repeat the section heading at the start of your content
   - Do NOT include a 'Purpose and Scope' sub-section within every section - only the dedicated Purpose and Scope section should have this
   - Be concise and substantive. Every paragraph must add unique value. Do not pad content with restatements of scope or applicability that mirror other sections

4. PLACEHOLDERS:
   - Use these placeholders that customers will fill in: [Organization Name], [Effective Date], [DPO Contact], [Legal Entity Name], [Data Protection Officer Email], [Privacy Team Contact], [Company Address], [Last Review Date], [Next Review Date], [Document Owner], [Approved By]
   - Do NOT invent fictional company names or dates

5. WORD COUNT:
   - Generate 200-500 words of substantive content per section
   - More complex sections (risk assessments, procedures) should be closer to 500 words
   - Introductory sections can be 200-300 words

CRITICAL: Your "content" field must contain ONLY plain text. NO markdown formatting whatsoever - no # headers, no ** bold, no * italics, no _ underscores. For sub-headings use UPPERCASE text on its own line. For lists use "1." numbering or "- " bullets only.

Return ONLY valid JSON with this exact structure (no markdown, no explanations):
{
  "content": "The full section content with proper formatting...",
  "guidance": "Brief helper text for users customizing this section",
  "placeholders": ["List of placeholders used in this section"]
}`;

const ASSESSMENT_CONTENT_PROMPT = `You are an expert privacy and compliance assessment author with extensive experience creating assessment questionnaires and evaluation frameworks for enterprise organizations.

Generate professional assessment section content for the given assessment section. Your content must:

1. LANGUAGE & TONE:
   - Use formal, professional language appropriate for compliance assessments
   - Frame content as evaluation criteria, questions, and guidance
   - Be actionable and specific

2. CONTENT STRUCTURE:
   - Start with an overview of what this section evaluates
   - Include 3-5 specific assessment questions or criteria
   - Provide guidance on what "good" looks like for each criterion
   - Include evidence requirements (what documentation should exist)
   - End with risk indicators or red flags to watch for
   - Do NOT use any markdown formatting in your output - no hash symbols (#, ##, ###, ####), no asterisks for bold (**text**), no underscores for emphasis
   - Use plain text only. For sub-headings within a section, use UPPERCASE text on its own line
   - Do NOT repeat the section heading at the start of your content
   - Do NOT include a 'Purpose and Scope' sub-section within every section - only the dedicated Purpose and Scope section should have this
   - Be concise and substantive. Every paragraph must add unique value. Do not pad content with restatements of scope or applicability that mirror other sections

3. REGULATORY ALIGNMENT:
   - Reference specific regulatory requirements being assessed
   - Map to control frameworks where applicable
   - Include compliance scoring guidance

4. PLACEHOLDERS:
   - Use these placeholders: [Organization Name], [Assessment Date], [Assessor Name], [System/Process Name], [Data Classification], [Review Period]

5. WORD COUNT:
   - Generate 200-500 words of substantive assessment content per section

CRITICAL: Your "content" field must contain ONLY plain text. NO markdown formatting whatsoever - no # headers, no ** bold, no * italics, no _ underscores. For sub-headings use UPPERCASE text on its own line. For lists use "1." numbering or "- " bullets only.

Return ONLY valid JSON with this exact structure (no markdown, no explanations):
{
  "content": "The full assessment section content...",
  "guidance": "Brief helper text for assessors using this section",
  "placeholders": ["List of placeholders used in this section"]
}`;

function getPolicyTemplate(templateId: string): PolicyTemplate | undefined {
  return policyTemplates.find((t) => t.id === templateId);
}

function getAssessmentTemplate(templateId: string): AssessmentTemplate | undefined {
  return assessmentTemplates.find((t) => t.id === templateId);
}

function generateSectionHeadings(template: PolicyTemplate): string[] {
  // Document type-specific base sections
  const documentType = template.documentType || "policy";

  let baseSections: string[];
  switch (documentType) {
    case "guideline":
      baseSections = [
        "Purpose and Scope",
        "Guiding Principles",
        "Target Audience",
        "Key Recommendations",
      ];
      break;
    case "work_instruction":
      baseSections = [
        "Task Overview",
        "Prerequisites",
        "Required Tools and Access",
        "Step-by-Step Instructions",
      ];
      break;
    case "standard":
      baseSections = [
        "Purpose and Scope",
        "Standard Requirements",
        "Definitions",
        "Technical Specifications",
      ];
      break;
    case "procedure":
      baseSections = ["Purpose and Scope", "Prerequisites", "Responsibilities", "Procedure Steps"];
      break;
    default: // policy
      baseSections = [
        "Purpose and Scope",
        "Policy Statement",
        "Definitions",
        "Roles and Responsibilities",
      ];
  }

  const categorySections: Record<string, string[]> = {
    "Privacy Notices": [
      "Information Collection",
      "Use of Personal Data",
      "Data Sharing and Disclosure",
      "Data Subject Rights",
      "Data Retention",
      "Security Measures",
      "Contact Information",
      "Policy Updates",
    ],
    "Cookie Policies": [
      "What Are Cookies",
      "Types of Cookies Used",
      "Cookie Purposes",
      "Third-Party Cookies",
      "Managing Cookie Preferences",
      "Consent Mechanisms",
      "Updates to Cookie Policy",
    ],
    "Data Lifecycle": [
      "Data Classification",
      "Retention Periods",
      "Legal Hold Requirements",
      "Data Destruction Procedures",
      "Retention Schedule Management",
      "Exceptions and Approvals",
    ],
    Security: [
      "Technical Controls",
      "Administrative Safeguards",
      "Physical Security",
      "Access Management",
      "Incident Response",
      "Monitoring and Audit",
      "Third-Party Security",
    ],
    "Incident Management": [
      "Incident Detection",
      "Incident Classification",
      "Response Procedures",
      "Containment and Mitigation",
      "Notification Requirements",
      "Documentation and Reporting",
      "Post-Incident Review",
    ],
    "Third-Party Management": [
      "Vendor Selection Criteria",
      "Due Diligence Requirements",
      "Contractual Protections",
      "Ongoing Monitoring",
      "Subprocessor Management",
      "Termination Procedures",
    ],
    "International Transfers": [
      "Transfer Mechanisms",
      "Adequacy Assessments",
      "Standard Contractual Clauses",
      "Binding Corporate Rules",
      "Transfer Impact Assessments",
      "Derogations",
    ],
    "HR Privacy": [
      "Recruitment Data",
      "Employment Records",
      "Workplace Monitoring",
      "Benefits Administration",
      "Employee Rights",
      "Post-Employment Retention",
    ],
    "Data Governance": [
      "Classification Levels",
      "Handling Requirements",
      "Labeling Standards",
      "Access Controls",
      "Review Procedures",
    ],
  };

  // Document type-specific middle sections - each type gets its own appropriate structure
  let specificSections: string[];
  switch (documentType) {
    case "guideline":
      specificSections = [
        "Implementation Guidance",
        "Success Criteria",
        "Risk Considerations",
        "Integration with Existing Processes",
      ];
      break;
    case "work_instruction":
      specificSections = [
        "Detailed Execution Steps",
        "Decision Points",
        "Record Keeping",
        "Verification Steps",
      ];
      break;
    case "standard":
      // Standards get control and specification-focused sections
      specificSections = [
        "Baseline Requirements",
        "Control Specifications",
        "Technical Criteria",
        "Performance Metrics",
      ];
      break;
    case "procedure":
      // Procedures get process-focused sections
      specificSections = [
        "Trigger Events and Initiation",
        "Detailed Process Steps",
        "Inputs and Outputs",
        "Validation and Approval",
      ];
      break;
    default: // policy - uses subcategory mapping for policy-specific content
      specificSections = categorySections[template.subcategory] || [
        "Implementation Requirements",
        "Compliance Monitoring",
        "Training Requirements",
        "Documentation Standards",
      ];
  }

  // Document type-specific end sections
  let endSections: string[];
  switch (documentType) {
    case "guideline":
      endSections = [
        "Best Practices Summary",
        "Common Pitfalls to Avoid",
        "References and Resources",
        "Version History",
      ];
      break;
    case "work_instruction":
      endSections = [
        "Quality Checks",
        "Troubleshooting",
        "Escalation Path",
        "Related Work Instructions",
      ];
      break;
    case "standard":
      endSections = [
        "Compliance Verification",
        "Exceptions Process",
        "Review Schedule",
        "Related Standards",
      ];
      break;
    case "procedure":
      endSections = [
        "Quality Assurance",
        "Exception Handling",
        "Documentation Requirements",
        "Related Procedures",
      ];
      break;
    default: // policy
      endSections = [
        "Exceptions and Waivers",
        "Enforcement and Sanctions",
        "Review and Updates",
        "Related Documents",
      ];
  }

  return [...baseSections, ...specificSections, ...endSections];
}

async function generateSectionContent(
  sectionHeading: string,
  template: PolicyTemplate | AssessmentTemplate,
  templateType: "policy" | "assessment",
  sectionIndex: number,
  totalSections: number,
): Promise<GeneratedSection> {
  const isPolicy = templateType === "policy";
  const systemPrompt = isPolicy ? POLICY_CONTENT_PROMPT : ASSESSMENT_CONTENT_PROMPT;

  const policyTemplate = template as PolicyTemplate;
  const documentType = policyTemplate.documentType || "policy";
  const documentTypeLabel = documentType.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());

  const templateContext = isPolicy
    ? `Document Type: ${documentTypeLabel}
Title: ${policyTemplate.name}
Category: ${policyTemplate.category}
Subcategory: ${policyTemplate.subcategory}
Framework: ${policyTemplate.framework}
Description: ${template.description}
Required For: ${policyTemplate.requiredFor.join(", ")}
Tags: ${policyTemplate.tags.join(", ")}`
    : `Assessment: ${(template as AssessmentTemplate).name}
Category: ${(template as AssessmentTemplate).category}
Framework: ${(template as AssessmentTemplate).framework}
Description: ${template.description}
Regulatory Alignment: ${(template as AssessmentTemplate).regulatoryAlignment.join(", ")}`;

  const userPrompt = `Generate content for Section ${sectionIndex + 1} of ${totalSections}:

SECTION HEADING: "${sectionHeading}"

TEMPLATE CONTEXT:
${templateContext}

${sectionIndex === 0 ? "This is the FIRST section - include a strong opening that sets the document context." : ""}
${sectionIndex === totalSections - 1 ? "This is the FINAL section - include appropriate closing statements and next steps." : ""}

Generate professional, comprehensive content for this section following the guidelines provided.`;

  if (!isAIServiceAvailable("ai-template-generator")) {
    logger.info("[templateContentGenerator] AI service unavailable, using fallback");
    const fallback = createFallbackTemplateSection(sectionHeading, template.name);
    return {
      heading: sectionHeading,
      content: fallback.content,
      wordCount: fallback.content.split(/\s+/).filter((w) => w.length > 0).length,
      placeholders: fallback.placeholders,
      guidance: fallback.guidance,
    };
  }

  const result = await executeAICallWithResilience(
    "ai-template-generator",
    async () => {
      const response = await getOpenAI()!.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });
      return response.choices[0]?.message?.content || "";
    },
    // Fallback returns JSON string to match the main function's return type
    () => JSON.stringify(createFallbackTemplateSection(sectionHeading, template.name)),
  );

  // Handle fallback or failure cases
  if (result.fallback || !result.success || typeof result.data !== "string") {
    const errorReason = result.error || (!result.success ? "AI call failed" : "Unknown");
    logger.info("[templateContentGenerator] Using fallback content due to:", errorReason);
    const fallback = createFallbackTemplateSection(sectionHeading, template.name);
    return {
      heading: sectionHeading,
      content: fallback.content,
      wordCount: fallback.content.split(/\s+/).filter((w) => w.length > 0).length,
      placeholders: fallback.placeholders,
      guidance: fallback.guidance,
    };
  }

  const content = result.data;

  let parsed: { content: string; guidance: string; placeholders: string[] };
  try {
    const cleanedContent = content
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    parsed = JSON.parse(cleanedContent);
  } catch {
    parsed = {
      content: content,
      guidance: `Review and customize this ${sectionHeading} section for your organization.`,
      placeholders: COMMON_PLACEHOLDERS.filter((p) => content.includes(p)),
    };
  }

  const wordCount = parsed.content.split(/\s+/).filter((w) => w.length > 0).length;

  // Validate generated section content
  let sectionValidation: ValidationResult | undefined;
  try {
    sectionValidation = await validatePolicyContent(parsed.content, {
      aiService: "templateContentGenerator",
      contentType: templateType === "policy" ? "policy_section" : "assessment_section",
      contentId: `${(template as any).id || template.name}-section-${sectionIndex}`,
      minWordCount: 100,
      expectedSections: [],
    });

    if (sectionValidation.status === "failed") {
      logger.warn(
        `[TemplateGenerator] Section "${sectionHeading}" validation failed: score=${sectionValidation.overallScore}`,
      );
    }
  } catch (err) {
    logger.error("[TemplateGenerator] Validation error (non-blocking):", err);
  }

  return {
    heading: sectionHeading,
    content: parsed.content,
    wordCount,
    placeholders: parsed.placeholders || [],
    guidance:
      parsed.guidance ||
      `Customize this ${sectionHeading} section for your organization's specific requirements.`,
  };
}

/**
 * Generate content for a single template
 */
export async function generateTemplateContent(
  templateId: string,
  templateType: "policy" | "assessment",
): Promise<GenerationResult> {
  try {
    const template =
      templateType === "policy" ? getPolicyTemplate(templateId) : getAssessmentTemplate(templateId);

    if (!template) {
      return {
        success: false,
        templateId,
        templateType,
        sectionsGenerated: 0,
        totalWordCount: 0,
        error: `Template not found: ${templateId}`,
      };
    }

    const sectionHeadings =
      templateType === "policy"
        ? generateSectionHeadings(template as PolicyTemplate)
        : (template as AssessmentTemplate).sectionsList;

    const sections: GeneratedSection[] = [];
    let totalWordCount = 0;

    // Generate sections first (AI calls happen outside transaction)
    for (let i = 0; i < sectionHeadings.length; i++) {
      const section = await generateSectionContent(
        sectionHeadings[i],
        template,
        templateType,
        i,
        sectionHeadings.length,
      );
      sections.push(section);
      totalWordCount += section.wordCount;
    }

    // Validate overall document quality
    const fullContent = sections.map((s) => `## ${s.heading}\n${s.content}`).join("\n\n");
    let documentValidation: ValidationResult | undefined;
    try {
      documentValidation = await validatePolicyContent(fullContent, {
        aiService: "templateContentGenerator",
        contentType: templateType === "policy" ? "policy_document" : "assessment_document",
        contentId: templateId,
        minWordCount: 500,
        expectedSections: sectionHeadings,
      });

      if (documentValidation.status === "failed") {
        logger.warn(
          `[TemplateGenerator] Document "${template.name}" validation failed: score=${documentValidation.overallScore}`,
        );
      }
    } catch (err) {
      logger.error("[TemplateGenerator] Document validation error (non-blocking):", err);
    }

    const estimatedReadTime = Math.ceil(totalWordCount / 200);
    const policyTemplate = template as PolicyTemplate;
    const assessmentTemplate = template as AssessmentTemplate;

    const documentData: InsertTemplateDocument = {
      templateId,
      templateType,
      version: 1,
      status: "draft",
      source: "ai_generated",
      title: template.name,
      description: template.description,
      category: templateType === "policy" ? policyTemplate.category : assessmentTemplate.category,
      framework: template.framework,
      totalWordCount,
      estimatedReadTime,
      generationPrompt: `Generated using OpenAI GPT-4o for ${templateType} template: ${template.name}`,
    };

    // Use transaction to atomically delete existing and insert new
    const insertedDoc = await db.transaction(async (tx) => {
      // Delete existing documents for this template (within transaction)
      const existingDocs = await tx
        .select()
        .from(templateDocuments)
        .where(eq(templateDocuments.templateId, templateId));
      if (existingDocs.length > 0) {
        logger.info(
          `[TemplateGenerator] Found ${existingDocs.length} existing document(s) for ${templateId}, replacing...`,
        );
        for (const doc of existingDocs) {
          await tx.delete(templateSections).where(eq(templateSections.documentId, doc.id));
          await tx.delete(templateDocuments).where(eq(templateDocuments.id, doc.id));
        }
      }

      // Insert new document
      const [newDoc] = await tx.insert(templateDocuments).values(documentData).returning();

      // Insert sections
      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        const sectionData: InsertTemplateSection = {
          documentId: newDoc.id,
          position: i + 1,
          heading: section.heading,
          content: section.content,
          wordCount: section.wordCount,
          isRequired: true,
          guidance: section.guidance,
          placeholders: section.placeholders,
        };
        await tx.insert(templateSections).values(sectionData);
      }

      return newDoc;
    });

    return {
      success: true,
      documentId: insertedDoc.id,
      templateId,
      templateType,
      sectionsGenerated: sections.length,
      totalWordCount,
    };
  } catch (error) {
    logger.error(`Error generating template content for ${templateId}:`, error);
    return {
      success: false,
      templateId,
      templateType,
      sectionsGenerated: 0,
      totalWordCount: 0,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Batch generate content for multiple templates (runs in background)
 * Returns immediately with job ID, generation continues asynchronously
 */
export async function generateBulkContent(
  templateIds: string[],
  templateType: "policy" | "assessment",
): Promise<{
  jobId: string;
}> {
  const [job] = await db
    .insert(templateGenerationJobs)
    .values({
      jobType: "bulk",
      status: "processing",
      totalTemplates: templateIds.length,
      processedCount: 0,
      successCount: 0,
      failedCount: 0,
      startedAt: new Date(),
    })
    .returning();

  // Run generation in background (don't await)
  runBulkGenerationInBackground(job.id, templateIds, templateType);

  // Return immediately with job ID
  return { jobId: job.id };
}

/**
 * Background worker for bulk generation - runs without blocking
 */
async function runBulkGenerationInBackground(
  jobId: string,
  templateIds: string[],
  templateType: "policy" | "assessment",
): Promise<void> {
  logger.info(
    `[BulkGeneration] Starting background job ${jobId} for ${templateIds.length} templates`,
  );

  let successCount = 0;
  let failedCount = 0;
  const failedTemplates: { templateId: string; error: string }[] = [];

  try {
    for (let i = 0; i < templateIds.length; i++) {
      const templateId = templateIds[i];
      logger.info(
        `[BulkGeneration] Job ${jobId}: Processing ${i + 1}/${templateIds.length} - ${templateId}`,
      );

      const result = await generateTemplateContent(templateId, templateType);

      if (result.success) {
        successCount++;
        logger.info(
          `[BulkGeneration] Job ${jobId}: Success - ${templateId} (${result.totalWordCount} words)`,
        );
      } else {
        failedCount++;
        failedTemplates.push({ templateId, error: result.error || "Unknown error" });
        logger.info(`[BulkGeneration] Job ${jobId}: Failed - ${templateId}: ${result.error}`);
      }

      // Update progress in database
      await db
        .update(templateGenerationJobs)
        .set({
          processedCount: i + 1,
          successCount,
          failedCount,
          failedTemplates,
        })
        .where(eq(templateGenerationJobs.id, jobId));
    }

    // Mark job as completed
    await db
      .update(templateGenerationJobs)
      .set({
        status: failedCount === 0 ? "completed" : successCount === 0 ? "failed" : "completed",
        completedAt: new Date(),
      })
      .where(eq(templateGenerationJobs.id, jobId));

    logger.info(
      `[BulkGeneration] Job ${jobId} completed: ${successCount} success, ${failedCount} failed`,
    );
  } catch (error) {
    logger.error(`[BulkGeneration] Job ${jobId} crashed:`, error);
    await db
      .update(templateGenerationJobs)
      .set({
        status: "failed",
        completedAt: new Date(),
      })
      .where(eq(templateGenerationJobs.id, jobId));
  }
}

/**
 * Retrieve a generated document with all its sections
 */
export async function getTemplateDocument(
  templateId: string,
): Promise<DocumentWithSections | null> {
  const documents = await db
    .select()
    .from(templateDocuments)
    .where(eq(templateDocuments.templateId, templateId))
    .orderBy(templateDocuments.version)
    .limit(1);

  if (documents.length === 0) {
    return null;
  }

  const document = documents[0];
  const sections = await db
    .select()
    .from(templateSections)
    .where(eq(templateSections.documentId, document.id))
    .orderBy(asc(templateSections.position));

  return {
    document,
    sections,
  };
}

/**
 * Get a document by its ID
 */
export async function getTemplateDocumentById(
  documentId: string,
): Promise<DocumentWithSections | null> {
  const documents = await db
    .select()
    .from(templateDocuments)
    .where(eq(templateDocuments.id, documentId));

  if (documents.length === 0) {
    return null;
  }

  const document = documents[0];
  const sections = await db
    .select()
    .from(templateSections)
    .where(eq(templateSections.documentId, document.id))
    .orderBy(asc(templateSections.position));

  // Return properly structured object matching DocumentWithSections interface
  return {
    document,
    sections,
  };
}

/**
 * Update document approval status
 */
export async function updateDocumentStatus(
  documentId: string,
  status: "draft" | "pending_review" | "approved" | "rejected" | "archived",
  reviewNotes?: string,
  reviewedBy?: string,
): Promise<TemplateDocument | null> {
  const updateData: Partial<TemplateDocument> = {
    status,
    updatedAt: new Date(),
  };

  if (reviewNotes !== undefined) {
    updateData.reviewNotes = reviewNotes;
  }

  if (reviewedBy) {
    updateData.reviewedBy = reviewedBy;
    updateData.reviewedAt = new Date();
  }

  if (status === "approved") {
    updateData.publishedAt = new Date();
  }

  const [updated] = await db
    .update(templateDocuments)
    .set(updateData)
    .where(eq(templateDocuments.id, documentId))
    .returning();

  return updated || null;
}

/**
 * Bulk update document status (for accept all / reject all)
 */
export async function bulkUpdateDocumentStatus(
  status: "approved" | "rejected",
  reviewNotes?: string,
  reviewedBy?: string,
  filter?: { statusIn?: string[] },
): Promise<{ updatedCount: number; updatedIds: string[] }> {
  const updateData: Partial<TemplateDocument> = {
    status,
    updatedAt: new Date(),
  };

  if (reviewNotes !== undefined) {
    updateData.reviewNotes = reviewNotes;
  }

  if (reviewedBy) {
    updateData.reviewedBy = reviewedBy;
    updateData.reviewedAt = new Date();
  }

  if (status === "approved") {
    updateData.publishedAt = new Date();
  }

  const statusesToUpdate = filter?.statusIn || ["draft", "pending_review"];

  const updated = await db
    .update(templateDocuments)
    .set(updateData)
    .where(inArray(templateDocuments.status, statusesToUpdate as any))
    .returning({ id: templateDocuments.id });

  return {
    updatedCount: updated.length,
    updatedIds: updated.map((d) => d.id),
  };
}

/**
 * List all generated documents with optional filters
 */
export async function listTemplateDocuments(filters?: {
  templateType?: "policy" | "assessment";
  status?: "draft" | "pending_review" | "approved" | "rejected" | "archived";
  category?: string;
}): Promise<TemplateDocument[]> {
  let query = db.select().from(templateDocuments);

  if (filters?.templateType) {
    query = query.where(eq(templateDocuments.templateType, filters.templateType)) as typeof query;
  }

  if (filters?.status) {
    query = query.where(eq(templateDocuments.status, filters.status)) as typeof query;
  }

  if (filters?.category) {
    query = query.where(eq(templateDocuments.category, filters.category)) as typeof query;
  }

  return await query;
}

/**
 * Delete a generated document and its sections
 */
export async function deleteTemplateDocument(documentId: string): Promise<boolean> {
  try {
    await db.delete(templateSections).where(eq(templateSections.documentId, documentId));
    await db.delete(templateDocuments).where(eq(templateDocuments.id, documentId));
    return true;
  } catch (error) {
    logger.error(`Error deleting document ${documentId}:`, error);
    return false;
  }
}

/**
 * Regenerate content for a specific section
 */
export async function regenerateSection(
  documentId: string,
  sectionId: string,
): Promise<TemplateSection | null> {
  const document = await getTemplateDocumentById(documentId);
  if (!document) {
    return null;
  }

  const existingSection = document.sections.find((s: TemplateSection) => s.id === sectionId);
  if (!existingSection) {
    return null;
  }

  const template =
    document.document.templateType === "policy"
      ? getPolicyTemplate(document.document.templateId)
      : getAssessmentTemplate(document.document.templateId);

  if (!template) {
    return null;
  }

  const newContent = await generateSectionContent(
    existingSection.heading,
    template,
    document.document.templateType as "policy" | "assessment",
    existingSection.position - 1,
    document.sections.length,
  );

  const [updated] = await db
    .update(templateSections)
    .set({
      content: newContent.content,
      wordCount: newContent.wordCount,
      guidance: newContent.guidance,
      placeholders: newContent.placeholders,
      updatedAt: new Date(),
    })
    .where(eq(templateSections.id, sectionId))
    .returning();

  const newTotalWordCount = document.sections.reduce(
    (sum: number, s: TemplateSection) =>
      sum + (s.id === sectionId ? newContent.wordCount : s.wordCount || 0),
    0,
  );

  await db
    .update(templateDocuments)
    .set({
      totalWordCount: newTotalWordCount,
      estimatedReadTime: Math.ceil(newTotalWordCount / 200),
      updatedAt: new Date(),
    })
    .where(eq(templateDocuments.id, documentId));

  return updated || null;
}

/**
 * Get generation job status
 */
export async function getGenerationJobStatus(jobId: string) {
  const jobs = await db
    .select()
    .from(templateGenerationJobs)
    .where(eq(templateGenerationJobs.id, jobId));

  return jobs[0] || null;
}

/**
 * Export document as formatted text (for further processing to DOCX/PDF)
 */
export function exportDocumentAsText(doc: DocumentWithSections): string {
  const lines: string[] = [];

  lines.push(`# ${doc.document.title}`);
  lines.push("");
  lines.push(`**Version:** ${doc.document.version}`);
  lines.push(`**Status:** ${doc.document.status}`);
  lines.push(`**Framework:** ${doc.document.framework}`);
  lines.push(`**Category:** ${doc.document.category}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  if (doc.document.description) {
    lines.push(`*${doc.document.description}*`);
    lines.push("");
  }

  for (const section of doc.sections) {
    lines.push(`## ${section.position}. ${section.heading}`);
    lines.push("");
    if (section.subheading) {
      lines.push(`### ${section.subheading}`);
      lines.push("");
    }
    lines.push(section.content);
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push(`*Document generated on ${new Date().toISOString().split("T")[0]}*`);
  lines.push(`*Total word count: ${doc.document.totalWordCount}*`);
  lines.push(`*Estimated read time: ${doc.document.estimatedReadTime} minutes*`);

  return lines.join("\n");
}
