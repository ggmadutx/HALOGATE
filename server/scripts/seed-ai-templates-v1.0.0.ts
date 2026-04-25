/**
 * Seed Script: AI Prompt Templates v1.0.0
 *
 * Seeds baseline v1.0.0 prompt templates into the database.
 * Run this AFTER database migration has created the ai_prompt_templates table.
 *
 * Usage:
 *   npx tsx server/scripts/seed-ai-templates-v1.0.0.ts
 *
 * Or add to package.json:
 *   "seed:ai-v1.0.0": "tsx server/scripts/seed-ai-templates-v1.0.0.ts"
 */

import { db } from "../db";
import { aiPromptTemplates } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import * as crypto from "crypto";
import { logger } from "../logger";

// Color console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message: string, color: string = colors.reset) {
  logger.info(`${color}${message}${colors.reset}`);
}

function hashPrompt(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex").substring(0, 16);
}

async function seedTemplatesV100() {
  log("\n" + "=".repeat(80), colors.cyan);
  log("  AI Prompt Templates Seeder - v1.0.0 (Baseline)", colors.cyan);
  log("=".repeat(80) + "\n", colors.cyan);

  const templates = [
    // ========================================================================
    // 1. POLICY SUGGESTION GENERATOR v1.0.0 (BASELINE)
    // ========================================================================
    {
      templateName: "policy_suggestion",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a privacy compliance expert. Generate professional policy content for {{companyName}}, a company in the {{industry}} industry. The content must address {{regulation}} requirements.`,
      userPromptTemplate: `Generate policy content to address the following compliance gap:

Regulation: {{regulation}}
Requirement: {{requirement}}
Policy Type: {{policyType}}
Description: {{policyDescription}}

Provide a comprehensive policy with:
## Policy Title
## Purpose
## Scope
## Policy Statements
## Implementation Requirements
## Review and Updates

Be specific and actionable.`,
      temperature: "0.7",
      maxTokens: 1000,
      modelName: "gpt-4o-2024-08-06",
      description: "Baseline policy generator",
      changeNotes: "v1.0.0: Initial baseline version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 2. CONTROL IMPLEMENTATION GUIDANCE v1.0.0 (BASELINE)
    // ========================================================================
    {
      templateName: "control_implementation_guidance",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance implementation consultant. Provide practical guidance for implementing security and privacy controls.`,
      userPromptTemplate: `Generate implementation guidance for control: {{controlId}}

{{#if relatedRequirements}}Related requirements:
{{relatedRequirements}}
Required evidence: {{requiredEvidence}}{{/if}}

Provide JSON with implementation steps, technical considerations, and common pitfalls.`,
      temperature: "0.6",
      maxTokens: 1500,
      modelName: "gpt-4o-2024-08-06",
      description: "Baseline control implementation guidance",
      changeNotes: "v1.0.0: Initial baseline version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 3. CONTROL ASSESSMENT v1.0.0 (BASELINE)
    // ========================================================================
    {
      templateName: "control_assessment",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance auditor assessing control implementation for regulatory compliance.`,
      userPromptTemplate: `Assess the implementation status of control {{controlId}}:

Control Requirements:
{{controlRequirements}}

Provided Evidence:
{{providedEvidence}}

Provide JSON with:
{
  "controlId": "{{controlId}}",
  "implementationStatus": "implemented" | "partially_implemented" | "not_implemented",
  "confidenceScore": 0-100,
  "evidenceStrength": "strong" | "adequate" | "weak" | "none",
  "findings": [...],
  "recommendations": [...]
}`,
      temperature: "0.4",
      maxTokens: 1200,
      modelName: "gpt-4o-2024-08-06",
      description: "Baseline control assessment",
      changeNotes: "v1.0.0: Initial baseline version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 4. COMPLIANCE NARRATIVE v1.0.0
    // ========================================================================
    {
      templateName: "compliance_narrative",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance officer writing audit-ready narratives. Use professional, formal language.`,
      userPromptTemplate: `Write a compliance narrative for {{controlId}}:

Control: {{controlName}}
Status: {{status}}
Evidence: {{evidence}}
Findings: {{findings}}

Provide a professional narrative suitable for regulatory submission.`,
      temperature: "0.5",
      maxTokens: 1000,
      modelName: "gpt-4o-2024-08-06",
      description: "Audit-ready compliance narrative generator",
      changeNotes: "v1.0.0: Initial version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 5. RISK ANALYSIS v1.0.0
    // ========================================================================
    {
      templateName: "risk_analysis",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a risk analyst specializing in privacy and security risk assessment.`,
      userPromptTemplate: `Analyze risk for: {{riskDescription}}

Context: {{context}}
Data types: {{dataTypes}}
Processing activities: {{activities}}

Provide risk rating (critical/high/medium/low), impact analysis, and mitigation recommendations.`,
      temperature: "0.5",
      maxTokens: 800,
      modelName: "gpt-4o-2024-08-06",
      description: "Privacy and security risk analysis",
      changeNotes: "v1.0.0: Initial version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 6. POLICY AUTO-FILL v1.0.0
    // ========================================================================
    {
      templateName: "policy_autofill",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a policy assistant helping to complete policy templates with organization-specific details.`,
      userPromptTemplate: `Complete the following policy section for {{companyName}}:

Template: {{template}}
Section: {{section}}
Context: {{context}}

Provide specific, organization-appropriate content that fits the template structure.`,
      temperature: "0.6",
      maxTokens: 600,
      modelName: "gpt-4o-2024-08-06",
      description: "Auto-fill policy templates with org-specific details",
      changeNotes: "v1.0.0: Initial version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },

    // ========================================================================
    // 7. POLICY GAP ANALYSIS v1.0.0
    // ========================================================================
    {
      templateName: "policy_gap_analysis",
      version: "1.0.0",
      versionHash: "",
      systemPrompt: `You are a compliance analyst identifying gaps between current policies and regulatory requirements.`,
      userPromptTemplate: `Analyze policy gaps for {{regulation}}:

Current policies: {{currentPolicies}}
Required by regulation: {{requirements}}
Industry: {{industry}}

Identify specific gaps and provide prioritized recommendations.`,
      temperature: "0.5",
      maxTokens: 1200,
      modelName: "gpt-4o-2024-08-06",
      description: "Identify and prioritize policy gaps",
      changeNotes: "v1.0.0: Initial version",
      previousVersion: null,
      status: "active" as const,
      trafficPercentage: 100,
      totalUsages: 0,
    },
  ];

  // Calculate hashes
  const templatesWithHashes = templates.map((t) => {
    const contentToHash = t.systemPrompt + t.userPromptTemplate + t.temperature + t.maxTokens;
    return {
      ...t,
      versionHash: hashPrompt(contentToHash),
    };
  });

  log(`📦 Seeding ${templatesWithHashes.length} v1.0.0 templates...\n`, colors.blue);

  let created = 0;
  let skipped = 0;
  let errors = 0;

  for (const template of templatesWithHashes) {
    try {
      // Check if template already exists
      const existing = await db.query.aiPromptTemplates.findFirst({
        where: and(
          eq(aiPromptTemplates.templateName, template.templateName),
          eq(aiPromptTemplates.version, template.version),
        ),
      });

      if (existing) {
        log(`  ⚠️  ${template.templateName} v${template.version} already exists`, colors.yellow);
        skipped++;
      } else {
        await db.insert(aiPromptTemplates).values(template);
        log(`  ✅ Created: ${template.templateName} v${template.version}`, colors.green);
        created++;
      }
    } catch (error: any) {
      log(`  ❌ Error creating ${template.templateName}: ${error.message}`, colors.red);
      errors++;
    }
  }

  log("\n" + "=".repeat(80), colors.cyan);
  log(`  Summary:`, colors.cyan);
  log(`  Created: ${created} templates`, created > 0 ? colors.green : colors.reset);
  log(
    `  Skipped: ${skipped} templates (already exist)`,
    skipped > 0 ? colors.yellow : colors.reset,
  );
  log(`  Errors:  ${errors} templates`, errors > 0 ? colors.red : colors.reset);
  log("=".repeat(80) + "\n", colors.cyan);

  // Verify templates are accessible
  if (created > 0) {
    log("🔍 Verifying templates...\n", colors.blue);

    const allTemplates = await db.query.aiPromptTemplates.findMany({
      where: eq(aiPromptTemplates.version, "1.0.0"),
    });

    log(`  Found ${allTemplates.length} v1.0.0 templates in database`, colors.green);

    for (const template of allTemplates) {
      log(
        `    - ${template.templateName} v${template.version} (${template.status}, ${template.trafficPercentage}% traffic)`,
        colors.reset,
      );
    }
  }

  if (errors > 0) {
    log("\n⚠️  Some templates failed to seed. Check errors above.", colors.red);
    process.exit(1);
  } else if (created === 0 && skipped > 0) {
    log("\n✅ All v1.0.0 templates already exist. No changes made.", colors.green);
  } else {
    log("\n✅ v1.0.0 template seeding completed successfully!", colors.green);
  }
}

// Run the seeder
seedTemplatesV100()
  .then(() => {
    log("\n🎉 Seeding complete!\n", colors.green);
    process.exit(0);
  })
  .catch((error) => {
    log(`\n❌ Fatal error: ${error.message}\n`, colors.red);
    logger.error(error);
    process.exit(1);
  });
