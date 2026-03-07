-- Migration 0011: Add signing_mode to bitcoin_anchors
--
-- Tracks whether each anchor was signed via KMS HSM, local WIF, or simulation.
-- Values: 'kms' | 'local' | 'simulation'
-- Back-fill: all existing rows are set to 'simulation' (safe default — real
-- anchors with known signing mode will be written correctly on next anchor cycle).

ALTER TABLE bitcoin_anchors
  ADD COLUMN IF NOT EXISTS signing_mode VARCHAR(16) NOT NULL DEFAULT 'simulation';
