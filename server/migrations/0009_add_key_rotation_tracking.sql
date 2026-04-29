-- Migration 0009: Add File Encryption Key Rotation Tracking
--
-- This migration adds support for tracking file encryption key rotations,
-- including rotation history, progress checkpoints, and key versioning.
--
-- Created: 2026-01-20
-- Purpose: Enable automated key rotation for compliance (GDPR Article 32, SOC 2 CC6.1, NIST 800-57)

-- Create file_encryption_key_rotations table for tracking rotation operations
CREATE TABLE IF NOT EXISTS file_encryption_key_rotations (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid()::text,
  key_version INTEGER NOT NULL,
  rotation_status VARCHAR NOT NULL DEFAULT 'pending',
  total_files INTEGER NOT NULL DEFAULT 0,
  files_rotated INTEGER NOT NULL DEFAULT 0,
  files_failed INTEGER NOT NULL DEFAULT 0,
  batch_size INTEGER NOT NULL DEFAULT 100,
  started_at TIMESTAMP NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP,
  failed_at TIMESTAMP,
  checkpoint_data JSONB DEFAULT '{}'::jsonb,
  error_log JSONB DEFAULT '[]'::jsonb,
  initiated_by VARCHAR NOT NULL,
  rotation_type VARCHAR NOT NULL DEFAULT 'manual',
  backup_path TEXT,
  verification_passed BOOLEAN,
  verification_details JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

  CONSTRAINT valid_rotation_status CHECK (rotation_status IN ('pending', 'in_progress', 'completed', 'failed', 'rolled_back')),
  CONSTRAINT valid_rotation_type CHECK (rotation_type IN ('manual', 'scheduled', 'emergency'))
);

-- Add key versioning and rotation tracking columns to file_uploads table
ALTER TABLE file_uploads
  ADD COLUMN IF NOT EXISTS key_version INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS last_rotated_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS rotation_count INTEGER DEFAULT 0;

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_file_encryption_key_rotations_status
  ON file_encryption_key_rotations(rotation_status);

CREATE INDEX IF NOT EXISTS idx_file_encryption_key_rotations_started_at
  ON file_encryption_key_rotations(started_at DESC);

CREATE INDEX IF NOT EXISTS idx_file_encryption_key_rotations_key_version
  ON file_encryption_key_rotations(key_version);

CREATE INDEX IF NOT EXISTS idx_file_uploads_key_version
  ON file_uploads(key_version);

CREATE INDEX IF NOT EXISTS idx_file_uploads_last_rotated_at
  ON file_uploads(last_rotated_at DESC);

-- Create updated_at trigger for file_encryption_key_rotations
CREATE OR REPLACE FUNCTION update_file_encryption_key_rotations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_file_encryption_key_rotations_updated_at
  BEFORE UPDATE ON file_encryption_key_rotations
  FOR EACH ROW
  EXECUTE FUNCTION update_file_encryption_key_rotations_updated_at();

-- Insert initial rotation record (for tracking purposes)
INSERT INTO file_encryption_key_rotations (
  id,
  key_version,
  rotation_status,
  total_files,
  files_rotated,
  started_at,
  completed_at,
  initiated_by,
  rotation_type
) VALUES (
  'initial-setup',
  1,
  'completed',
  0,
  0,
  NOW(),
  NOW(),
  'system',
  'manual'
) ON CONFLICT (id) DO NOTHING;

-- Add comment to document the table
COMMENT ON TABLE file_encryption_key_rotations IS
  'Tracks file encryption key rotation operations for compliance and audit purposes. Each rotation creates a new record with progress checkpointing for failure recovery.';

COMMENT ON COLUMN file_encryption_key_rotations.checkpoint_data IS
  'JSONB checkpoint data: {lastProcessedFileId, batchNumber, filesCompleted, errorsSinceLastCheckpoint, timestamp}';

COMMENT ON COLUMN file_encryption_key_rotations.error_log IS
  'Array of error objects: [{fileId, fileName, error, timestamp, retryCount}]';
