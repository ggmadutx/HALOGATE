# AI Phase 2 Implementation Plan

**Date**: January 9, 2026
**Status**: Ready for Implementation
**Estimated Duration**: 4-6 weeks
**Priority**: Medium (Post-production enhancement)

---

## 🎯 Executive Summary

AI Phase 2 focuses on improving the quality, reliability, and performance of existing AI features through:

1. Model version pinning for stability
2. Prompt quality improvements
3. A/B testing for optimization
4. Quality metrics and validation

All Phase 1 AI features are complete and functional. Phase 2 enhances these features with better control, monitoring, and optimization.

---

## 📋 Sprint Overview

### Sprint 1: Model Version Pinning (Week 1-2)

**Goal**: Lock AI features to specific model versions for predictable behavior

**Tasks**:

- [ ] Create model version configuration system
- [ ] Add version pinning to all AI services
- [ ] Implement version upgrade testing workflow
- [ ] Add monitoring for model deprecation warnings

### Sprint 2: Prompt Quality Improvements (Week 2-3)

**Goal**: Enhance prompt engineering for better AI outputs

**Tasks**:

- [ ] Extract and centralize all prompts
- [ ] Apply few-shot learning examples
- [ ] Add output format validation
- [ ] Implement prompt versioning

### Sprint 3: A/B Testing Framework (Week 3-4)

**Goal**: Test and optimize AI performance systematically

**Tasks**:

- [ ] Build A/B test infrastructure
- [ ] Implement traffic splitting
- [ ] Create metrics comparison dashboard
- [ ] Add statistical significance testing

### Sprint 4: Quality Metrics & Validation (Week 4-5)

**Goal**: Monitor and validate AI output quality

**Tasks**:

- [ ] Define quality metrics per AI feature
- [ ] Implement automated validation
- [ ] Build quality dashboard
- [ ] Create alerting for quality degradation

### Sprint 5: Documentation & Rollout (Week 5-6)

**Goal**: Document improvements and roll out to production

**Tasks**:

- [ ] Document all changes
- [ ] Create runbooks for operations
- [ ] Train team on new systems
- [ ] Gradual production rollout

---

## 🏗️ Sprint 1: Model Version Pinning

### **Objective**

Lock each AI feature to a specific OpenAI model version to prevent unexpected behavior changes when OpenAI updates their models.

### **Current State**

All AI services currently use dynamic model names like "gpt-4" which can change as OpenAI updates them.

### **Target State**

Pin to specific versions like "gpt-4-0613" with explicit upgrade paths.

### **Implementation**

#### 1.1 Create Model Version Configuration

**File**: `server/config/aiModels.ts`

```typescript
/**
 * AI Model Version Configuration
 *
 * Centralized configuration for all AI model versions.
 * Update versions here after testing to maintain stability.
 */

export interface ModelConfig {
  name: string;
  version: string;
  fullName: string;
  temperature: number;
  maxTokens: number;
  description: string;
  deprecationDate?: string;
}

export const AI_MODELS = {
  // Policy Generation: Requires high quality, formal language
  policyGenerator: {
    name: "gpt-4",
    version: "0613",
    fullName: "gpt-4-0613",
    temperature: 0.3,
    maxTokens: 4000,
    description: "Policy document generation",
  },

  // Control Suggestions: Requires technical precision
  controlSuggestions: {
    name: "gpt-4",
    version: "0613",
    fullName: "gpt-4-0613",
    temperature: 0.2,
    maxTokens: 2000,
    description: "Security control recommendations",
  },

  // Evidence Generation: Requires factual accuracy
  evidenceGenerator: {
    name: "gpt-4",
    version: "0613",
    fullName: "gpt-4-0613",
    temperature: 0.1,
    maxTokens: 1500,
    description: "Audit evidence generation",
  },

  // Gap Analysis: Requires analytical reasoning
  gapAnalysis: {
    name: "gpt-4",
    version: "0613",
    fullName: "gpt-4-0613",
    temperature: 0.2,
    maxTokens: 3000,
    description: "Framework gap analysis",
  },

  // Recommendations: Requires contextual understanding
  recommendations: {
    name: "gpt-4",
    version: "0613",
    fullName: "gpt-4-0613",
    temperature: 0.4,
    maxTokens: 2000,
    description: "AI-powered recommendations",
  },

  // Template Generation: Requires structured output
  templateGenerator: {
    name: "gpt-4",
    version: "0613",
    fullName: "gpt-4-0613",
    temperature: 0.3,
    maxTokens: 3000,
    description: "Document template generation",
  },
} as const;

/**
 * Get model config for a specific AI feature
 */
export function getModelConfig(feature: keyof typeof AI_MODELS): ModelConfig {
  return AI_MODELS[feature];
}

/**
 * Check for model deprecations
 */
export function checkModelDeprecations(): Array<{
  feature: string;
  model: string;
  deprecationDate?: string;
  daysUntilDeprecation?: number;
}> {
  const warnings = [];
  const now = new Date();

  for (const [feature, config] of Object.entries(AI_MODELS)) {
    if (config.deprecationDate) {
      const deprecationDate = new Date(config.deprecationDate);
      const daysRemaining = Math.floor(
        (deprecationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysRemaining >= 0) {
        warnings.push({
          feature,
          model: config.fullName,
          deprecationDate: config.deprecationDate,
          daysUntilDeprecation: daysRemaining,
        });
      }
    }
  }

  return warnings;
}
```

