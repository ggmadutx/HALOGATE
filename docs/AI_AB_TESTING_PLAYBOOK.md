# AI A/B Testing Playbook

**Version:** 1.0
**Last Updated:** January 6, 2026
**Owner:** Engineering Team

---

## Table of Contents

1. [Overview](#overview)
2. [When to Run A/B Tests](#when-to-run-ab-tests)
3. [Test Design](#test-design)
4. [Deployment Process](#deployment-process)
5. [Monitoring & Analysis](#monitoring--analysis)
6. [Decision Criteria](#decision-criteria)
7. [Promotion & Rollback](#promotion--rollback)
8. [Common Pitfalls](#common-pitfalls)
9. [Case Studies](#case-studies)

---

## Overview

A/B testing allows us to compare different AI prompt versions using real production traffic to make data-driven decisions about which prompts deliver better quality, cost-effectiveness, and user satisfaction.

### Key Principles

- **Start conservatively:** Begin with 80/20 or 90/10 traffic splits
- **Collect sufficient data:** Minimum 1,000 generations or 7 days
- **Focus on multiple metrics:** Not just one dimension
- **Document learnings:** Every test teaches us something

---

## When to Run A/B Tests

### Good Reasons to A/B Test ✅

1. **Major prompt changes** - Significant rewrites or new approaches
2. **Model upgrades** - Testing new model versions (e.g., gpt-4o-2024-08-06 → gpt-4o-2024-11-20)
3. **Cost optimization** - Testing lower-temperature or shorter prompts
4. **Quality improvements** - Addressing known issues from feedback
5. **New features** - Adding new capabilities or output formats

### Bad Reasons to A/B Test ❌

1. **Minor typo fixes** - Just fix and deploy
2. **Variable name changes** - No user impact
3. **Documentation updates** - Not user-facing
4. **Desperate measures** - A/B testing won't save a fundamentally flawed prompt

---

## Test Design

### Step 1: Define Hypothesis

**Template:**

```
We believe that [change description] will result in [expected improvement]
because [reasoning].

We will measure this by tracking [specific metrics].
```

**Example:**

```
We believe that requiring specific regulatory citations in policy suggestions
will result in -30% "too_generic" feedback and +0.5 rating improvement
because users consistently complain about generic outputs.

We will measure this by tracking overall ratings, "too_generic" issue frequency,
and positive feedback rate.
```

### Step 2: Choose Traffic Split

| Risk Level      | Traffic Split | When to Use                                                   |
| --------------- | ------------- | ------------------------------------------------------------- |
| **High Risk**   | 90/10         | First time testing a new approach, major architectural change |
| **Medium Risk** | 80/20         | Standard improvement, tested approach                         |
| **Low Risk**    | 70/30         | Minor tweaks, high confidence in improvement                  |

**Rule of Thumb:** When in doubt, start with 80/20.

### Step 3: Set Success Criteria

Define clear thresholds for "success" before starting:

| Metric                 | Weight | Threshold for Success                             |
| ---------------------- | ------ | ------------------------------------------------- |
| Average Rating         | 40%    | +0.3 improvement (or maintain if cost optimizing) |
| Cost per Generation    | 30%    | Within ±10% (or -20% if cost-focused)             |
| Latency                | 20%    | Within ±20% (or -30% if speed-focused)            |
| Positive Feedback Rate | 10%    | +10 percentage points                             |

**Example Success Criteria:**

- Primary: Average rating increases from 3.2 to 3.5+ (+0.3)
- Secondary: "too_generic" issues decrease by 30%
- Constraint: Cost increase < 10%
- Constraint: Latency increase < 20%

### Step 4: Calculate Minimum Sample Size

**Formula:**

```
Minimum generations = 1,000 per version
OR
Minimum time = 7 days
Whichever comes first
```

**Rationale:**

- 1,000 generations provides ~95% confidence for detecting 0.3 rating differences
- 7 days captures weekly usage patterns

---

## Deployment Process

### Phase 1: Pre-Deployment Checklist

- [ ] Hypothesis documented with expected outcomes
- [ ] Success criteria defined with specific thresholds
- [ ] Traffic split determined (80/20, 90/10, etc.)
- [ ] Monitoring queries prepared (use `aiABTestQueries.sql`)
- [ ] Rollback plan documented
- [ ] Team notified of upcoming test

### Phase 2: Create New Template Version

```sql
-- Create new template version
INSERT INTO ai_prompt_templates (
  template_name,
  version,
  version_hash,
  system_prompt,
  user_prompt_template,
  temperature,
  max_tokens,
  model_name,
  description,
  change_notes,
  previous_version,
  status,
  traffic_percentage,
  author,
  created_at,
  updated_at
) VALUES (
  'policy_suggestion',
  '1.1.0',
  '<calculated_hash>',
  '<improved_system_prompt>',
  '<improved_user_prompt>',
  0.7,
  1500,
  'gpt-4o-2024-08-06',
  'Enhanced with specific citations',
  'v1.1.0: Added requirements for specific regulatory citations...',
  '1.0.0',
  'draft',
  0,
  '<your_user_id>',
  NOW(),
  NOW()
);
```

### Phase 3: Activate A/B Test

```sql
-- Step 1: Reduce v1.0.0 to 80% traffic
UPDATE ai_prompt_templates
SET traffic_percentage = 80
WHERE template_name = 'policy_suggestion'
  AND version = '1.0.0';

-- Step 2: Activate v1.1.0 with 20% traffic
UPDATE ai_prompt_templates
SET
  status = 'testing',
  traffic_percentage = 20,
  test_start_date = NOW()
WHERE template_name = 'policy_suggestion'
  AND version = '1.1.0';

-- Verify traffic allocation
SELECT
  template_name,
  version,
  status,
  traffic_percentage
FROM ai_prompt_templates
WHERE template_name = 'policy_suggestion'
  AND status IN ('active', 'testing')
ORDER BY version;
```

### Phase 4: Verify Deployment

```bash
# Test that both versions are being selected
curl -X POST http://localhost:5000/api/ai/test-template-selection \
  -H "Content-Type: application/json" \
  -d '{"templateName": "policy_suggestion", "iterations": 100}'

# Expected output: ~80 selections of v1.0.0, ~20 selections of v1.1.0
```

---

## Monitoring & Analysis

### Daily Monitoring (First 3 Days)

Run these checks daily:

**1. Generation Volume Check**

```sql
SELECT template_version, COUNT(*) as daily_count
FROM ai_generation_history
WHERE template_name = 'policy_suggestion'
  AND created_at >= CURRENT_DATE
GROUP BY template_version;
```

**Expected:** Roughly 80/20 split based on traffic allocation

**2. Error Rate Check**

```sql
SELECT template_version, COUNT(*) FILTER (WHERE error_message IS NOT NULL) * 100.0 / COUNT(*) as error_rate
FROM ai_generation_history
WHERE template_name = 'policy_suggestion'
  AND created_at >= CURRENT_DATE
GROUP BY template_version;
```

**Alert Threshold:** Error rate > 5% → Investigate immediately

**3. Cost Spike Check**

```sql
SELECT template_version, AVG(cost_usd) as avg_cost
FROM ai_generation_history
WHERE template_name = 'policy_suggestion'
  AND created_at >= CURRENT_DATE
GROUP BY template_version;
```

**Alert Threshold:** Cost increase > 50% → Investigate immediately

### Weekly Analysis (After 7 Days)

Use the comprehensive queries from `aiABTestQueries.sql`:

**Query #4: Head-to-Head Comparison**

```sql
-- Run the detailed A/B comparison query
-- (See aiABTestQueries.sql query #4)
```

**Key Metrics to Review:**

- Sample size (both versions > 1,000?)
- Average rating (improvement > 0.3?)
- Cost delta (within ±10%?)
- Latency delta (within ±20%?)
- Issue frequency ("too_generic", "missing_details")

### Ongoing Monitoring (During Test Period)

**Daily Dashboard Check:**

- Visit `/admin/ai-monitoring`
- Check A/B test section
- Look for red flags:
  - Sudden drop in ratings
  - Cost spikes
  - Latency increases
  - Error rate increases

---

## Decision Criteria

### When to Promote Winner (v1.1.0 Wins) ✅

All of the following must be true:

1. ✅ Minimum data collected: >1,000 generations AND >7 days
2. ✅ Rating improvement: +0.3 or higher
3. ✅ Cost within bounds: <10% increase (unless expected)
4. ✅ Latency acceptable: <20% increase
5. ✅ Issue reduction: Target issues decreased by >20%
6. ✅ No critical bugs or user complaints

**Action: Promote v1.1.0 to 100% traffic**

### When to Revert (v1.0.0 Wins or No Clear Winner) ❌

Any of the following are true:

1. ❌ No significant improvement: Rating change < 0.2
2. ❌ Unacceptable cost increase: >20% increase
3. ❌ Performance degradation: >30% latency increase
4. ❌ Quality regression: New issues or increased errors
5. ❌ User complaints: Negative feedback from key users

**Action: Revert to v1.0.0, iterate on v1.1.0**

### When to Continue Testing (Inconclusive) ⏸️

1. ⏸️ Insufficient data: <1,000 generations
2. ⏸️ Too early: <7 days
3. ⏸️ Mixed results: Some metrics better, others worse
4. ⏸️ Statistical noise: Differences too small to be meaningful

**Action: Continue for another 3-7 days**

---

## Promotion & Rollback

### Promote Winner to 100%

```sql
-- Step 1: Promote v1.1.0 to active with 100% traffic
UPDATE ai_prompt_templates
SET
  status = 'active',
  traffic_percentage = 100,
  activated_at = NOW()
WHERE template_name = 'policy_suggestion'
  AND version = '1.1.0';

-- Step 2: Deprecate v1.0.0
UPDATE ai_prompt_templates
SET
  status = 'deprecated',
  traffic_percentage = 0,
  deprecated_at = NOW()
WHERE template_name = 'policy_suggestion'
  AND version = '1.0.0';

-- Step 3: Document decision
UPDATE ai_prompt_templates
SET change_notes = change_notes || E'\n\nA/B Test Results (7 days, 4500 generations):\n' ||
    '- Rating: 3.2 → 3.8 (+0.6)\n' ||
    '- Cost: $0.015 → $0.016 (+6.7%)\n' ||
    '- "too_generic" issues: -35%\n' ||
    '- Decision: Promoted to 100% traffic'
WHERE template_name = 'policy_suggestion'
  AND version = '1.1.0';
```

### Rollback to Previous Version

```sql
-- Step 1: Revert v1.1.0 to draft
UPDATE ai_prompt_templates
SET
  status = 'draft',
  traffic_percentage = 0,
  test_end_date = NOW()
WHERE template_name = 'policy_suggestion'
  AND version = '1.1.0';

-- Step 2: Restore v1.0.0 to 100%
UPDATE ai_prompt_templates
SET
  status = 'active',
  traffic_percentage = 100
WHERE template_name = 'policy_suggestion'
  AND version = '1.0.0';

-- Step 3: Document why it failed
UPDATE ai_prompt_templates
SET change_notes = change_notes || E'\n\nA/B Test Results (7 days):\n' ||
    '- No significant rating improvement (3.2 → 3.25)\n' ||
    '- Cost increased 15% (exceeded threshold)\n' ||
    '- Decision: Reverted to v1.0.0, will iterate'
WHERE template_name = 'policy_suggestion'
  AND version = '1.1.0';
```

### Emergency Rollback (Critical Issue)

```sql
-- Immediate rollback in case of critical bug
BEGIN;

UPDATE ai_prompt_templates SET status = 'draft', traffic_percentage = 0
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';

UPDATE ai_prompt_templates SET status = 'active', traffic_percentage = 100
WHERE template_name = 'policy_suggestion' AND version = '1.0.0';

COMMIT;

-- Alert team
SELECT pg_notify('ai_alert', 'Emergency rollback: policy_suggestion v1.1.0 → v1.0.0');
```

---

## Common Pitfalls

### 1. **Testing Too Many Changes at Once** ❌

**Problem:** Changed both the prompt AND the model version → can't isolate which caused improvement/regression

**Solution:** Test one variable at a time

- Test 1: New prompt with same model
- Test 2: New model with proven prompt

### 2. **Stopping Test Too Early** ❌

**Problem:** Declared winner after 2 days with only 200 generations

**Solution:** Always meet minimums: 1,000 generations AND 7 days

### 3. **Ignoring Statistical Significance** ❌

**Problem:** Declared 3.2 → 3.22 a "win" (difference too small)

**Solution:** Require minimum +0.3 improvement for rating-based decisions

### 4. **Optimizing for Wrong Metric** ❌

**Problem:** Reduced cost by 50% but ratings dropped from 4.0 → 2.5

**Solution:** Use weighted scoring (40% rating, 30% cost, 20% latency, 10% positive feedback)

### 5. **Not Documenting Learnings** ❌

**Problem:** Repeated same failed test 3 months later

**Solution:** Always document why a test succeeded or failed in `change_notes`

### 6. **Testing During Holidays** ❌

**Problem:** User behavior different during holidays/weekends

**Solution:** Schedule tests during typical business periods

### 7. **No Rollback Plan** ❌

**Problem:** New version has critical bug, scrambling to fix

**Solution:** Document rollback SQL before starting test

---

## Case Studies

### Case Study 1: Policy Suggestion v1.1.0 (Successful Test)

**Hypothesis:** Adding specific citation requirements will reduce "too_generic" feedback

**Setup:**

- Traffic: 80% v1.0.0, 20% v1.1.0
- Duration: 10 days
- Generations: v1.0.0 (4,200), v1.1.0 (1,100)

**Results:**
| Metric | v1.0.0 | v1.1.0 | Change |
|--------|---------|---------|--------|
| Avg Rating | 3.2 | 3.8 | +0.6 ✅ |
| Cost | $0.015 | $0.016 | +6.7% ✅ |
| Latency | 2,500ms | 2,650ms | +6% ✅ |
| "Too Generic" | 45% | 15% | -67% ✅ |

**Decision:** Promoted v1.1.0 to 100% traffic

**Learning:** Users strongly prefer specific citations, even if slightly more expensive

### Case Study 2: Control Assessment Temperature Test (Failed Test)

**Hypothesis:** Lowering temperature from 0.3 → 0.1 will improve consistency

**Setup:**

- Traffic: 80% v1.0.0 (temp=0.3), 20% v1.1.0 (temp=0.1)
- Duration: 7 days
- Generations: v1.0.0 (3,800), v1.1.0 (950)

**Results:**
| Metric | v1.0.0 | v1.1.0 | Change |
|--------|---------|---------|--------|
| Avg Rating | 3.5 | 3.3 | -0.2 ❌ |
| Cost | $0.012 | $0.011 | -8% ✅ |
| Latency | 1,800ms | 1,750ms | -2.8% ✅ |
| "Repetitive" Issues | 5% | 22% | +17pp ❌ |

**Decision:** Reverted to v1.0.0

**Learning:** Very low temperature makes outputs too rigid and repetitive for assessment tasks

### Case Study 3: Model Upgrade Test (Inconclusive)

**Hypothesis:** gpt-4o-2024-11-20 will perform better than gpt-4o-2024-08-06

**Setup:**

- Traffic: 80% old model, 20% new model
- Duration: 7 days
- Generations: Old (4,100), New (1,050)

**Results:**
| Metric | Old Model | New Model | Change |
|--------|-----------|-----------|--------|
| Avg Rating | 3.6 | 3.65 | +0.05 ~ |
| Cost | $0.015 | $0.015 | 0% ✅ |
| Latency | 2,200ms | 2,100ms | -4.5% ✅ |

**Decision:** Continued testing for 7 more days

**Reason:** Improvement too small to declare winner, need more data

**Final Outcome:** After 14 days (3,000 generations each), rating difference was +0.15, promoted new model

**Learning:** Model upgrades may show subtle improvements that require longer testing periods

---

## Quick Reference

### Pre-Test Checklist

- [ ] Hypothesis documented
- [ ] Success criteria defined
- [ ] Traffic split chosen
- [ ] Rollback plan ready
- [ ] Team notified

### During Test Checklist

- [ ] Daily error rate check
- [ ] Daily cost check
- [ ] Weekly metrics review
- [ ] Document any anomalies

### Post-Test Checklist

- [ ] Minimum data collected (1,000+ gens, 7+ days)
- [ ] Success criteria met
- [ ] Winner determined using weighted scoring
- [ ] Decision documented in `change_notes`
- [ ] Team notified of outcome

---

## Resources

- **Monitoring Queries:** `server/monitoring/aiABTestQueries.sql`
- **Dashboard:** `/admin/ai-monitoring`
- **Template Service:** `server/services/aiTemplateService.ts`
- **Feedback API:** `POST /api/ai-feedback`

---

## Appendix: Statistical Formulas

### Weighted Score Calculation

```
Score = (rating/5 × 40%) + (cost_efficiency × 30%) + (latency_efficiency × 20%) + (positive_rate/100 × 10%)

Where:
- cost_efficiency = 1 - (this_cost / max_cost)
- latency_efficiency = 1 - (this_latency / max_latency)
```

### Minimum Sample Size (Simplified)

```
n = (Z × σ / E)²

Where:
- Z = 1.96 (95% confidence)
- σ = 1.5 (standard deviation for 1-5 ratings)
- E = 0.3 (minimum detectable effect)

n ≈ 96 per group (round up to 100)

For 95% confidence: use 1,000 per group for safety margin
```

---

**Last Updated:** January 6, 2026
**Version:** 1.0
**Maintained By:** Engineering Team
