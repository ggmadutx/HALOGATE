-- Migration: Add DSAR Verification Columns
-- Date: 2026-01-18
-- Description: Add TOTP and security question columns for DSAR verification (DSR-SOP-001 compliance)

-- Add TOTP verification columns to users table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS totp_secret VARCHAR,
ADD COLUMN IF NOT EXISTS totp_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS totp_backup_codes JSON,
ADD COLUMN IF NOT EXISTS security_questions JSON;

-- Add comments for documentation
COMMENT ON COLUMN users.totp_secret IS 'Encrypted TOTP secret for 2FA verification (AES-256-GCM)';
COMMENT ON COLUMN users.totp_enabled IS 'Whether TOTP 2FA is enabled for this user';
COMMENT ON COLUMN users.totp_backup_codes IS 'Array of backup codes for account recovery (one-time use)';
COMMENT ON COLUMN users.security_questions IS 'Security questions for DSAR verification (hashed answers with SHA-256)';

-- Create index for TOTP-enabled users (for audit queries)
CREATE INDEX IF NOT EXISTS idx_users_totp_enabled ON users(totp_enabled) WHERE totp_enabled = true;

-- Migration complete
SELECT 'DSAR verification columns added successfully' AS status;
