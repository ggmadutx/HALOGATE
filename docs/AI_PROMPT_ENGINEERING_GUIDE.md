# AI Prompt Engineering Guide

**Purpose:** Comprehensive guide for writing, testing, and maintaining high-quality AI prompts
**Audience:** Developers, compliance officers, prompt engineers
**Last Updated:** January 6, 2026

---

## Table of Contents

1. [Core Principles](#core-principles)
2. [Prompt Anatomy](#prompt-anatomy)
3. [Writing Effective System Prompts](#writing-effective-system-prompts)
4. [Writing Effective User Prompts](#writing-effective-user-prompts)
5. [Variable Design](#variable-design)
6. [Output Format Specification](#output-format-specification)
7. [Temperature & Token Selection](#temperature--token-selection)
8. [Model Selection](#model-selection)
9. [Advanced Techniques](#advanced-techniques)
10. [Testing & Validation](#testing--validation)
11. [Common Pitfalls](#common-pitfalls)
12. [Prompt Improvement Workflow](#prompt-improvement-workflow)

---

## Core Principles

### 1. Be Specific, Not Generic

**❌ Bad:**

```
Generate a policy about data privacy.
```

**✅ Good:**

```
Generate a GDPR-compliant data minimization policy for {{companyName}},
a {{industry}} company. The policy must cite specific GDPR articles
(e.g., Article 5(1)(c)), include concrete retention periods by data
category, and provide actionable implementation steps with named
responsible parties.
```

**Why:** Specificity reduces ambiguity and produces consistent, high-quality outputs.

### 2. Provide Examples (Few-Shot Learning)

**❌ Bad:**

```
List the security controls needed.
```

**✅ Good:**

```
List the security controls needed. Format each control like this:

Example 1:
ID: AC-01
Name: Access Control Policy and Procedures
Category: Access Control
Objective: Establish formal documented access control policy
Implementation: Create policy document, obtain executive approval,
distribute to all staff

Example 2:
ID: AC-02
Name: Account Management
Category: Access Control
Objective: Manage information system accounts
Implementation: Implement automated provisioning in Okta, define approval
workflows, establish quarterly access reviews

Now generate controls for: {{requirement}}
```

**Why:** Examples teach the AI the exact format and level of detail you expect.

### 3. Constrain the Output

**❌ Bad:**

```
Assess this control implementation.
```

**✅ Good:**

```
Assess this control implementation and respond ONLY with valid JSON:

{
  "controlId": "string",
  "status": "implemented" | "partially_implemented" | "not_implemented",
  "confidence": 0-100,
  "findings": [
    {
      "type": "strength" | "weakness",
      "description": "string"
    }
  ]
}

Do not include any text outside the JSON object.
```

**Why:** Structured outputs are easier to parse, validate, and integrate with downstream systems.

### 4. Use Persona & Context

**❌ Bad:**

```
Write a compliance narrative.
```

**✅ Good:**

```
You are a SOC 2 auditor with 15 years of experience. Write a compliance
narrative that would be acceptable in a formal audit report. Use
professional, formal language. Cite specific evidence documents.
Avoid casual phrases like "pretty good" or "mostly compliant".
```

**Why:** Personas set tone, expertise level, and output style.

### 5. Be Conservative with Confidence

**❌ Bad:**

```
Rate the control implementation from 0-100.
```

**✅ Good:**

```
Rate the control implementation from 0-100. Be CONSERVATIVE.
It's better to underestimate than to overestimate and fail an audit.

- 90-100: ALL requirements met, audit-ready, independent verification exists
- 70-89: MOST requirements met, minor gaps only
- 50-69: PARTIAL implementation, significant improvement needed
- 30-49: MINIMAL implementation, not audit-ready
- 0-29: No meaningful implementation

When in doubt, score lower. An overconfident assessment is worse than an
underconfident one.
```

**Why:** Reduces false positives and builds user trust.

---

## Prompt Anatomy

Every prompt template consists of:

```typescript
{
  templateName: "unique_identifier",
  version: "1.0.0",  // Semantic versioning
  versionHash: "abc123...",  // SHA-256 of content
  systemPrompt: "You are...",  // Role, expertise, constraints
  userPromptTemplate: "Generate...",  // Task, variables, format
  temperature: "0.3",  // Randomness (0-2)
  maxTokens: 1500,  // Output length limit
  modelName: "gpt-4o-2024-08-06",  // Specific model version
  description: "Human-readable description",
  changeNotes: "What changed from previous version",
  previousVersion: "0.9.0",
  status: "active" | "testing" | "deprecated",
  trafficPercentage: 100,  // For A/B testing
}
```

### System Prompt

- **Purpose:** Define AI's role, expertise level, and output constraints
- **Length:** 50-200 words
- **Tone:** Imperative, directive
- **Content:** Persona, domain expertise, output requirements

### User Prompt Template

- **Purpose:** Specific task instructions with variable placeholders
- **Length:** 200-800 words
- **Structure:** Context → Instructions → Output Format → Examples
- **Variables:** `{{variableName}}` in Handlebars syntax

---

## Writing Effective System Prompts

### Components of a Strong System Prompt

1. **Persona/Role** (Required)

   ```
   You are a [specific role] with [X years] experience in [domain].
   ```

2. **Domain Expertise** (Required)

   ```
   You specialize in [specific area], particularly [sub-specialties].
   ```

3. **Output Constraints** (Required)

   ```
   Generate [specific output type] that is [quality requirements].
   ```

4. **Tone/Style** (Optional but recommended)
   ```
   Use [formal/casual] language. Be [concise/detailed].
   Avoid [specific phrases].
   ```

### Examples by Use Case

**Compliance Assessment:**

```
You are a compliance auditor with 15+ years of experience in SOC 2,
ISO 27001, and GDPR audits. You specialize in control assessments and
evidence evaluation. Generate objective, conservative assessments that
would be acceptable to external auditors. Use formal, professional
language. Prioritize accuracy over optimism.
```

**Policy Generation:**

```
You are a privacy compliance expert with 10+ years experience drafting
audit-ready policies for Fortune 500 companies. Generate professional
policy content with specific regulatory citations (not generic references),
concrete timelines (not "regularly"), and named responsible parties
(not "management"). Your outputs must be immediately usable in regulatory
submissions.
```

**Technical Implementation:**

```
You are a senior DevOps engineer with expertise in security controls
and compliance automation. Provide step-by-step implementation guidance
with specific tools (not categories), estimated effort in hours,
concrete deliverables, and measurable success criteria. Your audience
is junior engineers who need detailed instructions.
```

### System Prompt Anti-Patterns

**❌ Too vague:**

```
You are helpful. Generate good content.
```

**❌ Too long (>300 words):**

```
You are an expert in compliance and also security and also privacy
and also risk management and also... [goes on for 500 words]
```

**❌ Conflicting instructions:**

```
Be concise but also very detailed. Be conservative but also confident.
Use technical jargon but also explain everything simply.
```

**❌ No clear expertise:**

```
You are an AI assistant that helps with various tasks.
```

---

## Writing Effective User Prompts

### Structure: The CTFO Framework

**C**ontext → **T**ask → **F**ormat → **O**utput

#### 1. Context (2-4 sentences)

Provide the minimum context needed to understand the task.

```
The user is assessing control {{controlId}} for {{regulation}} compliance.
The control requires {{requirement}}. The organization operates in the
{{industry}} industry with {{dataTypes}} data.
```

#### 2. Task (1-3 paragraphs)

State exactly what you want the AI to do.

```
Evaluate whether the provided evidence demonstrates effective
implementation of this control. Consider completeness, currency
(evidence <6 months old), and alignment with regulatory requirements.
Identify specific gaps where evidence is insufficient.
```

#### 3. Format (detailed specification)

Specify the exact output structure.

```
Provide your assessment as JSON:
{
  "status": "implemented" | "partial" | "not_implemented",
  "confidence": 0-100,
  "gaps": [
    {"requirement": "string", "gap": "string", "severity": "critical|high|medium|low"}
  ],
  "recommendations": [
    {"action": "string", "effort": "X-Y hours", "priority": "critical|high|medium|low"}
  ]
}
```

#### 4. Output Requirements (bullet list)

List specific quality requirements.

```
CRITICAL REQUIREMENTS:
- Be CONSERVATIVE with confidence scores (see guidelines below)
- Cite specific evidence documents by name
- Provide actionable recommendations with effort estimates
- Use severity: "critical" only for audit-failing gaps
- Justify your confidence score with 2-3 sentences
```

### Variable Placement

**Early Context Variables:**

```
Generate a policy for {{companyName}}, a {{industry}} company,
to address {{regulation}} {{requirement}}.
```

**Late Instruction Variables:**

```
...provide recommendations for {{specificArea}} focusing on {{priority}}.
```

**Conditional Variables:**

```
{{#if hasExistingPolicy}}
Review and enhance the existing policy:
{{existingPolicy}}
{{else}}
Create a new policy from scratch.
{{/if}}
```

### Prompt Length Guidelines

| Template Complexity   | User Prompt Length | System Prompt Length |
| --------------------- | ------------------ | -------------------- |
| Simple (chat, Q&A)    | 50-200 words       | 30-80 words          |
| Moderate (generation) | 200-500 words      | 80-150 words         |
| Complex (assessment)  | 500-1000 words     | 150-250 words        |

**Warning:** Prompts >1000 words often contain redundancy. Edit ruthlessly.

---

## Variable Design

### Naming Conventions

**✅ Good Variable Names:**

- `companyName` (camelCase)
- `regulation` (clear, semantic)
- `controlId` (unambiguous)
- `requiredEvidence` (descriptive)

**❌ Bad Variable Names:**

- `var1`, `data`, `input` (meaningless)
- `company_name` (snake_case - not our convention)
- `theCompanyNameValue` (too verbose)

### Variable Types

**1. Required Variables** (must be provided)

```typescript
interface PolicySuggestionVariables {
  companyName: string; // Required
  industry: string; // Required
  regulation: string; // Required
  requirement: string; // Required
}
```

**2. Optional Variables** (have defaults)

```typescript
interface ControlGuidanceVariables {
  controlId: string; // Required
  industry?: string; // Optional, defaults to "general"
  includeExamples?: boolean; // Optional, defaults to true
}
```

**3. Conditional Variables** (used with Handlebars)

```handlebars
{{#if existingPolicy}}
  Enhance this existing policy:
  {{existingPolicy}}
{{else}}
  Create a new policy addressing:
{{/if}}
```

### Variable Documentation

Include in template description:

```typescript
{
  templateName: "policy_suggestion",
  description: "Generate compliance policies",
  variableSchema: {
    companyName: { type: "string", required: true, description: "Legal entity name" },
    industry: { type: "string", required: true, description: "NAICS industry category" },
    regulation: { type: "string", required: true, description: "Regulation name (e.g., 'GDPR', 'CCPA')" },
    requirement: { type: "string", required: true, description: "Specific regulatory requirement" },
    policyType: { type: "string", required: false, description: "Policy category (e.g., 'data_retention')" },
  }
}
```

---

## Output Format Specification

### JSON Output (Recommended for Structured Data)

**Advantages:**

- Easy to parse
- Strongly typed
- Validates against schema
- Integrates with APIs

**Template:**

```
Respond ONLY with valid JSON matching this schema:

{
  "fieldName": "type description",
  "requiredField": "string",
  "optionalField?": "number",
  "arrayField": ["string"],
  "nestedObject": {
    "subField": "value"
  }
}

Do not include any text outside the JSON object. Do not use markdown code blocks.
```

**Validation:**

```typescript
const schema = z.object({
  controlId: z.string(),
  status: z.enum(["implemented", "partial", "not_implemented"]),
  confidence: z.number().min(0).max(100),
  findings: z.array(
    z.object({
      type: z.enum(["strength", "weakness"]),
      description: z.string(),
    }),
  ),
});

const parsed = schema.parse(JSON.parse(response));
```

### Markdown Output (Recommended for Human-Readable Content)

**Advantages:**

- Human-readable
- Preserves formatting
- Good for reports, policies, narratives

**Template:**

```
Generate a compliance narrative in markdown format with this structure:

## Executive Summary
[2-3 sentences]

## Control Assessment
[Detailed assessment]

## Findings
### Strengths
- [Bullet points]

### Weaknesses
- [Bullet points]

## Recommendations
1. [Numbered list with priorities]

Use proper markdown formatting. Use **bold** for key terms.
Use `code blocks` for technical terms.
```

### Hybrid Output (JSON + Narrative)

**Use when:** You need structured data AND human-readable content

```
Respond with JSON containing both structured data and narrative:

{
  "controlId": "AC-01",
  "status": "implemented",
  "confidence": 85,
  "findings": [...],
  "narrative": "## Assessment Summary\n\nThe control is effectively implemented..."
}
```

---

## Temperature & Token Selection

### Temperature Guidelines

Temperature controls randomness (0.0 = deterministic, 2.0 = very random)

| Task Type               | Recommended Temp | Rationale                        |
| ----------------------- | ---------------- | -------------------------------- |
| Compliance assessment   | 0.2 - 0.4        | Need consistency, objectivity    |
| Policy generation       | 0.5 - 0.7        | Balance consistency with variety |
| Creative suggestions    | 0.7 - 0.9        | Encourage diverse ideas          |
| Risk analysis           | 0.3 - 0.5        | Conservative, consistent         |
| Implementation guidance | 0.4 - 0.6        | Practical, some flexibility      |
| Chat/Q&A                | 0.6 - 0.8        | Natural, conversational          |

**Rule of Thumb:**

- **Deterministic tasks** (assessments, calculations): 0.2-0.4
- **Structured generation** (policies, reports): 0.5-0.7
- **Creative generation** (ideas, alternatives): 0.7-1.0

### Max Tokens Guidelines

Tokens ≈ 0.75 × words (for English text)

| Output Type            | Typical Tokens | Max Tokens Setting |
| ---------------------- | -------------- | ------------------ |
| Short answer           | 50-200         | 300                |
| Policy section         | 300-600        | 800                |
| Full policy            | 800-1200       | 1500               |
| Assessment report      | 600-1000       | 1200               |
| Implementation guide   | 1000-1500      | 2000               |
| Comprehensive analysis | 1500-2500      | 3000               |

**Cost Implications:**

- GPT-4o: ~$0.000015/token (input), ~$0.00006/token (output)
- 1500 output tokens ≈ $0.09 per generation
- Balance completeness vs. cost

**Best Practice:** Set `maxTokens` to 1.3× your expected output length to allow for buffer without waste.

---

## Model Selection

### Available Models

| Model                    | Use Case                  | Cost | Speed     | Quality    |
| ------------------------ | ------------------------- | ---- | --------- | ---------- |
| `gpt-4o-2024-08-06`      | Production (default)      | $$$  | Fast      | Excellent  |
| `gpt-4o-2024-05-13`      | A/B testing fallback      | $$$  | Fast      | Excellent  |
| `gpt-4-turbo-2024-04-09` | High-quality analysis     | $$$$ | Medium    | Excellent+ |
| `gpt-4-0125-preview`     | Complex reasoning         | $$$$ | Slow      | Best       |
| `gpt-3.5-turbo-0125`     | Simple tasks, high volume | $    | Very Fast | Good       |

### Selection Criteria

**Choose `gpt-4o-2024-08-06` (default) when:**

- Production workloads
- Balance of quality, speed, cost
- Structured outputs (JSON)
- Most compliance tasks

**Choose `gpt-4-turbo` when:**

- Need highest quality
- Complex multi-step reasoning
- Cost is not primary concern
- Critical compliance decisions

**Choose `gpt-3.5-turbo` when:**

- Simple, repetitive tasks
- High volume (>10k/day)
- Cost optimization critical
- Tasks with examples/templates

**Avoid:**

- ❌ Unversioned models (`gpt-4o`, `gpt-4`) - behavior changes over time
- ❌ Deprecated models (`gpt-4-0314`, old GPT-3.5 versions)

### Version Pinning

**Always pin to specific versions:**

```typescript
// ✅ Good
modelName: "gpt-4o-2024-08-06";

// ❌ Bad
modelName: "gpt-4o"; // Can change behavior without notice
```

**Migration Strategy:**

1. Pin to specific version in production
2. Test new versions in A/B tests
3. Promote when validated
4. Deprecate old version

---

## Advanced Techniques

### 1. Chain-of-Thought Reasoning

**Technique:** Ask the AI to show its reasoning step-by-step.

**Example:**

```
Assess this control implementation. Think step-by-step:

Step 1: List all regulatory requirements
Step 2: For each requirement, identify the corresponding evidence
Step 3: Evaluate evidence quality (current? complete? verifiable?)
Step 4: Calculate confidence score based on evidence strength
Step 5: Generate recommendations for gaps

Provide your reasoning for each step, then give the final assessment.
```

**When to use:** Complex assessments, high-stakes decisions, debugging incorrect outputs

### 2. Few-Shot Learning

**Technique:** Provide 2-5 examples of correct outputs.

**Example:**

```
Generate control implementations. Here are examples:

Example 1:
Input: AC-01 Access Control Policy
Output: {
  "controlId": "AC-01",
  "steps": [
    {
      "step": 1,
      "title": "Draft Policy Document",
      "deliverable": "access_control_policy_v1.0.pdf",
      "effort": "8-12 hours"
    }
  ]
}

Example 2:
Input: AC-02 Account Management
Output: {
  "controlId": "AC-02",
  "steps": [
    {
      "step": 1,
      "title": "Configure Okta Provisioning",
      "deliverable": "okta_provisioning_config.json",
      "effort": "16-24 hours"
    }
  ]
}

Now generate for: {{controlId}}
```

**Best practices:**

- Use 2-3 examples (not 10+)
- Show diverse examples (different formats, edge cases)
- Use realistic examples from your domain

### 3. Self-Consistency

**Technique:** Generate multiple outputs and choose the most consistent.

**Implementation:**

```typescript
const responses = await Promise.all([
  generateAssessment(variables, { temperature: 0.6 }),
  generateAssessment(variables, { temperature: 0.6 }),
  generateAssessment(variables, { temperature: 0.6 }),
]);

// Compare confidence scores, pick median or most common status
const medianConfidence = median(responses.map((r) => r.confidence));
```

**When to use:** High-stakes decisions, unclear inputs, quality validation

### 4. Prompt Chaining

**Technique:** Break complex tasks into multiple sequential prompts.

**Example:**

```
// Step 1: Extract requirements
const requirements = await extractRequirements(regulation);

// Step 2: Generate policy draft
const draft = await generatePolicy({...variables, requirements});

// Step 3: Review and enhance
const enhanced = await reviewPolicy({draft, requirements});

return enhanced;
```

**When to use:** Very complex outputs, multi-stage workflows, need to inspect intermediate results

### 5. Constrained Generation

**Technique:** Use strict output formats to ensure parseability.

**Example:**

```
Respond with EXACTLY this format, filling in the bracketed sections:

STATUS: [implemented|partial|not_implemented]
CONFIDENCE: [0-100]
GAPS: [gap 1]; [gap 2]; [gap 3]
RECOMMENDATIONS: [rec 1]; [rec 2]; [rec 3]

Do not add any other text. Do not explain. Just fill in the template.
```

**When to use:** Integration with downstream systems, strict parsing requirements

---

## Testing & Validation

### 1. Unit Testing Individual Prompts

**Test suite structure:**

```typescript
describe("policy_suggestion template", () => {
  it("generates policy with GDPR citation", async () => {
    const result = await executeTemplate("policy_suggestion", {
      companyName: "Acme Corp",
      industry: "healthcare",
      regulation: "GDPR",
      requirement: "Data minimization",
    });

    expect(result.content).toContain("GDPR Article 5(1)(c)");
    expect(result.content).not.toContain("as required by law");
  });

  it("includes specific retention periods", async () => {
    const result = await executeTemplate("policy_suggestion", {...});

    const retentionMatch = result.content.match(/\d+ (days|months|years)/);
    expect(retentionMatch).toBeTruthy();
  });

  it("names responsible parties", async () => {
    const result = await executeTemplate("policy_suggestion", {...});

    expect(result.content).not.toContain("management");
    expect(result.content).toMatch(/(Chief|Director|Manager|Officer)/);
  });
});
```

### 2. Regression Testing

**Purpose:** Ensure new versions don't degrade quality

```typescript
const testCases = [
  { input: {...}, expectedPatterns: [...], forbiddenPatterns: [...] },
  { input: {...}, expectedPatterns: [...], forbiddenPatterns: [...] },
];

for (const testCase of testCases) {
  const result = await executeTemplate("policy_suggestion", testCase.input);

  // Check expected patterns exist
  testCase.expectedPatterns.forEach(pattern => {
    expect(result.content).toMatch(pattern);
  });

  // Check forbidden patterns don't exist
  testCase.forbiddenPatterns.forEach(pattern => {
    expect(result.content).not.toMatch(pattern);
  });
}
```

### 3. A/B Testing

**See:** [`AI_AB_TESTING_PLAYBOOK.md`](./AI_AB_TESTING_PLAYBOOK.md)

**Quick checklist:**

- ✅ Minimum 1,000 generations per version
- ✅ Run for at least 7 days
- ✅ Monitor: rating, cost, latency, issue frequency
- ✅ Use weighted scoring: 40% rating, 30% cost, 20% latency, 10% positive feedback
- ✅ Require statistical significance before promoting

### 4. Expert Annotation

**See:** [`AI_EXPERT_ANNOTATION_TEMPLATE.md`](./AI_EXPERT_ANNOTATION_TEMPLATE.md)

**Process:**

1. Select 50 random samples per template
2. Have domain experts rate on 5 dimensions (Accuracy, Relevance, Completeness, Clarity, Actionability)
3. Compare expert ratings to AI confidence scores
4. Calibrate prompts if misaligned

---

## Common Pitfalls

### 1. Generic Outputs

**Problem:** AI generates vague, unusable content

**Symptoms:**

- "Implement appropriate measures"
- "Review regularly"
- "Comply with applicable laws"
- "Management should ensure"

**Solutions:**

- ✅ Explicitly forbid generic phrases in prompt
- ✅ Provide examples of specific vs. generic
- ✅ Require concrete numbers, dates, names
- ✅ Add validation step to check for generic patterns

**Prompt fix:**

```
AVOID these generic phrases:
- ❌ "as required by law" → ✅ "GDPR Article 5(1)(e)"
- ❌ "regularly" → ✅ "quarterly"
- ❌ "appropriate measures" → ✅ "AES-256 encryption"
- ❌ "management" → ✅ "Chief Privacy Officer"

Every policy statement must include specific citations, timelines, and roles.
```

### 2. Confidence Overestimation

**Problem:** AI rates implementation 85% confident when only 50% implemented

**Symptoms:**

- High confidence scores for weak evidence
- Users complain "AI is too optimistic"
- Audit findings don't match AI assessment

**Solutions:**

- ✅ Add conservative scoring guidelines
- ✅ Provide examples of each confidence tier
- ✅ Emphasize consequences of overconfidence
- ✅ Lower temperature (0.2-0.3)

**Prompt fix:**

```
Be CONSERVATIVE with confidence scores. It's better to underestimate
than to overestimate and fail an audit.

90-100: ALL requirements met, audit-ready, independent verification exists
70-89: MOST requirements met, likely audit-ready with minor gaps
50-69: PARTIAL implementation, significant improvement needed
30-49: MINIMAL implementation, not audit-ready
0-29: No meaningful implementation

When in doubt between two tiers, choose the LOWER tier.
```

### 3. Inconsistent Formatting

**Problem:** Output format varies between runs

**Symptoms:**

- JSON sometimes has extra fields
- Markdown structure inconsistent
- Can't parse 10-15% of responses

**Solutions:**

- ✅ Specify exact output schema
- ✅ Use JSON mode if available
- ✅ Add "Do not include any text outside the JSON" instruction
- ✅ Lower temperature (0.3-0.5)
- ✅ Validate output and retry if malformed

**Prompt fix:**

````
Respond with ONLY valid JSON. Do not include:
- Markdown code blocks (```json)
- Explanatory text before or after JSON
- Comments in the JSON
- Extra whitespace

Use exactly this schema:
{
  "field1": "value",
  "field2": 123
}
````

### 4. Missing Critical Details

**Problem:** AI skips important information

**Symptoms:**

- Policies missing implementation section
- Assessments without recommendations
- Guidance without effort estimates

**Solutions:**

- ✅ Make required sections explicit
- ✅ Use structured output with required fields
- ✅ Add validation for completeness
- ✅ Increase maxTokens if truncating

**Prompt fix:**

```
Your response MUST include ALL of these sections:
1. ✅ Executive Summary (2-3 sentences)
2. ✅ Detailed Assessment (200-400 words)
3. ✅ Findings (at least 3 strengths, 3 weaknesses)
4. ✅ Recommendations (at least 3, with effort estimates)
5. ✅ Next Steps (specific timeline)

Missing any section will result in an unusable output.
```

### 5. Hallucinated Citations

**Problem:** AI invents regulatory citations that don't exist

**Symptoms:**

- "GDPR Article 5(1)(q)" (doesn't exist - only goes to (f))
- "CCPA Section 1798.999" (doesn't exist)
- Made-up case law references

**Solutions:**

- ✅ Provide correct citation format in prompt
- ✅ List valid citation ranges (e.g., "GDPR Articles 1-99")
- ✅ Add validation layer to check citations
- ✅ Lower temperature (0.2-0.4)
- ✅ Use few-shot examples with correct citations

**Prompt fix:**

```
When citing regulations, use ONLY these formats:
- GDPR: "Article X" or "Article X(Y)(Z)" where X is 1-99
- CCPA: "Section 1798.XXX" where XXX is 100-199
- HIPAA: "45 CFR § 164.XXX"

If you're not certain of a citation, do not include it.
It's better to omit a citation than to invent one.
```

---

## Prompt Improvement Workflow

### Step 1: Identify Quality Issues

**Data sources:**

1. User feedback (aiContentFeedback table)
2. Quality monitoring alerts (aiQualityMonitor)
3. Expert annotations
4. Support tickets

**Key metrics:**

- Average rating <3.5
- "Too generic" feedback >30%
- "Missing details" feedback >25%
- Confidence overestimation (AI 85%, expert 50%)

### Step 2: Analyze Root Cause

**Ask:**

- Is the prompt too vague?
- Are examples missing or poor quality?
- Is the output format underspecified?
- Is temperature too high/low?
- Is the model appropriate?

**Tools:**

- Review 10-20 low-rated outputs
- Compare to high-rated outputs
- Look for patterns in issues

### Step 3: Hypothesize Improvement

**Common improvements:**

- Add specific requirements ("MUST include X")
- Provide few-shot examples
- Forbid generic phrases explicitly
- Add conservative scoring guidelines
- Increase/decrease temperature
- Increase maxTokens
- Add validation instructions

**Document hypothesis:**

```
HYPOTHESIS: Adding explicit instructions to forbid generic phrases
("as required by law", "regularly") will reduce "too_generic"
feedback by 30%.

CHANGE: Added "AVOID these phrases" section with examples.

EXPECTED IMPACT:
- "Too generic" feedback: 35% → 25% (-10% absolute)
- Average rating: 3.6 → 4.0 (+0.4)
- Cost: No change expected
```

### Step 4: Create New Version

**Follow semantic versioning:**

- **Patch (1.0.0 → 1.0.1):** Typo fixes, small clarifications
- **Minor (1.0.0 → 1.1.0):** New instructions, examples, format changes
- **Major (1.0.0 → 2.0.0):** Complete rewrite, different output format

**Create new template:**

```typescript
await aiTemplateService.createTemplate({
  templateName: "policy_suggestion",
  version: "1.1.0",
  systemPrompt: "...", // Updated
  userPromptTemplate: "...", // Updated
  temperature: "0.6", // Same or adjusted
  maxTokens: 1500, // Same or adjusted
  modelName: "gpt-4o-2024-08-06",
  changeNotes:
    "v1.1.0: Added explicit instructions to forbid generic phrases. Expected: -10% 'too_generic' feedback, +0.4 rating.",
  previousVersion: "1.0.0",
  status: "draft",
});
```

### Step 5: A/B Test

**Deploy to testing:**

```sql
-- Set v1.0.0 to 80% traffic
UPDATE ai_prompt_templates
SET traffic_percentage = 80, status = 'active'
WHERE template_name = 'policy_suggestion' AND version = '1.0.0';

-- Activate v1.1.0 with 20% traffic
UPDATE ai_prompt_templates
SET traffic_percentage = 20, status = 'testing', activated_at = NOW()
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';
```

**Monitor for 7+ days until 1,000+ generations**

### Step 6: Evaluate Results

**Run A/B test queries:**

```bash
psql -f server/monitoring/aiABTestQueries.sql
```

**Key questions:**

- Is rating improvement ≥+0.3?
- Is cost increase ≤10%?
- Is latency increase ≤20%?
- Did target issues decrease ≥20%?

### Step 7: Make Decision

**If winner is clear (score >3 points higher):**

```sql
-- Promote v1.1.0 to 100%
UPDATE ai_prompt_templates
SET traffic_percentage = 100, status = 'active'
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';

-- Deprecate v1.0.0
UPDATE ai_prompt_templates
SET traffic_percentage = 0, status = 'deprecated'
WHERE template_name = 'policy_suggestion' AND version = '1.0.0';
```

**If inconclusive:**

- Extend test to 14 days
- Adjust traffic to 50/50
- Consider third variant

**If new version loses:**

- Revert to 100% old version
- Analyze why it failed
- Try different improvement approach

### Step 8: Document Learnings

**Update change notes:**

```typescript
changeNotes: `v1.1.0: Added explicit instructions to forbid generic phrases.
RESULTS: 'too_generic' feedback decreased 28% (35% → 7%). Rating improved
+0.5 (3.6 → 4.1). Cost increased 3% ($0.0052 → $0.0054). Latency unchanged.
PROMOTED to 100% after 9 days, 1,243 generations.`;
```

**Share with team:**

- What worked: "Forbidding specific phrases very effective"
- What didn't: "Adding more examples didn't help"
- Lessons: "Negative examples (❌) more effective than positive examples (✅)"

---

## Quick Reference Card

### Before Writing a Prompt

- [ ] Define clear objective (what output do you need?)
- [ ] Identify required variables
- [ ] Decide on output format (JSON, markdown, text)
- [ ] Choose appropriate model and temperature
- [ ] Estimate max tokens needed

### While Writing

- [ ] **System Prompt:** Persona, expertise, constraints (50-200 words)
- [ ] **User Prompt:** Context → Task → Format → Requirements (200-800 words)
- [ ] Provide 2-3 examples (few-shot)
- [ ] Forbid generic phrases explicitly
- [ ] Specify exact output schema
- [ ] Use `{{variables}}` in Handlebars format

### After Writing

- [ ] Test with 5-10 sample inputs
- [ ] Check for generic outputs
- [ ] Validate output parsing
- [ ] Test edge cases (missing data, unusual inputs)
- [ ] Set up A/B test if replacing existing prompt

### Quality Checklist

**Good prompts are:**

- ✅ Specific (not vague)
- ✅ Structured (clear sections)
- ✅ Constrained (explicit format)
- ✅ Exemplified (with examples)
- ✅ Validated (tested)

**Good prompts avoid:**

- ❌ Generic instructions
- ❌ Conflicting requirements
- ❌ Underspecified formats
- ❌ Missing examples
- ❌ Excessive length

---

## Appendix: Example Templates

### Example 1: Simple Classification

```typescript
{
  templateName: "risk_classification",
  systemPrompt: "You are a risk analyst. Classify risks objectively.",
  userPromptTemplate: `Classify this risk: {{riskDescription}}

Respond with ONLY the classification:
- critical: Severe impact, immediate action required
- high: Significant impact, address within 1 week
- medium: Moderate impact, address within 1 month
- low: Minor impact, address as time permits

Classification: `,
  temperature: "0.2",
  maxTokens: 20,
  modelName: "gpt-3.5-turbo-0125",
}
```

### Example 2: Structured Generation

```typescript
{
  templateName: "control_gap_analysis",
  systemPrompt: "You are a compliance auditor analyzing control gaps.",
  userPromptTemplate: `Analyze control implementation gaps for {{controlId}}.

Required: {{requirement}}
Provided: {{evidence}}

Respond with JSON:
{
  "hasGap": boolean,
  "gapSeverity": "critical"|"high"|"medium"|"low"|"none",
  "gapDescription": "What's missing or insufficient",
  "recommendation": "Specific action to close gap",
  "effort": "X-Y hours"
}

Be specific. Don't say "provide more evidence" - say WHAT evidence.`,
  temperature: "0.4",
  maxTokens: 400,
  modelName: "gpt-4o-2024-08-06",
}
```

### Example 3: Long-Form Content

```typescript
{
  templateName: "audit_narrative",
  systemPrompt: "You are a SOC 2 auditor writing formal audit narratives. Use professional language. Cite specific evidence.",
  userPromptTemplate: `Write an audit narrative for control {{controlId}}.

Control: {{controlName}}
Status: {{status}}
Evidence: {{evidence}}
Findings: {{findings}}

Structure:
## Control Objective
[What this control achieves]

## Implementation Status
[Current state with evidence citations]

## Testing Performed
[What we verified]

## Results
[Strengths and weaknesses]

## Conclusion
[Pass/Pass with exceptions/Fail]

Use formal audit language. Be objective. Cite evidence by document name.`,
  temperature: "0.5",
  maxTokens: 1200,
  modelName: "gpt-4o-2024-08-06",
}
```

---

**Document Version:** 1.0
**Last Updated:** January 6, 2026
**Maintained By:** AI Quality Team
**Related Docs:**

- [AI A/B Testing Playbook](./AI_AB_TESTING_PLAYBOOK.md)
- [AI Expert Annotation Template](./AI_EXPERT_ANNOTATION_TEMPLATE.md)
- [AI Template Versioning Guide](./AI_TEMPLATE_VERSIONING.md)
