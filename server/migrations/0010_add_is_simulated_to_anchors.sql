-- Migration: Add is_simulated flag to bitcoin_anchors and evidence_verification_packages
-- Idempotent: uses IF NOT EXISTS pattern

ALTER TABLE bitcoin_anchors
  ADD COLUMN IF NOT EXISTS is_simulated BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE evidence_verification_packages
  ADD COLUMN IF NOT EXISTS is_simulated BOOLEAN NOT NULL DEFAULT false;

-- Back-fill existing rows as simulated since they were all generated pre-real-anchoring
UPDATE bitcoin_anchors SET is_simulated = true WHERE is_simulated = false;
UPDATE evidence_verification_packages SET is_simulated = true WHERE is_simulated = false;

-- Rollback:
-- ALTER TABLE bitcoin_anchors DROP COLUMN IF EXISTS is_simulated;
-- ALTER TABLE evidence_verification_packages DROP COLUMN IF EXISTS is_simulated;
