-- Migration: Add Mission Control Preferences
-- Date: 2026-01-06
-- Description: Adds mission_control_prefs JSONB column to user_preferences table for storing mission control dashboard settings
-- Impact: Enables server-side persistence of mission control preferences (favorites, pinned features, expanded domains, etc.)
-- Estimated Time: <1 minute
-- Rollback: See 002_add_mission_control_prefs_rollback.sql

-- ============================================
-- USER PREFERENCES TABLE
-- ============================================

-- Add mission_control_prefs column with default empty JSON object
ALTER TABLE user_preferences
ADD COLUMN IF NOT EXISTS mission_control_prefs JSONB DEFAULT '{}'::jsonb;

-- Add comment for documentation
COMMENT ON COLUMN user_preferences.mission_control_prefs IS 'Stores mission control dashboard preferences including favorites, pinnedFeatures, expandedDomains, recentSearches, recent access, welcomeBannerDismissed, and quickStartTasks';

-- Create index for efficient JSONB queries (optional, but recommended for large datasets)
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_prefs_mc_prefs
--   ON user_preferences USING GIN (mission_control_prefs);
