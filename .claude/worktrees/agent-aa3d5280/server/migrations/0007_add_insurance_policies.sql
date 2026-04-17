-- Add Insurance Policies Table
-- For tracking cyber insurance and other insurance policies

-- Create enum for insurance policy types
CREATE TYPE insurance_policy_type AS ENUM (
  'cyber_liability',
  'errors_omissions',
  'data_breach',
  'general_liability',
  'directors_officers'
);

-- Create insurance_policies table
CREATE TABLE insurance_policies (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  org_profile_id VARCHAR REFERENCES org_profiles(id),

  -- Policy Details
  policy_type insurance_policy_type NOT NULL,
  policy_number VARCHAR NOT NULL,
  carrier VARCHAR NOT NULL,

  -- Coverage
  coverage_amount NUMERIC NOT NULL,
  deductible NUMERIC NOT NULL,
  premium NUMERIC NOT NULL,

  -- Period
  effective_date TIMESTAMP NOT NULL,
  expiration_date TIMESTAMP NOT NULL,

  -- Requirements
  security_requirements TEXT[],
  compliance_requirements_met BOOLEAN DEFAULT false,

  -- Renewal
  renewal_date TIMESTAMP,
  renewal_reminder_sent BOOLEAN DEFAULT false,

  -- Documents
  policy_document_url VARCHAR,
  application_url VARCHAR,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX insurance_org_idx ON insurance_policies(org_profile_id);
CREATE INDEX insurance_expiration_idx ON insurance_policies(expiration_date);

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
