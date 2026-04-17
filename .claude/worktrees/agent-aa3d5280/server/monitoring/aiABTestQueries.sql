-- ============================================================================
-- AI A/B Test Monitoring Queries
-- ============================================================================
-- Purpose: Monitor A/B tests, compare template performance, and make data-driven decisions
-- Usage: Run these queries daily/weekly during A/B test periods
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. CURRENT A/B TEST STATUS
-- ----------------------------------------------------------------------------
-- Shows all templates currently in A/B testing with traffic allocation
-- ----------------------------------------------------------------------------
SELECT
  template_name,
  version,
  status,
  traffic_percentage,
  total_usages,
  average_rating,
  average_cost,
  average_latency_ms,
  activated_at,
  CASE
    WHEN total_usages < 100 THEN 'Insufficient Data (<100)'
    WHEN total_usages < 1000 THEN 'Collecting Data (100-1000)'
    ELSE 'Ready for Analysis (>1000)'
  END as data_status
FROM ai_prompt_templates
WHERE status IN ('testing', 'active')
ORDER BY template_name, traffic_percentage DESC;

-- ----------------------------------------------------------------------------
-- 2. GENERATION METRICS BY TEMPLATE VERSION (Last 7 Days)
-- ----------------------------------------------------------------------------
-- Compare key metrics between template versions
-- ----------------------------------------------------------------------------
WITH recent_generations AS (
  SELECT
    g.template_name,
    g.template_version,
    g.model_name,
    COUNT(*) as total_generations,
    AVG(g.cost_usd) as avg_cost,
    AVG(g.latency_ms) as avg_latency,
    AVG(CASE WHEN g.was_from_cache THEN 1 ELSE 0 END) * 100 as cache_hit_rate,
    SUM(g.prompt_tokens + g.completion_tokens) as total_tokens
  FROM ai_generation_history g
  WHERE g.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY g.template_name, g.template_version, g.model_name
)
SELECT
  template_name,
  template_version,
  model_name,
  total_generations,
  ROUND(avg_cost::numeric, 6) as avg_cost_usd,
  ROUND(avg_latency::numeric, 0) as avg_latency_ms,
  ROUND(cache_hit_rate::numeric, 1) as cache_hit_rate_pct,
  total_tokens,
  CASE
    WHEN total_generations >= 1000 THEN '✓ Ready'
    WHEN total_generations >= 100 THEN '⚠ Collecting'
    ELSE '✗ Insufficient'
  END as data_readiness
FROM recent_generations
ORDER BY template_name, template_version;

-- ----------------------------------------------------------------------------
-- 3. FEEDBACK METRICS BY TEMPLATE VERSION (Last 7 Days)
-- ----------------------------------------------------------------------------
-- Compare user feedback ratings between versions
-- ----------------------------------------------------------------------------
WITH recent_feedback AS (
  SELECT
    f.ai_service,
    f.prompt_version,
    COUNT(*) as feedback_count,
    AVG(f.accuracy_rating) as avg_accuracy,
    AVG(f.usefulness_rating) as avg_usefulness,
    AVG(f.overall_rating) as avg_overall,
    AVG(CASE WHEN f.overall_rating >= 4 THEN 1 ELSE 0 END) * 100 as positive_rate,
    AVG(CASE WHEN f.overall_rating <= 2 THEN 1 ELSE 0 END) * 100 as negative_rate,
    array_agg(DISTINCT unnest(f.issues_found)) FILTER (WHERE f.issues_found IS NOT NULL AND array_length(f.issues_found, 1) > 0) as common_issues
  FROM ai_content_feedback f
  WHERE f.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY f.ai_service, f.prompt_version
)
SELECT
  ai_service as template_name,
  prompt_version,
  feedback_count,
  ROUND(avg_accuracy::numeric, 2) as avg_accuracy_rating,
  ROUND(avg_usefulness::numeric, 2) as avg_usefulness_rating,
  ROUND(avg_overall::numeric, 2) as avg_overall_rating,
  ROUND(positive_rate::numeric, 1) as positive_feedback_pct,
  ROUND(negative_rate::numeric, 1) as negative_feedback_pct,
  common_issues