#### 1.2 Update All AI Services

Update each AI service to use the model config:

**Example**: `server/services/policyGenerator.ts`

```typescript
import { getModelConfig } from "../config/aiModels";

// Before:
const model = "gpt-4";

// After:
const modelConfig = getModelConfig("policyGenerator");
const model = modelConfig.fullName;
const temperature = modelConfig.temperature;
const maxTokens = modelConfig.maxTokens;
```

#### 1.3 Add Deprecation Monitoring

**File**: `server/monitoring/model-deprecation-check.ts`

```typescript
import { checkModelDeprecations } from "../config/aiModels";
import { captureMessage } from "../lib/sentry";

/**
 * Check for upcoming model deprecations
 * Run this daily via cron
 */
export function checkModelDeprecationWarnings() {
  const warnings = checkModelDeprecations();

  for (const warning of warnings) {
    if (warning.daysUntilDeprecation && warning.daysUntilDeprecation <= 30) {
      const message = `Model deprecation warning: ${warning.model} for ${warning.feature} will be deprecated in ${warning.daysUntilDeprecation} days`;

      console.warn(message);
      captureMessage(message, "warning");

      // Send to Slack/email if <7 days
      if (warning.daysUntilDeprecation <= 7) {
        // sendSlackNotification({ text: message, severity: 'warning' });
      }
    }
  }

  return warnings;
}
```

#### 1.4 Create Version Upgrade Testing

**File**: `server/scripts/test-model-upgrade.ts`

```typescript
/**
 * Test Model Version Upgrade
 *
 * Tests a new model version before rolling it out.
 * Compares outputs between old and new versions.
 */

import { AI_MODELS } from "../config/aiModels";

interface UpgradeTest {
  feature: keyof typeof AI_MODELS;
  newVersion: string;
  testCases: Array<{
    input: any;
    expectedOutputCharacteristics: string[];
  }>;
}

export async function testModelUpgrade(test: UpgradeTest) {
  console.log(`Testing ${test.feature} upgrade to ${test.newVersion}`);

  const results = [];
  const currentConfig = AI_MODELS[test.feature];

  for (const testCase of test.testCases) {
    // Run with current model
    const currentOutput = await runAITask(test.feature, testCase.input, currentConfig.fullName);

    // Run with new model
    const newOutput = await runAITask(test.feature, testCase.input, test.newVersion);

    // Compare outputs
    const comparison = {
      testCase: testCase.input,
      currentModel: currentConfig.fullName,
      newModel: test.newVersion,
      currentOutput,
      newOutput,
      qualityChecks: validateOutput(newOutput, testCase.expectedOutputCharacteristics),
      lengthDiff: newOutput.length - currentOutput.length,
      similarityScore: calculateSimilarity(currentOutput, newOutput),
    };

    results.push(comparison);
  }

  return results;
}
```

### **Success Criteria**

- [ ] All AI services use pinned model versions
- [ ] Model upgrade testing process documented
- [ ] Deprecation monitoring active
- [ ] No unexpected behavior changes after deployment

---

## 🎨 Sprint 2: Prompt Quality Improvements

### **Objective**

Improve prompt engineering to get better, more consistent outputs from AI models.

### **Current State**

Prompts are scattered across services with varying quality.

### **Target State**

Centralized, optimized prompts with versioning and A/B testing capability.

### **Implementation**

#### 2.1 Centralize All Prompts

**File**: `server/prompts/index.ts`

```typescript
/**
 * Centralized Prompt Library
 *
 * All AI prompts in one place for easy maintenance and A/B testing.
 */

export interface Prompt {
  id: string;
  version: string;
  template: string;
  examples?: string[];
  validationRules?: string[];
}

export const PROMPTS = {
  policyGeneration: {
    id: "policy-generation-v2",
    version: "2.0",
    template: `You are an expert compliance policy writer. Generate a professional compliance policy document.

