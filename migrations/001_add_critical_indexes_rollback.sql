-- Rollback Migration: Remove Critical Performance Indexes
-- Date: 2026-01-05
-- Description: Removes indexes added in 001_add_critical_indexes.sql
-- WARNING: Rolling back will degrade performance significantly

-- ============================================
-- REMOVE USER & AUTHENTICATION INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_users_email;
DROP INDEX CONCURRENTLY IF EXISTS idx_users_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_sessions_user_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_sessions_expires_at;

-- ============================================
-- REMOVE ORGANIZATION INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_org_profiles_created_at;
DROP INDEX CONCURRENTLY IF EXISTS idx_org_members_org_user;

-- ============================================
-- REMOVE DSAR INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_dsars_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_dsars_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_dsars_due_date;
DROP INDEX CONCURRENTLY IF EXISTS idx_dsars_created_at;
DROP INDEX CONCURRENTLY IF EXISTS idx_dsars_org_status;

-- ============================================
-- REMOVE POLICY INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_policies_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_policies_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_policies_category;
DROP INDEX CONCURRENTLY IF EXISTS idx_policy_templates_category;

-- ============================================
-- REMOVE COMPLIANCE CONTROL INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_controls_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_controls_framework;
DROP INDEX CONCURRENTLY IF EXISTS idx_controls_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_controls_org_framework;

-- ============================================
-- REMOVE INCIDENT INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_incidents_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_incidents_severity;
DROP INDEX CONCURRENTLY IF EXISTS idx_incidents_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_incidents_created_at;

-- ============================================
-- REMOVE AUDIT LOG INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_audit_log_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_log_user_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_log_created_at;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_log_action;

-- ============================================
-- REMOVE BLOCKCHAIN INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_travel_rule_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_travel_rule_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_blockchain_conn_org_id;

-- ============================================
-- REMOVE NOTIFICATION INDEXES
-- ============================================

DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_org_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_user_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_read;
DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_created_at;

-- Rollback complete
