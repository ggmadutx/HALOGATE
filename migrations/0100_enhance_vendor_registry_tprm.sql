/**
 * Migration: Enhance Vendor Registry for Complete TPRM
 * Date: 2026-01-17
 * Purpose: Add contract management, SLA tracking, questionnaire integration,
 *          compliance monitoring, and incident tracking to vendor_registry
 *
 * CRITICAL FIX: Consolidates three vendor schemas into unified vendor_registry
 *
 * Features Added:
 * - Contract management (renewal dates, notice periods, auto-renew)
 * - SLA tracking (response time, resolution time, uptime, violations)
 * - Questionnaire integration (status, scores, dates)
 * - Assessment aggregates (count, scores, dates)
 * - Document management (count, last upload)
 * - Compliance monitoring (status, check dates, cert expiry)
 * - Incident tracking (count, severity, dates)
 * - Sub-processor relationships (parent-child tracking)
 * - Vendor categorization (for UI filtering)
 * - Notes fields (public and internal)
 */

-- ============================================================================
-- STEP 1: Add new columns to vendor_registry
-- ============================================================================

-- Category for UI filtering (from third_party_vendors schema)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS category VARCHAR;

-- Sub-processor tracking
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS is_sub_processor BOOLEAN DEFAULT FALSE;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS parent_vendor_id VARCHAR REFERENCES vendor_registry(id) ON DELETE SET NULL;

-- Contract Management (HIGH PRIORITY FIX)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_start_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_end_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_renewal_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_notice_period_days INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT FALSE;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_value NUMERIC(15, 2);
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_document_path VARCHAR;

-- SLA Tracking (HIGH PRIORITY FIX)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS sla_response_time_hours INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS sla_resolution_time_hours INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS sla_uptime_percentage NUMERIC(5, 2);
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_sla_violation_date TIMESTAMP;

-- Questionnaire Tracking (HIGH PRIORITY FIX)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_status VARCHAR; -- not_sent, sent, in_progress, completed, overdue
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_last_sent_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_last_completed_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_score INTEGER;

-- Assessment Tracking (cached aggregates for performance)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS assessment_count INTEGER DEFAULT 0;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_assessment_score INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_assessment_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS next_assessment_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS average_assessment_score INTEGER;

-- Document Management
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS documents_count INTEGER DEFAULT 0;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_document_upload_date TIMESTAMP;

-- Compliance Monitoring (HIGH PRIORITY FIX)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS certification_expiry_date TIMESTAMP; -- Earliest cert expiry
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_compliance_check_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS compliance_status VARCHAR; -- compliant, at_risk, non_compliant

-- Incident Tracking (HIGH PRIORITY FIX)
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS incident_count INTEGER DEFAULT 0;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_incident_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_incident_severity VARCHAR; -- low, medium, high, critical

-- Notes & History
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS internal_notes TEXT; -- Private notes for internal team

-- ============================================================================
-- STEP 2: Create indexes for new fields (performance optimization)
-- ============================================================================

CREATE INDEX IF NOT EXISTS vendor_registry_category_idx ON vendor_registry(category);
CREATE INDEX IF NOT EXISTS vendor_registry_contract_renewal_idx ON vendor_registry(contract_renewal_date) WHERE contract_renewal_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS vendor_registry_questionnaire_status_idx ON vendor_registry(questionnaire_status);
CREATE INDEX IF NOT EXISTS vendor_registry_compliance_status_idx ON vendor_registry(compliance_status);
CREATE INDEX IF NOT EXISTS vendor_registry_sub_processor_idx ON vendor_registry(is_sub_processor) WHERE is_sub_processor = TRUE;
CREATE INDEX IF NOT EXISTS vendor_registry_next_assessment_idx ON vendor_registry(next_assessment_date) WHERE next_assessment_date IS NOT NULL;

-- ============================================================================
-- STEP 3: Migrate data from third_party_vendors (if table exists)
-- ============================================================================