FROM recent_feedback
ORDER BY ai_service, prompt_version;

-- ----------------------------------------------------------------------------
-- 4. A/B TEST COMPARISON (Detailed)
-- ----------------------------------------------------------------------------
-- Compare two specific versions head-to-head
-- Replace 'policy_suggestion', '1.0.0', '1.1.0' with your template and versions
-- ----------------------------------------------------------------------------
WITH version_comparison AS (
  SELECT
    g.template_version,
    -- Generation metrics
    COUNT(*) as total_gens,
    AVG(g.cost_usd) as avg_cost,
    AVG(g.latency_ms) as avg_latency,
    AVG(CASE WHEN g.was_from_cache THEN 1 ELSE 0 END) * 100 as cache_rate,
    -- Feedback metrics (joined)
    AVG(f.overall_rating) as avg_rating,
    AVG(CASE WHEN f.overall_rating >= 4 THEN 1 ELSE 0 END) * 100 as positive_rate,
    COUNT(f.id) FILTER (WHERE f.issues_found @> ARRAY['too_generic']) as generic_issues,
    COUNT(f.id) FILTER (WHERE f.issues_found @> ARRAY['missing_details']) as missing_details
  FROM ai_generation_history g
  LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
  WHERE g.template_name = 'policy_suggestion'  -- CHANGE THIS
    AND g.template_version IN ('1.0.0', '1.1.0')  -- CHANGE THESE
    AND g.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY g.template_version
)
SELECT
  template_version,
  total_gens,
  ROUND(avg_cost::numeric, 6) as avg_cost_usd,
  ROUND(avg_latency::numeric, 0) as avg_latency_ms,
  ROUND(cache_rate::numeric, 1) as cache_hit_pct,
  ROUND(avg_rating::numeric, 2) as avg_rating,
  ROUND(positive_rate::numeric, 1) as positive_feedback_pct,
  generic_issues,
  missing_details,
  -- Scoring (40% rating, 30% cost, 20% latency, 10% positive feedback)
  ROUND(
    (COALESCE(avg_rating, 0) / 5.0 * 40) +
    ((1 - (avg_cost / NULLIF(MAX(avg_cost) OVER (), 0))) * 30) +
    ((1 - (avg_latency / NULLIF(MAX(avg_latency) OVER (), 0))) * 20) +
    (COALESCE(positive_rate, 0) / 100.0 * 10)
  , 2) as weighted_score
FROM version_comparison
ORDER BY weighted_score DESC;

-- ----------------------------------------------------------------------------
-- 5. DAILY TREND ANALYSIS
-- ----------------------------------------------------------------------------
-- Track metrics over time to spot trends during A/B test
-- ----------------------------------------------------------------------------
SELECT
  DATE(g.created_at) as date,
  g.template_version,
  COUNT(*) as daily_generations,
  AVG(g.cost_usd) as avg_cost,
  AVG(g.latency_ms) as avg_latency,
  AVG(f.overall_rating) as avg_rating,
  COUNT(f.id) FILTER (WHERE f.overall_rating >= 4) * 100.0 / NULLIF(COUNT(f.id), 0) as positive_rate
FROM ai_generation_history g
LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
WHERE g.template_name = 'policy_suggestion'  -- CHANGE THIS
  AND g.created_at >= NOW() - INTERVAL '14 days'
GROUP BY DATE(g.created_at), g.template_version
ORDER BY date DESC, g.template_version;

-- ----------------------------------------------------------------------------
-- 6. ISSUE FREQUENCY ANALYSIS
-- ----------------------------------------------------------------------------
-- Track specific issues reported by users for each version
-- ----------------------------------------------------------------------------
SELECT
  f.prompt_version,
  unnest(f.issues_found) as issue,
  COUNT(*) as issue_count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (PARTITION BY f.prompt_version), 1) as pct_of_feedback
FROM ai_content_feedback f
WHERE f.ai_service = 'policy_suggestion'  -- CHANGE THIS
  AND f.created_at >= NOW() - INTERVAL '7 days'
  AND f.issues_found IS NOT NULL
  AND array_length(f.issues_found, 1) > 0
