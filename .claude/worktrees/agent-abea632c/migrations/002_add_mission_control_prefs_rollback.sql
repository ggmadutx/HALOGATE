-- Rollback Migration: Remove Mission Control Preferences
-- Date: 2026-01-06
-- Description: Removes mission_control_prefs column from user_preferences table
-- Warning: This will permanently delete all mission control preferences data
-- Estimated Time: <1 minute

-- ============================================
-- USER PREFERENCES TABLE
-- ============================================

-- Drop the index first (if it was created)
-- DROP INDEX CONCURRENTLY IF EXISTS idx_user_prefs_mc_prefs;

-- Remove mission_control_prefs column
ALTER TABLE user_preferences
DROP COLUMN IF EXISTS mission_control_prefs;
