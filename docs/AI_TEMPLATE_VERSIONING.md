# AI Template Versioning Guide

**Purpose:** Comprehensive guide for versioning, managing, and deprecating AI prompt templates
**Audience:** Developers, AI engineers, DevOps
**Last Updated:** January 6, 2026

---

## Table of Contents

1. [Versioning Philosophy](#versioning-philosophy)
2. [Semantic Versioning for Prompts](#semantic-versioning-for-prompts)
3. [Version Hash System](#version-hash-system)
4. [Lifecycle Management](#lifecycle-management)
5. [A/B Testing & Traffic Routing](#ab-testing--traffic-routing)
6. [Backward Compatibility](#backward-compatibility)
7. [Deprecation Process](#deprecation-process)
8. [Migration Strategies](#migration-strategies)
9. [Version Control & Git Integration](#version-control--git-integration)
10. [Troubleshooting](#troubleshooting)

---

## Versioning Philosophy

### Core Principles

1. **Explicit Over Implicit**: Always use specific version numbers, never "latest"
2. **Immutable Versions**: Once deployed, a version's content never changes
3. **Traceable Changes**: Every version has clear change notes and previous version reference
4. **Safe Rollouts**: New versions start with low traffic, scale gradually
5. **Data-Driven Decisions**: Promote versions based on metrics, not intuition

### Why Version Prompt Templates?

**Without versioning:**

- ❌ Can't roll back bad changes
- ❌ Can't A/B test improvements
- ❌ Hard to debug quality regressions
- ❌ No audit trail of changes
- ❌ Can't compare performance over time

**With versioning:**

- ✅ Safe experimentation with rollback capability
- ✅ Data-driven prompt improvements
- ✅ Clear audit trail for compliance
- ✅ Reproducible results
- ✅ Performance tracking over time

---

## Semantic Versioning for Prompts

We use semantic versioning adapted for prompt templates: `MAJOR.MINOR.PATCH`

### Version Number Components

```
1.2.3
│ │ │
│ │ └─ PATCH: Bug fixes, typos, clarifications (no behavior change)
│ └─── MINOR: New features, improvements (backward compatible)
└───── MAJOR: Breaking changes (output format change, incompatible with old)
```

### MAJOR Version (X.0.0)

**When to increment:**

- Output format changes (JSON schema changes, new required fields)
- Output structure changes (markdown heading changes)
- Breaking API changes (new required variables)
- Complete prompt rewrite
- Model family change (GPT-4 → GPT-3.5)

**Examples:**

```typescript
// v1.0.0 → v2.0.0: Changed output from markdown to JSON
{
  version: "1.0.0",
  output: "## Policy\n\nContent here..."  // Markdown
}

{
  version: "2.0.0",
  output: { policyTitle: "...", sections: [...] }  // JSON
}
```

```typescript
// v1.0.0 → v2.0.0: Added required variable
{
  version: "1.0.0",
  variables: { companyName: string, regulation: string }  // 2 required
}

{
  version: "2.0.0",
  variables: { companyName: string, regulation: string, industry: string }  // 3 required
}
```

**Migration requirements:**

- Update all calling code to handle new format
- Provide migration script
- Communicate breaking changes to users
- Consider parallel support period

### MINOR Version (X.Y.0)

**When to increment:**

- New optional features (new output fields)
- Quality improvements (better instructions, examples)
- New optional variables
- Temperature/maxTokens adjustments
- Model version updates (same family)

**Examples:**

```typescript
// v1.0.0 → v1.1.0: Added optional confidence justification field
{
  version: "1.0.0",
  output: { status: "...", confidence: 85 }
}

{
  version: "1.1.0",
  output: { status: "...", confidence: 85, confidenceJustification: "..." }  // New field
}
```

```typescript
// v1.0.0 → v1.1.0: Improved prompt to reduce generic outputs
{
  version: "1.0.0",
  systemPrompt: "You are a compliance expert. Generate policies."
}

{
  version: "1.1.0",
  systemPrompt: "You are a compliance expert with 10+ years experience. Generate policies with specific citations, concrete timelines, and named responsible parties."
}
```

**Migration requirements:**

- Old code continues to work (backward compatible)
- New fields optional, ignored by old parsers
- A/B test before promoting

### PATCH Version (X.Y.Z)

**When to increment:**

- Typo fixes
- Clarification of existing instructions (no behavior change)
- Documentation updates in prompt
- Minor wording improvements

**Examples:**

```typescript
// v1.1.0 → v1.1.1: Fixed typo
{
  version: "1.1.0",
  userPromptTemplate: "Generate poilcy for {{companyName}}"  // Typo
}

{
  version: "1.1.1",
  userPromptTemplate: "Generate policy for {{companyName}}"  // Fixed
}
```

```typescript
// v1.1.0 → v1.1.1: Clarified instruction
{
  version: "1.1.0",
  userPromptTemplate: "Be specific."
}

{
  version: "1.1.1",
  userPromptTemplate: "Be specific (include concrete timelines and named roles)."
}
```

**Migration requirements:**

- None - deploy directly to production
- Skip A/B test for pure typo fixes
- May A/B test for clarifications if uncertain

---

## Version Hash System

### Purpose

Version hashes provide:

1. **Integrity verification**: Detect unauthorized changes
2. **Caching keys**: Cache responses per exact prompt version
3. **Change detection**: Quickly identify if content changed
4. **Audit trail**: Cryptographic proof of prompt content

### Hash Calculation

```typescript
import * as crypto from "crypto";

function calculateVersionHash(template: PromptTemplate): string {
  const contentToHash = [
    template.systemPrompt,
    template.userPromptTemplate,
    template.temperature,
    template.maxTokens,
    template.modelName,
  ].join("|");

  return crypto.createHash("sha256").update(contentToHash).digest("hex").substring(0, 16); // First 16 chars
}
```

**What's included:**

- ✅ System prompt text
- ✅ User prompt template text
- ✅ Temperature
- ✅ Max tokens
- ✅ Model name

**What's excluded:**

- ❌ Description, change notes (metadata only)
- ❌ Status, traffic percentage (operational state)
- ❌ Usage stats (dynamic data)

### Hash Validation

**On template load:**

```typescript
async function validateTemplateHash(templateId: number): Promise<boolean> {
  const template = await db.query.aiPromptTemplates.findFirst({
    where: eq(aiPromptTemplates.id, templateId),
  });

  const calculatedHash = calculateVersionHash(template);

  if (calculatedHash !== template.versionHash) {
    console.error(`Hash mismatch for template ${template.templateName} v${template.version}`);
    console.error(`  Stored: ${template.versionHash}`);
    console.error(`  Calculated: ${calculatedHash}`);
    return false;
  }

  return true;
}
```

**On template creation:**

```typescript
async function createTemplate(data: NewPromptTemplate): Promise<void> {
  // Auto-calculate hash
  const versionHash = calculateVersionHash(data);

  await db.insert(aiPromptTemplates).values({
    ...data,
    versionHash,
  });
}
```

### Cache Keys

Use version hash for caching:

```typescript
const cacheKey = `ai:${templateName}:${versionHash}:${variablesHash}`;

// Example: ai:policy_suggestion:a3f9c2e1b4d8:7h3k9m2p
```

**Benefits:**

- Different prompt versions cache separately
- Same prompt + variables = cache hit
- Cache automatically invalidates when prompt changes

---

## Lifecycle Management

### Template Status Workflow

```
draft → testing → active → deprecated → archived
  ↓       ↓         ↓          ↓
  └───────┴─────────┴──────────┘ (can revert at any stage)
```

### Status Definitions

| Status       | Traffic % | Purpose                       | Duration   |
| ------------ | --------- | ----------------------------- | ---------- |
| `draft`      | 0%        | Development, not yet deployed | Indefinite |
| `testing`    | 10-30%    | A/B testing in production     | 7-14 days  |
| `active`     | 100%      | Primary production version    | Indefinite |
| `deprecated` | 0%        | Being phased out              | 30-90 days |
| `archived`   | 0%        | Historical record only        | Indefinite |

### Creating a New Version

```typescript
// Step 1: Create as draft
await aiTemplateService.createTemplate({
  templateName: "policy_suggestion",
  version: "1.2.0",
  systemPrompt: "...",
  userPromptTemplate: "...",
  temperature: "0.6",
  maxTokens: 1500,
  modelName: "gpt-4o-2024-08-06",
  description: "Enhanced with specific citation requirements",
  changeNotes:
    "v1.2.0: Added requirement for GDPR-specific citations. Expected: +0.4 rating improvement.",
  previousVersion: "1.1.0",
  status: "draft", // Starts as draft
  trafficPercentage: 0,
});

// Step 2: Test in staging
await testTemplate("policy_suggestion", "1.2.0", testCases);

// Step 3: Deploy to A/B test
await aiTemplateService.activateABTest({
  templateName: "policy_suggestion",
  controlVersion: "1.1.0",
  controlTraffic: 80,
  testVersion: "1.2.0",
  testTraffic: 20,
});

// Step 4: Monitor (wait 7+ days, 1000+ generations)
const metrics = await aiQualityMonitor.checkQualityMetrics("policy_suggestion", 7);

// Step 5: Promote winner
await aiTemplateService.promoteVersion({
  templateName: "policy_suggestion",
  version: "1.2.0",
  newTraffic: 100,
});

// Step 6: Deprecate old version
await aiTemplateService.deprecateVersion({
  templateName: "policy_suggestion",
  version: "1.1.0",
});
```

### Activation Checklist

Before activating a new version:

- [ ] Version number follows semantic versioning
- [ ] Change notes document what changed and why
- [ ] Previous version is referenced
- [ ] Template passes validation (hash, required fields)
- [ ] Template tested with 10+ sample inputs
- [ ] No generic outputs in test cases
- [ ] Output format validated/parseable
- [ ] Regression tests pass
- [ ] Change approved by AI quality team

---

## A/B Testing & Traffic Routing

### Traffic Allocation Strategy

**Conservative (Recommended for Critical Templates):**

```
Week 1: 90% control, 10% test
Week 2: 80% control, 20% test (if no issues)
Week 3: 50% control, 50% test (if clear winner)
Week 4: 100% winner
```

**Aggressive (For Non-Critical or Low-Traffic Templates):**

```
Week 1: 80% control, 20% test
Week 2: 50% control, 50% test (if no issues)
Week 3: 100% winner
```

### Traffic Routing Implementation

```typescript
async function getActiveTemplate(
  templateName: string,
  orgProfileId?: number,
): Promise<PromptTemplate> {
  // Get all active/testing versions
  const versions = await db.query.aiPromptTemplates.findMany({
    where: and(
      eq(aiPromptTemplates.templateName, templateName),
      or(eq(aiPromptTemplates.status, "active"), eq(aiPromptTemplates.status, "testing")),
    ),
  });

  if (versions.length === 1) {
    return versions[0]; // Single version, no routing needed
  }

  // Multiple versions - route based on traffic percentage
  const random = Math.random() * 100;
  let cumulative = 0;

  for (const version of versions.sort((a, b) => b.trafficPercentage - a.trafficPercentage)) {
    cumulative += version.trafficPercentage;
    if (random < cumulative) {
      return version;
    }
  }

  // Fallback to highest traffic version
  return versions[0];
}
```

### Multi-Armed Bandit (Advanced)

For automatic traffic optimization:

```typescript
// Gradually shift traffic to better-performing version
async function updateTrafficBasedOnPerformance() {
  const metrics = await getABTestMetrics("policy_suggestion", 7);

  const v1_score = calculateWeightedScore(metrics["1.1.0"]);
  const v2_score = calculateWeightedScore(metrics["1.2.0"]);

  // If v2 is clearly better (>10% score improvement), increase its traffic
  if (v2_score > v1_score * 1.1) {
    await updateTraffic("policy_suggestion", "1.2.0", "+10%");
  }
}
```

---

## Backward Compatibility

### Maintaining Compatibility

**When adding new features (MINOR versions):**

✅ **Good: Optional new fields**

```typescript
// v1.0.0 output
{ "status": "implemented", "confidence": 85 }

// v1.1.0 output (backward compatible)
{ "status": "implemented", "confidence": 85, "justification": "..." }

// Old parsers ignore new field
```

✅ **Good: Optional new variables**

```typescript
// v1.0.0 variables
{ companyName: string, regulation: string }

// v1.1.0 variables (backward compatible)
{ companyName: string, regulation: string, industry?: string }

// Old callers don't need to provide new variable
```

❌ **Bad: Required new fields**

```typescript
// v1.0.0 output
{ "status": "implemented" }

// v1.1.0 output (BREAKS old parsers)
{ "status": "implemented", "confidence": 85 }  // Now required!

// This is a MAJOR version change
```

### Compatibility Testing

```typescript
describe("Backward compatibility", () => {
  it("v1.1.0 output parseable by v1.0.0 parser", () => {
    const v110Output = executeTemplate("policy_suggestion", "1.1.0", vars);

    // Parse with old parser (only knows about old fields)
    const parsed = v100Parser.parse(v110Output);

    expect(parsed.status).toBeDefined();
    expect(parsed.confidence).toBeDefined();
    // New fields are ignored, not errors
  });

  it("v1.1.0 accepts v1.0.0 input variables", () => {
    const v100Vars = { companyName: "Acme", regulation: "GDPR" };

    // Should work even though v1.1.0 has new optional variables
    const output = executeTemplate("policy_suggestion", "1.1.0", v100Vars);

    expect(output).toBeDefined();
  });
});
```

---

## Deprecation Process

### When to Deprecate

Deprecate a version when:

- ✅ New version has been active for 30+ days
- ✅ New version has 10,000+ successful generations
- ✅ New version has higher quality scores
- ✅ No unresolved bugs in new version
- ✅ Users have been notified of deprecation

### Deprecation Timeline

```
Day 0: Announce deprecation (email, changelog, UI notification)
Day 30: Mark as deprecated (status = 'deprecated', traffic = 0%)
Day 90: Archive (status = 'archived', remove from UI)
Day 180: Can be deleted (with approval)
```

### Deprecation Announcement Template

```markdown
## Deprecation Notice: policy_suggestion v1.0.0

**Effective Date:** February 1, 2026
**Deprecation Date:** March 1, 2026 (30 days)
**Removal Date:** May 30, 2026 (90 days after deprecation)

### What's Changing

Version 1.0.0 of the `policy_suggestion` template is being deprecated
in favor of v1.2.0, which provides 40% higher quality scores and 30%
fewer "too_generic" issues.

### Action Required

- If you're using the template via API, no action needed (automatic routing)
- If you're pinning to v1.0.0 explicitly, update to v1.2.0
- Test your integrations with v1.2.0 before March 1

### Migration Guide

[Link to migration guide]

### Support

Contact ai-quality@company.com with questions
```

### Deprecation SQL

```sql
-- Step 1: Mark as deprecated (Day 30)
UPDATE ai_prompt_templates
SET status = 'deprecated',
    traffic_percentage = 0,
    deprecated_at = NOW()
WHERE template_name = 'policy_suggestion'
  AND version = '1.0.0';

-- Step 2: Archive (Day 90)
UPDATE ai_prompt_templates
SET status = 'archived'
WHERE template_name = 'policy_suggestion'
  AND version = '1.0.0'
  AND deprecated_at < NOW() - INTERVAL '60 days';

-- Step 3: Delete (Day 180, with approval)
DELETE FROM ai_prompt_templates
WHERE template_name = 'policy_suggestion'
  AND version = '1.0.0'
  AND status = 'archived'
  AND deprecated_at < NOW() - INTERVAL '150 days';
```

---

## Migration Strategies

### Strategy 1: Gradual Rollout (Recommended)

**Best for:** Most scenarios, especially critical templates

```
Week 1: Deploy v2.0.0 with 10% traffic
  → Monitor for errors, regression

Week 2: Increase to 30% if no issues
  → Collect statistically significant data

Week 3: Increase to 50% if metrics positive
  → Equal comparison

Week 4: Promote to 100% if clear winner
  → Deprecate v1.0.0
```

**Rollback plan:** Set traffic to 0%, reactivate old version

### Strategy 2: Feature Flag (Advanced)

**Best for:** Breaking changes requiring code updates

```typescript
// Use feature flag to control which version
const templateVersion = featureFlags.get("policy_suggestion_v2_enabled", orgId) ? "2.0.0" : "1.0.0";

const result = await aiTemplateService.executeTemplate("policy_suggestion", variables, {
  version: templateVersion,
});
```

**Benefits:**

- Fine-grained control (per org, per user)
- Instant rollback
- Beta testing with specific customers

### Strategy 3: Parallel Run (High Confidence Needed)

**Best for:** Validating major rewrites

```typescript
// Execute both versions
const [v1Result, v2Result] = await Promise.all([
  executeTemplate("policy_suggestion", variables, { version: "1.0.0" }),
  executeTemplate("policy_suggestion", variables, { version: "2.0.0" }),
]);

// Return v1 to user (production)
// Log v2 for analysis (shadow mode)
await logShadowResult({
  template: "policy_suggestion",
  productionVersion: "1.0.0",
  shadowVersion: "2.0.0",
  productionOutput: v1Result,
  shadowOutput: v2Result,
});

return v1Result;
```

**Analyze shadow results:**

```sql
SELECT
  COUNT(*) as total_runs,
  AVG(CASE WHEN production_rating > shadow_rating THEN 1 ELSE 0 END) as prod_better_rate,
  AVG(CASE WHEN shadow_rating > production_rating THEN 1 ELSE 0 END) as shadow_better_rate,
  AVG(shadow_cost - production_cost) as avg_cost_diff
FROM shadow_results
WHERE shadow_version = '2.0.0'
  AND created_at >= NOW() - INTERVAL '7 days';
```

### Strategy 4: Blue-Green Deployment

**Best for:** High-availability requirements

```typescript
// Blue environment: current production (v1.0.0)
// Green environment: new version (v2.0.0)

// Switch traffic instantly
await switchEnvironment("green");

// If issues, instant rollback
await switchEnvironment("blue");
```

---

## Version Control & Git Integration

### File Organization

```
server/seeds/
├── aiPromptTemplates.ts          # v1.0.0 (initial versions)
├── aiPromptTemplates_v1_1_0.ts   # v1.1.0 improvements
├── aiPromptTemplates_v1_2_0.ts   # v1.2.0 improvements
└── aiPromptTemplates_v2_0_0.ts   # v2.0.0 major rewrite
```

**Benefits:**

- Each version is a separate file
- Easy to see what changed between versions
- Can run seeds independently
- Git history tracks prompt evolution

### Git Commit Convention

```bash
# Feature: New template version
git commit -m "feat(ai): add policy_suggestion v1.2.0 with specific citations

- Added requirements for GDPR-specific article citations
- Forbid generic phrases like 'as required by law'
- Added few-shot examples
- Expected: +0.4 rating improvement, -30% too_generic feedback

BREAKING CHANGE: None (backward compatible minor version)"

# Fix: Patch version
git commit -m "fix(ai): correct typo in control_assessment v1.1.1 prompt

Changed 'poilcy' to 'policy' in user prompt template"

# Deprecation
git commit -m "chore(ai): deprecate policy_suggestion v1.0.0

Superseded by v1.2.0 which has 40% higher quality scores"
```

### PR Template for Prompt Changes

```markdown
## Prompt Template Change

**Template:** policy_suggestion
**Current Version:** 1.1.0
**New Version:** 1.2.0
**Version Type:** Minor (backward compatible improvement)

### Changes Made

- Added explicit requirement for specific GDPR citations
- Added "AVOID" section forbidding generic phrases
- Increased maxTokens from 1500 to 1800

### Rationale

Current version has 35% "too_generic" feedback. Analysis shows
users want specific GDPR article citations, not generic references
to "applicable laws".

### Expected Impact

- Rating improvement: +0.4 (3.6 → 4.0)
- "Too generic" feedback: -30% (35% → 24%)
- Cost increase: +5% ($0.0052 → $0.0055)
- Latency: No change expected

### Testing Completed

- [x] Unit tests with 10 sample inputs
- [x] No generic phrases in outputs
- [x] All outputs include specific GDPR articles
- [x] JSON parsing validates
- [x] Regression tests pass

### Deployment Plan

1. Deploy as draft
2. A/B test 80/20 for 7 days
3. Monitor metrics daily
4. Promote if metrics confirm expected impact

### Rollback Plan

If "too_generic" feedback increases or rating decreases, revert
traffic to v1.1.0 immediately.

### Checklist

- [x] Semantic version number correct
- [x] Change notes documented
- [x] Previous version referenced
- [x] Tests pass
- [x] Reviewed by AI quality team
```

---

## Troubleshooting

### Issue: Version Hash Mismatch

**Symptoms:**

```
ERROR: Hash mismatch for template policy_suggestion v1.1.0
  Stored: a3f9c2e1b4d8
  Calculated: 7h3k9m2p5w1q
```

**Causes:**

1. Template content modified directly in database (bypassing app)
2. Hash calculation logic changed
3. Database corruption

**Resolution:**

```typescript
// Recalculate and update hash
const template = await db.query.aiPromptTemplates.findFirst({...});
const correctHash = calculateVersionHash(template);

await db.update(aiPromptTemplates)
  .set({ versionHash: correctHash })
  .where(eq(aiPromptTemplates.id, template.id));
```

### Issue: Traffic Percentages Don't Sum to 100%

**Symptoms:**

```
policy_suggestion v1.0.0: 80%
policy_suggestion v1.1.0: 30%
Total: 110% ❌
```

**Resolution:**

```sql
-- Fix traffic allocation
UPDATE ai_prompt_templates
SET traffic_percentage = 80
WHERE template_name = 'policy_suggestion' AND version = '1.0.0';

UPDATE ai_prompt_templates
SET traffic_percentage = 20
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';

-- Verify
SELECT template_name, version, traffic_percentage, status
FROM ai_prompt_templates
WHERE template_name = 'policy_suggestion'
  AND status IN ('active', 'testing')
ORDER BY traffic_percentage DESC;
```

### Issue: Duplicate Version Created

**Symptoms:**

```
ERROR: duplicate key value violates unique constraint
"ai_prompt_templates_template_name_version_unique"
```

**Causes:**

- Attempted to create v1.1.0 twice
- Seed script run multiple times

**Resolution:**

```typescript
// Check for existing version before creating
const existing = await db.query.aiPromptTemplates.findFirst({
  where: and(
    eq(aiPromptTemplates.templateName, "policy_suggestion"),
    eq(aiPromptTemplates.version, "1.1.0")
  ),
});

if (existing) {
  console.log("Version already exists, skipping");
  return;
}

await db.insert(aiPromptTemplates).values({...});
```

### Issue: Version Stuck in "testing" Status

**Symptoms:**

- Version has 1000+ generations
- Been in testing for 14+ days
- No decision made

**Resolution:**

```sql
-- Review metrics
SELECT * FROM ai_generation_history
WHERE template_name = 'policy_suggestion'
  AND template_version = '1.1.0'
  AND created_at >= NOW() - INTERVAL '14 days';

-- If metrics good, promote
UPDATE ai_prompt_templates
SET status = 'active', traffic_percentage = 100
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';

-- If metrics bad, revert
UPDATE ai_prompt_templates
SET status = 'draft', traffic_percentage = 0
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';
```

---

## Best Practices Summary

### Version Creation

- ✅ Follow semantic versioning strictly
- ✅ Always reference previous version
- ✅ Write detailed change notes
- ✅ Calculate version hash automatically
- ✅ Start as draft, test before activating

### A/B Testing

- ✅ Use conservative traffic splits (80/20 or 90/10)
- ✅ Collect minimum 1,000 generations
- ✅ Run for minimum 7 days
- ✅ Make data-driven decisions
- ✅ Have rollback plan ready

### Deprecation

- ✅ Announce 30 days in advance
- ✅ Provide migration guide
- ✅ Archive after 90 days
- ✅ Delete only after 180 days with approval

### Git Management

- ✅ One seed file per major version batch
- ✅ Use conventional commits
- ✅ Require PR reviews for prompt changes
- ✅ Tag releases in git

### Quality Assurance

- ✅ Test with 10+ sample inputs before deploying
- ✅ Check for generic outputs
- ✅ Validate output parsing
- ✅ Run regression tests
- ✅ Monitor quality metrics daily during A/B test

---

**Document Version:** 1.0
**Last Updated:** January 6, 2026
**Maintained By:** AI Quality Team
**Related Docs:**

- [AI Prompt Engineering Guide](./AI_PROMPT_ENGINEERING_GUIDE.md)
- [AI A/B Testing Playbook](./AI_AB_TESTING_PLAYBOOK.md)
- [AI Quality Monitoring Runbook](./AI_QUALITY_MONITORING.md)
