# AI Quality Monitoring Runbook

**Purpose:** Operational guide for monitoring, alerting, and responding to AI template quality issues
**Audience:** DevOps, SRE, AI Quality Team, On-Call Engineers
**Last Updated:** January 6, 2026

---

## Table of Contents

1. [Overview](#overview)
2. [Key Metrics & Thresholds](#key-metrics--thresholds)
3. [Alert Definitions](#alert-definitions)
4. [Monitoring Dashboard](#monitoring-dashboard)
5. [Incident Response Procedures](#incident-response-procedures)
6. [Troubleshooting Guide](#troubleshooting-guide)
7. [Daily Operations](#daily-operations)
8. [Weekly Review](#weekly-review)
9. [Escalation Procedures](#escalation-procedures)

---

## Overview

### Monitoring Philosophy

**Proactive, Not Reactive:** Detect quality degradation before users complain

**Key Principles:**

1. **Automated Detection**: Quality monitoring service runs daily
2. **Threshold-Based Alerts**: Clear, actionable alerts with severity levels
3. **Fast Response**: Critical alerts require <1 hour response time
4. **Data-Driven Decisions**: Base all actions on metrics, not hunches
5. **Continuous Improvement**: Weekly reviews identify trends

### Monitoring Stack

```
┌─────────────────────────────────────────────────────────┐
│  Data Sources                                            │
├─────────────────────────────────────────────────────────┤
│  • ai_generation_history (every AI call)                │
│  • ai_content_feedback (user ratings)                   │
│  • ai_prompt_templates (template metadata)              │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│  Quality Monitoring Service                              │
├─────────────────────────────────────────────────────────┤
│  • AiQualityMonitor class                               │
│  • Runs daily via cron (2am UTC)                        │
│  • Checks 7 alert conditions                            │
│  • Generates alerts with severity & recommendations     │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│  Alert Destinations                                      │
├─────────────────────────────────────────────────────────┤
│  • Slack: #ai-quality-alerts                            │
│  • Email: ai-quality-oncall@company.com                 │
│  • PagerDuty: Critical/High alerts only                 │
│  • Dashboard: Real-time metrics                         │
└─────────────────────────────────────────────────────────┘
```

---

## Key Metrics & Thresholds

### Primary Metrics

| Metric                     | Target        | Warning Threshold | Critical Threshold | Impact                      |
| -------------------------- | ------------- | ----------------- | ------------------ | --------------------------- |
| **Average Rating**         | ≥4.0          | <3.8              | <3.5               | User satisfaction, adoption |
| **Negative Feedback Rate** | <20%          | 20-30%            | >30%               | Trust, retention            |
| **Too Generic Rate**       | <20%          | 20-30%            | >30%               | Output quality, usability   |
| **Cache Hit Rate**         | ≥40%          | 30-40%            | <30%               | Cost efficiency             |
| **Average Cost**           | Baseline ±10% | +10-20%           | >+20%              | Operating costs             |
| **Average Latency**        | <3000ms       | 3000-4000ms       | >4000ms            | User experience             |

### Secondary Metrics

| Metric                     | Target                | Purpose             |
| -------------------------- | --------------------- | ------------------- |
| **Generation Volume**      | 1000+/day             | Traffic health      |
| **Error Rate**             | <2%                   | System reliability  |
| **Feedback Volume**        | 15-25% of generations | User engagement     |
| **Missing Details Rate**   | <15%                  | Output completeness |
| **Positive Feedback Rate** | >60%                  | Quality indicator   |

### Threshold Rationale

**Average Rating <3.5 (Critical):**

- Users unlikely to continue using AI features
- Strong predictor of churn
- Indicates fundamental quality issue

**Negative Feedback >30% (Critical):**

- More users dislike than like outputs
- Requires immediate investigation
- May indicate broken prompt or model issue

**Too Generic >30% (High):**

- Common complaint, reduces usability
- Addressable via prompt improvements
- Not immediately critical but impacts adoption

**Cache Hit Rate <30% (Medium):**

- Indicates inefficient caching
- Increases costs significantly
- May be due to prompt changes or variable diversity

**Cost Increase >20% (Medium):**

- Unexpected cost escalation
- May be due to longer prompts, higher temperature
- Requires cost-benefit analysis

**Latency >4000ms (Medium):**

- Impacts user experience
- May indicate API issues or inefficient prompts
- Users may abandon if too slow

---

## Alert Definitions

### Critical Alerts (PagerDuty + Slack + Email)

#### ALERT-001: Average Rating Critically Low

**Trigger:** Average rating <3.5 for any template over 7 days with ≥100 generations

**Example:**

```
🔴 CRITICAL: policy_suggestion v1.2.0 Rating Dropped to 3.2

Template: policy_suggestion v1.2.0
Rating: 3.2 (threshold: 3.5)
Sample Size: 482 generations
Period: Last 7 days

Top Issues:
- too_generic: 45% (threshold: 30%)
- missing_details: 38%
- inaccurate_citations: 22%

Recommendation: Review recent feedback for common issues. Consider reverting
to v1.1.0 or implementing prompt improvements immediately.

Dashboard: https://app.company.com/ai-monitoring/policy_suggestion
Runbook: https://docs.company.com/ai-quality-monitoring#alert-001
```

**Response Time:** <1 hour
**Owner:** On-call AI Quality Engineer

#### ALERT-002: Negative Feedback Rate Critical

**Trigger:** Negative feedback (rating ≤2) >30% over 7 days with ≥100 generations

**Example:**

```
🔴 CRITICAL: control_assessment v1.0.0 Negative Feedback at 35%

Template: control_assessment v1.0.0
Negative Rate: 35% (threshold: 30%)
Sample Size: 328 generations
Period: Last 7 days

Common Complaints:
- "AI is too confident for weak evidence"
- "Confidence scores don't match reality"
- "Missing critical gaps in assessment"

Recommendation: Analyze negative feedback for patterns. Consider A/B testing
a more conservative scoring approach.

Dashboard: https://app.company.com/ai-monitoring/control_assessment
Runbook: https://docs.company.com/ai-quality-monitoring#alert-002
```

**Response Time:** <1 hour
**Owner:** On-call AI Quality Engineer

### High Alerts (Slack + Email)

#### ALERT-003: Too Generic Content High

**Trigger:** "too_generic" issues >30% over 7 days with ≥100 generations

**Example:**

```
🟠 HIGH: policy_suggestion v1.0.0 Too Generic at 38%

Template: policy_suggestion v1.0.0
Too Generic Rate: 38% (threshold: 30%)
Sample Size: 612 generations
Period: Last 7 days

Common Generic Phrases Detected:
- "as required by law" (found in 42% of outputs)
- "regularly reviewed" (38%)
- "appropriate measures" (35%)

Recommendation: Enhance prompt with requirements for specific citations,
concrete timelines, and named tools. See v1.1.0 for reference.

Dashboard: https://app.company.com/ai-monitoring/policy_suggestion
Runbook: https://docs.company.com/ai-quality-monitoring#alert-003
```

**Response Time:** <4 hours
**Owner:** AI Quality Team

### Medium Alerts (Slack Only)

#### ALERT-004: Cache Hit Rate Low

**Trigger:** Cache hit rate <40% over 7 days

**Example:**

```
🟡 MEDIUM: control_implementation_guidance Cache Hit Rate at 32%

Template: control_implementation_guidance v1.1.0
Cache Hit Rate: 32% (threshold: 40%)
Cost Impact: +$127 over 7 days (21% increase)
Period: Last 7 days

Recommendation: Review recent prompt changes that may have affected caching.
Consider adjusting variable usage or cache TTL.

Dashboard: https://app.company.com/ai-monitoring/control_implementation_guidance
Runbook: https://docs.company.com/ai-quality-monitoring#alert-004
```

**Response Time:** <1 business day
**Owner:** AI Quality Team

#### ALERT-005: Cost Increase Significant

**Trigger:** Average cost increased >20% compared to previous 7-day period

**Example:**

```
🟡 MEDIUM: policy_suggestion Cost Increased 24%

Template: policy_suggestion v1.2.0
Cost: $0.0068 → $0.0084 (+24%)
Previous Period: $0.0068 (days -14 to -7)
Current Period: $0.0084 (days -7 to 0)
Total Impact: +$89/week

Possible Causes:
- maxTokens increased from 1500 to 1800
- Temperature increased from 0.6 to 0.7
- Longer system prompt (added 200 words)

Recommendation: If rating improved significantly, cost increase may be
acceptable. Otherwise, review prompt length and temperature settings.

Dashboard: https://app.company.com/ai-monitoring/policy_suggestion
Runbook: https://docs.company.com/ai-quality-monitoring#alert-005
```

**Response Time:** <1 business day
**Owner:** AI Quality Team

#### ALERT-006: Latency Increase Significant

**Trigger:** Average latency increased >50% compared to previous 7-day period

**Example:**

```
🟡 MEDIUM: compliance_narrative Latency Increased 65%

Template: compliance_narrative v1.0.0
Latency: 2100ms → 3500ms (+65%)
Previous Period: 2100ms (days -14 to -7)
Current Period: 3500ms (days -7 to 0)

Possible Causes:
- OpenAI API performance degradation
- Increased prompt length
- maxTokens increased

Recommendation: Check OpenAI API status. If issue persists, consider
reducing max_tokens or optimizing prompt length.

Dashboard: https://app.company.com/ai-monitoring/compliance_narrative
Runbook: https://docs.company.com/ai-quality-monitoring#alert-006
```

**Response Time:** <1 business day
**Owner:** DevOps Team

### Low Alerts (Dashboard Only)

#### ALERT-007: Declining Trend

**Trigger:** Quality metrics show declining trend over past 7 days

**Example:**

```
ℹ️ LOW: control_guidance Showing Declining Trend

Template: control_guidance v1.1.0
Trend: Declining
Rating Change: 4.2 → 3.9 (-0.3 over 7 days)

Recommendation: Investigate recent changes. Review daily metrics to identify
when decline started.

Dashboard: https://app.company.com/ai-monitoring/control_guidance
Runbook: https://docs.company.com/ai-quality-monitoring#alert-007
```

**Response Time:** <3 business days
**Owner:** AI Quality Team

---

## Monitoring Dashboard

### Dashboard URL

**Production:** `https://app.company.com/admin/ai-monitoring`

**Access:** Requires `admin` or `compliance_officer` role

### Dashboard Sections

#### 1. Overview Panel

```
┌────────────────────────────────────────────────────────┐
│ AI Quality Monitoring - Last 7 Days                    │
├────────────────────────────────────────────────────────┤
│                                                         │
│  Total Generations: 12,483      Active Templates: 7    │
│  Avg Rating: 3.8 ⚠️             Cache Hit Rate: 52%   │
│  Feedback Volume: 2,187 (18%)   Total Cost: $524.31    │
│  Active Alerts: 3               Avg Latency: 2,800ms   │
│                                                         │
│  🔴 Critical: 1    🟠 High: 1    🟡 Medium: 1          │
│                                                         │
└────────────────────────────────────────────────────────┘
```

#### 2. Template-Level Metrics

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Template Performance Summary                                              │
├──────────────────────────────────────────────────────────────────────────┤
│ Template                    Ver    Gens   Rating  Issues  Cache  Cost    │
├──────────────────────────────────────────────────────────────────────────┤
│ policy_suggestion          1.2.0  3,421   3.2⚠️  38%⚠️  45%    $0.0084  │
│ control_implementation     1.1.0  2,187   4.1✓   12%✓   88%✓  $0.0062✓ │
│ control_assessment         1.1.0  1,923   3.9✓   18%✓   35%⚠️  $0.0071  │
│ compliance_narrative       1.0.0  1,512   4.2✓    8%✓   62%✓  $0.0089  │
│ risk_analysis              1.0.0  1,234   3.7✓   22%✓   41%✓  $0.0055✓ │
│ policy_autofill            1.0.0    892   4.0✓   15%✓   71%✓  $0.0048✓ │
│ control_gap_analysis       1.0.0    314   3.8✓   19%✓   38%⚠️  $0.0067  │
└──────────────────────────────────────────────────────────────────────────┘

Legend: ⚠️ = Warning/Critical threshold exceeded | ✓ = Within targets
```

#### 3. Active Alerts Panel

```
┌────────────────────────────────────────────────────────────────────────┐
│ Active Alerts                                                           │
├────────────────────────────────────────────────────────────────────────┤
│ 🔴 CRITICAL | policy_suggestion v1.2.0 | Rating 3.2 (target: 3.5)    │
│             Created: 2h ago | Owner: @alice                            │
│             Action: Investigating user feedback patterns               │
│                                                                         │
│ 🟠 HIGH     | policy_suggestion v1.2.0 | Too Generic 38% (max: 30%)  │
│             Created: 2h ago | Owner: @alice                            │
│             Action: Reviewing prompt for generic phrase elimination    │
│                                                                         │
│ 🟡 MEDIUM   | control_assessment v1.1.0 | Cache 35% (target: 40%)    │
│             Created: 1d ago | Owner: @bob                              │
│             Action: Analyzing variable diversity                       │
└────────────────────────────────────────────────────────────────────────┘
```

#### 4. Trend Charts

- **Rating Over Time** (line chart, 30 days)
- **Generation Volume** (bar chart, daily)
- **Cost Trend** (line chart with cost/generation)
- **Issue Frequency** (stacked bar chart by issue type)
- **Latency Distribution** (histogram)

### Real-Time Queries

Access via SQL panel in dashboard:

```sql
-- Current quality status
SELECT
  template_name,
  version,
  COUNT(*) as gens_today,
  AVG(f.overall_rating) as rating_today,
  COUNT(*) FILTER (WHERE f.issues_found @> ARRAY['too_generic']) as generic_count
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.created_at >= CURRENT_DATE
GROUP BY template_name, version
ORDER BY gens_today DESC;
```

---

## Incident Response Procedures

### Response Time SLAs

| Severity | Response Time   | Resolution Target | Escalation    |
| -------- | --------------- | ----------------- | ------------- |
| Critical | 1 hour          | 4 hours           | After 2 hours |
| High     | 4 hours         | 24 hours          | After 8 hours |
| Medium   | 1 business day  | 3 business days   | After 3 days  |
| Low      | 3 business days | 1 week            | N/A           |

### Critical Alert Response (ALERT-001, ALERT-002)

**Step 1: Acknowledge (within 15 minutes)**

```bash
# In Slack #ai-quality-alerts
/acknowledge ALERT-001-20260106-001 @your-name

# Or via API
curl -X POST https://api.company.com/alerts/acknowledge \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"alertId": "ALERT-001-20260106-001", "owner": "@alice"}'
```

**Step 2: Assess Severity (within 30 minutes)**

Check:

- [ ] How many users affected? (check generation volume)
- [ ] Is this a new issue or existing trend?
- [ ] Is there an ongoing A/B test that might explain it?
- [ ] Are error rates elevated?

```sql
-- Quick assessment query
SELECT
  DATE(g.created_at) as date,
  COUNT(*) as gens,
  AVG(f.overall_rating) as rating,
  COUNT(*) FILTER (WHERE f.overall_rating <= 2) * 100.0 / COUNT(*) as neg_rate
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.template_name = 'policy_suggestion'
  AND g.template_version = '1.2.0'
  AND g.created_at >= NOW() - INTERVAL '14 days'
GROUP BY DATE(g.created_at)
ORDER BY date DESC;
```

**Step 3: Immediate Action (within 1 hour)**

**If rating/feedback suddenly dropped:**

1. Check for recent deployments in last 24 hours
2. Review sample outputs from past 24 hours
3. Compare to previous version outputs
4. Decision: Rollback or investigate further?

**Rollback decision tree:**

```
Is rating <3.0 AND dropped >0.5 in <48 hours?
  YES → ROLLBACK IMMEDIATELY
  NO → Continue investigation

Are >50% of users giving negative feedback?
  YES → ROLLBACK IMMEDIATELY
  NO → Continue investigation

Did a new version just deploy?
  YES → Likely caused by new version, ROLLBACK
  NO → Investigate other causes
```

**Rollback procedure:**

```sql
-- Reduce new version traffic to 0%
UPDATE ai_prompt_templates
SET traffic_percentage = 0, status = 'draft'
WHERE template_name = 'policy_suggestion'
  AND version = '1.2.0';

-- Restore previous version to 100%
UPDATE ai_prompt_templates
SET traffic_percentage = 100, status = 'active'
WHERE template_name = 'policy_suggestion'
  AND version = '1.1.0';

-- Verify change
SELECT template_name, version, status, traffic_percentage
FROM ai_prompt_templates
WHERE template_name = 'policy_suggestion'
  AND status IN ('active', 'testing')
ORDER BY traffic_percentage DESC;
```

**Step 4: Root Cause Analysis (within 4 hours)**

Investigate:

1. **Sample bad outputs**: Read 10-20 low-rated generations
2. **Common feedback**: Group issues by category
3. **Compare versions**: What changed between working and broken?
4. **External factors**: OpenAI API issues? Database problems?

```sql
-- Get sample bad outputs
SELECT
  g.id,
  g.template_version,
  g.input_variables,
  LEFT(g.output_sample, 200) as output_preview,
  f.overall_rating,
  f.issues_found,
  f.user_comment
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.template_name = 'policy_suggestion'
  AND g.template_version = '1.2.0'
  AND f.overall_rating <= 2
  AND g.created_at >= NOW() - INTERVAL '7 days'
ORDER BY g.created_at DESC
LIMIT 20;
```

**Step 5: Communicate**

Post to #ai-quality-alerts:

```
🔴 ALERT-001-20260106-001 UPDATE

Status: Investigating
Owner: @alice
Action Taken: Rolled back policy_suggestion to v1.1.0

Root Cause (Preliminary): v1.2.0 prompt changes caused AI to generate
overly verbose policies with less specific citations than v1.1.0

Next Steps:
1. Complete RCA by 6pm UTC
2. Revise v1.2.0 prompt
3. Re-test in staging before re-deploying

Impact: ~482 users received lower quality policy suggestions over 48 hours.
Previous version restored, quality should return to normal.

ETA to Resolution: 6pm UTC (4h)
```

**Step 6: Document & Follow Up**

Create incident report:

```markdown
## Incident Report: ALERT-001-20260106-001

**Date:** 2026-01-06
**Duration:** 48 hours
**Severity:** Critical
**Impact:** 482 users, rating dropped from 3.9 to 3.2

### Timeline

- 2026-01-04 10:00 UTC: Deployed policy_suggestion v1.2.0 at 20% traffic
- 2026-01-05 08:00 UTC: Increased to 50% traffic
- 2026-01-06 02:00 UTC: Alert triggered (rating 3.2)
- 2026-01-06 03:00 UTC: Rollback to v1.1.0 completed
- 2026-01-06 08:00 UTC: Rating recovering (3.6)

### Root Cause

v1.2.0 added requirement for "industry-specific best practices" which
caused outputs to become overly verbose (avg 1,800 tokens vs 1,200)
and paradoxically LESS specific in regulatory citations.

### Resolution

Rolled back to v1.1.0. Will revise v1.2.0 to:

- Remove "industry-specific" requirement
- Add explicit citation format examples
- Test with 10 representative inputs before re-deploying

### Prevention

- Add automated check for output length (alert if >+30%)
- Add automated check for citation patterns
- Extend A/B test minimum duration from 7 days to 10 days

### Lessons Learned

- More instructions != better quality
- Test with diverse inputs, not just happy path
- Monitor first 24h after traffic increase closely
```

---

## Troubleshooting Guide

### Issue: Rating Suddenly Dropped

**Symptoms:** Average rating decreased >0.3 in <48 hours

**Diagnostic Steps:**

1. Check recent deployments (new template versions?)
2. Check OpenAI API status: https://status.openai.com
3. Compare sample outputs before/after drop
4. Review user feedback comments

**Common Causes:**

- New template version with quality issues
- OpenAI model behavior change (if using unversioned model)
- Prompt cache poisoning (rare)
- Database corruption (very rare)

**Solutions:**

- **If new version:** Rollback traffic to previous version
- **If API issue:** Wait for OpenAI resolution, monitor status
- **If cache issue:** Clear cache for affected template
- **If unknown:** Escalate to AI quality lead

### Issue: Too Many Generic Outputs

**Symptoms:** "too_generic" feedback >30%

**Diagnostic Steps:**

1. Sample 10 recent outputs, check for generic phrases
2. Review prompt for explicit "AVOID" instructions
3. Check temperature (should be 0.6 or lower)
4. Verify few-shot examples are specific

**Common Generic Phrases:**

- "as required by law"
- "appropriate measures"
- "regularly reviewed"
- "management should ensure"
- "best practices"

**Solutions:**

- Add explicit "AVOID" section forbidding these phrases
- Provide specific examples in prompt
- Lower temperature from 0.7 to 0.5
- Add few-shot examples showing specific vs generic
- Increase maxTokens if truncating specifics

### Issue: Confidence Overestimation

**Symptoms:** AI rates controls 85% confident, experts rate 50%

**Diagnostic Steps:**

1. Sample 10 high-confidence outputs
2. Check if evidence truly justifies confidence
3. Review confidence scoring guidelines in prompt
4. Compare to expert annotations

**Solutions:**

- Add conservative scoring instructions
- Provide tier-by-tier examples
- Emphasize consequences of overconfidence
- Lower temperature to 0.3
- Add explicit "When in doubt, score lower" instruction

### Issue: Cache Hit Rate Dropped

**Symptoms:** Cache hit rate <40% (was >50%)

**Diagnostic Steps:**

1. Check recent prompt changes (different prompts = cache miss)
2. Check variable diversity (unique variables = cache miss)
3. Check cache TTL settings
4. Review cache size/eviction policy

**Common Causes:**

- Prompt template updated (different version hash)
- Variables more diverse than before
- Cache TTL too short
- Cache storage full (evicting entries)

**Solutions:**

- If prompt changed: Expected, monitor and adjust if needed
- If variables diverse: Consider normalizing variables
- If TTL issue: Increase from 7 days to 14 days
- If storage issue: Increase cache storage capacity

### Issue: High Latency

**Symptoms:** Average latency >3000ms (was <2000ms)

**Diagnostic Steps:**

1. Check OpenAI API status
2. Check prompt length (longer = slower)
3. Check maxTokens (higher = slower)
4. Check network latency to OpenAI

**Common Causes:**

- OpenAI API performance degradation
- Increased prompt length
- Increased maxTokens
- Network issues

**Solutions:**

- If API issue: Monitor OpenAI status, wait for resolution
- If prompt length: Review prompt, remove unnecessary instructions
- If maxTokens: Reduce if acceptable
- If network: Check connectivity, contact DevOps

---

## Daily Operations

### Morning Checklist (9am UTC)

**On-call engineer performs:**

1. **Check overnight alerts** (5 min)
   - Review #ai-quality-alerts Slack channel
   - Any critical/high alerts? Acknowledge and triage

2. **Review dashboard** (10 min)
   - Open https://app.company.com/admin/ai-monitoring
   - Check overview panel for anomalies
   - Review template-level metrics
   - Note any warning thresholds exceeded

3. **Check ongoing A/B tests** (5 min)

   ```sql
   -- Run this query
   SELECT
     template_name,
     version,
     traffic_percentage,
     activated_at,
     EXTRACT(DAY FROM NOW() - activated_at) as days_running,
     total_usages
   FROM ai_prompt_templates
   WHERE status = 'testing'
   ORDER BY activated_at DESC;
   ```

   - Are any tests ready for decision (7+ days, 1000+ gens)?
   - Are any tests showing concerning trends?

4. **Spot-check quality** (10 min)
   - Sample 3-5 recent generations from highest-traffic templates
   - Quick quality check (any obvious issues?)

5. **Update status** (5 min)
   - Post daily summary to #ai-quality
   - Flag any concerning trends

**Example daily summary:**

```
📊 AI Quality Daily Summary - 2026-01-06

✅ Overall Status: Good
📈 Total Generations (24h): 1,823
⭐ Avg Rating (7d): 3.9
💰 Total Cost (24h): $74.32

Active Alerts:
🟡 1 medium - control_assessment cache rate at 35%

A/B Tests:
- policy_suggestion v1.2.0 @ 50% traffic (Day 8, 1,243 gens)
  → Metrics positive, recommend promotion
- control_guidance v1.1.0 @ 20% traffic (Day 3, 187 gens)
  → Still collecting data

Action Items:
- Promote policy_suggestion v1.2.0 to 100%
- Monitor control_guidance test

On-call: @alice
```

### Evening Checklist (5pm UTC)

1. **Review day's feedback** (10 min)

   ```sql
   SELECT
     template_name,
     COUNT(*) as feedback_count,
     AVG(overall_rating) as avg_rating,
     unnest(issues_found) as issue,
     COUNT(*) as issue_count
   FROM ai_content_feedback
   WHERE created_at >= CURRENT_DATE
   GROUP BY template_name, unnest(issues_found)
   ORDER BY issue_count DESC;
   ```

2. **Check for new trends** (5 min)
   - Any templates showing consistent issues?
   - Any templates improving?

3. **Update alert statuses** (5 min)
   - Close resolved alerts
   - Update in-progress alerts

4. **Handoff to next on-call** (5 min)
   - Post handoff note in #ai-quality
   - Highlight any ongoing investigations

---

## Weekly Review

### Friday Review Meeting (1 hour)

**Attendees:** AI Quality Team, Engineering Lead, Product Manager

**Agenda:**

1. **Weekly Metrics Review** (15 min)
   - Total generations: [X]
   - Average rating: [X]
   - Total cost: $[X]
   - Alert summary: [X] critical, [X] high, [X] medium

2. **A/B Test Results** (20 min)
   - Review completed tests
   - Make promotion/rollback decisions
   - Plan next tests

3. **Quality Trends** (15 min)
   - Which templates improving?
   - Which templates declining?
   - Root causes identified?

4. **Action Items** (10 min)
   - Assign prompt improvements
   - Schedule deployments
   - Plan experiments

**Template for meeting notes:**

```markdown
## AI Quality Weekly Review - 2026-W01

### Metrics (Dec 30 - Jan 5)

- Generations: 12,483 (-3% vs prev week)
- Avg Rating: 3.9 (+0.1 vs prev week)
- Cost: $524.31 (+$47 vs prev week, +10%)
- Alerts: 1 critical, 2 high, 3 medium

### A/B Test Decisions

✅ PROMOTE: policy_suggestion v1.2.0 (rating: 4.1 vs 3.9)
❌ ROLLBACK: control_assessment v1.2.0 (rating: 3.4 vs 3.9)
⏳ CONTINUE: control_guidance v1.1.0 (need more data)

### Trends

📈 Improving:

- policy_suggestion: 3.9 → 4.1 (+0.2)
- compliance_narrative: 4.0 → 4.2 (+0.2)

📉 Declining:

- control_assessment: 3.9 → 3.7 (-0.2)
  Root cause: Recent prompt change increased verbosity

### Action Items

- [ ] @alice: Revise control_assessment v1.2.0 prompt
- [ ] @bob: Deploy policy_suggestion v1.2.0 to 100%
- [ ] @charlie: Start A/B test for risk_analysis v1.1.0

### Next Week Focus

- Expert annotation sprint (50 samples per template)
- Cost optimization review
- Documentation updates
```

---

## Escalation Procedures

### When to Escalate

**Escalate to AI Quality Lead when:**

- Critical alert not resolved within 2 hours
- Multiple templates degrading simultaneously
- Suspected model/API issue affecting all templates
- User complaints reaching executive team
- Regulatory/compliance concern

**Escalate to Engineering Lead when:**

- Database performance issues
- Infrastructure problems
- Need emergency deployment outside hours
- Breaking changes required

**Escalate to Executive Team when:**

- Potential regulatory violation
- Major PR/reputation issue
- Cost overrun >$10k/month
- Customer escalation from large account

### Escalation Contacts

```
AI Quality Lead: alice@company.com, @alice (Slack), +1-555-0101
Engineering Lead: bob@company.com, @bob (Slack), +1-555-0102
VP Engineering: charlie@company.com, @charlie (Slack), +1-555-0103

PagerDuty: Critical alerts auto-page on-call rotation
Slack: #ai-quality-alerts (monitored 24/7)
Email: ai-quality-oncall@company.com (monitored 9am-5pm UTC)
```

---

## Appendix: Quick Reference Commands

### Check Current Alert Status

```bash
curl -s https://api.company.com/ai/alerts/active | jq .
```

### Get Template Quality Metrics

```sql
SELECT * FROM ai_quality_dashboard
WHERE template_name = 'policy_suggestion'
  AND period_start >= NOW() - INTERVAL '7 days';
```

### Rollback to Previous Version

```sql
UPDATE ai_prompt_templates
SET traffic_percentage = 0, status = 'draft'
WHERE template_name = 'policy_suggestion' AND version = '1.2.0';

UPDATE ai_prompt_templates
SET traffic_percentage = 100, status = 'active'
WHERE template_name = 'policy_suggestion' AND version = '1.1.0';
```

### Clear Template Cache

```typescript
await cache.del("ai:policy_suggestion:*");
```

### Sample Recent Feedback

```sql
SELECT * FROM ai_content_feedback
WHERE ai_service = 'policy_suggestion'
  AND created_at >= NOW() - INTERVAL '24 hours'
ORDER BY overall_rating ASC
LIMIT 10;
```

---

**Document Version:** 1.0
**Last Updated:** January 6, 2026
**Maintained By:** AI Quality Team
**On-Call Rotation:** https://company.pagerduty.com/schedules/ai-quality
**Related Docs:**

- [AI Prompt Engineering Guide](./AI_PROMPT_ENGINEERING_GUIDE.md)
- [AI A/B Testing Playbook](./AI_AB_TESTING_PLAYBOOK.md)
- [AI Template Versioning](./AI_TEMPLATE_VERSIONING.md)
- [AI Maintenance Procedures](./AI_MAINTENANCE_PROCEDURES.md)
