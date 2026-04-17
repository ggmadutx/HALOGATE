-- Migration: Create file_uploads table for encrypted file storage
-- Description: Adds persistent encrypted file storage with organization isolation
-- Date: 2026-01-08

CREATE TABLE IF NOT EXISTS file_uploads (
  id VARCHAR PRIMARY KEY,
  org_profile_id VARCHAR NOT NULL REFERENCES org_profiles(id) ON DELETE CASCADE,

  -- File Metadata
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mimetype TEXT NOT NULL,
  size INTEGER NOT NULL,
  encrypted_size INTEGER NOT NULL,
  file_path TEXT NOT NULL,

  -- Upload Context
  uploaded_by VARCHAR NOT NULL,
  category TEXT DEFAULT 'general',
  tags JSONB DEFAULT '[]'::jsonb,

  -- Encryption
  encryption_algorithm TEXT DEFAULT 'aes-256-gcm',

  -- Lifecycle
  status TEXT DEFAULT 'active',
  uploaded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  last_accessed_at TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS file_uploads_org_profile_id_idx ON file_uploads(org_profile_id);
CREATE INDEX IF NOT EXISTS file_uploads_status_idx ON file_uploads(status);
CREATE INDEX IF NOT EXISTS file_uploads_category_idx ON file_uploads(category);

-- Add comments for documentation
COMMENT ON TABLE file_uploads IS 'Encrypted file storage with AES-256-GCM encryption and organization isolation';
COMMENT ON COLUMN file_uploads.filename IS 'Secure generated filename with .enc extension';
COMMENT ON COLUMN file_uploads.original_filename IS 'Original user-provided filename';
COMMENT ON COLUMN file_uploads.size IS 'Original file size in bytes before encryption';
COMMENT ON COLUMN file_uploads.encrypted_size IS 'File size in bytes after encryption (includes IV and auth tag)';
COMMENT ON COLUMN file_uploads.file_path IS 'Relative path within UPLOAD_DIR (e.g., org-{id}/{filename})';
COMMENT ON COLUMN file_uploads.status IS 'File lifecycle status: active or deleted (soft delete)';
