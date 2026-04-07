-- Schema Reconciliation Migration - 2026-04-07
-- Adds missing columns and tables for Sovereign Tier and Compliance modules

-- 1. incident_templates: Add missing columns
ALTER TABLE incident_templates ADD COLUMN IF NOT EXISTS is_global BOOLEAN DEFAULT false;
ALTER TABLE incident_templates ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 2. audit_evidence_packages: Create missing table
CREATE TABLE IF NOT EXISTS audit_evidence_packages (
    id VARCHAR(255) PRIMARY KEY,
    org_profile_id INTEGER NOT NULL,
    package_type TEXT NOT NULL DEFAULT 'full_audit',
    framework_scope TEXT[] NOT NULL,
    status TEXT NOT NULL DEFAULT 'generating',
    total_evidence_items INTEGER DEFAULT 0,
    coverage_summary JSONB,
    integrity_hash TEXT,
    merkle_root TEXT,
    blockchain_tx_hash TEXT,
    generated_by TEXT NOT NULL,
    generated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    download_url TEXT,
    file_size_bytes INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. MiCA Completion Tables
CREATE TABLE IF NOT EXISTS mica_utility_token_requirements (
    id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
    org_profile_id VARCHAR(255) NOT NULL,
    token_name TEXT,
    requirement_type TEXT,
    description TEXT,
    compliance_status TEXT DEFAULT 'in_progress',
    evidence_reference TEXT,
    marketing_restrictions TEXT,
    whitepaper_update_frequency TEXT,
    regulatory_reference TEXT DEFAULT 'MiCA Art. 16-26',
    review_date TIMESTAMP,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mica_asset_referenced_token_obligations (
    id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
    org_profile_id VARCHAR(255) NOT NULL,
    obligation_type TEXT,
    description TEXT,
    token_identifier TEXT,
    compliance_status TEXT DEFAULT 'in_progress',
    stabilisation_mechanism TEXT,
    custody_arrangement TEXT,
    redemption_procedure TEXT,
    reserve_audit_frequency TEXT,
    regulatory_reference TEXT DEFAULT 'MiCA Art. 27-42',
    last_audit_date TIMESTAMP,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mica_emoney_token_obligations (
    id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
    org_profile_id VARCHAR(255) NOT NULL,
    obligation_type TEXT,
    description TEXT,
    token_identifier TEXT,
    compliance_status TEXT DEFAULT 'in_progress',
    redemption_policy TEXT,
    safeguarding_method TEXT,
    capital_adequacy TEXT,
    regulatory_reference TEXT DEFAULT 'MiCA Art. 43-58',
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mica_casp_operating_conditions (
    id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
    org_profile_id VARCHAR(255) NOT NULL,
    operating_condition_type TEXT,
    description TEXT,
    policy_reference TEXT,
    compliance_status TEXT DEFAULT 'in_progress',
    implementation_evidence TEXT,
    last_review_date TIMESTAMP,
    regulatory_reference TEXT DEFAULT 'MiCA Art. 67-83',
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. Update org_profiles defaults to match code
ALTER TABLE org_profiles ALTER COLUMN wallet_limit SET DEFAULT 5;
UPDATE org_profiles SET wallet_limit = 5 WHERE wallet_limit = 0 OR wallet_limit IS NULL;
