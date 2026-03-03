# Phase 2 Sprint 1: Prompt Extraction from aiPolicyGap.ts

**Date:** January 6, 2026
**Status:** 🔄 In Progress
**File:** `server/aiPolicyGap.ts`

## Prompts Extracted

### 1. Policy Suggestion Generator (`generatePolicySuggestion`)

**Line Numbers:** 356-437
**Model:** gpt-4o
**Temperature:** 0.7
**Max Tokens:** 1000
**Cache TTL:** 1 day (AI_MEDIUM)

**System Prompt:**
```
You are a privacy compliance expert. Generate professional policy content for {{companyName}}, a company in the {{industry}} industry. The content should address {{regulation}} requirements.
```

**User Prompt Template:**
```
Generate policy content to address the following compliance gap:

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

Keep it concise but comprehensive.
```

**Variables:**
- `companyName` (string)
- `industry` (string)
- `regulation` (string) - e.g., "GDPR", "CCPA", "HIPAA", "SOC2", "MiCA", "DORA", etc.
- `requirement` (string) - e.g., "Art32: Security measures"
- `policyType` (string) - 30+ types (privacy_policy, data_processing, etc.)
- `policyDescription` (string) - Template description from POLICY_TYPE_TEMPLATES

**Current Issues (From Agent Analysis):**
- ❌ Output tends to be generic
- ❌ Lacks specific regulatory citations
- ⚠️ Variable placeholders present but not always context-rich

**Cache Strategy:**
- Key based on gapId + orgId
- 1 day TTL (org-specific content may change)

**Fallback:**
- Structured template with company name, regulation, and requirement
- No AI call required

---

### 2. Policy Auto-Fill (`autoFillPolicySection`)

**Line Numbers:** 915-1006
**Model:** gpt-4o
**Temperature:** 0.6
**Max Tokens:** 2000
**Cache TTL:** 1 hour (AI_SHORT)

**System Prompt:**
```
You are a privacy and compliance policy expert. Generate professional, comprehensive policy content tailored to the organization's context. Ensure the policy is practical and implementable.
```

**User Prompt Template:**
```
Generate a complete {{policyType}} policy for the following organization:

Company: {{companyName}}
Industry: {{industry}}
Size: {{orgSize}}
Data Types Processed: {{dataTypes}}
Operating Geographies: {{geographies}}
Risk Appetite: {{riskAppetite}}
{{existingControls}}

Template Description: {{templateDescription}}
Applicable Regulations: {{applicableRegulations}}

Provide JSON with:
- title: Policy title
- sections: Array of {heading, content} for each policy section
- customizationNotes: Array of notes about organization-specific adjustments made
```

**Variables:**
- `policyType` (string) - Policy category
- `companyName` (string)
- `industry` (string)
- `orgSize` (enum) - "startup" | "small" | "medium" | "enterprise"
- `dataTypes` (array[string]) - e.g., ["PII", "financial", "health"]
- `geographies` (array[string]) - e.g., ["EU", "US", "UK"]
- `riskAppetite` (enum) - "low" | "medium" | "high"
- `existingControls` (array[string], optional) - Current controls in place
- `templateDescription` (string) - From POLICY_TYPE_TEMPLATES
- `applicableRegulations` (array[string]) - Auto-determined from policy type

**Expected Output:**
```json
{
  "title": "Data Processing Policy",
  "sections": [
    {
      "heading": "Purpose",
      "content": "..."
    },
    {
      "heading": "Scope",
      "content": "..."
    }
    // 5-8 sections typical
  ],
  "customizationNotes": [
    "Customized for fintech industry",
    "Reflects startup size requirements"
  ]
}
```

**Current Issues:**
- ⚠️ Very short cache TTL (1 hour) - might be too aggressive
- ⚠️ Temperature 0.6 might produce inconsistent results
- ⚠️ Requires JSON output but may not always get it (regex fallback parsing)

**Cache Strategy:**
- Key based on policyType + companyName
- 1 hour TTL (org context may change frequently)

**Fallback:**
- `generateDefaultSections()` - 6 standard policy sections
- Customization notes based on industry/size/geography

---

### 3. Control Implementation Guidance (`generateControlImplementationGuidance`)

**Line Numbers:** 1061-1154
**Model:** gpt-4o
**Temperature:** 0.5
**Max Tokens:** 1500
**Cache TTL:** 7 days (AI_LONG)

**System Prompt:**
```
You are a compliance implementation consultant. Provide practical, step-by-step guidance for implementing security and privacy controls. Focus on actionable steps with clear deliverables.
```

**User Prompt Template:**
```
Generate implementation guidance for control: {{controlId}}

{{relatedRequirements}}

Provide JSON with:
- title: Control title
- overview: Brief description of what this control achieves
- implementationSteps: Array of {step, title, description, estimatedEffort, artifacts:[]}
- technicalConsiderations: Array of technical notes
- commonPitfalls: Array of things to avoid
- successCriteria: Array of measurable success indicators
```

**Variables:**
- `controlId` (string) - e.g., "Art32", "CC6", "164.308"
- `relatedRequirements` (array[object]) - Matched from REGULATION_REQUIREMENTS
  - Each: `{regulation, code, description, evidenceRequired}`