Context:
- Organization: {{organizationName}}
- Industry: {{industry}}
- Framework: {{framework}}
- Policy Type: {{policyType}}

Requirements:
1. Use professional, formal language
2. Include all required sections
3. Be specific to the {{industry}} industry
4. Comply with {{framework}} requirements
5. Output ONLY valid JSON

Examples:
{
  "title": "Data Retention Policy",
  "sections": [
    {
      "heading": "1. Purpose",
      "content": "This policy establishes..."
    }
  ]
}

Generate the policy:`,
    examples: [
      // Few-shot learning examples
      "Example 1: GDPR data retention policy for fintech...",
      "Example 2: SOC2 access control policy for SaaS...",
    ],
    validationRules: [
      "Output must be valid JSON",
      "Must include sections array",
      "Each section must have heading and content",
    ],
  },

  gapAnalysis: {
    id: "gap-analysis-v1",
    version: "1.0",
    template: `Analyze compliance gaps for the organization.

Organization Profile:
- Industry: {{industry}}
- Size: {{companySize}}
- Current Frameworks: {{currentFrameworks}}
- Target Framework: {{targetFramework}}

Existing Controls:
{{existingControls}}

Task: Identify gaps between current state and {{targetFramework}} requirements.

Output Format (JSON):
{
  "gaps": [
    {
      "requirement": "Control ID",
      "description": "What's missing",
      "priority": "critical|high|medium|low",
      "effort": "low|medium|high"
    }
  ]
}

Analyze gaps:`,
  },
};

/**
 * Get prompt by ID with variable substitution
 */
export function getPrompt(
  promptId: keyof typeof PROMPTS,
  variables: Record<string, string>,
): string {
  const prompt = PROMPTS[promptId];
  let result = prompt.template;

  // Substitute variables
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`{{${key}}}`, "g"), value);
  }

  return result;
}
```

#### 2.2 Add Output Format Validation

**File**: `server/services/aiOutputValidator.ts`

```typescript
/**
 * AI Output Validator
 *
 * Validates AI outputs match expected format and quality standards.
 */

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  qualityScore: number;
}

export function validatePolicyOutput(output: string): ValidationResult {
  const errors = [];
  const warnings = [];
  let qualityScore = 100;

  try {
    const parsed = JSON.parse(output);

    // Required fields
    if (!parsed.title) {
      errors.push("Missing required field: title");
      qualityScore -= 20;
    }

    if (!parsed.sections || !Array.isArray(parsed.sections)) {
      errors.push("Missing or invalid sections array");
      qualityScore -= 30;
    }

    // Section validation
    if (parsed.sections) {
      for (const section of parsed.sections) {
        if (!section.heading) {
          errors.push("Section missing heading");
          qualityScore -= 10;
        }
        if (!section.content || section.content.length < 50) {
          warnings.push("Section content too short");
          qualityScore -= 5;
        }
      }
    }

    // Quality checks
    if (parsed.sections && parsed.sections.length < 3) {
      warnings.push("Policy has fewer than 3 sections");
      qualityScore -= 10;
    }
  } catch (error) {
    errors.push("Invalid JSON output");
    qualityScore = 0;
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    qualityScore: Math.max(0, qualityScore),
  };
}
```

### **Success Criteria**

- [ ] All prompts centralized in prompts directory
- [ ] Few-shot examples added to key prompts
- [ ] Output validation implemented for all AI features
- [ ] Prompt versioning system in place
- [ ] Quality scores improved by 20%+

---

## 🧪 Sprint 3: A/B Testing Framework

### **Objective**

Build infrastructure to A/B test prompts and model versions.

### **Implementation**

#### 3.1 A/B Test Configuration

**File**: `server/config/abTests.ts`

```typescript
export interface ABTest {
  id: string;
  feature: string;
  enabled: boolean;
  variants: Array<{
    id: string;
    weight: number; // 0-100
    config: any;
  }>;
  startDate: string;
  endDate?: string;
}

export const AB_TESTS: ABTest[] = [
  {
    id: "policy-prompt-v2-test",
    feature: "policyGeneration",
    enabled: true,
    variants: [
      {
        id: "control",
        weight: 50,
        config: {
          promptVersion: "1.0",
          modelVersion: "gpt-4-0613",
        },
      },
      {
        id: "improved-prompt",
        weight: 50,
        config: {
          promptVersion: "2.0",
          modelVersion: "gpt-4-0613",
        },
      },
    ],
    startDate: "2026-01-15",
    endDate: "2026-01-29",
  },
];
```

#### 3.2 Traffic Splitting Logic

**File**: `server/services/abTestService.ts`

