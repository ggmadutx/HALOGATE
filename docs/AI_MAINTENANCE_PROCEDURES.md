# AI Maintenance Procedures

**Purpose:** Operational procedures for ongoing AI template maintenance and optimization
**Audience:** AI Quality Team, DevOps, Engineering
**Last Updated:** January 6, 2026

---

## Table of Contents

1. [Maintenance Philosophy](#maintenance-philosophy)
2. [Weekly Procedures](#weekly-procedures)
3. [Monthly Procedures](#monthly-procedures)
4. [Quarterly Procedures](#quarterly-procedures)
5. [Annual Procedures](#annual-procedures)
6. [Routine Tasks](#routine-tasks)
7. [Database Maintenance](#database-maintenance)
8. [Cache Management](#cache-management)
9. [Cost Optimization](#cost-optimization)
10. [Performance Tuning](#performance-tuning)

---

## Maintenance Philosophy

### Core Principles

1. **Proactive Over Reactive**: Schedule maintenance before issues arise
2. **Data-Driven Decisions**: Base all optimizations on metrics
3. **Incremental Improvements**: Small, tested changes over big rewrites
4. **Documented Changes**: Every change has clear rationale and expected impact
5. **Rollback Capability**: All changes can be reverted quickly

### Maintenance Windows

| Frequency     | When           | Duration | Purpose                              |
| ------------- | -------------- | -------- | ------------------------------------ |
| **Daily**     | 2am UTC        | 15 min   | Automated monitoring, alerting       |
| **Weekly**    | Friday 2pm UTC | 2 hours  | Quality review, A/B test decisions   |
| **Monthly**   | First Monday   | 4 hours  | Comprehensive review, optimization   |
| **Quarterly** | Q-end Friday   | 1 day    | Strategic review, major improvements |
| **Annual**    | January        | 1 week   | Full audit, model upgrades           |

### Maintenance Team

| Role                 | Responsibilities                     | Time Commitment |
| -------------------- | ------------------------------------ | --------------- |
| **AI Quality Lead**  | Overall quality, strategic decisions | 10 hrs/week     |
| **On-Call Engineer** | Daily monitoring, incident response  | Rotating (24/7) |
| **Prompt Engineer**  | Template improvements, A/B tests     | 20 hrs/week     |
| **Data Analyst**     | Metrics analysis, reporting          | 10 hrs/week     |
| **DevOps Engineer**  | Infrastructure, caching, performance | 5 hrs/week      |

---

## Weekly Procedures

### Monday: Week Planning (1 hour)

**Owner:** AI Quality Lead

**Tasks:**

1. **Review previous week's metrics** (15 min)

   ```sql
   -- Weekly summary query
   SELECT
     DATE_TRUNC('week', g.created_at) as week,
     COUNT(*) as total_generations,
     AVG(f.overall_rating) as avg_rating,
     SUM(g.cost_usd) as total_cost,
     AVG(g.latency_ms) as avg_latency
   FROM ai_generation_history g
   LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
   WHERE g.created_at >= NOW() - INTERVAL '4 weeks'
   GROUP BY DATE_TRUNC('week', g.created_at)
   ORDER BY week DESC;
   ```

2. **Identify focus areas** (15 min)
   - Which templates need attention?
   - Any ongoing quality issues?
   - A/B tests ready for decisions?

3. **Plan week's improvements** (20 min)
   - Create tasks for prompt improvements
   - Schedule A/B test deployments
   - Assign owners

4. **Update project board** (10 min)
   - Create Jira tickets
   - Set priorities
   - Communicate to team

**Deliverable:** Weekly plan posted to #ai-quality channel

### Wednesday: Mid-Week Check (30 min)

**Owner:** Prompt Engineer

**Tasks:**

1. **Check A/B test progress** (15 min)

   ```sql
   -- A/B test status
   SELECT
     template_name,
     version,
     status,
     traffic_percentage,
     activated_at,
     total_usages,
     average_rating
   FROM ai_prompt_templates
   WHERE status = 'testing'
   ORDER BY activated_at DESC;
   ```

2. **Review any new alerts** (10 min)
   - Investigate root causes
   - Take corrective action if needed

3. **Spot-check quality** (5 min)
   - Sample 5 outputs from each active template
   - Flag any concerning patterns

### Friday: Weekly Review (2 hours)

**Owner:** AI Quality Team (all members)

**Agenda:**

#### 1. Metrics Review (30 min)

**Prepare beforehand:**

```sql
-- Template performance last 7 days
SELECT
  g.template_name,
  g.template_version,
  COUNT(*) as generations,
  AVG(f.overall_rating) as avg_rating,
  AVG(CASE WHEN f.overall_rating <= 2 THEN 1 ELSE 0 END) * 100 as neg_rate,
  COUNT(*) FILTER (WHERE f.issues_found @> ARRAY['too_generic']) * 100.0 / COUNT(*) as generic_rate,
  SUM(g.cost_usd) as total_cost,
  AVG(g.latency_ms) as avg_latency
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.created_at >= NOW() - INTERVAL '7 days'
GROUP BY g.template_name, g.template_version
ORDER BY generations DESC;
```

**Discuss:**

- Which templates performing well?
- Which templates concerning?
- Cost trends?
- Latency issues?

#### 2. A/B Test Decisions (30 min)

**For each active A/B test:**

Check readiness:

- [ ] ≥1,000 generations
- [ ] ≥7 days running
- [ ] Statistical significance achieved

Run comparison query:

```sql
-- Detailed A/B comparison
WITH version_comparison AS (
  SELECT
    g.template_version,
    COUNT(*) as total_gens,
    AVG(g.cost_usd) as avg_cost,
    AVG(g.latency_ms) as avg_latency,
    AVG(f.overall_rating) as avg_rating,
    AVG(CASE WHEN f.overall_rating >= 4 THEN 1 ELSE 0 END) * 100 as positive_rate
  FROM ai_generation_history g
  LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
  WHERE g.template_name = 'policy_suggestion'  -- CHANGE THIS
    AND g.template_version IN ('1.1.0', '1.2.0')  -- CHANGE THESE
    AND g.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY g.template_version
)
SELECT
  template_version,
  total_gens,
  ROUND(avg_cost::numeric, 6) as avg_cost,
  ROUND(avg_latency::numeric, 0) as avg_latency,
  ROUND(avg_rating::numeric, 2) as avg_rating,
  ROUND(positive_rate::numeric, 1) as positive_pct,
  -- Weighted score
  ROUND(
    (COALESCE(avg_rating, 0) / 5.0 * 40) +
    ((1 - (avg_cost / NULLIF(MAX(avg_cost) OVER (), 0))) * 30) +
    ((1 - (avg_latency / NULLIF(MAX(avg_latency) OVER (), 0))) * 20) +
    (COALESCE(positive_rate, 0) / 100.0 * 10)
  , 2) as weighted_score
FROM version_comparison
ORDER BY weighted_score DESC;
```

**Make decisions:**

- **Promote**: If new version scores ≥3 points higher
- **Continue**: If inconclusive, extend test
- **Rollback**: If new version scores lower

**Document decisions:**

```markdown
## A/B Test Decision: policy_suggestion v1.2.0

**Date:** 2026-01-10
**Decision:** PROMOTE to 100% traffic

**Metrics:**

- v1.1.0: Rating 3.9, Cost $0.0052, Latency 2,100ms, Score 76.2
- v1.2.0: Rating 4.2, Cost $0.0055, Latency 2,150ms, Score 82.1

**Rationale:** +0.3 rating improvement outweighs +6% cost increase.
Generic feedback reduced from 35% to 12%. User comments positive.

**Action:**

- Set v1.2.0 to 100% traffic
- Deprecate v1.1.0
- Monitor for 7 days to confirm stability
```

#### 3. Quality Trends (30 min)

**Review trend charts:**

- Rating over time (30 days)
- Issue frequency by type
- Cost trends
- Latency trends

**Identify patterns:**

- Are certain issue types increasing?
- Are certain templates consistently problematic?
- Are there day-of-week patterns?

#### 4. Action Items (30 min)

**Assign next week's work:**

- Prompt improvements (based on feedback analysis)
- New A/B tests (based on improvement hypotheses)
- Bug fixes (based on error logs)
- Documentation updates

**Template for action items:**

```markdown
## Action Items - Week of 2026-01-13

### High Priority

- [ ] @alice: Fix control_assessment v1.1.0 confidence overestimation
  - Due: Jan 17
  - Expected: -15% confidence, +0.3 rating

- [ ] @bob: Deploy policy_suggestion v1.3.0 A/B test (20% traffic)
  - Due: Jan 15
  - Expected: -10% generic feedback

### Medium Priority

- [ ] @charlie: Analyze compliance_narrative cost increase
  - Due: Jan 20
  - Investigate: Why cost up 15% with no prompt changes?

- [ ] @diana: Update prompt engineering guide with new examples
  - Due: Jan 20

### Low Priority

- [ ] @alice: Archive deprecated templates (older than 6 months)
  - Due: Jan 27
```

**Deliverable:** Meeting notes + action items posted to #ai-quality

---

## Monthly Procedures

### First Monday of Month: Comprehensive Review (4 hours)

**Owner:** AI Quality Lead + full team

#### Part 1: Monthly Metrics Analysis (1 hour)

**Prepare monthly report:**

```sql
-- Monthly summary by template
SELECT
  g.template_name,
  COUNT(*) as total_generations,
  AVG(f.overall_rating) as avg_rating,
  SUM(g.cost_usd) as total_cost,
  AVG(g.latency_ms) as avg_latency,
  COUNT(DISTINCT DATE(g.created_at)) as days_active,
  -- Trends
  AVG(CASE WHEN g.created_at >= NOW() - INTERVAL '7 days' THEN f.overall_rating END) as rating_last_7d,
  AVG(CASE WHEN g.created_at < NOW() - INTERVAL '7 days' THEN f.overall_rating END) as rating_prev_23d
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.created_at >= DATE_TRUNC('month', NOW() - INTERVAL '1 month')
  AND g.created_at < DATE_TRUNC('month', NOW())
GROUP BY g.template_name
ORDER BY total_generations DESC;
```

**Key questions:**

- Did we meet quality targets? (avg rating ≥3.8)
- Were we within budget? (cost target: $2,500/month)
- Which templates had most improvements?
- Which templates need attention?

#### Part 2: Cost Analysis (1 hour)

**Cost breakdown:**

```sql
-- Cost by template last month
SELECT
  template_name,
  template_version,
  COUNT(*) as generations,
  SUM(cost_usd) as total_cost,
  AVG(cost_usd) as avg_cost_per_gen,
  SUM(cost_usd) * 100.0 / SUM(SUM(cost_usd)) OVER () as pct_of_total
FROM ai_generation_history
WHERE created_at >= DATE_TRUNC('month', NOW() - INTERVAL '1 month')
  AND created_at < DATE_TRUNC('month', NOW())
GROUP BY template_name, template_version
ORDER BY total_cost DESC;
```

**Cost optimization opportunities:**

1. **High-cost, low-value templates**: Can we reduce maxTokens?
2. **Low cache hit rates**: Can we improve caching?
3. **Unnecessary model usage**: Can we use GPT-3.5 instead of GPT-4?
4. **Prompt bloat**: Can we reduce prompt length?

**Document findings:**

```markdown
## Monthly Cost Analysis - December 2025

**Total Cost:** $2,847 (Budget: $2,500, +14% over)

**Top Cost Drivers:**

1. policy_suggestion: $1,124 (39%)
2. control_implementation: $687 (24%)
3. control_assessment: $523 (18%)

**Optimization Opportunities:**

1. policy_suggestion: Reduce maxTokens from 1800 to 1500 → Est. savings $150/mo
2. control_implementation: Improve cache hit rate from 42% to 55% → Est. savings $100/mo
3. risk_analysis: Switch from GPT-4 to GPT-3.5 → Est. savings $80/mo

**Total Potential Savings:** $330/mo (12% reduction)

**Recommendations:**

- Implement opportunities #1 and #2 this month
- Test opportunity #3 via A/B test
```

#### Part 3: Template Health Review (1 hour)

**For each template:**

Calculate health score:

```sql
-- Template health scorecard
WITH template_metrics AS (
  SELECT
    g.template_name,
    AVG(f.overall_rating) as rating,
    AVG(CASE WHEN f.overall_rating >= 4 THEN 1 ELSE 0 END) * 100 as positive_rate,
    AVG(CASE WHEN g.was_from_cache THEN 1 ELSE 0 END) * 100 as cache_rate,
    AVG(g.cost_usd) as avg_cost,
    AVG(g.latency_ms) as avg_latency
  FROM ai_generation_history g
  LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
  WHERE g.created_at >= NOW() - INTERVAL '30 days'
  GROUP BY g.template_name
)
SELECT
  template_name,
  -- Calculate health score (0-100)
  ROUND(
    (COALESCE(rating, 0) / 5.0 * 40) +  -- 40% weight on rating
    (COALESCE(positive_rate, 0) / 100.0 * 30) +  -- 30% weight on positive feedback
    (COALESCE(cache_rate, 0) / 100.0 * 20) +  -- 20% weight on cache efficiency
    (GREATEST(0, (1 - avg_latency / 4000.0)) * 10)  -- 10% weight on latency
  ) as health_score,
  rating,
  positive_rate,
  cache_rate,
  avg_latency
FROM template_metrics
ORDER BY health_score DESC;
```

**Health score categories:**

- **90-100**: Excellent - maintain current approach
- **75-89**: Good - minor optimizations
- **60-74**: Fair - needs improvement
- **<60**: Poor - requires immediate attention

**Create action plan for low-scoring templates:**

```markdown
## Template Health Action Plan - January 2026

### Excellent (90-100)

- compliance_narrative: 94 → No action needed
- policy_autofill: 91 → No action needed

### Good (75-89)

- policy_suggestion: 82 → Minor optimization: reduce maxTokens
- control_implementation: 78 → Test improved caching strategy

### Fair (60-74)

- control_assessment: 72 → Address confidence overestimation
- risk_analysis: 68 → Improve prompt specificity

### Poor (<60)

- policy_gap_analysis: 54 → PRIORITY: Complete prompt rewrite
  - Rating: 3.2 (target: 3.8)
  - Generic feedback: 42%
  - Action: Create v2.0 with specific examples, deploy A/B test by Jan 15
```

#### Part 4: Documentation Review (1 hour)

**Review and update:**

- [ ] Prompt engineering guide
- [ ] A/B testing playbook
- [ ] Quality monitoring runbook
- [ ] Template versioning guide
- [ ] This maintenance procedures doc

**Check for:**

- Outdated information
- New learnings to document
- Improved processes
- Missing procedures

---

## Quarterly Procedures

### End of Quarter: Strategic Review (1 day)

**Owner:** AI Quality Lead + Engineering Lead + Product Manager

#### Morning Session: Q Review (4 hours)

**Part 1: Quarterly Metrics (1 hour)**

Prepare comprehensive report:

```sql
-- Quarterly summary
SELECT
  DATE_TRUNC('month', g.created_at) as month,
  COUNT(*) as total_generations,
  AVG(f.overall_rating) as avg_rating,
  SUM(g.cost_usd) as total_cost,
  AVG(g.latency_ms) as avg_latency,
  COUNT(DISTINCT g.template_name) as active_templates
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.created_at >= DATE_TRUNC('quarter', NOW() - INTERVAL '1 quarter')
  AND g.created_at < DATE_TRUNC('quarter', NOW())
GROUP BY DATE_TRUNC('month', g.created_at)
ORDER BY month;
```

**Key metrics:**

- Total generations: [X]
- Avg rating: [X.X]
- Total cost: $[X]
- Cost per generation: $[X.XX]
- Templates launched: [X]
- Templates deprecated: [X]
- A/B tests run: [X]
- A/B tests successful: [X]

**Part 2: Achievement Review (1 hour)**

**What worked well?**

- Which prompt improvements had biggest impact?
- Which A/B tests most successful?
- Which processes most effective?

**What didn't work?**

- Which improvements failed?
- Which processes inefficient?
- What took longer than expected?

**Part 3: User Feedback Analysis (1 hour)**

```sql
-- Top feedback themes last quarter
SELECT
  unnest(issues_found) as issue,
  COUNT(*) as count,
  AVG(overall_rating) as avg_rating_when_issue
FROM ai_content_feedback
WHERE created_at >= DATE_TRUNC('quarter', NOW() - INTERVAL '1 quarter')
  AND created_at < DATE_TRUNC('quarter', NOW())
  AND issues_found IS NOT NULL
GROUP BY unnest(issues_found)
ORDER BY count DESC
LIMIT 10;
```

**Analyze:**

- What are users asking for?
- Which pain points most frequent?
- How has feedback changed over quarter?

**Part 4: Competitive Landscape (1 hour)**

**Research:**

- OpenAI model updates
- Competitor AI features
- Industry best practices
- Regulatory changes

#### Afternoon Session: Q Planning (4 hours)

**Part 1: Goal Setting (1 hour)**

Set quarterly OKRs:

```markdown
## Q1 2026 OKRs

**Objective 1: Improve Output Quality**

- KR1: Increase avg rating from 3.9 to 4.2
- KR2: Reduce "too_generic" feedback from 25% to 15%
- KR3: Achieve 85% positive feedback rate (up from 72%)

**Objective 2: Optimize Costs**

- KR1: Reduce cost per generation by 15%
- KR2: Increase cache hit rate from 48% to 60%
- KR3: Stay within $2,500/month budget

**Objective 3: Scale AI Features**

- KR1: Launch 3 new templates
- KR2: Achieve 95% uptime for all templates
- KR3: Support 5,000+ generations/day (up from 1,800)
```

**Part 2: Major Improvements Planning (2 hours)**

**Brainstorm:**

- New templates to develop
- Existing templates to rewrite
- New features (e.g., multi-step workflows)
- Infrastructure improvements

**Prioritize using ICE scoring:**

| Initiative                         | Impact (1-10) | Confidence (1-10) | Ease (1-10) | ICE Score | Priority |
| ---------------------------------- | ------------- | ----------------- | ----------- | --------- | -------- |
| Rewrite policy_gap_analysis v2.0   | 9             | 8                 | 7           | 504       | P0       |
| Add multi-turn control assessment  | 8             | 6                 | 4           | 192       | P1       |
| Implement prompt optimization tool | 7             | 7                 | 6           | 294       | P1       |
| Upgrade to GPT-4.5                 | 9             | 5                 | 3           | 135       | P2       |

**Part 3: Resource Planning (1 hour)**

**Estimate effort:**

- P0 initiatives: [X] weeks
- P1 initiatives: [X] weeks
- P2 initiatives: [X] weeks

**Assign ownership:**

- Initiative 1 → @alice (lead), @bob (support)
- Initiative 2 → @charlie (lead), @diana (support)

**Create project plan:**

- Week 1-2: [Initiative 1 Phase 1]
- Week 3-4: [Initiative 1 Phase 2]
- Week 5-6: [Initiative 2 Phase 1]
- ...

**Deliverable:** Q planning document posted to Confluence

---

## Annual Procedures

### January: Annual Audit & Planning (1 week)

**Owner:** AI Quality Team + Executive Stakeholders

#### Day 1: Year in Review

**Full-year metrics:**

```sql
-- Annual summary by quarter
SELECT
  DATE_TRUNC('quarter', g.created_at) as quarter,
  COUNT(*) as total_generations,
  AVG(f.overall_rating) as avg_rating,
  SUM(g.cost_usd) as total_cost
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.created_at >= DATE_TRUNC('year', NOW() - INTERVAL '1 year')
  AND g.created_at < DATE_TRUNC('year', NOW())
GROUP BY DATE_TRUNC('quarter', g.created_at)
ORDER BY quarter;
```

**Create annual report:**

- Total generations: [X]
- Total cost: $[X]
- Templates launched: [X]
- Quality trend: ↑/↓/→
- Key achievements
- Lessons learned

#### Day 2: Model Upgrade Evaluation

**Evaluate new OpenAI models:**

- GPT-4.5 vs GPT-4o
- Cost implications
- Performance benchmarks
- Migration effort

**Run benchmark tests:**

```typescript
// Test new model with existing prompts
const templates = ["policy_suggestion", "control_assessment", "compliance_narrative"];

for (const templateName of templates) {
  const gpt4oResult = await executeTemplate(templateName, testVars, { model: "gpt-4o-2024-08-06" });
  const gpt45Result = await executeTemplate(templateName, testVars, { model: "gpt-4.5-latest" });

  console.log(`${templateName} comparison:`);
  console.log(`  GPT-4o: Cost ${gpt4oResult.cost}, Latency ${gpt4oResult.latency}ms`);
  console.log(`  GPT-4.5: Cost ${gpt45Result.cost}, Latency ${gpt45Result.latency}ms`);
  console.log(`  Quality (manual): [Rate 1-5]`);
}
```

**Decision:** Upgrade / Wait / Test further

#### Day 3: Infrastructure Review

**Review:**

- Database performance
- Cache performance
- API reliability
- Monitoring/alerting

**Identify improvements:**

- Database indexes
- Cache storage upgrades
- Redundancy/failover
- Observability

#### Day 4: Process Improvements

**Review processes:**

- A/B testing workflow
- Incident response
- Quality monitoring
- Documentation

**Survey team:**

```markdown
## Process Improvement Survey

1. What processes worked well this year?
2. What processes were frustrating?
3. What took longer than it should?
4. What improvements would you prioritize?
```

#### Day 5: Annual Planning

**Set annual goals:**

- Quality targets
- Cost targets
- Scale targets
- Feature goals

**Create roadmap:**

```markdown
## 2026 AI Quality Roadmap

**Q1 2026: Quality Focus**

- Rewrite 3 underperforming templates
- Implement automated quality checks
- Launch expert annotation program

**Q2 2026: Scale & Reliability**

- Support 10,000 gens/day
- Achieve 99.5% uptime
- Implement multi-region deployment

**Q3 2026: Advanced Features**

- Multi-step workflows
- Custom templates per org
- Real-time quality feedback

**Q4 2026: Optimization**

- 20% cost reduction
- Sub-1000ms latency for all templates
- 90% cache hit rate
```

---

## Routine Tasks

### Daily (Automated)

**2am UTC: Automated Monitoring**

```typescript
// Cron job: 0 2 * * *
async function dailyQualityCheck() {
  const report = await aiQualityMonitor.generateDailyQualityReport();

  if (report.critical_alerts > 0) {
    await sendPagerDutyAlert(report);
  }

  if (report.high_alerts > 0) {
    await sendSlackAlert("#ai-quality-alerts", report);
  }

  await sendSlackSummary("#ai-quality", report);
}
```

### Weekly (Manual)

**Friday 2pm UTC: Quality Review Meeting**

- Review metrics
- Make A/B test decisions
- Assign action items

### Monthly (Manual)

**First Monday: Comprehensive Review**

- Monthly metrics analysis
- Cost optimization
- Template health review
- Documentation updates

### Quarterly (Manual)

**End of Quarter: Strategic Review**

- Q review
- Q planning
- Goal setting
- Roadmap updates

### Annual (Manual)

**January: Annual Audit**

- Year in review
- Model upgrades
- Infrastructure review
- Annual planning

---

## Database Maintenance

### Monthly Database Cleanup

**Archive old generation history:**

```sql
-- Archive generations older than 6 months
INSERT INTO ai_generation_history_archive
SELECT * FROM ai_generation_history
WHERE created_at < NOW() - INTERVAL '6 months';

DELETE FROM ai_generation_history
WHERE created_at < NOW() - INTERVAL '6 months';

-- Result: Reduced table size, improved query performance
```

**Archive old feedback:**

```sql
-- Archive feedback older than 12 months
INSERT INTO ai_content_feedback_archive
SELECT * FROM ai_content_feedback
WHERE created_at < NOW() - INTERVAL '12 months';

DELETE FROM ai_content_feedback
WHERE created_at < NOW() - INTERVAL '12 months';
```

**Delete deprecated templates:**

```sql
-- Delete templates deprecated >6 months ago
DELETE FROM ai_prompt_templates
WHERE status = 'archived'
  AND deprecated_at < NOW() - INTERVAL '6 months';
```

### Quarterly Database Optimization

**Reindex tables:**

```sql
REINDEX TABLE ai_generation_history;
REINDEX TABLE ai_content_feedback;
REINDEX TABLE ai_prompt_templates;
```

**Analyze tables:**

```sql
ANALYZE ai_generation_history;
ANALYZE ai_content_feedback;
ANALYZE ai_prompt_templates;
```

**Vacuum tables:**

```sql
VACUUM FULL ai_generation_history;
VACUUM FULL ai_content_feedback;
```

---

## Cache Management

### Weekly Cache Review

**Check cache performance:**

```typescript
const stats = await cache.getStats();

console.log(`Cache Hit Rate: ${stats.hitRate}%`);
console.log(`Cache Size: ${stats.sizeBytes / 1024 / 1024} MB`);
console.log(`Cache Entries: ${stats.entryCount}`);
console.log(`Evictions: ${stats.evictions}`);
```

**Clear stale cache entries:**

```typescript
// Clear cache for deprecated templates
const deprecatedTemplates = await db.query.aiPromptTemplates.findMany({
  where: eq(aiPromptTemplates.status, "deprecated"),
});

for (const template of deprecatedTemplates) {
  await cache.del(`ai:${template.templateName}:${template.versionHash}:*`);
}
```

### Monthly Cache Optimization

**Adjust TTL based on hit rates:**

```typescript
// If hit rate >70%, increase TTL to 14 days
// If hit rate <40%, decrease TTL to 3 days

const templates = await aiQualityMonitor.getQualityDashboard(30);

for (const template of templates) {
  if (template.cache_hit_rate > 70) {
    await updateCacheTTL(template.template_name, 14 * 24 * 60 * 60);
  } else if (template.cache_hit_rate < 40) {
    await updateCacheTTL(template.template_name, 3 * 24 * 60 * 60);
  }
}
```

---

## Cost Optimization

### Monthly Cost Review

**Identify high-cost templates:**

```sql
SELECT
  template_name,
  COUNT(*) as generations,
  SUM(cost_usd) as total_cost,
  AVG(cost_usd) as avg_cost,
  AVG(prompt_tokens + completion_tokens) as avg_tokens
FROM ai_generation_history
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY template_name
ORDER BY total_cost DESC;
```

**Optimization strategies:**

1. **Reduce maxTokens** (if outputs often shorter than max)
2. **Improve caching** (increase cache hit rate)
3. **Optimize prompt length** (reduce unnecessary instructions)
4. **Use cheaper models** (GPT-3.5 instead of GPT-4 where acceptable)
5. **Batch requests** (if possible)

### Quarterly Cost Targets

Set cost reduction goals:

```markdown
## Q1 2026 Cost Optimization Goals

**Current:** $2,847/month
**Target:** $2,400/month (-16%)

**Initiatives:**

1. Reduce policy_suggestion maxTokens: -$150/mo
2. Improve control_implementation cache: -$100/mo
3. Switch risk_analysis to GPT-3.5: -$80/mo
4. Optimize prompt lengths: -$117/mo

**Total Savings:** $447/mo (-16%)
```

---

## Performance Tuning

### Monitor Latency

**Set latency targets:**
| Template | Target P50 | Target P95 | Target P99 |
|----------|-----------|------------|------------|
| Simple (policy_autofill) | <1000ms | <1500ms | <2000ms |
| Moderate (policy_suggestion) | <2000ms | <3000ms | <4000ms |
| Complex (control_assessment) | <3000ms | <4000ms | <5000ms |

**Track latency:**

```sql
SELECT
  template_name,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY latency_ms) as p50,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY latency_ms) as p95,
  PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) as p99
FROM ai_generation_history
WHERE created_at >= NOW() - INTERVAL '7 days'
GROUP BY template_name;
```

### Optimize Slow Templates

**If latency exceeds targets:**

1. Reduce prompt length
2. Reduce maxTokens
3. Check OpenAI API status
4. Consider caching more aggressively
5. Review network latency

---

## Summary Checklist

### Daily

- [ ] Check overnight alerts (2am automated + 9am manual review)
- [ ] Review dashboard for anomalies
- [ ] Spot-check quality (5 samples)

### Weekly

- [ ] Monday: Plan week's work
- [ ] Wednesday: Mid-week check
- [ ] Friday: Team review meeting + A/B test decisions

### Monthly

- [ ] Comprehensive metrics review
- [ ] Cost analysis + optimization
- [ ] Template health review
- [ ] Documentation updates
- [ ] Database cleanup

### Quarterly

- [ ] Strategic review
- [ ] Q planning + OKR setting
- [ ] Database optimization
- [ ] Infrastructure review

### Annual

- [ ] Year in review
- [ ] Model upgrade evaluation
- [ ] Annual planning
- [ ] Roadmap creation

---

**Document Version:** 1.0
**Last Updated:** January 6, 2026
**Maintained By:** AI Quality Team
**Related Docs:**

- [AI Quality Monitoring Runbook](./AI_QUALITY_MONITORING.md)
- [AI A/B Testing Playbook](./AI_AB_TESTING_PLAYBOOK.md)
- [AI Template Versioning](./AI_TEMPLATE_VERSIONING.md)
- [AI Prompt Engineering Guide](./AI_PROMPT_ENGINEERING_GUIDE.md)