DO $$
DECLARE
  table_exists BOOLEAN;
  migrated_count INTEGER := 0;
BEGIN
  -- Check if third_party_vendors table exists
  SELECT EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name = 'third_party_vendors'
  ) INTO table_exists;

  IF table_exists THEN
    RAISE NOTICE 'Found third_party_vendors table, starting migration...';

    -- Migrate vendors that don't exist in vendor_registry
    WITH inserted AS (
      INSERT INTO vendor_registry (
        id, org_profile_id, name, description, vendor_type,
        contact_name, contact_email, website,
        risk_level, status,
        category, -- NEW: from third_party_vendors
        last_assessment_date, -- from lastAssessmentDate
        next_assessment_date, -- from nextAssessmentDate
        created_at, updated_at
      )
      SELECT
        tpv.id,
        tpv.org_profile_id,
        tpv.vendor_name,
        tpv.description,
        COALESCE(tpv.vendor_type, 'processor')::varchar as vendor_type,
        tpv.contact_name,
        tpv.contact_email,
        tpv.website,
        COALESCE(tpv.risk_level, 'medium')::vendor_risk_level as risk_level,
        'pending_review'::vendor_status as status,
        tpv.category::varchar, -- Migrate category
        tpv.last_assessment_date,
        tpv.next_assessment_date,
        tpv.created_at,
        tpv.updated_at
      FROM third_party_vendors tpv
      WHERE NOT EXISTS (
        SELECT 1 FROM vendor_registry vr
        WHERE vr.name = tpv.vendor_name
        AND vr.org_profile_id = tpv.org_profile_id
      )
      ON CONFLICT (id) DO NOTHING
      RETURNING *
    )
    SELECT COUNT(*) INTO migrated_count FROM inserted;

    RAISE NOTICE 'Migrated % new vendors from third_party_vendors', migrated_count;

    -- Update existing vendors with category from third_party_vendors
    UPDATE vendor_registry vr
    SET
      category = tpv.category::varchar,
      last_assessment_date = COALESCE(vr.last_assessment_date, tpv.last_assessment_date),
      next_assessment_date = COALESCE(vr.next_assessment_date, tpv.next_assessment_date)
    FROM third_party_vendors tpv
    WHERE vr.name = tpv.vendor_name
    AND vr.org_profile_id = tpv.org_profile_id
    AND (vr.category IS NULL OR vr.last_assessment_date IS NULL OR vr.next_assessment_date IS NULL);

    -- Migrate questionnaire status from DPA boolean flag
    UPDATE vendor_registry vr
    SET questionnaire_status = CASE
      WHEN tpv.data_processing_agreement = TRUE THEN 'completed'
      ELSE 'not_sent'
    END
    FROM third_party_vendors tpv
    WHERE vr.name = tpv.vendor_name
    AND vr.org_profile_id = tpv.org_profile_id
    AND vr.questionnaire_status IS NULL;

    RAISE NOTICE 'Updated existing vendors with data from third_party_vendors';

    -- Create backup of third_party_vendors before deprecation
    CREATE TABLE IF NOT EXISTS third_party_vendors_backup_20260117 AS
    SELECT * FROM third_party_vendors;

    RAISE NOTICE 'Created backup: third_party_vendors_backup_20260117';

  ELSE
    RAISE NOTICE 'third_party_vendors table not found, skipping migration';
  END IF;
END $$;

-- ============================================================================
-- STEP 4: Update foreign keys from related tables
-- ============================================================================

-- Update vendor_assessments to reference vendor_registry (if table exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name = 'vendor_assessments'
  ) THEN
    -- Drop old foreign key constraint
    ALTER TABLE vendor_assessments
      DROP CONSTRAINT IF EXISTS vendor_assessments_vendor_id_third_party_vendors_id_fk;

    -- Add new foreign key to vendor_registry
    ALTER TABLE vendor_assessments
      DROP CONSTRAINT IF EXISTS vendor_assessments_vendor_id_vendor_registry_id_fk;

    ALTER TABLE vendor_assessments
      ADD CONSTRAINT vendor_assessments_vendor_id_vendor_registry_id_fk
      FOREIGN KEY (vendor_id) REFERENCES vendor_registry(id) ON DELETE CASCADE;

    RAISE NOTICE 'Updated vendor_assessments foreign key to vendor_registry';
  ELSE
    RAISE NOTICE 'vendor_assessments table not found, skipping foreign key update';
  END IF;