GROUP BY f.prompt_version, unnest(f.issues_found)
ORDER BY f.prompt_version, issue_count DESC;

-- ----------------------------------------------------------------------------
-- 7. CACHE PERFORMANCE BY VERSION
-- ----------------------------------------------------------------------------
-- Analyze caching effectiveness for each template version
-- ----------------------------------------------------------------------------
SELECT
  g.template_name,
  g.template_version,
  COUNT(*) as total_requests,
  COUNT(*) FILTER (WHERE g.was_from_cache) as cache_hits,
  COUNT(*) FILTER (WHERE NOT g.was_from_cache) as cache_misses,
  ROUND(COUNT(*) FILTER (WHERE g.was_from_cache) * 100.0 / COUNT(*), 1) as cache_hit_rate,
  ROUND(AVG(g.cost_usd) FILTER (WHERE NOT g.was_from_cache)::numeric, 6) as avg_uncached_cost,
  ROUND(SUM(g.cost_usd)::numeric, 4) as total_cost,
  ROUND((COUNT(*) FILTER (WHERE g.was_from_cache) * AVG(g.cost_usd) FILTER (WHERE NOT g.was_from_cache))::numeric, 4) as estimated_cost_saved
FROM ai_generation_history g
WHERE g.created_at >= NOW() - INTERVAL '7 days'
GROUP BY g.template_name, g.template_version
ORDER BY g.template_name, g.template_version;

-- ----------------------------------------------------------------------------
-- 8. STATISTICAL SIGNIFICANCE TEST (Chi-Square Approximation)
-- ----------------------------------------------------------------------------
-- Determine if feedback differences are statistically significant
-- Note: This is a simplified check. For formal significance testing, use proper statistical tools.
-- ----------------------------------------------------------------------------
WITH feedback_counts AS (
  SELECT
    f.prompt_version,
    COUNT(*) FILTER (WHERE f.overall_rating >= 4) as positive_count,
    COUNT(*) FILTER (WHERE f.overall_rating <= 3) as not_positive_count,
    COUNT(*) as total_count
  FROM ai_content_feedback f
  WHERE f.ai_service = 'policy_suggestion'  -- CHANGE THIS
    AND f.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY f.prompt_version
)
SELECT
  prompt_version,
  positive_count,
  not_positive_count,
  total_count,
  ROUND(positive_count * 100.0 / total_count, 1) as positive_rate,
  CASE
    WHEN total_count < 30 THEN 'Insufficient Data (n<30)'
    WHEN total_count >= 100 THEN 'High Confidence (n≥100)'
    WHEN total_count >= 50 THEN 'Moderate Confidence (n≥50)'
    ELSE 'Low Confidence (n<50)'
  END as confidence_level
FROM feedback_counts
ORDER BY prompt_version;

-- ----------------------------------------------------------------------------
-- 9. COST ANALYSIS
-- ----------------------------------------------------------------------------
-- Calculate total and projected costs for each version
-- ----------------------------------------------------------------------------
WITH cost_analysis AS (
  SELECT
    g.template_name,
    g.template_version,
    COUNT(*) as generations_7d,
    SUM(g.cost_usd) as total_cost_7d,
    AVG(g.cost_usd) as avg_cost_per_gen,
    -- Project to 30 days
    (COUNT(*) * 4.3) as projected_generations_30d,
    (SUM(g.cost_usd) * 4.3) as projected_cost_30d
  FROM ai_generation_history g
  WHERE g.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY g.template_name, g.template_version
)
SELECT
  template_name,
  template_version,
  generations_7d,
  ROUND(total_cost_7d::numeric, 4) as cost_7d_usd,
  ROUND(avg_cost_per_gen::numeric, 6) as avg_cost_usd,
  ROUND(projected_generations_30d::numeric, 0) as proj_gens_30d,
  ROUND(projected_cost_30d::numeric, 2) as proj_cost_30d_usd,
  CASE
    WHEN projected_cost_30d > LAG(projected_cost_30d) OVER (PARTITION BY template_name ORDER BY template_version) THEN
      '⚠ ' || ROUND(((projected_cost_30d / NULLIF(LAG(projected_cost_30d) OVER (PARTITION BY template_name ORDER BY template_version), 0) - 1) * 100)::numeric, 1) || '% increase'
    WHEN projected_cost_30d < LAG(projected_cost_30d) OVER (PARTITION BY template_name ORDER BY template_version) THEN
      '✓ ' || ROUND(((1 - projected_cost_30d / NULLIF(LAG(projected_cost_30d) OVER (PARTITION BY template_name ORDER BY template_version), 0)) * 100)::numeric, 1) || '% decrease'
    ELSE 'First version'
  END as cost_change