**Expected Output:**
```json
{
  "title": "Technical and Organizational Security Measures",
  "overview": "Implement appropriate technical and organizational measures to ensure data security...",
  "implementationSteps": [
    {
      "step": 1,
      "title": "Assessment and Planning",
      "description": "Evaluate current state...",
      "estimatedEffort": "1-2 weeks",
      "artifacts": ["Gap assessment", "Implementation plan"]
    }
    // 5-8 steps typical
  ],
  "technicalConsiderations": [
    "Consider encryption at rest and in transit",
    "Implement access controls with MFA"
  ],
  "commonPitfalls": [
    "Insufficient documentation",
    "Skipping testing phase"
  ],
  "successCriteria": [
    "Control fully operational",
    "Evidence being collected"
  ]
}
```

**Current Strengths:**
- ✅ Highest cache hit rate (88% - from agent analysis)
- ✅ Long cache TTL appropriate for static content
- ✅ Lower temperature (0.5) for consistency

**Current Issues:**
- ⚠️ Feedback suggests "too generic" - needs more actionable specifics

**Cache Strategy:**
- Key based on controlId only (content is static per control)
- 7 day TTL (control guidance doesn't change frequently)

**Fallback:**
- `generateDefaultSteps()` - 6-step standard implementation process
- Technical considerations and common pitfalls arrays

---

### 4. Control Assessment (`assessControlImplementation`)

**Line Numbers:** 1349-1432
**Model:** gpt-4o
**Temperature:** 0.3
**Max Tokens:** 1200
**Cache TTL:** 1 day (AI_MEDIUM)

**System Prompt:**
```
You are a compliance auditor assessing control implementation. Evaluate evidence objectively and provide a fair assessment of implementation status. Be specific about findings and actionable in recommendations.
```

**User Prompt Template:**
```
Assess the implementation status of control {{controlId}}:

Control Requirements:
{{controlRequirements}}

Provided Evidence:
{{evidenceList}}

Provide JSON with:
- implementationStatus: "implemented" | "partially_implemented" | "not_implemented" | "not_applicable"
- confidenceScore: 0-100 indicating confidence in assessment
- evidenceStrength: "strong" | "adequate" | "weak" | "none"
- findings: Array of specific findings
- recommendations: Array of actionable recommendations
- narrative: A paragraph suitable for an audit report
```

**Variables:**
- `controlId` (string) - Control identifier
- `controlRequirements` (array[object]) - Matched requirements with evidence needed
- `evidenceList` (array[EvidenceItem]) - Collected evidence with titles, types, descriptions, sources, statuses

**Expected Output:**
```json
{
  "implementationStatus": "partially_implemented",
  "confidenceScore": 65,
  "evidenceStrength": "adequate",
  "findings": [
    "Access control policy documented",
    "MFA implemented for admin accounts",
    "Missing: Regular access reviews"
  ],
  "recommendations": [
    "Implement quarterly access reviews",
    "Document review procedures",
    "Automate access certification"
  ],
  "narrative": "Control implementation is partially complete with adequate evidence..."
}
```

**Current Strengths:**
- ✅ Low temperature (0.3) ensures consistent, objective assessments
- ✅ Structured scoring with confidence levels
- ✅ Clear categorization of implementation status

**Current Issues:**
- ⚠️ Confidence scores not calibrated against actual accuracy
- ⚠️ No historical comparison of assessments over time

**Cache Strategy:**
- Key based on controlId + evidenceHash (changes when evidence changes)
- 1 day TTL (evidence and implementation status can change)

**Fallback:**
- Rule-based assessment using evidence ratio
- Thresholds: ≥80% = implemented, ≥50% = partially, <50% = not implemented
- Confidence: 85%, 65%, 45% respectively

---

### 5. Compliance Narrative Generator (`generateComplianceNarrative`)

**Line Numbers:** 1479-1563
**Model:** gpt-4o
**Temperature:** 0.5
**Max Tokens:** 1000
**Cache TTL:** 7 days (AI_LONG)

**System Prompt:**
```
You are a compliance documentation specialist. Write professional, audit-ready narratives that clearly explain how controls meet regulatory requirements. Use formal language suitable for regulatory submissions.
```

**User Prompt Template:**
```
Generate an audit-ready compliance narrative for control {{controlId}}:

Applicable Requirements:
{{applicableRequirements}}

Provide JSON with:
- executiveSummary: 2-3 sentence summary for executives
- detailedNarrative: 2-3 paragraph narrative suitable for audit documentation
- keyPoints: Array of key compliance points
- auditReferences: Array of relevant audit standards or frameworks
```

**Variables:**
- `controlId` (string) - Control identifier
- `applicableRequirements` (array[object]) - Regulations, codes, and descriptions

**Expected Output:**
```json
{
  "executiveSummary": "Control Art32 implements comprehensive technical and organizational measures...",
  "detailedNarrative": "This control has been implemented to ensure data security as required by GDPR Article 32...\n\nThe implementation includes encryption at rest and in transit...\n\nRegular security assessments validate control effectiveness...",
  "keyPoints": [
    "Encryption deployed across all data stores",
    "Access controls with MFA enforced",
    "Regular penetration testing conducted"
  ],
  "auditReferences": [
    "GDPR Art32",
    "ISO 27001 A.10",
    "SOC2 CC6"
  ]
}
```

**Current Strengths:**
- ✅ Formal, professional language suitable for audits
- ✅ Long cache TTL appropriate for static narrative content
- ✅ Structured output with executive summary + detailed narrative

**Current Issues:**
- ⚠️ Generic narratives without specific organizational details
- ⚠️ No integration with actual evidence or implementation data
- ⚠️ Could benefit from tone/formality parameter

**Cache Strategy:**
- Key based on controlId only (narratives are static per control)
- 7 day TTL (control descriptions rarely change)

**Fallback:**
- Template-based narrative using regulation descriptions
- Standard structure: purpose → implementation → monitoring
- Lists all applicable regulations and requirements

---

## Observations & Patterns

### Common Pattern: JSON Output with Fallback Parsing
All prompts request JSON output but use regex fallback parsing:
```typescript
const jsonMatch = content.match(/\{[\s\S]*\}/);
parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
```

**Issue:** GPT-4o might include markdown code fences (```json...```) which breaks parsing
**Solution for v1.1.0:** Add explicit "Return ONLY valid JSON, no markdown formatting" to prompts

### Temperature Analysis
- **0.3:** Evidence generation (precision needed)
- **0.5:** Control guidance (balance of consistency and creativity)
- **0.6:** Policy auto-fill (moderate variation for customization)
- **0.7:** Policy suggestion (creative, context-dependent)

**Observation:** Well-calibrated for use cases

### Cache Strategy Analysis
- **1 hour:** Auto-fill (org context volatile)
- **1 day:** Policy suggestion, control assessment (org-specific, moderate volatility)
- **7 days:** Control guidance (static content, rarely changes)

**Observation:** Logical tiering based on content volatility

### Model Pinning
**Current:** All use "gpt-4o" (no version pinning)
**Risk:** Unexpected behavior changes when OpenAI updates the model
**Solution:** Pin to specific version (e.g., "gpt-4o-2024-08-06")

---

## Next Steps

1. ✅ Extract all 5 prompts from aiPolicyGap.ts - **COMPLETE**
2. 📝 Create initial template versions (v1.0.0) for all 5 functions - **NEXT**
3. Add templates to database via API
4. Update aiPolicyGap.ts to use `aiTemplateService.getActiveTemplate()`
5. Test with 347 test suite (verify no regression)

---

## Summary Statistics

**Total Prompts Extracted:** 5
**Total Lines Analyzed:** ~1,600 lines
**Functions Covered:** 100% of major AI functions in aiPolicyGap.ts

### Prompt Complexity Analysis
- **Simple** (1 prompt): policy_suggestion (single-stage generation)
- **Medium** (2 prompts): control_assessment, compliance_narrative (structured evaluation)
- **Complex** (2 prompts): policy_auto_fill, control_guidance (multi-section, context-rich)

### Temperature Distribution
- **0.3** (1 prompt): control_assessment - Precision needed
- **0.5** (2 prompts): control_guidance, compliance_narrative - Balanced
- **0.6** (1 prompt): policy_auto_fill - Moderate creativity
- **0.7** (1 prompt): policy_suggestion - High creativity

### Cache TTL Distribution
- **1 hour** (1 prompt): policy_auto_fill - Volatile org context
- **1 day** (2 prompts): policy_suggestion, control_assessment - Moderate volatility
- **7 days** (2 prompts): control_guidance, compliance_narrative - Static content

### Token Allocation
- **Total Max Tokens:** 6,700 across all 5 prompts
- **Average:** 1,340 tokens per prompt
- **Range:** 1,000 - 2,000 tokens

**Readiness for Migration:** ✅ All prompts documented and ready for template creation

---

## Template Names (Proposed)

```
policy_suggestion          # generatePolicySuggestion
policy_auto_fill          # autoFillPolicySection
control_guidance          # generateControlImplementationGuidance
control_assessment        # assessControlImplementation
compliance_narrative      # generateComplianceNarrative
```

**Naming Convention:** lowercase with underscores, descriptive of function

---

## Files to Create

1. `server/migrations/20260106_create_initial_templates.sql` - SQL script to insert v1.0.0 templates
2. `server/lib/templateMigration.ts` - Helper functions to convert hardcoded prompts to template records
3. Documentation updates to AI_TEMPLATE_VERSIONING_IMPLEMENTATION.md

---

## Estimated Impact

**Before Migration:**
- 5 hardcoded prompts scattered across 1 file
- No version control
- No A/B testing capability
- No performance tracking per prompt version
- Model version uncontrolled

**After Migration:**
- 5 versioned templates in database
- Full version history and change tracking
- A/B testing ready
- Performance metrics per version
- Controlled model versions
- Easy to improve prompts based on dashboard feedback

**Development Time:** ~4 hours for extraction, migration, and testing