END $$;

-- Update vendor_questionnaires to reference vendor_registry (if table exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name = 'vendor_questionnaires'
  ) THEN
    -- Drop old foreign key constraint
    ALTER TABLE vendor_questionnaires
      DROP CONSTRAINT IF EXISTS vendor_questionnaires_vendor_id_third_party_vendors_id_fk;

    -- Add new foreign key to vendor_registry
    ALTER TABLE vendor_questionnaires
      DROP CONSTRAINT IF EXISTS vendor_questionnaires_vendor_id_vendor_registry_id_fk;

    ALTER TABLE vendor_questionnaires
      ADD CONSTRAINT vendor_questionnaires_vendor_id_vendor_registry_id_fk
      FOREIGN KEY (vendor_id) REFERENCES vendor_registry(id) ON DELETE CASCADE;

    RAISE NOTICE 'Updated vendor_questionnaires foreign key to vendor_registry';
  ELSE
    RAISE NOTICE 'vendor_questionnaires table not found, skipping foreign key update';
  END IF;
END $$;

-- ============================================================================
-- STEP 5: Initialize assessment aggregates from existing assessments
-- ============================================================================

-- Calculate assessment counts and scores for each vendor
WITH assessment_stats AS (
  SELECT
    vendor_id,
    COUNT(*) as total_assessments,
    MAX(overall_score) as last_score,
    AVG(overall_score)::integer as avg_score,
    MAX(assessment_date) as last_date
  FROM vendor_assessments
  WHERE vendor_id IN (SELECT id FROM vendor_registry)
  GROUP BY vendor_id
)
UPDATE vendor_registry vr
SET
  assessment_count = ass.total_assessments,
  last_assessment_score = ass.last_score,
  average_assessment_score = ass.avg_score,
  last_assessment_date = ass.last_date
FROM assessment_stats ass
WHERE vr.id = ass.vendor_id;

-- ============================================================================
-- STEP 6: Data validation checks
-- ============================================================================

DO $$
DECLARE
  vendor_count INTEGER;
  orphaned_dpas INTEGER;
  orphaned_assessments INTEGER;
  duplicate_vendors INTEGER;
BEGIN
  -- Count total vendors
  SELECT COUNT(*) INTO vendor_count FROM vendor_registry;
  RAISE NOTICE 'Total vendors in registry: %', vendor_count;

  -- Check for orphaned DPAs
  SELECT COUNT(*) INTO orphaned_dpas
  FROM data_processing_agreements
  WHERE vendor_id NOT IN (SELECT id FROM vendor_registry);

  IF orphaned_dpas > 0 THEN
    RAISE WARNING 'Found % orphaned DPAs (vendor_id references non-existent vendors)', orphaned_dpas;
  ELSE
    RAISE NOTICE 'All DPAs have valid vendor references';
  END IF;

  -- Check for orphaned assessments
  IF EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_name = 'vendor_assessments'
  ) THEN
    SELECT COUNT(*) INTO orphaned_assessments
    FROM vendor_assessments
    WHERE vendor_id NOT IN (SELECT id FROM vendor_registry);

    IF orphaned_assessments > 0 THEN
      RAISE WARNING 'Found % orphaned assessments (vendor_id references non-existent vendors)', orphaned_assessments;
    ELSE
      RAISE NOTICE 'All assessments have valid vendor references';
    END IF;
  END IF;

  -- Check for duplicate vendors
  SELECT COUNT(*) INTO duplicate_vendors
  FROM (
    SELECT name, headquarters_country, COUNT(*)
    FROM vendor_registry
    GROUP BY name, headquarters_country
    HAVING COUNT(*) > 1
  ) duplicates;

  IF duplicate_vendors > 0 THEN
    RAISE WARNING 'Found % duplicate vendors (same name + country)', duplicate_vendors;
  ELSE
    RAISE NOTICE 'No duplicate vendors found';
  END IF;