FROM cost_analysis
ORDER BY template_name, template_version;

-- ----------------------------------------------------------------------------
-- 10. WINNER DETERMINATION QUERY
-- ----------------------------------------------------------------------------
-- Automated winner selection based on weighted scoring
-- Use this after 7+ days and 1000+ generations
-- ----------------------------------------------------------------------------
WITH version_metrics AS (
  SELECT
    g.template_name,
    g.template_version,
    -- Data readiness
    COUNT(*) as sample_size,
    CASE
      WHEN COUNT(*) >= 1000 THEN TRUE
      ELSE FALSE
    END as has_min_data,
    -- Performance metrics
    AVG(f.overall_rating) as avg_rating,
    AVG(g.cost_usd) as avg_cost,
    AVG(g.latency_ms) as avg_latency,
    AVG(CASE WHEN f.overall_rating >= 4 THEN 1 ELSE 0 END) * 100 as positive_rate,
    -- Issues
    COUNT(f.id) FILTER (WHERE f.issues_found @> ARRAY['too_generic']) as generic_count
  FROM ai_generation_history g
  LEFT JOIN ai_content_feedback f ON g.id = f.generation_id
  WHERE g.created_at >= NOW() - INTERVAL '7 days'
  GROUP BY g.template_name, g.template_version
),
scored_versions AS (
  SELECT
    *,
    -- Weighted score (Rating 40%, Cost 30%, Latency 20%, Positive 10%)
    (COALESCE(avg_rating, 0) / 5.0 * 40) +
    ((1 - (avg_cost / NULLIF(MAX(avg_cost) OVER (PARTITION BY template_name), 0))) * 30) +
    ((1 - (avg_latency / NULLIF(MAX(avg_latency) OVER (PARTITION BY template_name), 0))) * 20) +
    (COALESCE(positive_rate, 0) / 100.0 * 10) as weighted_score
  FROM version_metrics
)
SELECT
  template_name,
  template_version,
  sample_size,
  has_min_data,
  ROUND(avg_rating::numeric, 2) as avg_rating,
  ROUND(avg_cost::numeric, 6) as avg_cost,
  ROUND(avg_latency::numeric, 0) as avg_latency,
  ROUND(positive_rate::numeric, 1) as positive_pct,
  generic_count,
  ROUND(weighted_score::numeric, 2) as score,
  CASE
    WHEN weighted_score = MAX(weighted_score) OVER (PARTITION BY template_name) AND has_min_data THEN '🏆 WINNER'
    WHEN NOT has_min_data THEN '⏳ Need More Data'
    ELSE '❌ Not Winner'
  END as status,
  CASE
    WHEN weighted_score = MAX(weighted_score) OVER (PARTITION BY template_name) AND has_min_data THEN
      'Promote to 100% traffic and deprecate other version'
    WHEN NOT has_min_data THEN
      'Continue collecting data (need ' || (1000 - sample_size) || ' more generations)'
    ELSE
      'Consider reverting to previous version or iterating on prompts'
  END as recommendation
FROM scored_versions
ORDER BY template_name, score DESC;

-- ============================================================================
-- USAGE INSTRUCTIONS
-- ============================================================================
-- 1. Run Query #1 daily to check A/B test status
-- 2. Run Query #4 weekly to compare versions head-to-head
-- 3. Run Query #10 after 7 days to determine winner
-- 4. Use Query #5 to spot concerning trends early
-- 5. Use Query #6 to identify specific quality issues
-- ============================================================================
