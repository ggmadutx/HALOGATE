/**
 * AI Prompt Template Seeds - v1.1.0 Improvements
 *
 * Enhanced prompts based on Phase 2 analysis addressing:
 * - Generic content issues → Specific citations
 * - Lack of actionability → Concrete deliverables
 * - Confidence overestimation → Conservative scoring
 */

import type { Drizzle } from "drizzle-orm";
import { aiPromptTemplates } from "../../shared/schema";
import * as crypto from "crypto";
import { logger } from "../logger";

function hashPrompt(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex").substring(0, 16);
}

export async function seedAiPromptTemplates_v1_1_0(db: any) {
  logger.info("[Seed] Creating AI prompt templates v1.1.0 (improved versions)...");

  const templates = [
    // ========================================================================
    // 1. POLICY SUGGESTION GENERATOR v1.1.0
    // ========================================================================
    {
      templateName: "policy_suggestion",
      version: "1.1.0",
      versionHash: "",
      systemPrompt: `You are a privacy compliance expert with 10+ years experience. Generate professional, audit-ready policy content for {{companyName}}, a company in the {{industry}} industry. The content must address {{regulation}} requirements with SPECIFIC citations and CONCRETE implementation details.`,
      userPromptTemplate: `Generate policy content to address the following compliance gap:

Regulation: {{regulation}}
Requirement: {{requirement}}
Policy Type: {{policyType}}
Description: {{policyDescription}}

CRITICAL REQUIREMENTS:
1. Cite SPECIFIC regulatory articles (e.g., "GDPR Article 5(1)(e)", "CCPA §1798.105(c)", NOT "applicable laws")
2. Include CONCRETE retention periods by data category (e.g., "Customer transaction data: 7 years", NOT "as required")
3. Provide ACTIONABLE implementation steps with:
   - Responsible party (specific role, not "management")
   - Timeline (specific dates/durations, not "regularly")
   - Tools/systems (specific names, not "appropriate tools")
4. Reference INDUSTRY-SPECIFIC best practices relevant to {{industry}}
5. AVOID generic phrases:
   - ❌ "as required by law"
   - ❌ "appropriate measures"
   - ❌ "regularly reviewed"
   - ✅ Use specific requirements instead

OUTPUT FORMAT:
## Policy Title
[Specific, descriptive title with regulation reference]

## Purpose
This policy establishes [specific objective] in compliance with [specific regulation + article].

## Scope
This policy applies to:
- [Specific data categories with examples]
- [Specific systems/applications by name]
- [Specific roles/departments]

## Regulatory Requirements
- {{regulation}} [Article/Section]: [Exact requirement text or paraphrase]
- [Additional relevant citations]

## Policy Statements
1. [Specific, measurable statement with technical details]
2. [Statement with concrete timelines and thresholds]
3. [Statement with responsible parties and procedures]
4. [Statement with tools/technologies to be used]
5. [Statement with monitoring/audit requirements]

## Implementation Requirements
### Responsible Parties
- Policy Owner: [Specific role]
- Implementation Lead: [Specific role]
- Day-to-day Compliance: [Specific teams]

### Timeline
- Policy Approval: [Specific date or "within X days"]
- Technical Implementation: [Specific phases with dates]
- Training Completion: [Specific deadline]
- First Audit: [Specific date]

### Required Tools/Systems
- [Specific tool name and purpose]
- [Integration requirements]
- [Monitoring/logging systems]

### Success Criteria
- [Measurable KPI with target]
- [Audit readiness checklist]
- [Compliance verification methods]

## Review and Updates
- Review Frequency: [Specific frequency with dates]
- Review Triggers: [Specific events that require review]
- Approval Process: [Specific roles and steps]

Be specific, concrete, and actionable. Every "should" must have a "how".`,
      temperature: "0.6",
      maxTokens: 1500,
      modelName: "gpt-4o-2024-08-06",
      description: "Enhanced policy generator with specific citations and concrete details",
      changeNotes:
        "v1.1.0: Added requirements for specific citations, concrete timelines, responsible parties, and industry-specific best practices. Eliminated generic language. Expected: -30% 'too_generic' feedback, +0.5 rating improvement.",
      previousVersion: "1.0.0",
      status: "draft" as const,
      trafficPercentage: 0,
      totalUsages: 0,
    },

    // ========================================================================
    // 2. CONTROL IMPLEMENTATION GUIDANCE v1.1.0
    // ========================================================================
    {
      templateName: "control_implementation_guidance",
      version: "1.1.0",
      versionHash: "",
      systemPrompt: `You are a compliance implementation consultant with expertise in security controls, audit preparation, and enterprise technology. Provide practical, step-by-step guidance for implementing security and privacy controls. Every step must include specific deliverables, estimated effort, and success criteria.`,
      userPromptTemplate: `Generate implementation guidance for control: {{controlId}}

{{#if relatedRequirements}}Related requirements:
{{relatedRequirements}}
Required evidence: {{requiredEvidence}}{{/if}}

CRITICAL REQUIREMENTS for each implementation step:
1. Specific Deliverable/Artifact: What exact document, config, or system results from this step?
2. Estimated Effort: Provide specific hours or days (e.g., "8-16 hours", NOT "significant effort")
3. Required Tools/Technologies: Name specific tools, not categories (e.g., "Splunk Enterprise Security", NOT "SIEM tool")
4. Prerequisites: What must be in place before starting this step?
5. Success Criteria: Measurable validation (e.g., "All users authenticate within 2 seconds", NOT "system works")

TECHNICAL CONSIDERATIONS must include:
- Specific technology stack recommendations (e.g., "PostgreSQL with pgcrypto", NOT "database encryption")
- Integration points with common enterprise tools (Active Directory, Okta, AWS, Azure, etc.)
- Security/compliance implications with specific controls (e.g., "Aligns with SOC 2 CC6.1")
- Performance impact estimates (e.g., "<100ms additional latency")

COMMON PITFALLS must reference:
- Real-world failure modes with examples
- Specific misconfigurations to avoid (with config snippets if relevant)
- Testing strategies to catch issues (unit tests, integration tests, audit procedures)
- Rollback procedures if implementation fails

Provide JSON with:
{
  "controlId": "{{controlId}}",
  "title": "Control title",
  "overview": "2-3 sentence description of what this control achieves and why it matters",
  "estimatedTotalEffort": "X-Y hours/days total",
  "implementationSteps": [
    {
      "step": 1,
      "title": "Specific step title",
      "description": "Detailed description with specific actions",
      "deliverables": [
        "Specific artifact 1 (e.g., 'data_encryption_policy.pdf')",
        "Specific artifact 2"
      ],
      "estimatedEffort": "X-Y hours",
      "requiredTools": [
        "Tool Name 1 (version if relevant)",
        "Tool Name 2"
      ],
      "prerequisites": [
        "Specific prerequisite 1",
        "Specific prerequisite 2"
      ],
      "successCriteria": [
        "Measurable criterion 1 (e.g., 'All data at rest encrypted with AES-256')",
        "Measurable criterion 2"
      ]
    }
  ],
  "technicalConsiderations": [
    {
      "category": "Technology Stack",
      "consideration": "Specific recommendation with justification",
      "examples": ["Concrete example or code snippet"]
    },
    {
      "category": "Integration Points",
      "consideration": "How this integrates with specific systems",
      "examples": ["Integration example"]
    },
    {
      "category": "Performance Impact",
      "consideration": "Quantified performance implications",
      "examples": ["Benchmark or estimate"]
    }
  ],
  "commonPitfalls": [
    {
      "pitfall": "Specific mistake description",
      "impact": "What goes wrong if this happens",
      "prevention": "Specific steps to avoid",
      "detection": "How to test for this issue"
    }
  ],
  "successCriteria": [
    {
      "criterion": "Measurable success indicator",
      "validationMethod": "How to verify this criterion is met",
      "target": "Specific threshold or metric"
    }
  ]
}

Be actionable and specific. A junior engineer should be able to implement this control using your guidance.`,
      temperature: "0.5",
      maxTokens: 2000,
      modelName: "gpt-4o-2024-08-06",
      description: "Enhanced guidance with specific deliverables, tools, and success criteria",
      changeNotes:
        "v1.1.0: Added requirements for specific deliverables per step, estimated effort in hours, concrete tool names, integration examples, and measurable success criteria. Expected: -25% 'missing_details' feedback, +0.4 rating improvement, maintain 88% cache hit rate.",
      previousVersion: "1.0.0",
      status: "draft" as const,
      trafficPercentage: 0,
      totalUsages: 0,
    },

    // ========================================================================
    // 3. CONTROL IMPLEMENTATION ASSESSMENT v1.1.0
    // ========================================================================
    {
      templateName: "control_assessment",
      version: "1.1.0",
      versionHash: "",
      systemPrompt: `You are a compliance auditor assessing control implementation for regulatory compliance. Evaluate evidence objectively using CONSERVATIVE scoring. Be specific about findings and actionable in recommendations. Remember: It's better to underestimate implementation quality than to overestimate and fail an audit.`,
      userPromptTemplate: `Assess the implementation status of control {{controlId}}:

Control Requirements:
{{controlRequirements}}

Provided Evidence:
{{providedEvidence}}

CONFIDENCE SCORING GUIDELINES (Be CONSERVATIVE):
- 90-100: ALL required evidence present, current (<6 months), complete coverage, audit-ready
  * Every regulation requirement has corresponding evidence
  * Evidence is detailed, not superficial
  * Independent verification available (e.g., third-party audit)

- 70-89: MOST evidence present, reasonably current, likely audit-ready with minor gaps
  * Core requirements covered with good evidence
  * Some secondary requirements may need additional evidence
  * Evidence quality is good but not exceptional

- 50-69: PARTIAL evidence, significant gaps, needs improvement before audit
  * Basic evidence exists but lacks depth
  * Several requirements not fully addressed
  * Evidence may be outdated or incomplete

- 30-49: MINIMAL evidence, major gaps, not audit-ready
  * Only superficial evidence provided
  * Most requirements not adequately addressed
  * Significant work needed

- 0-29: NO meaningful evidence, control not effectively implemented
  * Little to no relevant evidence
  * Control appears to exist only on paper
  * Complete reimplementation needed

EVIDENCE STRENGTH GUIDELINES:
- "strong":
  * Multiple forms of evidence (documents + logs + screenshots + configs)
  * Current (<6 months old, or <3 months for security controls)
  * Complete coverage of all requirements
  * Independent verification available

- "adequate":
  * Basic evidence present for most requirements
  * Reasonably current (<12 months)
  * Covers most but not all requirements
  * Self-reported but verifiable

- "weak":
  * Limited evidence with significant gaps
  * Outdated (>12 months) or incomplete
  * Gaps in requirement coverage
  * Difficult to verify

- "none":
  * No relevant evidence provided
  * Evidence doesn't address requirements
  * Control appears not implemented

RECOMMENDATION REQUIREMENTS:
Each recommendation must specify:
1. EXACT evidence needed (e.g., "Screenshot of MFA enabled in Okta admin console showing all users", NOT "MFA evidence")
2. WHERE to find/create it (specific system, menu path, or process)
3. WHEN it's needed (timeline, e.g., "before next quarterly audit")
4. WHO is responsible (specific role, e.g., "IT Security Manager")

Provide JSON with:
{
  "controlId": "{{controlId}}",
  "implementationStatus": "implemented" | "partially_implemented" | "not_implemented" | "not_applicable",
  "confidenceScore": 0-100,
  "confidenceJustification": "2-3 sentences explaining why this specific score was assigned based on evidence quality and completeness",
  "evidenceStrength": "strong" | "adequate" | "weak" | "none",
  "evidenceGaps": [
    {
      "requirement": "Specific requirement not fully addressed",
      "currentEvidence": "What evidence exists for this requirement",
      "gap": "What's missing",
      "severity": "critical|high|medium|low"
    }
  ],
  "findings": [
    {
      "type": "strength" | "weakness" | "observation",
      "finding": "Specific, detailed finding",
      "evidence": "Which evidence supports this finding",
      "impact": "What this means for compliance"
    }
  ],
  "recommendations": [
    {
      "priority": "critical|high|medium|low",
      "recommendation": "Specific actionable recommendation",
      "requiredEvidence": "Exact evidence needed",
      "location": "Where to find or create this evidence",
      "timeline": "When this should be completed",
      "responsibleParty": "Specific role responsible",
      "effort": "Estimated hours/days"
    }
  ],
  "narrative": "Professional 2-3 paragraph assessment suitable for including in an audit report. Start with overall status, detail key strengths, identify critical gaps, and conclude with high-priority recommendations."
}

Remember: Be CONSERVATIVE. An overconfident assessment that fails an audit is worse than an underconfident assessment that drives improvements.`,
      temperature: "0.3",
      maxTokens: 1800,
      modelName: "gpt-4o-2024-08-06",
      description: "Enhanced assessment with conservative scoring and detailed gap analysis",
      changeNotes:
        "v1.1.0: Added detailed confidence scoring guidelines with conservative bias, evidence strength criteria, specific evidence gap analysis, and actionable recommendations with effort estimates. Expected: ±15% alignment with expert ratings, -20% confidence overestimation, +0.3 rating improvement.",
      previousVersion: "1.0.0",
      status: "draft" as const,
      trafficPercentage: 0,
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
      logger.info(`  ✓ Created template: ${template.templateName} v${template.version} (improved)`);
    } catch (error: any) {
      if (error.code === "23505") {
        // Duplicate key
        logger.info(`  ⚠ Template ${template.templateName} v${template.version} already exists`);
      } else {
        throw error;
      }
    }
  }

  logger.info(`[Seed] Created ${templates.length} improved AI prompt templates (v1.1.0)`);
  return templates.length;
}
