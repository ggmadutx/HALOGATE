/**
 * AI Prompt Template Seeds
 *
 * Seeds initial v1.0.0 templates extracted from existing AI services.
 * These serve as the baseline for A/B testing and prompt improvements.
 */

import type { Drizzle } from "drizzle-orm";
import { aiPromptTemplates } from "../../shared/schema";
import * as crypto from "crypto";
import { logger } from "../logger";

function hashPrompt(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex").substring(0, 16);
}

export async function seedAiPromptTemplates(db: any) {
  logger.info("[Seed] Creating AI prompt templates v1.0.0...");

  const templates = [
    // ========================================================================
    // 1. POLICY SUGGESTION GENERATOR
    // ========================================================================
    {
      templateName: "policy_suggestion",
      version: "1.0.0",
      versionHash: "", // Will be calculated
      systemPrompt: `You are a privacy compliance expert. Generate professional policy content for {{companyName}}, a company in the {{industry}} industry. The content should address {{regulation}} requirements.`,
      userPromptTemplate: `Generate policy content to address the following compliance gap:

Regulation: {{regulation}}
Requirement: {{requirement}}
Policy Type: {{policyType}}
Description: {{policyDescription}}

Provide:
1. Policy title
2. Purpose statement
3. Scope
4. Key policy statements (3-5 bullet points)
5. Compliance measures

Keep it concise but comprehensive.`,
      temperature: "0.7",
      maxTokens: 1000,
      modelName: "gpt-4o-2024-08-06",
      description: "Generates policy content suggestions to address compliance gaps",
      changeNotes: "Initial v1.0.0 extracted from aiPolicyGap.ts generatePolicySuggestion()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 2. POLICY AUTO-FILL
    // ========================================================================
    {
      templateName: "policy_auto_fill",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a privacy and compliance policy expert. Generate professional, comprehensive policy content tailored to the organization's context. Ensure the policy is practical and implementable.`,
      userPromptTemplate: `Generate a complete {{policyType}} policy for the following organization:

Company: {{companyName}}
Industry: {{industry}}
Size: {{size}}
Data Types Processed: {{dataTypes}}
Operating Geographies: {{geographies}}
Risk Appetite: {{riskAppetite}}
{{#if existingControls}}Existing Controls: {{existingControls}}{{/if}}

Template Description: {{templateDescription}}
Applicable Regulations: {{applicableRegulations}}

Provide JSON with:
- title: Policy title
- sections: Array of {heading, content} for each policy section
- customizationNotes: Array of notes about organization-specific adjustments made`,
      temperature: "0.6",
      maxTokens: 2000,
      modelName: "gpt-4o-2024-08-06",
      description: "Auto-fills complete policy sections with organizational context",
      changeNotes: "Initial v1.0.0 extracted from aiPolicyGap.ts autoFillPolicySection()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 3. CONTROL IMPLEMENTATION GUIDANCE
    // ========================================================================
    {
      templateName: "control_implementation_guidance",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance implementation consultant. Provide practical, step-by-step guidance for implementing security and privacy controls. Focus on actionable steps with clear deliverables.`,
      userPromptTemplate: `Generate implementation guidance for control: {{controlId}}

{{#if relatedRequirements}}Related requirements:
{{relatedRequirements}}
Required evidence: {{requiredEvidence}}{{/if}}

Provide JSON with:
- title: Control title
- overview: Brief description of what this control achieves
- implementationSteps: Array of {step, title, description, estimatedEffort, artifacts:[]}
- technicalConsiderations: Array of technical notes
- commonPitfalls: Array of things to avoid
- successCriteria: Array of measurable success indicators`,
      temperature: "0.5",
      maxTokens: 1500,
      modelName: "gpt-4o-2024-08-06",
      description: "Generates step-by-step implementation guidance for controls",
      changeNotes:
        "Initial v1.0.0 extracted from aiPolicyGap.ts generateControlImplementationGuidance()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 4. CONTROL IMPLEMENTATION ASSESSMENT
    // ========================================================================
    {
      templateName: "control_assessment",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance auditor assessing control implementation. Evaluate evidence objectively and provide a fair assessment of implementation status. Be specific about findings and actionable in recommendations.`,
      userPromptTemplate: `Assess the implementation status of control {{controlId}}:

Control Requirements:
{{controlRequirements}}

Provided Evidence:
{{providedEvidence}}

Provide JSON with:
- implementationStatus: "implemented" | "partially_implemented" | "not_implemented" | "not_applicable"
- confidenceScore: 0-100 indicating confidence in assessment
- evidenceStrength: "strong" | "adequate" | "weak" | "none"
- findings: Array of specific findings
- recommendations: Array of actionable recommendations
- narrative: A paragraph suitable for an audit report`,
      temperature: "0.3",
      maxTokens: 1200,
      modelName: "gpt-4o-2024-08-06",
      description: "Assesses control implementation based on provided evidence",
      changeNotes: "Initial v1.0.0 extracted from aiPolicyGap.ts assessControlImplementation()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 5. COMPLIANCE NARRATIVE GENERATOR
    // ========================================================================
    {
      templateName: "compliance_narrative",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance documentation specialist. Write professional, audit-ready narratives that clearly explain how controls meet regulatory requirements. Use formal language suitable for regulatory submissions.`,
      userPromptTemplate: `Generate an audit-ready compliance narrative for control {{controlId}}:

Applicable Requirements:
{{applicableRequirements}}

Provide JSON with:
- executiveSummary: 2-3 sentence summary for executives
- detailedNarrative: 2-3 paragraph narrative suitable for audit documentation
- keyPoints: Array of key compliance points
- auditReferences: Array of relevant audit standards or frameworks`,
      temperature: "0.5",
      maxTokens: 1000,
      modelName: "gpt-4o-2024-08-06",
      description: "Generates audit-ready compliance narratives for controls",
      changeNotes: "Initial v1.0.0 extracted from aiPolicyGap.ts generateComplianceNarrative()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 6. CONTROL SUGGESTIONS (Already in aiControlSuggestions.ts)
    // ========================================================================
    {
      templateName: "control_suggestions",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are an expert compliance analyst. Analyze the provided document content and identify which compliance controls are most relevant.

For each suggested control, provide:
1. The control ID (exactly as provided in the control list)
2. A confidence score (0.0-1.0) based on how directly the document relates to the control
3. A brief reason why this control is relevant

Focus on controls that:
- Directly address topics mentioned in the document
- Cover regulatory requirements implied by the document
- Address risks or processes described in the document

Return your analysis as JSON with this structure:
{
  "suggestions": [
    {"controlId": "string", "confidence": 0.0-1.0, "reason": "string"}
  ],
  "analysisNotes": "Brief summary of the document's compliance focus"
}

Limit to the top 10 most relevant controls, ordered by confidence score (highest first).`,
      userPromptTemplate: `Document Title: {{documentTitle}}

Document Content:
{{documentContent}}

Available Controls:
{{availableControls}}`,
      temperature: "0.3",
      maxTokens: 4000,
      modelName: "gpt-4o-2024-08-06",
      description: "Suggests relevant controls based on document analysis",
      changeNotes:
        "Initial v1.0.0 extracted from aiControlSuggestions.ts suggestControlsForDocument()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 7. CROSS-FRAMEWORK MAPPING
    // ========================================================================
    {
      templateName: "cross_framework_mapping",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance expert. Given a source control, identify equivalent or related controls from other frameworks.

Return JSON: {"mappings": [{"controlId": "string", "strength": "strong|moderate|weak", "rationale": "string"}]}`,
      userPromptTemplate: `Source Control:
ID: {{sourceControlId}}
Name: {{sourceControlName}}
Objective: {{sourceControlObjective}}
Domain: {{sourceControlDomain}}

Find related controls from these frameworks: {{targetFrameworks}}

Available controls (sample):
{{availableControls}}`,
      temperature: "0.2",
      maxTokens: 2000,
      modelName: "gpt-4o-2024-08-06",
      description: "Maps controls across compliance frameworks",
      changeNotes:
        "Initial v1.0.0 extracted from aiControlSuggestions.ts getCrossFrameworkMappings()",
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },
  ];

  // Calculate hashes and insert
  const templatesWithHashes = templates.map((t) => {
    const contentToHash = t.systemPrompt + t.userPromptTemplate + t.temperature + t.maxTokens;
    return {
      ...t,
      versionHash: hashPrompt(contentToHash),
    };
  });

  // Insert templates
  for (const template of templatesWithHashes) {
    try {
      await db.insert(aiPromptTemplates).values(template);
      logger.info(`  ✓ Created template: ${template.templateName} v${template.version}`);
    } catch (error: any) {
      if (error.code === "23505") {
        // Duplicate key
        logger.info(`  ⚠ Template ${template.templateName} v${template.version} already exists`);
      } else {
        throw error;
      }
    }
  }

  logger.info(`[Seed] Created ${templates.length} AI prompt templates`);
  return templates.length;
}

/**
 * Seed template variables for better documentation
 */
export async function seedAiPromptVariables(db: any, aiPromptVariables: any) {
  logger.info("[Seed] Creating AI prompt template variables...");

  const variables = [
    // Policy Suggestion variables
    {
      templateName: "policy_suggestion",
      variableName: "companyName",
      variableType: "string",
      required: true,
      description: "Organization name",
    },
    {
      templateName: "policy_suggestion",
      variableName: "industry",
      variableType: "string",
      required: true,
      description: "Industry sector",
    },
    {
      templateName: "policy_suggestion",
      variableName: "regulation",
      variableType: "string",
      required: true,
      description: "Applicable regulation (e.g., GDPR, CCPA)",
    },
    {
      templateName: "policy_suggestion",
      variableName: "requirement",
      variableType: "string",
      required: true,
      description: "Specific requirement to address",
    },
    {
      templateName: "policy_suggestion",
      variableName: "policyType",
      variableType: "string",
      required: true,
      description: "Type of policy to generate",
    },
    {
      templateName: "policy_suggestion",
      variableName: "policyDescription",
      variableType: "string",
      required: true,
      description: "Policy template description",
    },

    // Policy Auto-Fill variables
    {
      templateName: "policy_auto_fill",
      variableName: "companyName",
      variableType: "string",
      required: true,
      description: "Organization name",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "industry",
      variableType: "string",
      required: true,
      description: "Industry sector",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "size",
      variableType: "string",
      required: true,
      description: "Company size (startup, small, medium, enterprise)",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "dataTypes",
      variableType: "array",
      required: true,
      description: "Types of data processed",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "geographies",
      variableType: "array",
      required: true,
      description: "Operating regions",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "riskAppetite",
      variableType: "string",
      required: false,
      description: "Risk tolerance level",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "existingControls",
      variableType: "array",
      required: false,
      description: "Current controls in place",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "policyType",
      variableType: "string",
      required: true,
      description: "Type of policy",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "templateDescription",
      variableType: "string",
      required: true,
      description: "Policy template description",
    },
    {
      templateName: "policy_auto_fill",
      variableName: "applicableRegulations",
      variableType: "array",
      required: true,
      description: "Relevant regulations",
    },

    // Control Guidance variables
    {
      templateName: "control_implementation_guidance",
      variableName: "controlId",
      variableType: "string",
      required: true,
      description: "Control identifier",
    },
    {
      templateName: "control_implementation_guidance",
      variableName: "relatedRequirements",
      variableType: "string",
      required: false,
      description: "Related regulatory requirements",
    },
    {
      templateName: "control_implementation_guidance",
      variableName: "requiredEvidence",
      variableType: "string",
      required: false,
      description: "Evidence needed for control",
    },

    // Control Assessment variables
    {
      templateName: "control_assessment",
      variableName: "controlId",
      variableType: "string",
      required: true,
      description: "Control identifier",
    },
    {
      templateName: "control_assessment",
      variableName: "controlRequirements",
      variableType: "string",
      required: true,
      description: "Control requirements list",
    },
    {
      templateName: "control_assessment",
      variableName: "providedEvidence",
      variableType: "string",
      required: true,
      description: "Evidence provided for assessment",
    },

    // Compliance Narrative variables
    {
      templateName: "compliance_narrative",
      variableName: "controlId",
      variableType: "string",
      required: true,
      description: "Control identifier",
    },
    {
      templateName: "compliance_narrative",
      variableName: "applicableRequirements",
      variableType: "string",
      required: true,
      description: "Relevant regulatory requirements",
    },

    // Control Suggestions variables
    {
      templateName: "control_suggestions",
      variableName: "documentTitle",
      variableType: "string",
      required: true,
      description: "Document title",
    },
    {
      templateName: "control_suggestions",
      variableName: "documentContent",
      variableType: "string",
      required: true,
      description: "Document content to analyze",
    },
    {
      templateName: "control_suggestions",
      variableName: "availableControls",
      variableType: "array",
      required: true,
      description: "Control library to suggest from",
    },

    // Cross-Framework Mapping variables
    {
      templateName: "cross_framework_mapping",
      variableName: "sourceControlId",
      variableType: "string",
      required: true,
      description: "Source control ID",
    },
    {
      templateName: "cross_framework_mapping",
      variableName: "sourceControlName",
      variableType: "string",
      required: true,
      description: "Source control name",
    },
    {
      templateName: "cross_framework_mapping",
      variableName: "sourceControlObjective",
      variableType: "string",
      required: true,
      description: "Source control objective",
    },
    {
      templateName: "cross_framework_mapping",
      variableName: "sourceControlDomain",
      variableType: "string",
      required: true,
      description: "Source control domain",
    },
    {
      templateName: "cross_framework_mapping",
      variableName: "targetFrameworks",
      variableType: "array",
      required: true,
      description: "Target frameworks to map to",
    },
    {
      templateName: "cross_framework_mapping",
      variableName: "availableControls",
      variableType: "array",
      required: true,
      description: "Available controls for mapping",
    },
  ];

  // Get template IDs
  const templates = await db.select().from(aiPromptTemplates);
  const templateMap = new Map(templates.map((t: any) => [t.templateName, t.id]));

  let created = 0;
  for (const varDef of variables) {
    const templateId = templateMap.get(varDef.templateName);
    if (!templateId) {
      logger.info(`  ⚠ Template not found: ${varDef.templateName}`);
      continue;
    }

    try {
      await db.insert(aiPromptVariables).values({
        templateId,
        ...varDef,
      });
      created++;
    } catch (error: any) {
      if (error.code === "23505") {
        // Duplicate, skip
      } else {
        throw error;
      }
    }
  }

  logger.info(`[Seed] Created ${created} template variable definitions`);
  return created;
}
