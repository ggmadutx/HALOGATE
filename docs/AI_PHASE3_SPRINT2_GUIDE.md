# AI Phase 3 - Sprint 2 Execution Guide

**First A/B Test: policy_suggestion v1.0.0 vs v1.1.0**

**Sprint:** Sprint 2 - First A/B Test (Week 2-4)
**Version:** 1.0.0
**Last Updated:** January 6, 2026
**Owner:** AI Quality Lead
**Purpose:** Step-by-step guide for executing the first A/B test

---

## Table of Contents

1. [Sprint Overview](#sprint-overview)
2. [Prerequisites](#prerequisites)
3. [Phase 1: Test Activation](#phase-1-test-activation)
4. [Phase 2: Daily Monitoring](#phase-2-daily-monitoring)
5. [Phase 3: Analysis & Decision](#phase-3-analysis--decision)
6. [Phase 4: Promotion or Rollback](#phase-4-promotion-or-rollback)
7. [Troubleshooting](#troubleshooting)
8. [Success Criteria](#success-criteria)

---

## Sprint Overview

### Goal

Run the first production A/B test comparing policy_suggestion v1.0.0 (baseline) against v1.1.0 (improved) to validate the prompt improvement infrastructure.

### Timeline

- **Week 1:** Activation and initial monitoring (Days 1-7)
- **Week 2:** Continued monitoring and data collection (Days 8-14)
- **Week 3:** Analysis and decision (Day 15+)

### Success Criteria

- ✅ Collect ≥1,000 generations per version
- ✅ Run for minimum 7 days
- ✅ Achieve statistical significance
- ✅ No critical quality alerts triggered
- ✅ Clear promotion decision made

### Expected Improvements (v1.1.0)

Based on prompt engineering changes:

- **Rating:** +0.3 to +0.5 improvement (target: 4.0+)
- **Generic content:** -10% to -15% reduction
- **Specificity:** More policy citations, concrete examples
- **Cost:** Neutral to +5% (acceptable for quality gain)

---

## Prerequisites

### 1. Deployment Complete ✅

All Sprint 1 tasks must be completed:

- [x] Database migration applied
- [x] v1.0.0 templates seeded (100% active)
- [x] v1.1.0 templates seeded (0% draft)
- [x] Daily quality monitoring running
- [x] Monitoring dashboard accessible
- [x] Alert configuration loaded

### 2. Verify System Health

Run these commands before starting:

```bash
# Check v1.0.0 is active at 100%
psql -d your_database -c "
  SELECT template_name, version, status, traffic_percentage
  FROM ai_prompt_templates
  WHERE template_name = 'policy_suggestion'
  ORDER BY version;
"

# Expected output:
# policy_suggestion | 1.0.0 | active | 100
# policy_suggestion | 1.1.0 | draft  | 0

# Check recent generation counts
psql -d your_database -c "
  SELECT
    template_version,
    COUNT(*) as generations_last_24h,
    AVG(cost) as avg_cost,
    AVG(latency) as avg_latency
  FROM ai_generation_history
  WHERE template_name = 'policy_suggestion'
    AND created_at >= NOW() - INTERVAL '24 hours'
  GROUP BY template_version;
"

# Verify daily quality check ran successfully
tail -n 50 /var/log/ai-quality/daily-check.log

# Check dashboard is accessible
curl -I https://app.company.com/admin/ai-monitoring
```

### 3. Team Readiness

- [ ] **AI Quality Lead** assigned and briefed
- [ ] **On-Call Engineer** identified for quick response
- [ ] **Prompt Engineer** available for consultation
- [ ] **Stakeholders** notified of A/B test start
- [ ] **Communication channel** setup (#ai-ab-test-policy-suggestion)

### 4. Monitoring Setup

- [ ] Dashboard bookmarked: https://app.company.com/admin/ai-monitoring
- [ ] Slack notifications enabled: #ai-quality-alerts
- [ ] Email alerts configured
- [ ] PagerDuty integration tested (critical alerts only)

---

## Phase 1: Test Activation

### Step 1.1: Choose Traffic Split

**Recommended:** 80/20 split (80% v1.0.0, 20% v1.1.0)

**Rationale:**

- Conservative approach for first A/B test
- Limits risk exposure to 20% of users
- Still collects 200-300 test generations per day (based on 1,000 daily total)
- Reaches 1,000+ test samples in ~5 days

**Alternative:** 90/10 split if extra cautious (will take ~10 days to reach 1,000 samples)

### Step 1.2: Activate the A/B Test

```bash
# Activate 80/20 A/B test
npx tsx server/scripts/activate-ab-test.ts policy_suggestion 1.0.0 1.1.0 20

# The script will:
# 1. Show current state (100% v1.0.0)
# 2. Show proposed state (80% v1.0.0, 20% v1.1.0)
# 3. Ask for confirmation
# 4. Update database
# 5. Verify changes
# 6. Display next steps
```

**Expected Output:**

```
═══════════════════════════════════════════════════════════
         A/B Test Activation - Change Summary
═══════════════════════════════════════════════════════════

Template: policy_suggestion

Control Version (1.0.0):
  Current Status:   active → active
  Current Traffic:  100% → 80%

Test Version (1.1.0):
  Current Status:   draft → testing
  Current Traffic:  0% → 20%

Traffic Split: 80% control / 20% test

⚠️  Proceed with A/B test activation? (yes/no): yes

Activating A/B test...

  Updating 1.0.0...
  ✓ Control version updated
  Updating 1.1.0...
  ✓ Test version updated

Verifying activation...

  ✓ Control version 1.0.0: active at 80%
  ✓ Test version 1.1.0: testing at 20%
  ✓ Total traffic allocation: 100%

✅ A/B Test Activated Successfully!
```

### Step 1.3: Verify Activation

```bash
# Verify in database
psql -d your_database -c "
  SELECT template_name, version, status, traffic_percentage, updated_at
  FROM ai_prompt_templates
  WHERE template_name = 'policy_suggestion'
  ORDER BY version;
"

# Expected:
# policy_suggestion | 1.0.0 | active  | 80 | 2026-01-06 10:00:00
# policy_suggestion | 1.1.0 | testing | 20 | 2026-01-06 10:00:00

# Monitor first few generations
watch -n 5 "psql -d your_database -c \"
  SELECT
    template_version,
    COUNT(*) as count,
    MAX(created_at) as latest
  FROM ai_generation_history
  WHERE template_name = 'policy_suggestion'
    AND created_at >= NOW() - INTERVAL '5 minutes'
  GROUP BY template_version
  ORDER BY template_version;
\""

# Should see roughly 80/20 distribution
```

### Step 1.4: Initial Smoke Test (First Hour)

Monitor closely for the first hour to catch any immediate issues:

```bash
# Run monitoring script
npx tsx server/scripts/monitor-ab-test.ts policy_suggestion 1

# Watch for:
# - Both versions receiving traffic
# - No sudden error rate spikes
# - Latency within expected range
# - No critical alerts
```

**Go/No-Go Decision (After 1 Hour):**

- ✅ **GO:** Both versions working, no errors → Continue to Phase 2
- ❌ **NO-GO:** Critical issues detected → Immediate rollback

**Rollback command (if needed):**

```bash
npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0
```

### Step 1.5: Announce Test Start

Post to team channels:

```
🧪 A/B Test Started: policy_suggestion v1.0.0 vs v1.1.0

Traffic Split: 80% control / 20% test
Duration: 7-14 days (target: 1,000+ samples per version)
Monitor: https://app.company.com/admin/ai-monitoring

Expected improvements:
✓ Higher ratings (target: 4.0+)
✓ More specific policy recommendations
✓ Fewer "too generic" complaints

Owner: @ai-quality-lead
Alerts: #ai-quality-alerts
```

---

## Phase 2: Daily Monitoring

### Daily Routine (Every Weekday)

**Time Commitment:** 15-30 minutes per day

**Best Time:** Morning (9-10am) to review previous 24 hours

### Step 2.1: Run Daily Monitoring Script

```bash
# Generate daily report
npx tsx server/scripts/monitor-ab-test.ts policy_suggestion

# Save output for records
npx tsx server/scripts/monitor-ab-test.ts policy_suggestion > logs/ab-test-day-$(date +%Y-%m-%d).txt
```

**Sample Output:**

```
═══════════════════════════════════════════════════════════
        A/B Test Daily Monitor - policy_suggestion
═══════════════════════════════════════════════════════════

Period: Last 30 days
Report Date: 2026-01-08

Traffic Split:
  Control v1.0.0: 80% (active)
  Test v1.1.0:    20% (testing)

Sample Sizes:
  Control: 1,842 generations
  Test:    476 generations
  Target: 1,000+ per version over 7+ days

Days Active:
  Control: 3 days
  Test:    3 days

Metrics Comparison:

  Average Rating:
    Control: 3.72
    Test:    3.98
    Difference: +0.26 (+7.0%)

  Average Cost:
    Control: $0.0042
    Test:    $0.0045
    Difference: +$0.0003 (+7.1%)

  Average Latency:
    Control: 1,245ms
    Test:    1,289ms
    Difference: +44ms (+3.5%)

  Positive Feedback Rate:
    Control: 58.3%
    Test:    67.2%
    Difference: +8.9%

  Negative Feedback Rate:
    Control: 18.7%
    Test:    12.4%
    Difference: -6.3%

Statistical Significance:
  ⚠️  Sample size not yet adequate for statistical significance
   Collect at least 100 samples per version

Recommendation:

  ⏳ CONTINUE TESTING

  The A/B test needs more time and data:
  • Days remaining: 4 days
  • Samples needed: 524 more

  Action: Continue monitoring. Check back tomorrow.
```

### Step 2.2: Check Dashboard

Navigate to: `https://app.company.com/admin/ai-monitoring`

**Key Metrics to Review:**

1. **Overview Panel**
   - Total generations (should be growing daily)
   - Average rating trend
   - Active alerts count

2. **Template Performance Table**
   - Policy_suggestion v1.0.0 and v1.1.0 rows
   - Traffic distribution (verify 80/20)
   - Rating comparison
   - Cost comparison

3. **Active Alerts Panel**
   - Should be empty or low-severity only
   - Any critical/high alerts require investigation

4. **Trend Charts**
   - Rating over time (both versions)
   - Cost over time
   - Latency over time

### Step 2.3: Review Quality Logs

```bash
# Check daily quality report
tail -n 100 /var/log/ai-quality/daily-check.log

# Look for:
# - Any alerts for policy_suggestion
# - Quality metrics for both versions
# - Any anomalies or warnings
```

### Step 2.4: Check User Feedback

```bash
# Review recent qualitative feedback
psql -d your_database -c "
  SELECT
    agh.template_version,
    acf.rating,
    acf.feedback_type,
    acf.comment,
    acf.created_at
  FROM ai_content_feedback acf
  JOIN ai_generation_history agh ON acf.generation_id = agh.id
  WHERE agh.template_name = 'policy_suggestion'
    AND agh.template_version IN ('1.0.0', '1.1.0')
    AND acf.created_at >= NOW() - INTERVAL '24 hours'
  ORDER BY acf.created_at DESC
  LIMIT 20;
"

# Look for patterns:
# - Are v1.1.0 users happier with specificity?
# - Any unexpected issues with v1.1.0?
# - Common themes in negative feedback?
```

### Step 2.5: Daily Status Update

**If metrics look good:**

```
📊 Day 3 A/B Test Update: policy_suggestion

Status: ✅ On track
Samples: 1,842 control / 476 test (growing ~600/day)
Rating: +0.26 improvement (3.72 → 3.98) ⬆️
Days to go: ~4 days until minimum sample size

No issues detected. Continuing monitoring.
```

**If issues detected:**

```
⚠️ Day 3 A/B Test Update: policy_suggestion

Status: ⚠️ Investigating
Issue: Test version latency increased 15% overnight
Impact: Still within acceptable range, monitoring closely

Action: Reviewing OpenAI API logs, checking for prompt length issues
Decision: Continue test, reassess tomorrow
```

### Step 2.6: Weekly Summary (End of Week 1)

After 7 days, prepare summary report:

```bash
# Generate comprehensive report
npx tsx server/scripts/monitor-ab-test.ts policy_suggestion 7 > reports/ab-test-week1-summary.txt
```

**Summary Template:**

```
Week 1 Summary: policy_suggestion A/B Test

📊 Metrics:
- Total samples: 6,000+ (5,000 control / 1,000+ test) ✅
- Duration: 7 days ✅
- Average rating: 3.72 → 3.98 (+0.26)
- Cost increase: +7.1% (acceptable for quality gain)
- Latency increase: +3.5% (minimal impact)
- Positive feedback: +8.9%
- Negative feedback: -6.3%

🎯 Status: READY FOR ANALYSIS
Test version v1.1.0 shows promising improvement in rating and feedback.

📅 Next Steps:
1. Run comprehensive analysis (Day 8)
2. Review results with team
3. Make promotion decision
```

---

## Phase 3: Analysis & Decision

**When to Analyze:**

- ✅ After minimum 7 days
- ✅ After 1,000+ samples per version
- ✅ When monitoring script shows "READY FOR ANALYSIS"

### Step 3.1: Run Comprehensive Analysis

```bash
# Generate full analysis report
npx tsx server/scripts/analyze-ab-test.ts policy_suggestion 1.0.0 1.1.0

# Save for records
npx tsx server/scripts/analyze-ab-test.ts policy_suggestion 1.0.0 1.1.0 > reports/ab-test-final-analysis.txt
```

**Sample Analysis Output:**

```
═══════════════════════════════════════════════════════════
      A/B Test Comprehensive Analysis
═══════════════════════════════════════════════════════════

Template: policy_suggestion
Control:  v1.0.0
Test:     v1.1.0

Sample Size Validation:

  Control samples:  5,234 ✓
  Test samples:     1,289 ✓
  Total samples:    6,523
  Test duration:    8 days ✓
  Target: 1,000+ samples per version over 7+ days

Metric Comparisons:

  Average Rating:
    Control: 3.72/5
    Test:    3.98/5
    Change:  +0.26 (+7.0%)
    Winner:  ✓ Test

  Average Cost:
    Control: $0.0042
    Test:    $0.0045
    Change:  +$0.0003 (+7.1%)
    Winner:  ✗ Control

  Average Latency:
    Control: 1245ms
    Test:    1289ms
    Change:  +44ms (+3.5%)
    Winner:  ✗ Control

  Positive Feedback Rate:
    Control: 58.3%
    Test:    67.2%
    Change:  +8.9%
    Winner:  ✓ Test

  Negative Feedback Rate:
    Control: 18.7%
    Test:    12.4%
    Change:  -6.3%
    Winner:  ✓ Test

  Cache Hit Rate:
    Control: 52.1%
    Test:    48.9%
    Change:  -3.2%
    Winner:  ✗ Control

Weighted Score Calculation:

  Formula: (rating_diff × 0.4) + (cost_reduction% × 0.3) + (latency_reduction% × 0.2) + (feedback_diff × 0.1)

  Rating component:         +0.10 (40% weight)
  Cost component:           -2.13 (30% weight)
  Latency component:        -0.70 (20% weight)
  Feedback component:       +0.89 (10% weight)
  Total Weighted Score:     +6.16

  Interpretation:
    > +5:  Test is clear winner
    < -5:  Control is clear winner
    -5 to +5:  Inconclusive

Final Recommendation:

  Confidence: HIGH

  ✅ PROMOTE TEST VERSION

  Test version v1.1.0 demonstrates measurable improvement.
  Weighted score: +6.16

  High confidence - Strong evidence with adequate sample size and duration.

  Next Steps:
  1. Review qualitative feedback for any concerns
  2. Promote test version to 100% traffic:
     npx tsx server/scripts/promote-ab-test.ts policy_suggestion 1.1.0
  3. Monitor for 24 hours post-promotion
  4. Archive control version if stable
```

### Step 3.2: Interpret Results

**Promotion Criteria:**

1. **Weighted Score > +5** ✅
2. **Sample Size Adequate** (1,000+ per version) ✅
3. **Duration ≥7 days** ✅
4. **No Critical Quality Issues** ✅
5. **Cost Increase Justified** (if rating improved significantly) ✅

**Decision Matrix:**

| Score    | Sample Size | Duration | Decision                         |
| -------- | ----------- | -------- | -------------------------------- |
| > +5     | ≥1000       | ≥7 days  | **PROMOTE** (high confidence)    |
| +3 to +5 | ≥1000       | ≥7 days  | **PROMOTE** (medium confidence)  |
| -5 to +5 | ≥1000       | ≥7 days  | **KEEP CONTROL** (inconclusive)  |
| < -5     | ≥1000       | ≥7 days  | **ROLLBACK** (high confidence)   |
| Any      | <1000       | <7 days  | **CONTINUE** (insufficient data) |

### Step 3.3: Review with Team

**Meeting Agenda:**

1. Present analysis results (15 min)
2. Review qualitative feedback (10 min)
3. Discuss trade-offs (cost vs quality) (10 min)
4. Make decision (5 min)
5. Plan next steps (5 min)

**Discussion Points:**

- Is the +0.26 rating improvement worth +7% cost?
- Are users noticeably happier with v1.1.0?
- Any concerns about latency increase?
- Risk assessment for promotion

**Decision Documentation:**

```markdown
## A/B Test Decision: policy_suggestion v1.0.0 vs v1.1.0

**Date:** 2026-01-14
**Participants:** AI Quality Lead, Prompt Engineer, Product Manager
**Decision:** PROMOTE v1.1.0

**Rationale:**

- Weighted score +6.16 (clear winner threshold: +5)
- Rating improved +0.26 (7% increase)
- Positive feedback +8.9%, negative feedback -6.3%
- Cost increase +7% justified by quality improvement
- Latency increase +3.5% minimal impact on UX

**Dissenting Opinions:** None

**Rollback Plan:**

- Monitor for 24 hours post-promotion
- Rollback if rating drops below 3.8 or negative feedback >25%
- Command: `npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0`

**Signed Off By:** [AI Quality Lead]
```

---

## Phase 4: Promotion or Rollback

### Scenario A: PROMOTE (Most Likely)

#### Step 4A.1: Pre-Promotion Checklist

- [ ] Analysis shows weighted score > +5
- [ ] Team decision documented
- [ ] On-call engineer notified
- [ ] Rollback plan prepared
- [ ] Monitoring dashboard open

#### Step 4A.2: Execute Promotion

```bash
# Promote v1.1.0 to 100%
npx tsx server/scripts/promote-ab-test.ts policy_suggestion 1.1.0

# The script will:
# 1. Show before/after state
# 2. Ask for confirmation
# 3. Set v1.1.0 to 100% (active)
# 4. Archive v1.0.0 (0% traffic)
# 5. Verify changes
# 6. Display rollback instructions
```

**Expected Output:**

```
═══════════════════════════════════════════════════════════
         A/B Test Promotion - Change Summary
═══════════════════════════════════════════════════════════

Template: policy_suggestion

Current State:

  v1.0.0: active     80% traffic
  v1.1.0: testing    20% traffic

After Promotion:

  v1.0.0: archived   0% traffic
  v1.1.0: active     100% traffic ← PROMOTED

⚠️  Proceed with promotion to production? (yes/no): yes

Executing promotion...

  Step 1: Promoting v1.1.0 to 100%...
  ✓ Winner promoted to active at 100%

  Step 2: Archiving previous versions...
  ✓ v1.0.0 archived

Verifying promotion...

  ✓ v1.1.0: active at 100%
  ✓ v1.0.0: archived at 0%

✅ Promotion Successful!

Rollback Instructions:
If issues arise, you can rollback to the previous version:

  npx tsx server/scripts/promote-ab-test.ts policy_suggestion 1.0.0
```

#### Step 4A.3: Post-Promotion Monitoring (24 Hours)

**Hour 1-4: Intensive Monitoring**

```bash
# Check every 30 minutes
watch -n 1800 "npx tsx server/scripts/monitor-ab-test.ts policy_suggestion 1"

# Monitor for:
# - Error rate (should be unchanged)
# - Latency (should match A/B test period)
# - Rating (should remain stable)
# - No spike in negative feedback
```

**Hour 4-24: Normal Monitoring**

```bash
# Check every 4 hours
# Review dashboard regularly
# Monitor alert channels
```

**Go/No-Go Decision (After 4 Hours):**

- ✅ **Continue:** No issues detected, metrics stable
- ❌ **Rollback:** Critical issues, significant metric degradation

**Rollback command (if needed):**

```bash
npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0
# This restores v1.0.0 to 100% immediately
```

#### Step 4A.4: Declare Success (After 24 Hours)

If all metrics remain stable after 24 hours:

```
✅ PROMOTION SUCCESS: policy_suggestion v1.1.0

The v1.1.0 promotion is stable and successful after 24 hours.

Final Metrics:
- Rating: 3.98 (up from 3.72) ✅
- Negative feedback: 12.4% (down from 18.7%) ✅
- Cost: +7% (justified by quality improvement) ✅
- No critical alerts ✅

Next Steps:
1. Mark A/B test as complete in tracker
2. Document lessons learned
3. Update prompt engineering guide
4. Plan next A/B test (control_implementation_guidance)

Congratulations to the team! 🎉
```

### Scenario B: ROLLBACK (If Test Failed)

#### Step 4B.1: Identify Failure

Reasons for rollback:

- Weighted score < -5 (test underperforms)
- Critical quality alerts triggered
- User complaints spike
- Unexpected errors or bugs

#### Step 4B.2: Execute Rollback

```bash
# Immediately rollback to v1.0.0
npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0

# The script will:
# 1. Restore v1.0.0 to 100% (active)
# 2. Deactivate v1.1.0 (0% draft)
# 3. Verify changes
# 4. Display next steps
```

#### Step 4B.3: Post-Rollback Verification

```bash
# Verify v1.0.0 is serving 100% traffic
psql -d your_database -c "
  SELECT template_name, version, status, traffic_percentage
  FROM ai_prompt_templates
  WHERE template_name = 'policy_suggestion';
"

# Monitor for 2 hours to ensure stability
npx tsx server/scripts/monitor-ab-test.ts policy_suggestion 1
```

#### Step 4B.4: Root Cause Analysis

**Analyze Failure:**

```bash
# Generate failure report
psql -d your_database -c "
  SELECT
    agh.template_version,
    COUNT(*) as total,
    AVG(acf.rating) as avg_rating,
    COUNT(*) FILTER (WHERE acf.rating <= 2) as negative_count,
    COUNT(*) FILTER (WHERE acf.feedback_type = 'too_generic') as generic_count,
    COUNT(*) FILTER (WHERE acf.feedback_type = 'missing_details') as missing_details_count
  FROM ai_generation_history agh
  LEFT JOIN ai_content_feedback acf ON agh.id = acf.generation_id
  WHERE agh.template_name = 'policy_suggestion'
    AND agh.template_version IN ('1.0.0', '1.1.0')
    AND agh.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY agh.template_version;
"

# Review qualitative feedback for patterns
psql -d your_database -c "
  SELECT
    acf.comment,
    acf.feedback_type,
    acf.rating
  FROM ai_content_feedback acf
  JOIN ai_generation_history agh ON acf.generation_id = agh.id
  WHERE agh.template_name = 'policy_suggestion'
    AND agh.template_version = '1.1.0'
    AND acf.rating <= 2
  ORDER BY acf.created_at DESC
  LIMIT 50;
"
```

**Document Lessons Learned:**

```markdown
## A/B Test Failure Report: policy_suggestion v1.1.0

**Date:** 2026-01-14
**Weighted Score:** -7.2 (threshold: -5)
**Decision:** ROLLBACK

**What Went Wrong:**

- v1.1.0 increased prompt length by 40%, causing cost spike (+25%)
- Added citation requirements confused model, reduced coherence
- Latency increased 35% (unacceptable for UX)

**Root Cause:**

- Prompt engineering over-specified requirements
- Did not test latency impact in staging
- Underestimated token increase

**Lessons Learned:**

1. Always test cost/latency impact before A/B test
2. Incremental changes are better than dramatic rewrites
3. Balance specificity with model comprehension
4. Consider token budget in prompt design

**Next Steps:**

1. Create v1.1.1 with more conservative changes
2. Focus on ONE improvement at a time (citations OR examples, not both)
3. Test in staging first
4. Start next A/B test at 90/10 split (more conservative)

**Owner:** Prompt Engineer
**Target:** v1.1.1 ready in 2 weeks
```

---

## Troubleshooting

### Issue 1: Low Sample Size

**Symptom:** After 7 days, test version has <1,000 samples

**Causes:**

- Traffic split too low (e.g., 10%)
- Overall usage declined
- Technical issue preventing routing

**Solutions:**

```bash
# Increase test traffic to 30%
npx tsx server/scripts/activate-ab-test.ts policy_suggestion 1.0.0 1.1.0 30

# Or extend test duration by 1 week
# Continue monitoring until 1,000+ samples reached
```

### Issue 2: Test Version Errors

**Symptom:** v1.1.0 generating errors or failures

**Investigation:**

```bash
# Check error logs
psql -d your_database -c "
  SELECT
    error_message,
    COUNT(*) as error_count
  FROM ai_generation_history
  WHERE template_name = 'policy_suggestion'
    AND template_version = '1.1.0'
    AND error_message IS NOT NULL
  GROUP BY error_message
  ORDER BY error_count DESC;
"

# Review recent failures
tail -f /var/log/application.log | grep "policy_suggestion.*1.1.0"
```

**Action:**

```bash
# If critical: Immediate rollback
npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0

# If non-critical: Continue monitoring, fix in v1.1.1
```

### Issue 3: Cost Spike

**Symptom:** Test version cost significantly higher than expected

**Investigation:**

```bash
# Compare token usage
psql -d your_database -c "
  SELECT
    template_version,
    AVG(input_tokens) as avg_input,
    AVG(output_tokens) as avg_output,
    AVG(input_tokens + output_tokens) as avg_total,
    AVG(cost) as avg_cost
  FROM ai_generation_history
  WHERE template_name = 'policy_suggestion'
    AND template_version IN ('1.0.0', '1.1.0')
  GROUP BY template_version;
"
```

**Decision Matrix:**
| Cost Increase | Rating Improvement | Decision |
|--------------|-------------------|----------|
| <10% | Any | Continue test |
| 10-20% | +0.3+ | Continue test (quality justifies cost) |
| 10-20% | <+0.3 | Consider rollback |
| >20% | Any | Rollback and optimize prompt |

### Issue 4: Latency Spike

**Symptom:** Test version latency significantly higher

**Investigation:**

```bash
# Check latency percentiles
psql -d your_database -c "
  SELECT
    template_version,
    AVG(latency) as avg,
    PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY latency) as p50,
    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY latency) as p95,
    PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency) as p99
  FROM ai_generation_history
  WHERE template_name = 'policy_suggestion'
    AND template_version IN ('1.0.0', '1.1.0')
  GROUP BY template_version;
"
```

**Thresholds:**

- <20% increase: Acceptable
- 20-50% increase: Monitor closely, consider optimization
- > 50% increase: Rollback and optimize

### Issue 5: Inconclusive Results

**Symptom:** After 14 days, weighted score between -5 and +5

**Options:**

**Option A: Keep Control** (Recommended)

```bash
# No clear benefit, avoid change risk
npx tsx server/scripts/rollback-ab-test.ts policy_suggestion 1.1.0
```

**Option B: Extend Test**

```bash
# Run for another 7 days if trending positive (score +2 to +5)
# Continue current 80/20 split
```

**Option C: Increase Test Traffic**

```bash
# Try 50/50 split for faster signal
npx tsx server/scripts/activate-ab-test.ts policy_suggestion 1.0.0 1.1.0 50

# Run for another 7 days
```

---

## Success Criteria

### Sprint 2 Success Defined

**Primary Goal: Execute First A/B Test** ✅

**Success Metrics:**

1. ✅ A/B test activated successfully
2. ✅ Ran for minimum 7 days
3. ✅ Collected 1,000+ samples per version
4. ✅ Achieved statistical significance
5. ✅ Clear decision made (promote, rollback, or inconclusive)
6. ✅ No production incidents
7. ✅ Lessons documented

**Sprint 2 Complete When:**

- Final decision made (promote or rollback)
- Changes deployed to production
- System stable for 24 hours
- Documentation updated
- Team retrospective conducted

### Expected Outcomes

**Scenario 1: Successful Promotion (70% probability)**

- v1.1.0 promoted to 100%
- Rating improved +0.3 to +0.5
- Team gains confidence in A/B testing process
- Ready for next template optimization (Sprint 3)

**Scenario 2: Inconclusive (20% probability)**

- Keep v1.0.0 at 100%
- Lessons learned for v1.1.1 iteration
- Process validated, prompt needs refinement
- Plan improved v1.2.0 for next test

**Scenario 3: Rollback (10% probability)**

- v1.0.0 restored to 100%
- Root cause identified and documented
- Process still validated (system worked as designed)
- Create v1.1.1 with fixes

**All scenarios are success** - the goal is learning and process validation.

---

## Next Steps After Sprint 2

### Immediate (Week 3)

1. Sprint 2 retrospective meeting
2. Update Phase 3 progress tracker
3. Document lessons learned
4. Update prompt engineering guide

### Short-term (Week 4-6)

1. **Sprint 3:** Second A/B test (control_implementation_guidance)
2. Incorporate Sprint 2 learnings
3. Refine monitoring and analysis process

### Long-term (Month 2-3)

1. **Sprint 4:** Third A/B test (control_assessment)
2. Scale to remaining templates
3. Optimize based on accumulated data
4. Consider automation opportunities

---

**Sprint 2 Guide Complete**
**Ready to Execute First A/B Test**
**Good luck! 🚀**

---

_Last Updated: January 6, 2026_
_Next Review: After Sprint 2 completion_
_Owner: AI Quality Lead_