END $$;

-- ============================================================================
-- STEP 7: Create helper functions for vendor management
-- ============================================================================

-- Function to calculate vendor compliance status
CREATE OR REPLACE FUNCTION calculate_vendor_compliance_status(vendor_id_param VARCHAR)
RETURNS VARCHAR
LANGUAGE plpgsql
AS $$
DECLARE
  dpa_status VARCHAR;
  cert_expiry TIMESTAMP;
  last_assessment TIMESTAMP;
  status_result VARCHAR;
BEGIN
  -- Check DPA status
  SELECT status INTO dpa_status
  FROM data_processing_agreements
  WHERE vendor_id = vendor_id_param
  AND status = 'signed'
  ORDER BY effective_date DESC
  LIMIT 1;

  -- Check certification expiry
  SELECT certification_expiry_date INTO cert_expiry
  FROM vendor_registry
  WHERE id = vendor_id_param;

  -- Check last assessment
  SELECT last_assessment_date INTO last_assessment
  FROM vendor_registry
  WHERE id = vendor_id_param;

  -- Determine compliance status
  IF dpa_status IS NULL OR dpa_status != 'signed' THEN
    status_result := 'non_compliant'; -- No valid DPA
  ELSIF cert_expiry IS NOT NULL AND cert_expiry < NOW() THEN
    status_result := 'non_compliant'; -- Expired certification
  ELSIF last_assessment IS NULL OR last_assessment < NOW() - INTERVAL '12 months' THEN
    status_result := 'at_risk'; -- No recent assessment
  ELSIF cert_expiry IS NOT NULL AND cert_expiry < NOW() + INTERVAL '30 days' THEN
    status_result := 'at_risk'; -- Certification expiring soon
  ELSE
    status_result := 'compliant';
  END IF;

  RETURN status_result;
END;
$$;

-- Function to check for upcoming contract renewals
CREATE OR REPLACE FUNCTION get_vendors_needing_renewal(days_ahead INTEGER DEFAULT 90)
RETURNS TABLE (
  vendor_id VARCHAR,
  vendor_name VARCHAR,
  contract_renewal_date TIMESTAMP,
  days_until_renewal INTEGER,
  contract_value NUMERIC
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    vr.id,
    vr.name,
    vr.contract_renewal_date,
    EXTRACT(DAY FROM (vr.contract_renewal_date - NOW()))::INTEGER as days_until_renewal,
    vr.contract_value
  FROM vendor_registry vr
  WHERE vr.contract_renewal_date IS NOT NULL
  AND vr.contract_renewal_date BETWEEN NOW() AND NOW() + (days_ahead || ' days')::INTERVAL
  AND vr.auto_renew = FALSE
  ORDER BY vr.contract_renewal_date ASC;
END;
$$;

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'MIGRATION COMPLETE: Vendor Registry Enhanced';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Added Features:';
  RAISE NOTICE '  Contract Management';
  RAISE NOTICE '  SLA Tracking';
  RAISE NOTICE '  Questionnaire Integration';
  RAISE NOTICE '  Assessment Aggregates';
  RAISE NOTICE '  Document Management';
  RAISE NOTICE '  Compliance Monitoring';
  RAISE NOTICE '  Incident Tracking';
  RAISE NOTICE '  Sub-processor Relationships';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Next Steps:';
  RAISE NOTICE '  1. Update storage layer methods';
  RAISE NOTICE '  2. Update API routes';
  RAISE NOTICE '  3. Update UI components';
  RAISE NOTICE '  4. Test vendor CRUD operations';
  RAISE NOTICE '  5. Test DPA associations';
  RAISE NOTICE '========================================';
END $$;
