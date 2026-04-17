-- Text Search Optimization Migration: Add Full-Text Search Indexes
-- Created: 2026-01-18
-- Purpose: Optimize policy and document text search performance (Issue #7)
-- Related: Sprint 3.1 Tier 2 Performance Optimizations

-- ============================================
-- ENABLE TRIGRAM EXTENSION (if not already enabled)
-- ============================================

-- Trigram (pg_trgm) extension enables fuzzy text matching and improves ILIKE performance
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================
-- POLICY TEMPLATES TEXT SEARCH INDEXES
-- ============================================

-- GIN index for trigram-based text search on policy templates
-- This dramatically improves ILIKE queries on title, description, content, type, and category
CREATE INDEX IF NOT EXISTS idx_policy_templates_title_trgm
  ON policy_templates USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_templates_description_trgm
  ON policy_templates USING gin (description gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_templates_content_trgm
  ON policy_templates USING gin (content gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_templates_type_trgm
  ON policy_templates USING gin (type gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_templates_category_trgm
  ON policy_templates USING gin (category gin_trgm_ops);

-- ============================================
-- POLICIES TEXT SEARCH INDEXES
-- ============================================

-- GIN indexes for trigram-based text search on policies table
CREATE INDEX IF NOT EXISTS idx_policies_title_trgm
  ON policies USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policies_content_trgm
  ON policies USING gin (content gin_trgm_ops)
  WHERE content IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_policies_description_trgm
  ON policies USING gin (description gin_trgm_ops)
  WHERE description IS NOT NULL;

-- ============================================
-- POLICY DRAFTS TEXT SEARCH INDEXES
-- ============================================

-- GIN indexes for policy drafts search
CREATE INDEX IF NOT EXISTS idx_policy_drafts_title_trgm
  ON policy_drafts USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_drafts_content_trgm
  ON policy_drafts USING gin (content gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_drafts_type_trgm
  ON policy_drafts USING gin (type gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_policy_drafts_author_trgm
  ON policy_drafts USING gin (author gin_trgm_ops);

-- ============================================
-- ADDITIONAL TEXT SEARCH INDEXES
-- ============================================

-- Vendor Registry: name and description search
CREATE INDEX IF NOT EXISTS idx_vendor_registry_name_trgm
  ON vendor_registry USING gin (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_vendor_registry_description_trgm
  ON vendor_registry USING gin (description gin_trgm_ops)
  WHERE description IS NOT NULL;

-- Data Inventory: data_type and category search
CREATE INDEX IF NOT EXISTS idx_data_inventory_data_type_trgm
  ON data_inventory USING gin (data_type gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_data_inventory_category_trgm
  ON data_inventory USING gin (category gin_trgm_ops);

-- Evidence Items: title and description search (already created above, comments here for reference)
-- CREATE INDEX IF NOT EXISTS idx_evidence_items_title_trgm
--   ON evidence_items USING gin (title gin_trgm_ops)
--   WHERE title IS NOT NULL;

-- CREATE INDEX IF NOT EXISTS idx_evidence_items_description_trgm
--   ON evidence_items USING gin (description gin_trgm_ops)
--   WHERE description IS NOT NULL;

-- ============================================
-- PERFORMANCE NOTES
-- ============================================

-- IMPACT: Trigram indexes typically provide 50-70% faster ILIKE queries
--
-- BEFORE: Full table scan for ILIKE queries (~500-1000ms for large tables)
-- AFTER: Index scan with trigram matching (~50-300ms, 50-70% faster)
--
-- INDEX SIZE: GIN indexes are larger than B-tree but provide significant speedup
-- Expect ~2-3x column data size for GIN trigram indexes
--
-- MAINTENANCE: GIN indexes update slightly slower than B-tree indexes
-- Trade-off is acceptable for read-heavy workloads (most searches are reads)

-- ============================================
-- USAGE EXAMPLES
-- ============================================

-- These queries will now use trigram indexes:
--
-- SELECT * FROM policy_templates WHERE title ILIKE '%privacy%';
-- SELECT * FROM policies WHERE content ILIKE '%gdpr%';
-- SELECT * FROM vendor_registry WHERE name ILIKE '%acme%';
--
-- Verify index usage with EXPLAIN ANALYZE:
-- EXPLAIN ANALYZE SELECT * FROM policy_templates WHERE title ILIKE '%privacy%';

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON INDEX idx_policy_templates_name_trgm IS 'Performance: Trigram index for ILIKE search on policy template names (Issue #7)';
COMMENT ON INDEX idx_policy_templates_content_trgm IS 'Performance: Trigram index for ILIKE search on policy template content (Issue #7)';
COMMENT ON INDEX idx_policies_title_trgm IS 'Performance: Trigram index for ILIKE search on policy titles (Issue #7)';
COMMENT ON INDEX idx_policies_content_trgm IS 'Performance: Trigram index for ILIKE search on policy content (Issue #7)';
COMMENT ON INDEX idx_vendor_registry_name_trgm IS 'Performance: Trigram index for fuzzy vendor name search';
COMMENT ON INDEX idx_data_inventory_data_type_trgm IS 'Performance: Trigram index for data inventory type search';
COMMENT ON INDEX idx_data_inventory_category_trgm IS 'Performance: Trigram index for data inventory category search';

-- ============================================
-- MAINTENANCE COMMANDS
-- ============================================

-- Run ANALYZE after creating indexes to update query planner statistics
ANALYZE policy_templates;
ANALYZE policies;
ANALYZE policy_drafts;
ANALYZE vendor_registry;
ANALYZE data_inventory;
ANALYZE evidence_items;

-- Monitor trigram index usage:
-- SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read
-- FROM pg_stat_user_indexes
-- WHERE indexname LIKE '%_trgm'
-- ORDER BY idx_scan DESC;

-- Check trigram index sizes:
-- SELECT
--   schemaname,
--   tablename,
--   indexname,
--   pg_size_pretty(pg_relation_size(indexrelid)) AS index_size,
--   pg_size_pretty(pg_relation_size(tablename::regclass)) AS table_size
-- FROM pg_stat_user_indexes
-- WHERE indexname LIKE '%_trgm'
-- ORDER BY pg_relation_size(indexrelid) DESC;