```typescript
export class ABTestService {
  /**
   * Assign user to A/B test variant
   */
  getVariant(testId: string, userId: string): string {
    const test = AB_TESTS.find((t) => t.id === testId);

    if (!test || !test.enabled) {
      return "control";
    }

    // Consistent hashing for user assignment
    const hash = this.hashUserId(userId);
    const bucket = hash % 100;

    let cumulative = 0;
    for (const variant of test.variants) {
      cumulative += variant.weight;
      if (bucket < cumulative) {
        return variant.id;
      }
    }

    return "control";
  }

  private hashUserId(userId: string): number {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = (hash << 5) - hash + userId.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}
```

### **Success Criteria**

- [ ] A/B test framework functional
- [ ] At least 2 tests running in production
- [ ] Statistical significance calculator working
- [ ] Results dashboard created

---

## 📊 Sprint 4: Quality Metrics & Validation

### **Objective**

Monitor AI quality continuously and alert on degradation.

### **Implementation**

#### 4.1 Quality Metrics Definition

```typescript
export interface QualityMetrics {
  feature: string;
  timestamp: Date;
  metrics: {
    outputValidRate: number; // % of outputs passing validation
    averageQualityScore: number; // 0-100
    averageResponseTime: number; // ms
    tokenUsage: number;
    costPerRequest: number;
    userSatisfaction?: number; // from feedback
  };
}
```

#### 4.2 Quality Dashboard

Create dashboard showing:

- Quality score trends
- Error rates
- Response times
- Cost per feature
- A/B test results

### **Success Criteria**

- [ ] Quality metrics tracked for all AI features
- [ ] Dashboard showing real-time quality
- [ ] Alerts configured for quality drops >10%
- [ ] Monthly quality reports automated

---

## 🎯 Implementation Priority

### **Must Have (Sprint 1-2)**

1. Model version pinning
2. Deprecation monitoring
3. Centralized prompts
4. Output validation

### **Should Have (Sprint 3)**

5. A/B testing framework
6. Quality metrics tracking

### **Nice to Have (Sprint 4-5)**

7. Advanced analytics
8. Automated optimization
9. Custom model fine-tuning

---

## 📈 Success Metrics

**Quality Goals**:

- Output validation pass rate: >95%
- Average quality score: >85/100
- User satisfaction: >4.5/5

**Performance Goals**:

- Response time: <3s (p95)
- Cost per request: <$0.10
- Error rate: <1%

**Stability Goals**:

- Zero unexpected behavior changes
- Model upgrade process: <1 day
- Deprecation notice: 30 days minimum

---

## 🚀 Rollout Plan

### Phase 1: Development (Week 1-3)

- Implement Sprint 1 & 2
- Internal testing

### Phase 2: Staging (Week 4)

- Deploy to staging
- Run A/B tests
- Collect metrics

### Phase 3: Production (Week 5-6)

- Gradual rollout (10% → 50% → 100%)
- Monitor quality metrics
- Document learnings

---

## 📝 Documentation Deliverables

1. **Model Version Guide**: How to upgrade models safely
2. **Prompt Engineering Guide**: Best practices for writing prompts
3. **A/B Testing Runbook**: How to set up and analyze tests
4. **Quality Monitoring Guide**: How to interpret quality metrics

---

## ⚠️ Risks & Mitigations

| Risk                | Impact | Mitigation                      |
| ------------------- | ------ | ------------------------------- |
| Model deprecation   | High   | Monitoring + 30 day buffer      |
| Quality degradation | High   | Automated alerts + rollback     |
| A/B test errors     | Medium | Feature flags + gradual rollout |
| Cost overruns       | Medium | Budget alerts + usage caps      |

---

## 💰 Cost Estimation

**Development**: 4-6 weeks @ $150/hr = $24,000 - $36,000

**Ongoing Costs**:

- Monitoring: ~$100/month
- Additional AI usage during A/B tests: ~$500/month
- Engineering time for maintenance: 10 hrs/month

**ROI**:

- Reduced support tickets: -30% = ~$5,000/year saved
- Higher quality outputs: +20% user satisfaction
- Prevented downtime from model changes: Risk mitigation

---

## 🎉 Conclusion

AI Phase 2 will significantly improve the reliability, quality, and maintainability of all AI features. The investment in infrastructure will pay off through:

- Predictable, stable AI behavior
- Higher quality outputs
- Data-driven optimization
- Reduced operational overhead

**Recommendation**: Begin Sprint 1 (Model Version Pinning) immediately to prevent future deprecation issues.

---

**Plan Created**: January 9, 2026
**Next Review**: Before Sprint 1 kickoff
**Owner**: Engineering Team Lead
