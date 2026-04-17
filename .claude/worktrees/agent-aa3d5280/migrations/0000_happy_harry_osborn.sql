CREATE TYPE "public"."access_review_campaign_status" AS ENUM('scheduled', 'in_progress', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."access_review_decision" AS ENUM('pending', 'certified', 'revoked', 'modified', 'escalated');--> statement-breakpoint
CREATE TYPE "public"."achievement_category" AS ENUM('onboarding', 'compliance', 'training', 'audit');--> statement-breakpoint
CREATE TYPE "public"."action_item_priority" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."activity_event_category" AS ENUM('compliance', 'data', 'security', 'operations');--> statement-breakpoint
CREATE TYPE "public"."activity_event_severity" AS ENUM('info', 'warning', 'error', 'critical');--> statement-breakpoint
CREATE TYPE "public"."admin_queue" AS ENUM('general', 'technical', 'billing', 'compliance', 'security', 'partner_support', 'enterprise');--> statement-breakpoint
CREATE TYPE "public"."agent_run_status" AS ENUM('running', 'completed', 'error', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."agent_status" AS ENUM('active', 'paused', 'error');--> statement-breakpoint
CREATE TYPE "public"."agent_type" AS ENUM('breach_sentinel', 'risk_assessment', 'control_drift', 'policy_monitor', 'vendor_risk');--> statement-breakpoint
CREATE TYPE "public"."ai_assessment_status" AS ENUM('draft', 'in_review', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."ai_content_type" AS ENUM('policy', 'control', 'assessment', 'guidance', 'narrative', 'mapping', 'gap_report', 'evidence', 'recommendation');--> statement-breakpoint
CREATE TYPE "public"."ai_deployment_status" AS ENUM('development', 'testing', 'production', 'retired');--> statement-breakpoint
CREATE TYPE "public"."ai_feedback_status" AS ENUM('pending', 'reviewed', 'actioned', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."ai_policy_status" AS ENUM('draft', 'active', 'archived');--> statement-breakpoint
CREATE TYPE "public"."ai_policy_type" AS ENUM('acceptable_use', 'training_data', 'model_validation', 'monitoring', 'incident_response');--> statement-breakpoint
CREATE TYPE "public"."ai_risk_category" AS ENUM('unacceptable', 'high', 'limited', 'minimal');--> statement-breakpoint
CREATE TYPE "public"."ai_service_type" AS ENUM('control_suggestions', 'policy_generation', 'policy_auto_fill', 'control_guidance', 'control_assessment', 'compliance_narrative', 'framework_mapping', 'gap_analysis', 'evidence_generation', 'risk_prediction');--> statement-breakpoint
CREATE TYPE "public"."ai_type" AS ENUM('machine_learning', 'deep_learning', 'nlp', 'computer_vision', 'generative_ai', 'other');--> statement-breakpoint
CREATE TYPE "public"."airdrop_compliance_status" AS ENUM('planning', 'in_progress', 'pending_review', 'completed');--> statement-breakpoint
CREATE TYPE "public"."alert_impact_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."alert_severity" AS ENUM('critical', 'high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."alert_status" AS ENUM('new', 'acknowledged', 'resolved', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."anomaly_type" AS ENUM('resource_hog', 'request_spike', 'high_error_rate', 'connection_pool_exhaust', 'latency_outlier', 'data_volume_spike');--> statement-breakpoint
CREATE TYPE "public"."api_key_status" AS ENUM('active', 'revoked', 'expired');--> statement-breakpoint
CREATE TYPE "public"."artifact_type" AS ENUM('whitepaper', 'ixbrl_report', 'ict_control', 'audit_report', 'policy_document', 'evidence');--> statement-breakpoint
CREATE TYPE "public"."assessment_status" AS ENUM('in_progress', 'completed', 'expired');--> statement-breakpoint
CREATE TYPE "public"."assignment_scope" AS ENUM('individual', 'department', 'all_users');--> statement-breakpoint
CREATE TYPE "public"."attestation_doc_type" AS ENUM('policy', 'procedure', 'training', 'risk_assessment', 'dpia', 'vendor_agreement', 'compliance_cert', 'audit_finding', 'incident_report', 'custom');--> statement-breakpoint
CREATE TYPE "public"."attestation_status" AS ENUM('pending', 'signed', 'declined', 'expired', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."audit_framework" AS ENUM('soc2_type1', 'soc2_type2', 'iso27001', 'iso27701', 'pci_dss', 'hipaa', 'gdpr', 'ccpa', 'custom');--> statement-breakpoint
CREATE TYPE "public"."audit_package_status" AS ENUM('draft', 'in_progress', 'ready', 'submitted', 'accepted');--> statement-breakpoint
CREATE TYPE "public"."audit_upload_status" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."automation_level" AS ENUM('full', 'semi', 'assisted', 'manual');--> statement-breakpoint
CREATE TYPE "public"."automation_readiness" AS ENUM('low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."automation_trigger" AS ENUM('onboarding_complete', 'pia_high_risk', 'incident_created', 'dsar_received', 'key_scheduled_deletion', 'policy_expiring', 'training_overdue', 'playbook_milestone_complete', 'vendor_review_due', 'manual');--> statement-breakpoint
CREATE TYPE "public"."bcdr_test_status" AS ENUM('scheduled', 'in_progress', 'passed', 'passed_with_findings', 'failed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."bcdr_test_type" AS ENUM('tabletop', 'walkthrough', 'simulation', 'full_failover', 'restore_test');--> statement-breakpoint
CREATE TYPE "public"."billing_account_status" AS ENUM('active', 'suspended', 'cancelled', 'past_due');--> statement-breakpoint
CREATE TYPE "public"."billing_cycle_frequency" AS ENUM('monthly', 'quarterly', 'annual');--> statement-breakpoint
CREATE TYPE "public"."blockchain_business_type" AS ENUM('crypto_exchange', 'defi_protocol', 'nft_marketplace', 'dao', 'custodian', 'stablecoin_issuer', 'wallet_provider', 'mining_pool', 'other');--> statement-breakpoint
CREATE TYPE "public"."blockchain_compliance_content_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."blockchain_compliance_content_type" AS ENUM('workbook', 'workflow', 'policy', 'procedure', 'standard', 'guideline', 'assessment', 'checklist', 'template');--> statement-breakpoint
CREATE TYPE "public"."blockchain_compliance_feature_area" AS ENUM('ixbrl_whitepaper', 'carf_tax', 'executive_liability', 'travel_rule', 'market_abuse', 'nca_passport');--> statement-breakpoint
CREATE TYPE "public"."blockchain_connection_status" AS ENUM('pending_setup', 'credentials_required', 'testing', 'active', 'paused', 'error', 'disconnected');--> statement-breakpoint
CREATE TYPE "public"."blockchain_connection_type" AS ENUM('api_direct', 'webhook_inbound', 'travel_rule_network', 'rpc_node', 'batch_upload', 'custody_api');--> statement-breakpoint
CREATE TYPE "public"."blockchain_customer_type" AS ENUM('centralized_exchange', 'decentralized_exchange', 'defi_protocol', 'stablecoin_issuer', 'nft_marketplace', 'dao', 'custodian', 'payment_processor', 'wallet_provider', 'bridge_operator', 'other');--> statement-breakpoint
CREATE TYPE "public"."blockchain_network" AS ENUM('ethereum', 'polygon', 'bitcoin', 'solana', 'avalanche', 'arbitrum', 'optimism', 'base', 'bnb_chain');--> statement-breakpoint
CREATE TYPE "public"."blockchain_provider" AS ENUM('chainalysis', 'elliptic', 'trm_labs', 'scorechain', 'custom');--> statement-breakpoint
CREATE TYPE "public"."blockchain_type" AS ENUM('public', 'private', 'consortium', 'hybrid');--> statement-breakpoint
CREATE TYPE "public"."breach_notification_status" AS ENUM('assessment', 'notification_required', 'notification_sent', 'no_notification_required');--> statement-breakpoint
CREATE TYPE "public"."byok_key_status" AS ENUM('pending_verification', 'verified', 'active', 'suspended', 'revoked', 'expired');--> statement-breakpoint
CREATE TYPE "public"."byok_key_type" AS ENUM('SYMMETRIC_DEFAULT', 'RSA_2048', 'RSA_4096', 'ECC_NIST_P256', 'ECC_NIST_P384');--> statement-breakpoint
CREATE TYPE "public"."calendar_event_type" AS ENUM('policy_review', 'audit', 'vendor_assessment', 'training_deadline', 'compliance_deadline', 'incident_followup', 'custom');--> statement-breakpoint
CREATE TYPE "public"."carf_obligation_status" AS ENUM('pending', 'paid', 'overdue');--> statement-breakpoint
CREATE TYPE "public"."carf_report_status" AS ENUM('draft', 'calculating', 'ready', 'submitted', 'acknowledged');--> statement-breakpoint
CREATE TYPE "public"."carf_reportable_user_tax_status" AS ENUM('complete', 'pending_tin', 'pending_residency', 'ready');--> statement-breakpoint
CREATE TYPE "public"."carf_transaction_type" AS ENUM('buy', 'sell', 'swap', 'transfer', 'staking_reward', 'mining');--> statement-breakpoint
CREATE TYPE "public"."certification_status" AS ENUM('active', 'expired', 'pending_renewal', 'under_audit', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."certification_type" AS ENUM('iso_27001', 'soc2_type1', 'soc2_type2', 'gdpr', 'hipaa', 'pci_dss', 'fedramp', 'iso_27701', 'ccpa', 'other');--> statement-breakpoint
CREATE TYPE "public"."chain_evidence_type" AS ENUM('transaction', 'balance', 'token_balance', 'contract', 'block', 'address_history');--> statement-breakpoint
CREATE TYPE "public"."chain_network" AS ENUM('ethereum-mainnet', 'ethereum-sepolia', 'polygon-mainnet', 'polygon-amoy', 'bitcoin-mainnet', 'bitcoin-testnet', 'solana-mainnet', 'solana-devnet', 'arbitrum-mainnet', 'base-mainnet', 'avalanche-mainnet');--> statement-breakpoint
CREATE TYPE "public"."change_priority" AS ENUM('critical', 'high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."change_status" AS ENUM('draft', 'submitted', 'cab_review', 'approved', 'rejected', 'scheduled', 'in_progress', 'completed', 'failed', 'rolled_back', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."change_type" AS ENUM('standard', 'normal', 'emergency');--> statement-breakpoint
CREATE TYPE "public"."checklist_status" AS ENUM('not_started', 'in_progress', 'completed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."churn_risk_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."cms_consent_status" AS ENUM('granted', 'denied', 'withdrawn', 'expired');--> statement-breakpoint
CREATE TYPE "public"."coc_signatory_status" AS ENUM('pending', 'compliant', 'non_compliant', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."coc_status" AS ENUM('draft', 'submitted', 'under_review', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."commission_status" AS ENUM('pending', 'approved', 'paid', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."commission_type" AS ENUM('bounty', 'residual', 'bonus', 'mdf', 'clawback');--> statement-breakpoint
CREATE TYPE "public"."compliance_calendar_status" AS ENUM('upcoming', 'in_progress', 'completed', 'overdue', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."compliance_framework_category" AS ENUM('security', 'privacy', 'financial', 'blockchain_specific', 'general');--> statement-breakpoint
CREATE TYPE "public"."consent_framework" AS ENUM('gdpr', 'ccpa', 'lgpd', 'popia', 'custom');--> statement-breakpoint
CREATE TYPE "public"."consent_model" AS ENUM('opt_in', 'opt_out', 'notice_only');--> statement-breakpoint
CREATE TYPE "public"."consent_purpose" AS ENUM('marketing', 'analytics', 'personalization', 'third_party_sharing', 'cross_border_transfer', 'profiling', 'automated_decisions', 'biometric_processing', 'wallet_linking', 'kyc_verification');--> statement-breakpoint
CREATE TYPE "public"."consent_status" AS ENUM('granted', 'denied', 'withdrawn', 'expired', 'pending');--> statement-breakpoint
CREATE TYPE "public"."control_domain" AS ENUM('governance', 'technical_privacy', 'individual_rights', 'security_incident', 'data_minimization', 'code_security', 'key_management', 'access_control', 'logging', 'vendor_risk');--> statement-breakpoint
CREATE TYPE "public"."control_frequency" AS ENUM('per_request', 'continuous', 'daily', 'weekly', 'monthly', 'annually');--> statement-breakpoint
CREATE TYPE "public"."control_status" AS ENUM('not_implemented', 'in_progress', 'implemented', 'verified', 'failed');--> statement-breakpoint
CREATE TYPE "public"."cookie_compliance_status" AS ENUM('compliant', 'warning', 'non-compliant');--> statement-breakpoint
CREATE TYPE "public"."cookie_scanner_status" AS ENUM('pending', 'scanning', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."crypto_shredding_session_status" AS ENUM('initialized', 'dek_generated', 'data_encrypted', 'pre_destruction_verified', 'key_destroyed', 'destruction_verified', 'certificate_generated', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."customer_alert_status" AS ENUM('active', 'acknowledged', 'resolved', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."customer_alert_type" AS ENUM('inactivity', 'declining_health', 'onboarding_stuck', 'feature_underutilization', 'support_escalation', 'churn_risk');--> statement-breakpoint
CREATE TYPE "public"."data_classification" AS ENUM('public', 'internal', 'confidential', 'secret');--> statement-breakpoint
CREATE TYPE "public"."data_flow_destination_type" AS ENUM('internal', 'external');--> statement-breakpoint
CREATE TYPE "public"."data_flow_type" AS ENUM('collection', 'processing', 'storage', 'transfer');--> statement-breakpoint
CREATE TYPE "public"."data_source_type" AS ENUM('postgresql', 'mysql', 'mongodb', 's3', 'azure_blob', 'gcs', 'salesforce', 'hubspot', 'snowflake', 'bigquery', 'api_endpoint', 'file_system', 'other');--> statement-breakpoint
CREATE TYPE "public"."demo_request_status" AS ENUM('new', 'contacted', 'scheduled', 'completed', 'declined');--> statement-breakpoint
CREATE TYPE "public"."document_acceptance_method" AS ENUM('click_through', 'electronic_signature', 'implicit', 'api');--> statement-breakpoint
CREATE TYPE "public"."document_change_type" AS ENUM('major', 'minor', 'patch');--> statement-breakpoint
CREATE TYPE "public"."document_hierarchy_level" AS ENUM('policy', 'standard', 'procedure', 'guideline', 'work_instruction');--> statement-breakpoint
CREATE TYPE "public"."document_version_status" AS ENUM('draft', 'published', 'archived', 'superseded');--> statement-breakpoint
CREATE TYPE "public"."dora_incident_classification" AS ENUM('major', 'significant', 'minor', 'near_miss');--> statement-breakpoint
CREATE TYPE "public"."dora_resilience_session_status" AS ENUM('initialized', 'entity_classified', 'ict_assessed', 'third_party_mapped', 'incident_tested', 'bcdr_validated', 'stress_tested', 'completed');--> statement-breakpoint
CREATE TYPE "public"."dpa_engagement_status" AS ENUM('initial_contact', 'meeting_scheduled', 'under_review', 'feedback_received', 'approved', 'rejected', 'on_hold');--> statement-breakpoint
CREATE TYPE "public"."dpa_status" AS ENUM('not_started', 'draft', 'sent', 'signed', 'expired', 'terminated');--> statement-breakpoint
CREATE TYPE "public"."dpia_status" AS ENUM('draft', 'in_review', 'pending_dpo_approval', 'approved', 'approved_with_conditions', 'rejected', 'requires_consultation', 'archived');--> statement-breakpoint
CREATE TYPE "public"."dsar_status" AS ENUM('pending', 'in_progress', 'completed', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."dsar_template_type" AS ENUM('access', 'deletion', 'rectification', 'portability', 'objection');--> statement-breakpoint
CREATE TYPE "public"."dsar_type" AS ENUM('access', 'erasure', 'portability', 'rectification');--> statement-breakpoint
CREATE TYPE "public"."encryption_key_status" AS ENUM('active', 'scheduled_deletion', 'pending_shredding', 'shredded', 'verified_destroyed');--> statement-breakpoint
CREATE TYPE "public"."enforcement_type" AS ENUM('soft', 'hard');--> statement-breakpoint
CREATE TYPE "public"."escalation_issue_type" AS ENUM('technical', 'billing', 'compliance', 'security', 'integration', 'training');--> statement-breakpoint
CREATE TYPE "public"."escalation_severity" AS ENUM('p1_critical', 'p2_high', 'p3_normal');--> statement-breakpoint
CREATE TYPE "public"."escalation_status" AS ENUM('submitted', 'in_review', 'investigating', 'resolved', 'rejected', 'closed');--> statement-breakpoint
CREATE TYPE "public"."esign_status" AS ENUM('draft', 'pending', 'partially_signed', 'executed', 'declined', 'expired', 'voided');--> statement-breakpoint
CREATE TYPE "public"."event_status" AS ENUM('pending', 'processing', 'completed', 'failed', 'retrying');--> statement-breakpoint
CREATE TYPE "public"."event_topic" AS ENUM('org.created', 'org.updated', 'org.provisioned', 'org.suspended', 'org.deleted', 'partner.registered', 'partner.tier_changed', 'partner.suspended', 'submission.created', 'submission.approved', 'submission.rejected', 'submission.provisioned', 'escalation.created', 'escalation.assigned', 'escalation.escalated', 'escalation.resolved', 'lifecycle.stage_changed', 'lifecycle.task_completed', 'lifecycle.checkpoint_reached', 'trustcenter.published', 'trustcenter.updated', 'notification.created', 'notification.read');--> statement-breakpoint
CREATE TYPE "public"."evidence_collection_status" AS ENUM('scheduled', 'in_progress', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."evidence_document_type" AS ENUM('policy', 'procedure', 'screenshot', 'certificate', 'audit_report', 'training_record', 'contract', 'assessment', 'log', 'other');--> statement-breakpoint
CREATE TYPE "public"."evidence_frequency" AS ENUM('annual', 'quarterly', 'monthly', 'on_change', 'one_time');--> statement-breakpoint
CREATE TYPE "public"."evidence_link_type" AS ENUM('primary', 'supporting');--> statement-breakpoint
CREATE TYPE "public"."evidence_requirement_status" AS ENUM('compliant', 'due_soon', 'overdue', 'not_started');--> statement-breakpoint
CREATE TYPE "public"."evidence_status" AS ENUM('active', 'archived', 'expired');--> statement-breakpoint
CREATE TYPE "public"."executive_accountability_level" AS ENUM('primary', 'secondary', 'informed');--> statement-breakpoint
CREATE TYPE "public"."executive_compliance_obligation_status" AS ENUM('pending', 'compliant', 'overdue', 'escalated');--> statement-breakpoint
CREATE TYPE "public"."executive_compliance_obligation_type" AS ENUM('MiCA', 'DORA', 'AML');--> statement-breakpoint
CREATE TYPE "public"."executive_liability_event_severity" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."executive_liability_event_type" AS ENUM('breach', 'warning', 'certification_expiry', 'training_due');--> statement-breakpoint
CREATE TYPE "public"."executive_liability_role" AS ENUM('CEO', 'CCO', 'CRO', 'MLRO', 'Board');--> statement-breakpoint
CREATE TYPE "public"."executive_obligation_status" AS ENUM('pending', 'completed', 'overdue', 'waived');--> statement-breakpoint
CREATE TYPE "public"."executive_obligation_type" AS ENUM('training', 'certification', 'disclosure', 'attestation');--> statement-breakpoint
CREATE TYPE "public"."executive_risk_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."finding_category" AS ENUM('operations', 'functionality', 'gap', 'improvement', 'security', 'performance');--> statement-breakpoint
CREATE TYPE "public"."finding_severity" AS ENUM('informational', 'low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."finding_source" AS ENUM('internal_audit', 'external_audit', 'soc2_audit', 'iso_audit', 'penetration_test', 'vulnerability_scan', 'self_assessment', 'regulatory_exam', 'customer_complaint', 'incident_review');--> statement-breakpoint
CREATE TYPE "public"."finding_status" AS ENUM('identified', 'acknowledged', 'remediation_planned', 'in_remediation', 'remediation_complete', 'verification_pending', 'verified_closed', 'risk_accepted', 'deferred');--> statement-breakpoint
CREATE TYPE "public"."framework_update_status" AS ENUM('analyzing', 'controls_ready', 'deployed', 'archived');--> statement-breakpoint
CREATE TYPE "public"."gap_severity" AS ENUM('critical', 'high', 'medium', 'low', 'informational');--> statement-breakpoint
CREATE TYPE "public"."gdpr_legal_basis_type" AS ENUM('consent', 'contract', 'legal_obligation', 'vital_interests', 'public_task', 'legitimate_interests');--> statement-breakpoint
CREATE TYPE "public"."government_framework" AS ENUM('fedramp_low', 'fedramp_moderate', 'fedramp_high', 'cmmc_level_1', 'cmmc_level_2', 'cmmc_level_3', 'nist_800_53_r5', 'fisma', 'stateramp');--> statement-breakpoint
CREATE TYPE "public"."halogate_pillar" AS ENUM('isolation', 'erasure', 'transparency', 'sovereignty');--> statement-breakpoint
CREATE TYPE "public"."high_risk_trigger" AS ENUM('automated_decision_making', 'large_scale_processing', 'systematic_monitoring', 'sensitive_data', 'vulnerable_subjects', 'innovative_technology', 'cross_border_transfer', 'prevents_exercising_rights');--> statement-breakpoint
CREATE TYPE "public"."impact_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."incident_response_phase" AS ENUM('detection', 'triage', 'classification', 'containment', 'nca_notification', 'investigation', 'remediation', 'recovery', 'post_incident_review', 'closed');--> statement-breakpoint
CREATE TYPE "public"."incident_severity" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."incident_workflow_status" AS ENUM('pending', 'running', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."industry_framework" AS ENUM('tisax', 'hitrust', 'nerc_cip', 'coppa');--> statement-breakpoint
CREATE TYPE "public"."insurance_policy_type" AS ENUM('cyber_liability', 'errors_omissions', 'general_liability', 'directors_officers');--> statement-breakpoint
CREATE TYPE "public"."integration_status" AS ENUM('connected', 'disconnected', 'error');--> statement-breakpoint
CREATE TYPE "public"."integration_sync_status" AS ENUM('synced', 'pending', 'error', 'warning');--> statement-breakpoint
CREATE TYPE "public"."integration_type" AS ENUM('jira', 'servicenow', 'github', 'etherscan', 'polygonscan', 'arbiscan');--> statement-breakpoint
CREATE TYPE "public"."invitation_role" AS ENUM('admin', 'compliance_officer', 'auditor', 'viewer');--> statement-breakpoint
CREATE TYPE "public"."invitation_status" AS ENUM('pending', 'accepted', 'expired', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."invoice_status" AS ENUM('draft', 'pending', 'paid', 'partially_paid', 'overdue', 'cancelled', 'refunded');--> statement-breakpoint
CREATE TYPE "public"."isolation_check_type" AS ENUM('row_level_security', 'cross_tenant_query', 'asset_sampling', 'session_isolation', 'cache_isolation');--> statement-breakpoint
CREATE TYPE "public"."ixbrl_validation_run_status" AS ENUM('pending', 'running', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."ixbrl_validation_status" AS ENUM('pass', 'fail', 'warning');--> statement-breakpoint
CREATE TYPE "public"."ixbrl_validator_type" AS ENUM('esma', 'internal');--> statement-breakpoint
CREATE TYPE "public"."ixbrl_white_paper_status" AS ENUM('draft', 'validating', 'validated', 'submitted', 'approved');--> statement-breakpoint
CREATE TYPE "public"."journey_step_status" AS ENUM('not_started', 'in_progress', 'completed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."jurisdiction" AS ENUM('gdpr', 'uk_gdpr', 'ccpa', 'cpra', 'lgpd', 'pipl', 'pdpa_sg', 'appi', 'privacy_act_au', 'pdpa_th', 'vcdpa', 'cpa', 'ctdpa', 'ucpa', 'other');--> statement-breakpoint
CREATE TYPE "public"."known_issue_severity" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."law_enforcement_status" AS ENUM('received', 'under_review', 'approved', 'rejected', 'fulfilled', 'appealed');--> statement-breakpoint
CREATE TYPE "public"."lawful_basis" AS ENUM('consent', 'contract', 'legal_obligation', 'vital_interests', 'public_task', 'legitimate_interests');--> statement-breakpoint
CREATE TYPE "public"."legal_hierarchy_level" AS ENUM('constitutional', 'international', 'supranational', 'national', 'sectoral', 'regulatory_guidance', 'organizational');--> statement-breakpoint
CREATE TYPE "public"."liability_incident_severity" AS ENUM('minor', 'moderate', 'major', 'critical');--> statement-breakpoint
CREATE TYPE "public"."liability_incident_status" AS ENUM('open', 'investigating', 'resolved', 'escalated');--> statement-breakpoint
CREATE TYPE "public"."liability_incident_type" AS ENUM('breach', 'violation', 'negligence', 'misconduct');--> statement-breakpoint
CREATE TYPE "public"."liaison_engagement_type" AS ENUM('call', 'email', 'meeting', 'submission');--> statement-breakpoint
CREATE TYPE "public"."lifecycle_stage" AS ENUM('onboarding', 'assessment', 'implementation', 'monitoring', 'completion');--> statement-breakpoint
CREATE TYPE "public"."lifecycle_task_type" AS ENUM('assessment', 'policy', 'training', 'playbook', 'dsar', 'incident', 'vendor', 'audit', 'custom');--> statement-breakpoint
CREATE TYPE "public"."line_item_type" AS ENUM('subscription', 'overage', 'one_time', 'adjustment', 'discount');--> statement-breakpoint
CREATE TYPE "public"."market_abuse_investigation_status" AS ENUM('open', 'in_progress', 'closed_confirmed', 'closed_false_positive');--> statement-breakpoint
CREATE TYPE "public"."market_abuse_pattern_type" AS ENUM('wash_trading', 'spoofing', 'layering', 'pump_dump', 'front_running');--> statement-breakpoint
CREATE TYPE "public"."maturity_domain" AS ENUM('governance', 'risk_management', 'data_inventory', 'policies_procedures', 'training_awareness', 'subject_rights', 'incident_response', 'vendor_management', 'privacy_by_design', 'monitoring_audit');--> statement-breakpoint
CREATE TYPE "public"."maturity_level" AS ENUM('ad_hoc', 'repeatable', 'defined', 'managed', 'optimized');--> statement-breakpoint
CREATE TYPE "public"."mdf_request_status" AS ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."mdf_request_type" AS ENUM('event_sponsorship', 'digital_campaign', 'content_marketing', 'sales_enablement', 'partner_certification');--> statement-breakpoint
CREATE TYPE "public"."mica_assessment_status" AS ENUM('initialized', 'in_progress', 'completed', 'exported');--> statement-breakpoint
CREATE TYPE "public"."mica_incident_type" AS ENUM('operational_disruption', 'cyber_attack', 'data_breach', 'custody_failure', 'market_integrity', 'client_asset_loss', 'fraud_detected', 'smart_contract_exploit', 'bridge_hack', 'oracle_manipulation', 'governance_attack', 'liquidity_crisis', 'sanctions_violation', 'travel_rule_failure', 'reserve_attestation_failure');--> statement-breakpoint
CREATE TYPE "public"."milestone_type" AS ENUM('onboarding', 'compliance', 'usage', 'achievement');--> statement-breakpoint
CREATE TYPE "public"."module_vendor_status" AS ENUM('pending_review', 'approved', 'conditionally_approved', 'rejected', 'archived');--> statement-breakpoint
CREATE TYPE "public"."monitoring_body_status" AS ENUM('identified', 'contacted', 'rfp_sent', 'proposal_received', 'under_evaluation', 'shortlisted', 'selected', 'contracted', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."nca_notification_status" AS ENUM('not_required', 'pending', 'draft', 'submitted', 'acknowledged', 'under_review', 'additional_info', 'closed');--> statement-breakpoint
CREATE TYPE "public"."nca_passport_application_status" AS ENUM('draft', 'submitted', 'under_review', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."nca_passport_notification_type" AS ENUM('submission', 'acknowledgment', 'query', 'approval', 'rejection');--> statement-breakpoint
CREATE TYPE "public"."notification_audience" AS ENUM('admin', 'tenant', 'partner', 'all');--> statement-breakpoint
CREATE TYPE "public"."notification_severity" AS ENUM('info', 'success', 'warning', 'error', 'critical');--> statement-breakpoint
CREATE TYPE "public"."obligation_status" AS ENUM('not_started', 'in_progress', 'compliant', 'non_compliant', 'not_applicable');--> statement-breakpoint
CREATE TYPE "public"."onboarding_mode" AS ENUM('automated', 'manual', 'quick-start');--> statement-breakpoint
CREATE TYPE "public"."org_maturity" AS ENUM('nascent', 'developing', 'defined', 'managed', 'optimizing');--> statement-breakpoint
CREATE TYPE "public"."pam_access_level" AS ENUM('admin', 'compliance_officer', 'dpo', 'security_architect');--> statement-breakpoint
CREATE TYPE "public"."pam_request_status" AS ENUM('pending', 'approved', 'active', 'expired', 'revoked', 'denied');--> statement-breakpoint
CREATE TYPE "public"."parsed_finding_status" AS ENUM('pass', 'fail', 'partial', 'not_tested');--> statement-breakpoint
CREATE TYPE "public"."partner_coach_session_type" AS ENUM('shadow', 'support');--> statement-breakpoint
CREATE TYPE "public"."partner_deal_status" AS ENUM('pending', 'approved', 'won', 'lost');--> statement-breakpoint
CREATE TYPE "public"."path_phase" AS ENUM('assessment', 'planning', 'implementation', 'testing', 'audit', 'maintenance');--> statement-breakpoint
CREATE TYPE "public"."payment_method" AS ENUM('ach', 'wire', 'check', 'card');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded');--> statement-breakpoint
CREATE TYPE "public"."payment_terms" AS ENUM('net_15', 'net_30', 'net_45', 'net_60', 'due_on_receipt');--> statement-breakpoint
CREATE TYPE "public"."pia_status" AS ENUM('draft', 'in_review', 'approved', 'approved_with_conditions', 'rejected', 'archived');--> statement-breakpoint
CREATE TYPE "public"."platform_staff_role" AS ENUM('owner', 'operator', 'readonly');--> statement-breakpoint
CREATE TYPE "public"."playbook_category" AS ENUM('audit_prep', 'evidence_collection', 'control_implementation', 'remediation', 'interview_prep', 'documentation');--> statement-breakpoint
CREATE TYPE "public"."playbook_status" AS ENUM('not_started', 'in_progress', 'completed', 'blocked');--> statement-breakpoint
CREATE TYPE "public"."playbook_task_status" AS ENUM('not_started', 'in_progress', 'completed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."policy_status" AS ENUM('draft', 'under_review', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."policy_workspace_status" AS ENUM('draft', 'in_review', 'approved', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."portal_type" AS ENUM('admin', 'tenant', 'partner', 'public');--> statement-breakpoint
CREATE TYPE "public"."prediction_severity" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."prediction_type" AS ENUM('regulatory_change', 'control_drift', 'audit_deadline', 'evidence_expiration', 'framework_update', 'vendor_risk');--> statement-breakpoint
CREATE TYPE "public"."predictive_alert_status" AS ENUM('new', 'acknowledged', 'resolved', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."pricing_inquiry_tier" AS ENUM('starter', 'enterprise', 'sovereign');--> statement-breakpoint
CREATE TYPE "public"."privacy_approval_role" AS ENUM('product', 'legal', 'security', 'privacy', 'engineering');--> statement-breakpoint
CREATE TYPE "public"."privacy_architecture_status" AS ENUM('not_planned', 'planned', 'in_development', 'testing', 'deployed', 'verified');--> statement-breakpoint
CREATE TYPE "public"."privacy_check_status" AS ENUM('not_started', 'in_progress', 'compliant', 'non_compliant', 'not_applicable');--> statement-breakpoint
CREATE TYPE "public"."privacy_design_stage" AS ENUM('concept', 'design', 'development', 'testing', 'launch', 'post_launch');--> statement-breakpoint
CREATE TYPE "public"."privacy_notice_status" AS ENUM('published', 'draft', 'archived', 'review_needed');--> statement-breakpoint
CREATE TYPE "public"."privacy_notice_type" AS ENUM('privacy_policy', 'cookie_notice', 'terms_of_service', 'data_processing', 'consent_notice');--> statement-breakpoint
CREATE TYPE "public"."process_cadence" AS ENUM('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'annually', 'on_demand');--> statement-breakpoint
CREATE TYPE "public"."program_status" AS ENUM('draft', 'active', 'on_hold', 'completed', 'archived');--> statement-breakpoint
CREATE TYPE "public"."progress_status" AS ENUM('not_started', 'in_progress', 'blocked', 'completed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."prompt_template_status" AS ENUM('draft', 'testing', 'active', 'archived', 'deprecated');--> statement-breakpoint
CREATE TYPE "public"."proof_type" AS ENUM('pre_destruction_snapshot', 'post_destruction_test', 'hsm_deletion_receipt', 'merkle_proof', 'recovery_challenge_failure', 'witness_attestation');--> statement-breakpoint
CREATE TYPE "public"."protocol_upgrade_status" AS ENUM('proposed', 'voting', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."public_dsar_request_type" AS ENUM('access', 'deletion', 'correction', 'portability', 'opt_out', 'other');--> statement-breakpoint
CREATE TYPE "public"."public_dsar_status" AS ENUM('submitted', 'pending_verification', 'in_progress', 'completed', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."publish_status" AS ENUM('draft', 'pending_review', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."qbr_status" AS ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'rescheduled');--> statement-breakpoint
CREATE TYPE "public"."questionnaire_status" AS ENUM('not_started', 'in_progress', 'completed', 'expired');--> statement-breakpoint
CREATE TYPE "public"."rcsa_export_status" AS ENUM('pending', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."rcsa_export_type" AS ENUM('pdf', 'docx');--> statement-breakpoint
CREATE TYPE "public"."rcsa_implementation_status" AS ENUM('not_started', 'in_progress', 'implemented', 'tested');--> statement-breakpoint
CREATE TYPE "public"."recommendation_priority" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."recommendation_type" AS ENUM('next_step', 'improvement', 'compliance_gap', 'best_practice');--> statement-breakpoint
CREATE TYPE "public"."redaction_rule_type" AS ENUM('regex', 'entity_type', 'custom', 'keyword');--> statement-breakpoint
CREATE TYPE "public"."redaction_strategy" AS ENUM('mask', 'hash', 'remove', 'tokenize', 'pseudonymize');--> statement-breakpoint
CREATE TYPE "public"."regulation_scope" AS ENUM('mica', 'dora', 'gdpr', 'ccpa', 'travel_rule', 'fatf', 'eu_ai_act', 'other');--> statement-breakpoint
CREATE TYPE "public"."regulation_type" AS ENUM('gdpr', 'ccpa', 'soc2', 'mica', 'dora', 'privacy', 'data_protection', 'security', 'financial', 'healthcare', 'ai_governance', 'blockchain', 'human_rights', 'lgpd', 'pipl', 'hipaa', 'pci_dss', 'iso_27001', 'iso_27701', 'nist_csf');--> statement-breakpoint
CREATE TYPE "public"."regulatory_impact_analysis_status" AS ENUM('pending', 'in_progress', 'completed');--> statement-breakpoint
CREATE TYPE "public"."regulatory_impact" AS ENUM('critical', 'high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."regulatory_jurisdiction" AS ENUM('eu', 'us', 'uk', 'singapore', 'dubai', 'hong_kong', 'switzerland', 'japan', 'australia', 'cayman', 'bermuda', 'global');--> statement-breakpoint
CREATE TYPE "public"."regulatory_status" AS ENUM('proposed', 'consultation', 'adopted', 'effective', 'amended', 'superseded');--> statement-breakpoint
CREATE TYPE "public"."regulatory_update_status" AS ENUM('new', 'acknowledged', 'actioned', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."remediation_status" AS ENUM('open', 'in_progress', 'resolved', 'accepted', 'false_positive');--> statement-breakpoint
CREATE TYPE "public"."report_format" AS ENUM('pdf', 'csv', 'excel');--> statement-breakpoint
CREATE TYPE "public"."report_schedule" AS ENUM('daily', 'weekly', 'monthly', 'quarterly');--> statement-breakpoint
CREATE TYPE "public"."reseller_client_status" AS ENUM('submitted', 'under_review', 'approved', 'provisioning', 'active', 'rejected', 'churned');--> statement-breakpoint
CREATE TYPE "public"."reseller_tier" AS ENUM('registered', 'silver', 'gold', 'platinum');--> statement-breakpoint
CREATE TYPE "public"."risk_category" AS ENUM('data_breach', 'non_compliance', 'consent_failure', 'vendor_risk', 'data_quality', 'retention_violation', 'cross_border_transfer', 'unauthorized_access', 'transparency_failure', 'rights_violation');--> statement-breakpoint
CREATE TYPE "public"."risk_status" AS ENUM('identified', 'assessed', 'mitigating', 'accepted', 'mitigated', 'closed');--> statement-breakpoint
CREATE TYPE "public"."roadmap_phase" AS ENUM('discovery', 'policy_legal', 'technical', 'operationalization', 'testing', 'verification');--> statement-breakpoint
CREATE TYPE "public"."scan_frequency" AS ENUM('daily', 'weekly', 'monthly', 'manual');--> statement-breakpoint
CREATE TYPE "public"."scan_status" AS ENUM('pending', 'in_progress', 'completed', 'failed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."scheduled_report_type" AS ENUM('compliance_summary', 'dsar_status', 'training_progress', 'incident_report', 'audit_log');--> statement-breakpoint
CREATE TYPE "public"."security_audit_status" AS ENUM('pending', 'in_progress', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."security_maturity" AS ENUM('nascent', 'basic', 'developing', 'established', 'optimized');--> statement-breakpoint
CREATE TYPE "public"."security_posture" AS ENUM('nascent', 'developing', 'ready');--> statement-breakpoint
CREATE TYPE "public"."seed_status" AS ENUM('pending', 'running', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."service_category" AS ENUM('essential', 'important', 'nice-to-have');--> statement-breakpoint
CREATE TYPE "public"."signature_type" AS ENUM('typed', 'drawn', 'uploaded');--> statement-breakpoint
CREATE TYPE "public"."sla_status" AS ENUM('on_track', 'at_risk', 'breached');--> statement-breakpoint
CREATE TYPE "public"."smart_path_feedback_status" AS ENUM('pending', 'effective', 'ineffective', 'skipped', 'not_applicable');--> statement-breakpoint
CREATE TYPE "public"."smart_path_priority" AS ENUM('quick_win', 'critical', 'standard', 'deferred');--> statement-breakpoint
CREATE TYPE "public"."sod_conflict_severity" AS ENUM('critical', 'high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."sovereign_report_status" AS ENUM('draft', 'pending_validation', 'validation_failed', 'validated', 'pending_signature', 'signed', 'submitted', 'accepted', 'rejected', 'archived');--> statement-breakpoint
CREATE TYPE "public"."sovereign_report_type" AS ENUM('esma_esef', 'mca_white_paper', 'dora_resilience', 'vasp_registration', 'travel_rule', 'carf_dac8', 'nca_passport', 'market_abuse');--> statement-breakpoint
CREATE TYPE "public"."sox_control_category" AS ENUM('entity_level', 'itgc', 'application', 'business_process');--> statement-breakpoint
CREATE TYPE "public"."sox_test_status" AS ENUM('not_started', 'in_progress', 'passed', 'failed', 'remediation_required');--> statement-breakpoint
CREATE TYPE "public"."specialization_status" AS ENUM('earned', 'pending', 'expired', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."specialization_type" AS ENUM('hipaa', 'soc2', 'blockchain', 'gdpr', 'iso27001', 'enterprise', 'mica', 'dora', 'pci_dss', 'fedramp');--> statement-breakpoint
CREATE TYPE "public"."stablecoin_reserve_session_status" AS ENUM('initialized', 'snapshot_captured', 'merkle_generated', 'published', 'signed', 'completed');--> statement-breakpoint
CREATE TYPE "public"."stakeholder_type" AS ENUM('crypto_exchange', 'defi_protocol', 'nft_platform', 'dao', 'wallet_provider', 'infrastructure', 'industry_association', 'legal_firm', 'academic', 'other');--> statement-breakpoint
CREATE TYPE "public"."storage_location" AS ENUM('on_chain', 'off_chain', 'hybrid');--> statement-breakpoint
CREATE TYPE "public"."subscription_target_type" AS ENUM('webhook', 'automation', 'notification', 'email');--> statement-breakpoint
CREATE TYPE "public"."subscription_tier" AS ENUM('essentials', 'diy', 'starter', 'professional', 'enterprise', 'enterprise_plus', 'custom');--> statement-breakpoint
CREATE TYPE "public"."support_tier" AS ENUM('tier_1', 'tier_2', 'tier_3', 'management');--> statement-breakpoint
CREATE TYPE "public"."sync_status" AS ENUM('running', 'completed', 'failed', 'partial');--> statement-breakpoint
CREATE TYPE "public"."template_content_source" AS ENUM('ai_generated', 'manual', 'imported', 'hybrid');--> statement-breakpoint
CREATE TYPE "public"."template_doc_status" AS ENUM('draft', 'pending_review', 'approved', 'rejected', 'archived');--> statement-breakpoint
CREATE TYPE "public"."throttle_status" AS ENUM('normal', 'warning', 'throttled', 'blocked', 'exempt');--> statement-breakpoint
CREATE TYPE "public"."ticket_category" AS ENUM('technical_issue', 'feature_request', 'compliance_question', 'billing_inquiry', 'account_access', 'data_request', 'integration_help', 'training_support', 'security_concern', 'general_inquiry');--> statement-breakpoint
CREATE TYPE "public"."ticket_priority" AS ENUM('low', 'medium', 'high', 'urgent', 'critical');--> statement-breakpoint
CREATE TYPE "public"."ticket_status" AS ENUM('open', 'in_progress', 'waiting_customer', 'waiting_vendor', 'escalated', 'resolved', 'closed', 'reopened');--> statement-breakpoint
CREATE TYPE "public"."tp_vendor_category" AS ENUM('data_processor', 'cloud_provider', 'marketing', 'analytics', 'payment', 'other');--> statement-breakpoint
CREATE TYPE "public"."tp_vendor_risk_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."tp_vendor_status" AS ENUM('active', 'under_review', 'suspended', 'terminated');--> statement-breakpoint
CREATE TYPE "public"."training_status" AS ENUM('not_started', 'in_progress', 'completed');--> statement-breakpoint
CREATE TYPE "public"."transaction_flag" AS ENUM('clean', 'suspicious', 'high_value', 'mixer', 'sanctioned', 'pep', 'flagged');--> statement-breakpoint
CREATE TYPE "public"."travel_rule_session_status" AS ENUM('initialized', 'protocol_selected', 'vasp_discovered', 'message_generated', 'transmitted', 'confirmed', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."trust_center_access_level" AS ENUM('public', 'nda_required', 'customer_only');--> statement-breakpoint
CREATE TYPE "public"."trust_center_cert_status" AS ENUM('active', 'expired', 'pending', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."usage_metric" AS ENUM('dsars', 'data_items', 'regulations', 'integrations', 'users', 'ai_queries');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'compliance_officer', 'auditor', 'viewer', 'dpo', 'privacy_manager', 'privacy_analyst', 'security_architect', 'data_steward', 'executive_sponsor', 'halogate_admin', 'halogate_support', 'reseller');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'suspended', 'deactivated', 'invited');--> statement-breakpoint
CREATE TYPE "public"."vasp_licensing_session_status" AS ENUM('initialized', 'jurisdictions_selected', 'aml_assessed', 'documents_prepared', 'fit_proper_assessed', 'completed');--> statement-breakpoint
CREATE TYPE "public"."vasp_verification_status" AS ENUM('verified', 'pending', 'unverified', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."vendor_assessment_status" AS ENUM('draft', 'completed', 'approved');--> statement-breakpoint
CREATE TYPE "public"."vendor_assessment_type" AS ENUM('initial', 'periodic', 'incident_triggered');--> statement-breakpoint
CREATE TYPE "public"."vendor_questionnaire_status" AS ENUM('sent', 'in_progress', 'completed');--> statement-breakpoint
CREATE TYPE "public"."vendor_risk_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."vendor_status" AS ENUM('pending_review', 'approved', 'conditional', 'suspended', 'terminated');--> statement-breakpoint
CREATE TYPE "public"."vuln_severity" AS ENUM('critical', 'high', 'medium', 'low', 'info');--> statement-breakpoint
CREATE TYPE "public"."vuln_status" AS ENUM('open', 'in_progress', 'remediated', 'risk_accepted', 'false_positive', 'duplicate');--> statement-breakpoint
CREATE TYPE "public"."wallet_risk_level" AS ENUM('low', 'medium', 'high', 'severe', 'sanctioned');--> statement-breakpoint
CREATE TYPE "public"."webhook_delivery_status" AS ENUM('pending', 'success', 'failed', 'retrying');--> statement-breakpoint
CREATE TYPE "public"."webhook_event" AS ENUM('dsar.created', 'dsar.updated', 'dsar.completed', 'task.created', 'task.completed', 'task.overdue', 'incident.created', 'incident.resolved', 'policy.published', 'policy.expiring', 'training.completed', 'automation.triggered', 'program.generated');--> statement-breakpoint
CREATE TYPE "public"."workflow_analytics_period" AS ENUM('daily', 'weekly', 'monthly');--> statement-breakpoint
CREATE TYPE "public"."workflow_category" AS ENUM('compliance', 'vendor', 'dsar', 'breach', 'audit', 'training', 'consent', 'client_lifecycle', 'document_management', 'legal_signoff', 'incident_response', 'reseller_portal', 'billing', 'admin_operations', 'compliance_monitoring', 'vendor_management');--> statement-breakpoint
CREATE TYPE "public"."workflow_instance_status" AS ENUM('pending', 'in_progress', 'completed', 'failed', 'cancelled', 'escalated');--> statement-breakpoint
CREATE TYPE "public"."workflow_mode" AS ENUM('automated', 'manual', 'quick-start', 'guided', 'advanced');--> statement-breakpoint
CREATE TYPE "public"."workflow_step_status" AS ENUM('pending', 'in_progress', 'completed', 'failed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."workflow_step_type" AS ENUM('task', 'approval', 'notification', 'integration', 'decision', 'delay', 'automation');--> statement-breakpoint
CREATE TYPE "public"."workflow_trigger_type" AS ENUM('manual', 'scheduled', 'event', 'api');--> statement-breakpoint
CREATE TYPE "public"."zk_circuit_type" AS ENUM('compliance_attestation', 'balance_proof', 'transaction_proof', 'identity_proof', 'kyc_proof', 'data_residency', 'control_implementation', 'audit_trail');--> statement-breakpoint
CREATE TYPE "public"."zk_proof_request_status" AS ENUM('pending', 'processing', 'completed', 'failed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."zk_proof_status" AS ENUM('pending', 'generating', 'generated', 'verified', 'failed', 'expired');--> statement-breakpoint
CREATE TABLE "access_review_campaigns" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"review_type" varchar NOT NULL,
	"scope" varchar NOT NULL,
	"scope_filter" jsonb,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp NOT NULL,
	"reminder_days" integer DEFAULT 7,
	"status" "access_review_campaign_status" DEFAULT 'scheduled',
	"total_users" integer DEFAULT 0,
	"certified_count" integer DEFAULT 0,
	"revoked_count" integer DEFAULT 0,
	"pending_count" integer DEFAULT 0,
	"created_by_id" varchar,
	"reviewer_id" varchar,
	"is_admin_portal" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "access_review_certifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"user_email" varchar NOT NULL,
	"user_name" varchar,
	"current_role" varchar,
	"department" varchar,
	"last_login_at" timestamp,
	"days_since_last_login" integer,
	"account_created_at" timestamp,
	"is_inactive" boolean DEFAULT false,
	"decision" "access_review_decision" DEFAULT 'pending',
	"new_role" varchar,
	"justification" text,
	"risk_level" varchar,
	"reviewer_id" varchar,
	"reviewer_name" varchar,
	"reviewed_at" timestamp,
	"action_executed" boolean DEFAULT false,
	"executed_at" timestamp,
	"executed_by_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "activity_feed_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"user_id" varchar,
	"event_type" varchar(100) NOT NULL,
	"event_category" "activity_event_category" DEFAULT 'operations',
	"title" varchar(255),
	"description" text,
	"metadata" jsonb,
	"severity" "activity_event_severity" DEFAULT 'info',
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "agent_alerts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"severity" "alert_severity" NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text,
	"detected_at" timestamp DEFAULT now(),
	"status" "alert_status" DEFAULT 'new',
	"recommended_actions" jsonb DEFAULT '[]'::jsonb,
	"evidence_metadata" jsonb,
	"auto_remediation_available" boolean DEFAULT false,
	"acknowledged_by" varchar,
	"acknowledged_at" timestamp,
	"resolved_by" varchar,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "aggregated_wallet_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"wallet_address" varchar(255) NOT NULL,
	"chain" varchar(50),
	"aggregated_risk_score" numeric,
	"provider_scores" jsonb,
	"risk_categories" text[],
	"sanctions_match" boolean DEFAULT false,
	"policy_violations" text[],
	"last_assessed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ai_system_id" varchar,
	"assessment_type" varchar NOT NULL,
	"status" varchar DEFAULT 'pending',
	"risk_score" integer,
	"findings" text,
	"recommendations" text,
	"mitigations" jsonb,
	"assessed_by" varchar,
	"assessed_at" timestamp,
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_content_feedback" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"ai_service" "ai_service_type" NOT NULL,
	"content_type" "ai_content_type" NOT NULL,
	"content_id" varchar,
	"accuracy_rating" integer,
	"usefulness_rating" integer,
	"overall_rating" integer,
	"comment" text,
	"issues_found" text[],
	"suggestions" text,
	"ai_model_version" varchar,
	"prompt_version" varchar,
	"was_from_cache" boolean DEFAULT false,
	"processing_time_ms" integer,
	"token_usage" integer,
	"status" "ai_feedback_status" DEFAULT 'pending',
	"reviewed_by" varchar,
	"reviewed_at" timestamp,
	"review_notes" text,
	"action_taken" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_conversations" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar,
	"user_id" varchar(255),
	"title" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_generation_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"template_id" integer,
	"template_name" varchar NOT NULL,
	"template_version" varchar NOT NULL,
	"content_type" varchar NOT NULL,
	"content_id" varchar,
	"user_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"model_name" varchar NOT NULL,
	"was_from_cache" boolean DEFAULT false,
	"prompt_tokens" integer,
	"completion_tokens" integer,
	"total_tokens" integer,
	"cost_usd" numeric(10, 6),
	"latency_ms" integer,
	"input_variables" jsonb,
	"output_sample" text,
	"feedback_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_governance_policies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"policy_name" varchar NOT NULL,
	"policy_type" "ai_policy_type" NOT NULL,
	"content" text,
	"version" varchar DEFAULT '1.0',
	"status" "ai_policy_status" DEFAULT 'draft',
	"effective_date" timestamp,
	"review_date" timestamp,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" integer,
	"role" varchar(50),
	"content" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_prompt_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"template_name" varchar NOT NULL,
	"version" varchar NOT NULL,
	"version_hash" varchar NOT NULL,
	"system_prompt" text NOT NULL,
	"user_prompt_template" text NOT NULL,
	"temperature" numeric DEFAULT '0.7',
	"max_tokens" integer DEFAULT 4000,
	"model_name" varchar DEFAULT 'gpt-4o',
	"description" text,
	"author" varchar,
	"change_notes" text,
	"previous_version" varchar,
	"status" "prompt_template_status" DEFAULT 'draft',
	"traffic_percentage" integer DEFAULT 0,
	"test_start_date" timestamp,
	"test_end_date" timestamp,
	"total_usages" integer DEFAULT 0,
	"average_rating" numeric,
	"average_cost" numeric,
	"average_latency_ms" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"activated_at" timestamp,
	"deprecated_at" timestamp,
	CONSTRAINT "unique_template_name_version" UNIQUE("template_name","version")
);
--> statement-breakpoint
CREATE TABLE "ai_prompt_variables" (
	"id" serial PRIMARY KEY NOT NULL,
	"template_id" integer NOT NULL,
	"variable_name" varchar NOT NULL,
	"variable_type" varchar NOT NULL,
	"required" boolean DEFAULT true,
	"default_value" text,
	"description" text,
	"example_value" text
);
--> statement-breakpoint
CREATE TABLE "ai_risk_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ai_system_id" varchar NOT NULL,
	"assessor_id" varchar,
	"assessment_date" timestamp DEFAULT now(),
	"risk_score" integer,
	"fundamental_rights_impact" integer,
	"safety_risk" integer,
	"discrimination_risk" integer,
	"transparency_compliance" integer,
	"human_oversight_adequacy" integer,
	"data_governance_score" integer,
	"robustness_score" integer,
	"findings" jsonb DEFAULT '[]'::jsonb,
	"mitigation_measures" jsonb DEFAULT '[]'::jsonb,
	"status" "ai_assessment_status" DEFAULT 'draft',
	"approved_by" varchar,
	"approved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ai_systems" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"purpose" text,
	"ai_type" "ai_type" DEFAULT 'other',
	"risk_category" "ai_risk_category" DEFAULT 'minimal',
	"deployment_status" "ai_deployment_status" DEFAULT 'development',
	"vendor" varchar,
	"is_third_party" boolean DEFAULT false,
	"deployment_date" timestamp,
	"status" varchar DEFAULT 'active',
	"data_input_types" jsonb DEFAULT '[]'::jsonb,
	"output_types" jsonb DEFAULT '[]'::jsonb,
	"data_inputs" text[],
	"data_outputs" text[],
	"human_oversight" boolean DEFAULT true,
	"human_oversight_description" text,
	"transparency_measures" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "airdrop_compliance" (
	"id" serial PRIMARY KEY NOT NULL,
	"airdrop_name" text NOT NULL,
	"token_name" text NOT NULL,
	"token_symbol" text NOT NULL,
	"chain" text NOT NULL,
	"distribution_type" text NOT NULL,
	"total_recipients" integer NOT NULL,
	"total_value" numeric NOT NULL,
	"compliance_status" "airdrop_compliance_status" DEFAULT 'planning' NOT NULL,
	"kyc_verification" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "analytics_providers" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"provider_name" varchar(200) NOT NULL,
	"provider_type" varchar(100),
	"api_key_configured" boolean DEFAULT false,
	"supported_chains" text[],
	"capabilities" text[],
	"is_active" boolean DEFAULT true,
	"last_sync_at" timestamp,
	"sync_frequency" varchar(50),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "api_keys" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"key_prefix" varchar NOT NULL,
	"key_hash" varchar NOT NULL,
	"last_four_chars" varchar NOT NULL,
	"scopes" text[],
	"status" "api_key_status" DEFAULT 'active',
	"expires_at" timestamp,
	"last_used_at" timestamp,
	"last_used_ip" varchar,
	"rate_limit_per_minute" integer DEFAULT 60,
	"rate_limit_per_hour" integer DEFAULT 3600,
	"rate_limit_per_day" integer DEFAULT 86400,
	"current_minute_usage" integer DEFAULT 0,
	"current_hour_usage" integer DEFAULT 0,
	"current_day_usage" integer DEFAULT 0,
	"last_reset_minute" timestamp,
	"last_reset_hour" timestamp,
	"last_reset_day" timestamp,
	"created_by" varchar,
	"revoked_at" timestamp,
	"revoked_by" varchar,
	"revoke_reason" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "api_usage_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"api_key_id" varchar,
	"endpoint" varchar NOT NULL,
	"method" varchar NOT NULL,
	"status_code" integer,
	"response_time_ms" integer,
	"ip_address" varchar,
	"user_agent" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "attestation_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"document_type" "attestation_doc_type" NOT NULL,
	"document_id" varchar(255),
	"document_title" varchar(500) NOT NULL,
	"document_version" varchar(50),
	"document_content" text,
	"document_url" varchar(1000),
	"requested_by_user_id" varchar(255) NOT NULL,
	"assigned_to_user_id" varchar(255) NOT NULL,
	"status" "attestation_status" DEFAULT 'pending' NOT NULL,
	"due_date" timestamp,
	"signature_id" varchar(255),
	"signed_at" timestamp,
	"decline_reason" text,
	"reminders_sent" integer DEFAULT 0,
	"last_reminder_at" timestamp,
	"attestation_statement" text DEFAULT 'I have read, understand, and agree to comply with this document.',
	"requires_comment" boolean DEFAULT false,
	"signer_comment" text,
	"priority" varchar(20) DEFAULT 'normal',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "audit_control_mappings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"framework" "audit_framework" NOT NULL,
	"audit_requirement" varchar(100) NOT NULL,
	"audit_requirement_title" varchar(300) NOT NULL,
	"rcsa_control_ids" text[],
	"evidence_types" text[],
	"testing_guidance" text,
	"big4_mapping" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "audit_findings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"finding_number" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"severity" "finding_severity" NOT NULL,
	"source" "finding_source" NOT NULL,
	"audit_name" varchar,
	"audit_date" timestamp,
	"category" varchar,
	"affected_controls" text[],
	"affected_systems" text[],
	"compliance_framework" varchar,
	"risk_rating" integer,
	"business_impact" text,
	"owner_id" varchar,
	"owner_department" varchar,
	"assigned_to" varchar,
	"root_cause" text,
	"corrective_action" text,
	"preventive_action" text,
	"remediation_plan" text,
	"remediation_steps" jsonb,
	"identified_at" timestamp DEFAULT now(),
	"acknowledged_at" timestamp,
	"target_remediation_date" timestamp,
	"actual_remediation_date" timestamp,
	"verification_date" timestamp,
	"closed_at" timestamp,
	"verified_by" varchar,
	"verification_method" varchar,
	"verification_evidence" text,
	"retest_results" text,
	"status" "finding_status" DEFAULT 'identified',
	"progress_percent" integer DEFAULT 0,
	"risk_accepted" boolean DEFAULT false,
	"risk_accepted_by" varchar,
	"risk_acceptance_reason" text,
	"risk_acceptance_expiry" timestamp,
	"comments" jsonb,
	"attachments" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "audit_findings_finding_number_unique" UNIQUE("finding_number")
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"user_id" varchar(255),
	"user_name" varchar(255),
	"action" varchar(100) NOT NULL,
	"resource_type" varchar(100) NOT NULL,
	"resource_id" varchar(255),
	"resource_name" varchar(255),
	"details" jsonb,
	"ip_address" varchar(100),
	"user_agent" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "audit_readiness_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"framework_id" integer NOT NULL,
	"overall_score" integer DEFAULT 0,
	"confidence_level" varchar(20),
	"controls_covered" integer DEFAULT 0,
	"controls_total" integer DEFAULT 0,
	"estimated_days_to_ready" integer,
	"last_assessment_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "audit_uploads" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"file_name" varchar(500) NOT NULL,
	"file_type" varchar(50) NOT NULL,
	"file_size" integer NOT NULL,
	"audit_type" varchar(100),
	"audit_date" timestamp,
	"auditor_name" varchar(200),
	"status" "audit_upload_status" DEFAULT 'pending',
	"raw_text_content" text,
	"ai_processing_notes" text,
	"error_message" text,
	"findings_count" integer DEFAULT 0,
	"uploaded_by" integer,
	"processed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "auditor_exports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"package_id" varchar NOT NULL,
	"export_format" varchar(50) NOT NULL,
	"auditor_template" varchar(100),
	"status" varchar(50) DEFAULT 'pending',
	"file_url" varchar(500),
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "auditor_training_modules" (
	"id" serial PRIMARY KEY NOT NULL,
	"module_name" varchar(200) NOT NULL,
	"category" varchar(100),
	"description" text,
	"duration_minutes" integer,
	"passing_score" integer,
	"is_required" boolean DEFAULT false,
	"content" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "automated_evidence" (
	"id" serial PRIMARY KEY NOT NULL,
	"collector_id" integer,
	"org_profile_id" integer,
	"evidence_type" varchar(100),
	"control_id" varchar(100),
	"title" varchar(300) NOT NULL,
	"content" text,
	"attachment_url" varchar(500),
	"collected_at" timestamp DEFAULT now(),
	"valid_until" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "automation_audit_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"correlation_id" varchar(100),
	"event_type" varchar(255) NOT NULL,
	"workflow_definition_id" varchar,
	"workflow_instance_id" varchar,
	"step_execution_id" varchar,
	"org_profile_id" varchar,
	"actor_id" varchar(255),
	"actor_type" varchar(50),
	"action" varchar(255) NOT NULL,
	"resource_type" varchar(100),
	"resource_id" varchar(255),
	"previous_state" jsonb,
	"new_state" jsonb,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"success" boolean DEFAULT true,
	"error_message" text,
	"duration_ms" integer,
	"ip_address" varchar(50),
	"user_agent" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "automation_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rule_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"trigger_event" varchar NOT NULL,
	"trigger_data" jsonb,
	"action_taken" varchar NOT NULL,
	"result_data" jsonb,
	"success" boolean DEFAULT true,
	"error_message" text,
	"executed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "automation_rules" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"trigger_type" "automation_trigger" NOT NULL,
	"trigger_conditions" jsonb,
	"action_type" varchar NOT NULL,
	"action_config" jsonb NOT NULL,
	"target_lifecycle_stage" "lifecycle_stage",
	"target_task_type" "lifecycle_task_type",
	"is_active" boolean DEFAULT true,
	"last_triggered_at" timestamp,
	"trigger_count" integer DEFAULT 0,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "autonomous_agent_runs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_type" varchar(50) NOT NULL,
	"org_profile_id" varchar,
	"status" "agent_run_status" NOT NULL,
	"started_at" timestamp NOT NULL,
	"completed_at" timestamp,
	"events_processed" integer DEFAULT 0,
	"alerts_generated" integer DEFAULT 0,
	"evidence_created" integer DEFAULT 0,
	"networks_scanned" integer DEFAULT 0,
	"networks_failed" integer DEFAULT 0,
	"summary" text,
	"error_details" jsonb,
	"execution_time_ms" integer,
	"triggered_by" varchar(50) DEFAULT 'scheduler',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "autonomous_agents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar(255) NOT NULL,
	"description" text,
	"type" "agent_type" NOT NULL,
	"status" "agent_status" DEFAULT 'active',
	"schedule" varchar(50) DEFAULT '0 * * * *',
	"config" jsonb DEFAULT '{}'::jsonb,
	"last_run" timestamp,
	"next_run" timestamp,
	"total_runs" integer DEFAULT 0,
	"issues_detected" integer DEFAULT 0,
	"actions_recommended" integer DEFAULT 0,
	"auto_remediations" integer DEFAULT 0,
	"avg_execution_time_ms" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "backup_verifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"backup_system" varchar NOT NULL,
	"backup_name" varchar NOT NULL,
	"backup_type" varchar,
	"verification_date" timestamp NOT NULL,
	"verification_type" varchar,
	"success" boolean NOT NULL,
	"restore_start_time" timestamp,
	"restore_end_time" timestamp,
	"restore_duration" integer,
	"data_restored" numeric,
	"issues" text,
	"resolution" text,
	"verified_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bcdr_plans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"plan_name" varchar NOT NULL,
	"plan_type" varchar NOT NULL,
	"description" text,
	"scope" text,
	"rto" integer,
	"rpo" integer,
	"document_url" varchar,
	"last_updated" timestamp,
	"version" varchar,
	"test_frequency" varchar,
	"last_test_date" timestamp,
	"next_test_date" timestamp,
	"plan_owner" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bcdr_tests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"plan_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"test_name" varchar NOT NULL,
	"test_type" "bcdr_test_type" NOT NULL,
	"test_date" timestamp NOT NULL,
	"duration" integer,
	"scenario" text,
	"objectives" text[],
	"participants" text[],
	"facilitator" varchar,
	"status" "bcdr_test_status" DEFAULT 'scheduled',
	"rto_achieved" integer,
	"rpo_achieved" integer,
	"findings" text[],
	"issues_identified" text[],
	"lessons_learned" text,
	"action_items" jsonb,
	"test_report_url" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "benchmark_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255),
	"framework" varchar(100),
	"category" varchar(100),
	"score" integer,
	"industry_average" integer,
	"industry_top" integer,
	"calculated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bias_tests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ai_system_id" varchar,
	"test_name" varchar NOT NULL,
	"test_type" varchar,
	"protected_attribute" varchar,
	"baseline_metric" varchar,
	"test_result" varchar,
	"disparity_score" varchar,
	"passed" boolean,
	"evidence" text,
	"tested_by" varchar,
	"tested_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "billing_accounts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"billing_name" varchar(255),
	"billing_email" varchar(255),
	"billing_phone" varchar(50),
	"billing_address" text,
	"billing_city" varchar(100),
	"billing_state" varchar(100),
	"billing_zip" varchar(20),
	"billing_country" varchar(100) DEFAULT 'United States',
	"tax_id" varchar(50),
	"tax_exempt" boolean DEFAULT false,
	"tax_exempt_certificate" varchar,
	"bank_name" varchar(255),
	"bank_account_last4" varchar(4),
	"bank_routing_last4" varchar(4),
	"ach_mandate_id" varchar,
	"ach_verified" boolean DEFAULT false,
	"payment_terms" "payment_terms" DEFAULT 'net_30',
	"billing_cycle_frequency" "billing_cycle_frequency" DEFAULT 'monthly',
	"billing_cycle_day" integer DEFAULT 1,
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"auto_pay" boolean DEFAULT false,
	"invoice_delivery_email" boolean DEFAULT true,
	"status" "billing_account_status" DEFAULT 'active',
	"balance" numeric(12, 2) DEFAULT '0',
	"credit_limit" numeric(12, 2),
	"last_payment_date" timestamp,
	"next_billing_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "billing_cycles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"billing_account_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"period_start" timestamp NOT NULL,
	"period_end" timestamp NOT NULL,
	"cycle_number" integer DEFAULT 1,
	"usage_snapshot" jsonb,
	"invoice_id" varchar,
	"closed" boolean DEFAULT false,
	"closed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "biometric_consents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"email" varchar NOT NULL,
	"wallet_address" varchar,
	"consent_type" varchar NOT NULL,
	"vendor_name" varchar,
	"purpose" text NOT NULL,
	"retention_period" varchar NOT NULL,
	"destruction_method" varchar,
	"consent_given" boolean DEFAULT false,
	"consent_timestamp" timestamp,
	"withdrawn_at" timestamp,
	"ip_address" varchar,
	"user_agent" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blockchain_compliance_content" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer,
	"feature_area" "blockchain_compliance_feature_area" NOT NULL,
	"content_type" "blockchain_compliance_content_type" NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"content" jsonb DEFAULT '{}'::jsonb,
	"document_hierarchy_level" "document_hierarchy_level" NOT NULL,
	"status" "blockchain_compliance_content_status" DEFAULT 'draft',
	"version" text DEFAULT '1.0',
	"regulatory_references" text[] DEFAULT '{}',
	"tags" text[] DEFAULT '{}',
	"estimated_completion_minutes" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blockchain_connection_audit_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"connection_id" varchar,
	"action" varchar NOT NULL,
	"performed_by" varchar,
	"previous_state" jsonb,
	"new_state" jsonb,
	"details" text,
	"ip_address" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blockchain_connection_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"connection_id" varchar,
	"event_type" varchar NOT NULL,
	"event_data" jsonb,
	"processed_at" timestamp,
	"processing_status" varchar DEFAULT 'pending',
	"compliance_result" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blockchain_customer_connections" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"customer_type" "blockchain_customer_type" NOT NULL,
	"connection_type" "blockchain_connection_type" NOT NULL,
	"status" "blockchain_connection_status" DEFAULT 'pending_setup',
	"endpoint_url" varchar,
	"api_key_hash" varchar,
	"webhook_secret" varchar,
	"webhook_url" varchar,
	"supported_chains" text[],
	"primary_chain" varchar DEFAULT 'ethereum',
	"travel_rule_provider" varchar,
	"vasp_id" varchar,
	"vasp_name" varchar,
	"custody_provider" varchar,
	"custody_account_id" varchar,
	"enable_travel_rule" boolean DEFAULT false,
	"enable_mica_reporting" boolean DEFAULT false,
	"enable_dora_monitoring" boolean DEFAULT false,
	"enable_transaction_monitoring" boolean DEFAULT false,
	"enable_wallet_screening" boolean DEFAULT false,
	"sync_frequency" varchar DEFAULT 'realtime',
	"last_sync_at" timestamp,
	"last_sync_status" varchar,
	"sync_error_message" text,
	"total_events_received" integer DEFAULT 0,
	"total_transactions_processed" integer DEFAULT 0,
	"health_score" integer DEFAULT 100,
	"uptime_percentage" numeric(5, 2) DEFAULT '100.00',
	"avg_response_time_ms" integer,
	"configured_by" varchar,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blockchain_integrations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"provider" "blockchain_provider" NOT NULL,
	"name" varchar NOT NULL,
	"api_key_hash" varchar,
	"is_active" boolean DEFAULT true,
	"last_sync_at" timestamp,
	"settings" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "blockchain_risk_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"wallet_profile_id" varchar,
	"integration_id" varchar,
	"event_type" varchar NOT NULL,
	"severity" "incident_severity" DEFAULT 'medium',
	"title" varchar NOT NULL,
	"description" text,
	"transaction_hash" varchar,
	"rule_triggered" varchar,
	"metadata" jsonb,
	"acknowledged" boolean DEFAULT false,
	"acknowledged_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "breach_incidents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"incident_number" varchar NOT NULL,
	"incident_title" varchar NOT NULL,
	"incident_description" text,
	"discovery_date" timestamp NOT NULL,
	"occurrence_date" timestamp,
	"incident_type" varchar,
	"severity" varchar DEFAULT 'medium',
	"data_categories" jsonb DEFAULT '[]'::jsonb,
	"data_subjects_affected" integer,
	"data_subject_categories" jsonb DEFAULT '[]'::jsonb,
	"risk_to_rights" varchar,
	"risk_assessment_notes" text,
	"authority_notification_required" boolean DEFAULT false,
	"authority_notified_at" timestamp,
	"authority_reference" varchar,
	"individual_notification_required" boolean DEFAULT false,
	"individuals_notified_at" timestamp,
	"notification_method" varchar,
	"jurisdictions_affected" jsonb DEFAULT '[]'::jsonb,
	"containment_actions" text,
	"remediation_actions" text,
	"prevention_measures" text,
	"deadlines" jsonb DEFAULT '[]'::jsonb,
	"status" varchar DEFAULT 'open',
	"resolved_at" timestamp,
	"lead_investigator" varchar,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "breach_incidents_incident_number_unique" UNIQUE("incident_number")
);
--> statement-breakpoint
CREATE TABLE "breach_notification_requirements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"regulation" varchar NOT NULL,
	"jurisdiction" varchar NOT NULL,
	"authority_notification_hours" integer,
	"individual_notification_hours" integer,
	"extension_allowed" boolean DEFAULT false,
	"extension_conditions" text,
	"notification_threshold" text,
	"risk_assessment_required" boolean DEFAULT true,
	"required_content" jsonb DEFAULT '[]'::jsonb,
	"authority_name" varchar,
	"authority_url" varchar,
	"notification_method" varchar,
	"penalty_for_non_compliance" text,
	"incident_response_procedure" text,
	"evidence_requirements" text,
	"example_scenario" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "breach_notifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"incident_id" varchar,
	"org_profile_id" varchar,
	"incident_title" varchar NOT NULL,
	"incident_date" timestamp NOT NULL,
	"discovery_date" timestamp NOT NULL,
	"affected_individuals" integer,
	"affected_jurisdictions" text[],
	"data_types" text[],
	"gdpr_notification_required" boolean DEFAULT false,
	"gdpr_72_hour_deadline" timestamp,
	"gdpr_notified_at" timestamp,
	"hipaa_notification_required" boolean DEFAULT false,
	"hipaa_notified_at" timestamp,
	"state_law_notification_required" boolean DEFAULT false,
	"state_laws_triggered" text[],
	"status" "breach_notification_status" DEFAULT 'assessment',
	"regulatory_authorities_notified" text[],
	"data_subjects_notified" boolean DEFAULT false,
	"notification_method" varchar,
	"notification_date" timestamp,
	"notification_template_used" varchar,
	"notification_text" text,
	"evidence_urls" text[],
	"forensics_cost" numeric,
	"legal_cost" numeric,
	"notification_cost" numeric,
	"credit_monitoring_cost" numeric,
	"total_cost" numeric,
	"insurance_claim_filed" boolean DEFAULT false,
	"insurance_claim_number" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "byok_client_keys" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL,
	"key_arn" text NOT NULL,
	"key_alias" text,
	"key_type" "byok_key_type" NOT NULL,
	"key_usage" text DEFAULT 'ENCRYPT_DECRYPT',
	"status" "byok_key_status" DEFAULT 'pending_verification',
	"provider" text DEFAULT 'AWS_KMS',
	"region" text NOT NULL,
	"handshake_verified_at" timestamp,
	"last_encrypt_test_at" timestamp,
	"last_decrypt_test_at" timestamp,
	"last_sign_test_at" timestamp,
	"supports_encryption" boolean DEFAULT false,
	"supports_decryption" boolean DEFAULT false,
	"supports_signing" boolean DEFAULT false,
	"policy_snapshot" jsonb DEFAULT '{}'::jsonb,
	"registered_by" text,
	"registered_at" timestamp DEFAULT now(),
	"expires_at" timestamp,
	"revoked_at" timestamp,
	"revoked_by" text,
	"revoke_reason" text,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	CONSTRAINT "byok_client_keys_org_arn" UNIQUE("organization_id","key_arn")
);
--> statement-breakpoint
CREATE TABLE "byok_handshake_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"key_id" integer NOT NULL,
	"event_type" text NOT NULL,
	"test_type" text NOT NULL,
	"status" text NOT NULL,
	"latency_ms" integer,
	"error_code" text,
	"error_message" text,
	"test_payload_hash" text,
	"response_hash" text,
	"performed_by" text,
	"performed_at" timestamp DEFAULT now(),
	"metadata" jsonb DEFAULT '{}'::jsonb
);
--> statement-breakpoint
CREATE TABLE "cab_meetings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"meeting_date" timestamp NOT NULL,
	"attendees" text[],
	"changes_reviewed" text[],
	"meeting_notes" text,
	"next_meeting_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "calculation_linkbase_rules" (
	"id" serial PRIMARY KEY NOT NULL,
	"rule_code" text NOT NULL,
	"rule_name" text NOT NULL,
	"description" text,
	"equation" text NOT NULL,
	"left_side_tags" text[] NOT NULL,
	"right_side_tags" text[] NOT NULL,
	"operator" text DEFAULT '=',
	"tolerance_percent" numeric DEFAULT '0',
	"severity" text DEFAULT 'error',
	"report_types" text[] DEFAULT '{}',
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "canned_responses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(255) NOT NULL,
	"content" text NOT NULL,
	"category" "ticket_category",
	"usage_count" integer DEFAULT 0,
	"created_by_user_id" varchar,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "carf_reportable_users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"tin_number" varchar(50),
	"residence_country" varchar(3) NOT NULL,
	"transaction_count" integer DEFAULT 0,
	"total_value" numeric(20, 2) DEFAULT '0',
	"total_gains" numeric(20, 2) DEFAULT '0',
	"total_losses" numeric(20, 2) DEFAULT '0',
	"tax_status" "carf_reportable_user_tax_status" DEFAULT 'pending_tin',
	"legal_name" varchar(255),
	"date_of_birth" date,
	"address" text,
	"last_verified_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "carf_reports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" varchar NOT NULL,
	"reporting_period" varchar(20) NOT NULL,
	"jurisdiction" varchar(10) NOT NULL,
	"status" "carf_report_status" DEFAULT 'draft',
	"total_transactions" integer DEFAULT 0,
	"total_volume" numeric(20, 8) DEFAULT '0',
	"taxable_events" integer DEFAULT 0,
	"filing_deadline" timestamp,
	"submitted_at" timestamp,
	"acknowledged_at" timestamp,
	"submission_reference" varchar(100),
	"dac8_xml_document" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "carf_tax_obligations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_id" varchar NOT NULL,
	"obligation_type" varchar(100) NOT NULL,
	"description" text,
	"amount" numeric(20, 2) NOT NULL,
	"currency" varchar(3) NOT NULL,
	"due_date" timestamp NOT NULL,
	"status" "carf_obligation_status" DEFAULT 'pending',
	"paid_at" timestamp,
	"payment_reference" varchar(100),
	"tax_rate" numeric(5, 2),
	"taxable_amount" numeric(20, 2),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "carf_transactions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_id" varchar NOT NULL,
	"transaction_hash" varchar(128),
	"transaction_type" "carf_transaction_type" NOT NULL,
	"asset_type" varchar(50) NOT NULL,
	"amount" numeric(30, 18) NOT NULL,
	"fiat_value" numeric(20, 2) NOT NULL,
	"fiat_currency" varchar(3) NOT NULL,
	"counterparty_vasp" varchar(255),
	"counterparty_wallet" varchar(128),
	"timestamp" timestamp NOT NULL,
	"block_number" integer,
	"chain_id" varchar(50),
	"reportable" boolean DEFAULT true,
	"cost_basis" numeric(20, 2),
	"gain_loss" numeric(20, 2),
	"holding_period" varchar(20),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "casp_fit_proper" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"license_id" integer,
	"person_name" varchar(255) NOT NULL,
	"role" varchar(100),
	"assessment_status" varchar(50) DEFAULT 'pending',
	"background_check_complete" boolean DEFAULT false,
	"qualifications_verified" boolean DEFAULT false,
	"conflicts_declared" boolean DEFAULT false,
	"assessment_date" date,
	"next_review_date" date,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "casp_licenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"jurisdiction" varchar(100) NOT NULL,
	"member_state" varchar(10),
	"license_type" varchar(100),
	"application_status" varchar(50) DEFAULT 'preparing',
	"license_number" varchar(100),
	"capital_requirement" numeric,
	"current_capital" numeric,
	"capital_compliant" boolean DEFAULT false,
	"passporting_enabled" boolean DEFAULT false,
	"passported_to" text[],
	"transitional_period_end" date,
	"fit_proper_assessment_status" varchar(50),
	"wind_down_plan_status" varchar(50),
	"mlro_appointed" boolean DEFAULT false,
	"complaints_handler_appointed" boolean DEFAULT false,
	"application_date" date,
	"approval_date" date,
	"next_review_date" date,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "certification_audit_trail" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"certification_id" varchar NOT NULL,
	"old_status" "certification_status",
	"new_status" "certification_status" NOT NULL,
	"changed_by" varchar,
	"note" text,
	"changed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "certification_evidence" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"certification_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"file_name" varchar,
	"file_url" varchar,
	"file_size" integer,
	"uploaded_by" varchar,
	"uploaded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "certification_reminders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"certification_id" varchar NOT NULL,
	"lead_days" integer NOT NULL,
	"reminder_date" timestamp NOT NULL,
	"is_sent" boolean DEFAULT false,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "certifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"cert_type" "certification_type" NOT NULL,
	"issuer" varchar NOT NULL,
	"scope" text,
	"description" text,
	"issued_date" timestamp,
	"expiry_date" timestamp,
	"status" "certification_status" DEFAULT 'active',
	"owner_id" varchar,
	"certificate_file_url" varchar,
	"certificate_number" varchar,
	"reminder_days" integer DEFAULT 90,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "certified_auditors" (
	"id" serial PRIMARY KEY NOT NULL,
	"auditor_name" varchar(200) NOT NULL,
	"firm_name" varchar(200),
	"certifications" text[],
	"specializations" text[],
	"jurisdictions" text[],
	"rating" integer,
	"completed_audits" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "chain_connectors" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"network" "blockchain_network" NOT NULL,
	"is_enabled" boolean DEFAULT false,
	"rpc_endpoint" varchar(500),
	"api_key_encrypted" text,
	"last_sync_at" timestamp,
	"sync_status" varchar(50) DEFAULT 'pending',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "chain_evidence" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar(255),
	"network" "chain_network" NOT NULL,
	"evidence_type" "chain_evidence_type" NOT NULL,
	"subject_address" varchar(255),
	"tx_hash" varchar(128),
	"block_number" integer,
	"block_hash" varchar(128),
	"block_timestamp" timestamp,
	"data_hash" varchar(64) NOT NULL,
	"merkle_root" varchar(64),
	"raw_payload" jsonb,
	"normalized_data" jsonb,
	"captured_at" timestamp DEFAULT now() NOT NULL,
	"captured_by" varchar(255) DEFAULT 'halogate-chain-connector',
	"retention_expiry" timestamp,
	"is_verified" boolean DEFAULT false,
	"verified_at" timestamp,
	"compliance_use" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "chain_network_status" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"network" "chain_network" NOT NULL,
	"status" varchar(20) DEFAULT 'unknown',
	"last_block_number" integer,
	"last_block_timestamp" timestamp,
	"last_health_check" timestamp,
	"avg_response_time_ms" integer,
	"error_count_24h" integer DEFAULT 0,
	"success_count_24h" integer DEFAULT 0,
	"transactions_ingested" integer DEFAULT 0,
	"evidence_records_created" integer DEFAULT 0,
	"addresses_monitored" integer DEFAULT 0,
	"provider_health" jsonb,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "chain_network_status_network_unique" UNIQUE("network")
);
--> statement-breakpoint
CREATE TABLE "change_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"change_number" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"change_type" "change_type" NOT NULL,
	"priority" "change_priority" NOT NULL,
	"impacted_systems" text[],
	"impact_description" text,
	"risk_level" varchar,
	"business_justification" text,
	"implementation_plan" text,
	"backout_plan" text NOT NULL,
	"testing_plan" text,
	"requested_date" timestamp,
	"planned_start_date" timestamp,
	"planned_end_date" timestamp,
	"actual_start_date" timestamp,
	"actual_end_date" timestamp,
	"downtime_required" boolean DEFAULT false,
	"maintenance_window" varchar,
	"status" "change_status" DEFAULT 'draft',
	"cab_meeting_date" timestamp,
	"cab_decision" text,
	"approved_by" varchar,
	"approved_at" timestamp,
	"requested_by" varchar NOT NULL,
	"implemented_by" varchar,
	"post_implementation_review" text,
	"success" boolean,
	"lessons_learned" text,
	"evidence_links" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "change_requests_change_number_unique" UNIQUE("change_number")
);
--> statement-breakpoint
CREATE TABLE "churn_risk_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"risk_level" "churn_risk_level" DEFAULT 'low' NOT NULL,
	"risk_score" integer DEFAULT 0 NOT NULL,
	"login_frequency_score" integer DEFAULT 0,
	"feature_adoption_score" integer DEFAULT 0,
	"time_to_value_score" integer DEFAULT 0,
	"engagement_trend_score" integer DEFAULT 0,
	"support_ticket_score" integer DEFAULT 0,
	"days_since_last_login" integer DEFAULT 0,
	"features_used_count" integer DEFAULT 0,
	"total_features_available" integer DEFAULT 0,
	"onboarding_completion_percent" integer DEFAULT 0,
	"risk_factors" text[],
	"recommendations" text[],
	"calculated_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "circuit_breaker_states" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"state" varchar(20) DEFAULT 'closed' NOT NULL,
	"failures" integer DEFAULT 0 NOT NULL,
	"successes" integer DEFAULT 0 NOT NULL,
	"last_failure" timestamp,
	"last_success" timestamp,
	"half_open_attempts" integer DEFAULT 0 NOT NULL,
	"reset_timeout" integer DEFAULT 30000 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "client_invitations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"email" varchar(255) NOT NULL,
	"first_name" varchar(100),
	"last_name" varchar(100),
	"role" "invitation_role" DEFAULT 'viewer' NOT NULL,
	"token" varchar(64) NOT NULL,
	"status" "invitation_status" DEFAULT 'pending' NOT NULL,
	"invited_by_user_id" varchar,
	"expires_at" timestamp NOT NULL,
	"accepted_at" timestamp,
	"accepted_by_user_id" varchar,
	"revoked_at" timestamp,
	"revoked_by_user_id" varchar,
	"revoke_reason" text,
	"welcome_email_sent_at" timestamp,
	"reminder_sent_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "client_invitations_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "cms_banner_configurations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"is_active" boolean DEFAULT false,
	"position" varchar DEFAULT 'bottom',
	"theme" jsonb,
	"content" jsonb,
	"show_preferences" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cms_consent_policies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"version" varchar DEFAULT '1.0',
	"is_active" boolean DEFAULT true,
	"purposes" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cms_consent_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"visitor_id" varchar,
	"ip_address" varchar,
	"user_agent" text,
	"consent_status" "cms_consent_status" NOT NULL,
	"purposes" jsonb,
	"categories" jsonb,
	"policy_version" varchar,
	"granted_at" timestamp,
	"withdrawn_at" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cms_cookie_categories" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"is_required" boolean DEFAULT false,
	"cookies" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "coc_sections" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coc_id" varchar(255) NOT NULL,
	"section_number" varchar(20) NOT NULL,
	"title" varchar(500) NOT NULL,
	"content" text,
	"requirements" jsonb,
	"order_index" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "coc_signatories" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coc_id" varchar(255) NOT NULL,
	"org_id" varchar(255),
	"organization_name" varchar(500) NOT NULL,
	"organization_type" varchar(100),
	"contact_name" varchar(255),
	"contact_email" varchar(255),
	"signed_at" timestamp,
	"compliance_status" "coc_signatory_status" DEFAULT 'pending',
	"last_assessment_date" timestamp,
	"next_assessment_due" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "code_of_conduct_drafts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(500) NOT NULL,
	"version" varchar(50) DEFAULT '1.0' NOT NULL,
	"status" "coc_status" DEFAULT 'draft',
	"content" jsonb,
	"framework_scope" text,
	"submission_date" timestamp,
	"monitoring_body" varchar(500),
	"lead_authority" varchar(500),
	"contact_email" varchar(255),
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_artifacts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"obligation_id" varchar,
	"type" "artifact_type" NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"content" text,
	"file_url" varchar,
	"version" varchar DEFAULT '1.0',
	"status" "policy_status" DEFAULT 'draft',
	"metadata" jsonb,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_attestations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"executive_id" varchar NOT NULL,
	"attestation_type" varchar(100) NOT NULL,
	"period" varchar(50) NOT NULL,
	"statement" text NOT NULL,
	"attested_at" timestamp DEFAULT now(),
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_benchmarks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"framework" varchar(100) NOT NULL,
	"industry_segment" varchar(100) NOT NULL,
	"period" varchar(20) NOT NULL,
	"avg_compliance_score" integer,
	"median_compliance_score" integer,
	"top_quartile_score" integer,
	"bottom_quartile_score" integer,
	"participant_count" integer,
	"top_controls" text[],
	"common_gaps" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_calendar" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"due_date" timestamp NOT NULL,
	"org_id" integer,
	"status" "compliance_calendar_status" DEFAULT 'upcoming',
	"assigned_to" integer,
	"completed_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_checklist_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"content_id" integer NOT NULL,
	"item_order" integer NOT NULL,
	"category" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"requires_evidence" boolean DEFAULT false,
	"evidence_type" text,
	"regulatory_ref" text,
	"is_required" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "compliance_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"control_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"objective" text,
	"category" varchar NOT NULL,
	"domain" varchar,
	"framework" varchar NOT NULL,
	"regulatory_reference" varchar,
	"severity" varchar DEFAULT 'medium',
	"implementation_status" varchar DEFAULT 'not_started',
	"evidence" text,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "compliance_controls_control_id_unique" UNIQUE("control_id")
);
--> statement-breakpoint
CREATE TABLE "compliance_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"event_type" "calendar_event_type" NOT NULL,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp,
	"is_all_day" boolean DEFAULT false,
	"is_recurring" boolean DEFAULT false,
	"recurrence_rule" varchar,
	"related_entity_type" varchar,
	"related_entity_id" varchar,
	"assigned_to" varchar,
	"status" varchar DEFAULT 'upcoming',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_frameworks" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"short_code" varchar(20) NOT NULL,
	"category" "compliance_framework_category" NOT NULL,
	"description" text,
	"jurisdiction" varchar(100),
	"blockchain_relevant" boolean DEFAULT false,
	"estimated_months" integer,
	"control_count" integer,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "compliance_frameworks_short_code_unique" UNIQUE("short_code")
);
--> statement-breakpoint
CREATE TABLE "compliance_gap_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"framework_id" integer NOT NULL,
	"control_id" varchar(50),
	"gap_description" text NOT NULL,
	"severity" "gap_severity" NOT NULL,
	"remediation_plan" text,
	"assigned_to" integer,
	"target_date" timestamp,
	"resolved_at" timestamp,
	"status" "progress_status" DEFAULT 'not_started',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_health_snapshots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"overall_score" integer DEFAULT 0,
	"policy_score" integer DEFAULT 0,
	"data_inventory_score" integer DEFAULT 0,
	"dsar_score" integer DEFAULT 0,
	"training_score" integer DEFAULT 0,
	"controls_score" integer DEFAULT 0,
	"total_policies" integer DEFAULT 0,
	"published_policies" integer DEFAULT 0,
	"data_elements_count" integer DEFAULT 0,
	"open_dsars" integer DEFAULT 0,
	"overdue_dsars" integer DEFAULT 0,
	"training_completion_rate" integer DEFAULT 0,
	"compliance_gaps" jsonb,
	"snapshot_date" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_processes" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text,
	"category" varchar(100),
	"cadence" "process_cadence" NOT NULL,
	"business_types" text[],
	"frameworks" text[],
	"automation_config" jsonb,
	"evidence_requirements" text[],
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_reminders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" varchar,
	"reminder_date" timestamp NOT NULL,
	"reminder_type" varchar DEFAULT 'email',
	"sent" boolean DEFAULT false,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_score_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"framework_id" varchar(100) NOT NULL,
	"score" numeric(5, 2) NOT NULL,
	"breakdown" jsonb,
	"recorded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "compliance_scores" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"framework" varchar NOT NULL,
	"overall_score" integer,
	"category_scores" jsonb,
	"gaps" jsonb,
	"calculated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "compliance_workbook_progress" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"organization_id" integer NOT NULL,
	"content_id" integer NOT NULL,
	"progress_data" jsonb DEFAULT '{}'::jsonb,
	"completion_percentage" integer DEFAULT 0,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "compliance_workbook_progress_user_content" UNIQUE("user_id","content_id")
);
--> statement-breakpoint
CREATE TABLE "comprehensive_programs" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"org_id" integer,
	"status" "program_status" DEFAULT 'draft',
	"start_date" timestamp,
	"end_date" timestamp,
	"owner_id" integer,
	"objectives" text,
	"progress" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "connector_jobs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"connector_id" varchar(255) NOT NULL,
	"connector_name" varchar(255),
	"org_profile_id" varchar,
	"job_type" varchar(100) NOT NULL,
	"schedule" varchar(100),
	"last_run_at" timestamp,
	"next_run_at" timestamp,
	"status" varchar(50) DEFAULT 'active',
	"config" jsonb DEFAULT '{}'::jsonb,
	"outputs" jsonb DEFAULT '{}'::jsonb,
	"success_count" integer DEFAULT 0,
	"failure_count" integer DEFAULT 0,
	"last_error" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consent_activity_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"action" varchar NOT NULL,
	"subject" varchar NOT NULL,
	"details" varchar,
	"data_subject_id" varchar,
	"timestamp" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consent_integrations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"platform" varchar NOT NULL,
	"icon_type" varchar NOT NULL,
	"last_sync" timestamp DEFAULT now(),
	"status" "integration_sync_status" DEFAULT 'pending',
	"records_synced" integer DEFAULT 0,
	"pending_changes" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consent_preferences" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"data_subject_id" varchar NOT NULL,
	"email" varchar,
	"user_id" varchar,
	"preferences" jsonb DEFAULT '[]'::jsonb,
	"marketing_email" boolean DEFAULT false,
	"marketing_sms" boolean DEFAULT false,
	"marketing_push" boolean DEFAULT false,
	"marketing_postal" boolean DEFAULT false,
	"cookie_necessary" boolean DEFAULT true,
	"cookie_analytics" boolean DEFAULT false,
	"cookie_marketing" boolean DEFAULT false,
	"cookie_functional" boolean DEFAULT false,
	"third_party_sharing" boolean DEFAULT false,
	"cross_border_transfer" boolean DEFAULT false,
	"gpc_signal_received" boolean DEFAULT false,
	"gpc_honored" boolean DEFAULT false,
	"collection_method" varchar,
	"collection_source" varchar,
	"consent_version" varchar,
	"change_history" jsonb DEFAULT '[]'::jsonb,
	"last_updated_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consent_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"data_subject_id" varchar NOT NULL,
	"purpose" "consent_purpose" NOT NULL,
	"status" "consent_status" DEFAULT 'pending',
	"legal_basis" varchar NOT NULL,
	"consent_text" text NOT NULL,
	"version" varchar NOT NULL,
	"collection_method" varchar NOT NULL,
	"collection_point" varchar,
	"preferences" jsonb,
	"granted_at" timestamp,
	"withdrawn_at" timestamp,
	"expires_at" timestamp,
	"ip_address" varchar,
	"user_agent" text,
	"proof_of_consent" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consortium_membership" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"consortium_name" varchar(200) NOT NULL,
	"membership_type" varchar(100),
	"status" varchar(50) DEFAULT 'pending',
	"joined_at" timestamp,
	"membership_id" varchar(100),
	"benefits" text[],
	"annual_fee" varchar(100),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consortium_threat_intel" (
	"id" serial PRIMARY KEY NOT NULL,
	"consortium_id" integer,
	"threat_type" varchar(100) NOT NULL,
	"severity" varchar(50),
	"title" varchar(300) NOT NULL,
	"description" text,
	"indicators" jsonb,
	"mitigations" text[],
	"reported_by" varchar(200),
	"reported_at" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"control_id" varchar NOT NULL,
	"assessor_id" varchar,
	"status" "control_status" NOT NULL,
	"findings" text,
	"remediation_required" boolean DEFAULT false,
	"remediation_deadline" timestamp,
	"remediation_completed" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_evidence" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar NOT NULL,
	"artifact_type" varchar NOT NULL,
	"artifact_name" varchar NOT NULL,
	"artifact_path" varchar,
	"description" text,
	"uploaded_by" varchar,
	"verified_by" varchar,
	"verified_at" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "control_recommendations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"source_type" varchar(50) NOT NULL,
	"source_id" varchar,
	"recommended_control_id" varchar NOT NULL,
	"rationale" text,
	"priority" "regulatory_impact" DEFAULT 'medium',
	"is_accepted" boolean,
	"accepted_by" varchar,
	"accepted_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cookie_categories" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text NOT NULL,
	"is_required" boolean DEFAULT false,
	"default_enabled" boolean DEFAULT false,
	"cookies" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cookie_consents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"session_id" varchar,
	"essential" boolean DEFAULT true,
	"analytics" boolean DEFAULT false,
	"marketing" boolean DEFAULT false,
	"risk_scoring" boolean DEFAULT false,
	"device_fingerprinting" boolean DEFAULT false,
	"cross_border_transfer" boolean DEFAULT false,
	"consent_timestamp" timestamp,
	"ip_address" varchar,
	"user_agent" varchar,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cookie_scanners" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"property_url" varchar(2048) NOT NULL,
	"property_name" varchar(255),
	"status" "cookie_scanner_status" DEFAULT 'pending',
	"last_scan_at" timestamp,
	"cookies_found" integer DEFAULT 0,
	"unknown_cookies" integer DEFAULT 0,
	"scan_results" jsonb,
	"scan_frequency" "scan_frequency" DEFAULT 'weekly',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cookie_scans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"domain" varchar NOT NULL,
	"last_scanned" timestamp DEFAULT now(),
	"total_cookies" integer DEFAULT 0,
	"essential_count" integer DEFAULT 0,
	"analytics_count" integer DEFAULT 0,
	"marketing_count" integer DEFAULT 0,
	"functional_count" integer DEFAULT 0,
	"compliance_status" "cookie_compliance_status" DEFAULT 'compliant',
	"undeclared_cookies" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "copilot_conversations" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"user_id" varchar(255),
	"session_id" varchar(255),
	"conversation_title" varchar(300),
	"message_count" integer DEFAULT 0,
	"last_message_at" timestamp,
	"context" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "copilot_recommendations" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" integer,
	"org_profile_id" integer,
	"recommendation_type" varchar(100) NOT NULL,
	"title" varchar(300) NOT NULL,
	"description" text,
	"priority" varchar(50) DEFAULT 'medium',
	"actionable" boolean DEFAULT true,
	"action_taken" boolean DEFAULT false,
	"action_taken_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "cross_portal_notifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"audience" "notification_audience" NOT NULL,
	"org_profile_id" varchar,
	"user_id" varchar,
	"title" varchar(255) NOT NULL,
	"message" text NOT NULL,
	"severity" "notification_severity" DEFAULT 'info',
	"action_url" varchar,
	"action_label" varchar,
	"event_id" varchar,
	"read_at" timestamp,
	"dismissed_at" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "crypto_shredding_audit_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" varchar NOT NULL,
	"action" varchar NOT NULL,
	"action_timestamp" timestamp DEFAULT now(),
	"evidence_hash" varchar NOT NULL,
	"previous_hash" varchar,
	"operation_data" jsonb,
	"crypto_proof" jsonb,
	"hsm_response" jsonb,
	"performed_by" varchar,
	"ip_address" varchar,
	"user_agent" text,
	"is_chain_valid" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "crypto_shredding_demos" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" varchar NOT NULL,
	"demo_user_name" varchar NOT NULL,
	"demo_user_email" varchar NOT NULL,
	"demo_wallet_address" varchar NOT NULL,
	"encryption_key_id" varchar,
	"current_step" integer DEFAULT 1,
	"step_statuses" jsonb,
	"is_completed" boolean DEFAULT false,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"certificate_generated" boolean DEFAULT false,
	"destruction_certificate_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "crypto_shredding_demos_session_id_unique" UNIQUE("session_id")
);
--> statement-breakpoint
CREATE TABLE "crypto_shredding_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" varchar NOT NULL,
	"status" "crypto_shredding_session_status" DEFAULT 'initialized',
	"dek_fingerprint" varchar,
	"dek_algorithm" varchar DEFAULT 'AES-256-GCM',
	"dek_key_id" varchar,
	"encrypted_dek" text,
	"encryption_iv" varchar,
	"encryption_timestamp" timestamp,
	"destruction_timestamp" timestamp,
	"merkle_root" varchar,
	"merkle_proof" jsonb,
	"certificate_hash" varchar,
	"certificate_signature" text,
	"hsm_destruction_receipt" jsonb,
	"verification_attempts" integer DEFAULT 0,
	"last_verification_result" jsonb,
	"subject_pii_hash" varchar,
	"encrypted_pii_sample" text,
	"subject_metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "crypto_shredding_sessions_session_id_unique" UNIQUE("session_id")
);
--> statement-breakpoint
CREATE TABLE "crypto_tax_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"report_year" integer NOT NULL,
	"jurisdiction" varchar(100),
	"report_type" varchar(100),
	"status" varchar(50) DEFAULT 'draft',
	"total_transactions" integer,
	"total_gains" numeric,
	"total_losses" numeric,
	"net_position" numeric,
	"report_data" jsonb,
	"generated_at" timestamp,
	"submitted_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "customer_activity_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"user_id" varchar,
	"event_type" varchar(100) NOT NULL,
	"event_category" varchar(50) NOT NULL,
	"metadata" jsonb,
	"session_id" varchar(255),
	"ip_address" varchar(45),
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"alert_type" "customer_alert_type" NOT NULL,
	"status" "customer_alert_status" DEFAULT 'active' NOT NULL,
	"severity" varchar(20) DEFAULT 'medium' NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"trigger_value" varchar(100),
	"threshold_value" varchar(100),
	"suggested_action" text,
	"acknowledged_by" varchar,
	"acknowledged_at" timestamp,
	"resolved_by" varchar,
	"resolved_at" timestamp,
	"resolution_notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_health_scores" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"overall_score" integer,
	"compliance_score" integer,
	"data_inventory_score" integer,
	"policy_score" integer,
	"training_score" integer,
	"dsar_score" integer,
	"last_calculated_at" timestamp,
	"score_history" jsonb,
	"alerts" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "customer_policy_deployments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_document_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"policy_id" varchar,
	"deployed_at" timestamp DEFAULT now(),
	"deployed_by" varchar,
	"deployment_type" varchar DEFAULT 'manual',
	"status" varchar DEFAULT 'active',
	"version" integer DEFAULT 1,
	"customizations" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "policy_deploy_unique" UNIQUE("template_document_id","org_profile_id")
);
--> statement-breakpoint
CREATE TABLE "dao_governance_sessions" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"dao_name" varchar(256) NOT NULL,
	"chain" varchar(64) NOT NULL,
	"governance_type" varchar(64) NOT NULL,
	"legal_wrapper" varchar(64) NOT NULL,
	"token_symbol" varchar(32),
	"treasury_value" numeric,
	"member_count" integer,
	"status" varchar(32) DEFAULT 'initialized' NOT NULL,
	"current_step" integer DEFAULT 1 NOT NULL,
	"dao_config" jsonb,
	"proposal_analysis" jsonb,
	"voting_compliance" jsonb,
	"legal_assessment" jsonb,
	"governance_policy" jsonb,
	"certificate" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dao_governance_tracked" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"dao_name" varchar(200) NOT NULL,
	"governance_token" varchar(50),
	"chain" varchar(50),
	"treasury_address" varchar(255),
	"governance_type" varchar(100),
	"voting_mechanism" varchar(100),
	"quorum_threshold" numeric,
	"monitoring_status" varchar(50) DEFAULT 'active',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dao_proposals" (
	"id" serial PRIMARY KEY NOT NULL,
	"dao_id" integer,
	"proposal_id" varchar(255),
	"title" varchar(500) NOT NULL,
	"proposal_type" varchar(100),
	"status" varchar(50) DEFAULT 'active',
	"proposer" varchar(255),
	"votes_for" numeric,
	"votes_against" numeric,
	"quorum_reached" boolean DEFAULT false,
	"compliance_relevant" boolean DEFAULT false,
	"compliance_notes" text,
	"start_date" timestamp,
	"end_date" timestamp,
	"executed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dashboard_exports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"export_type" varchar NOT NULL,
	"title" varchar,
	"file_url" varchar,
	"status" varchar DEFAULT 'pending',
	"requested_by" varchar,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dashboard_metrics" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"metric_type" varchar NOT NULL,
	"metric_name" varchar NOT NULL,
	"value" integer,
	"previous_value" integer,
	"trend" varchar,
	"period" varchar,
	"calculated_at" timestamp DEFAULT now(),
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "data_discovery_findings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scan_id" varchar NOT NULL,
	"data_source_id" varchar,
	"org_profile_id" varchar,
	"data_location" varchar NOT NULL,
	"table_name" varchar,
	"column_name" varchar,
	"pii_type" varchar NOT NULL,
	"classification" "data_classification" DEFAULT 'confidential',
	"confidence" integer DEFAULT 100,
	"sample_data" text,
	"record_count" integer DEFAULT 0,
	"severity" "finding_severity" DEFAULT 'medium',
	"remediation_status" "remediation_status" DEFAULT 'open',
	"linked_inventory_item_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_discovery_remediations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"finding_id" varchar NOT NULL,
	"owner_id" varchar,
	"action" text NOT NULL,
	"due_date" timestamp,
	"status" "remediation_status" DEFAULT 'open',
	"resolution" text,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_discovery_scans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"data_source_id" varchar,
	"scan_type" varchar DEFAULT 'full',
	"status" "scan_status" DEFAULT 'pending',
	"started_at" timestamp,
	"completed_at" timestamp,
	"total_tables_scanned" integer DEFAULT 0,
	"total_records_scanned" integer DEFAULT 0,
	"findings_count" integer DEFAULT 0,
	"triggered_by" varchar,
	"error_message" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_flow_connections" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" varchar NOT NULL,
	"source_name" varchar NOT NULL,
	"source_type" varchar NOT NULL,
	"destination_type" "data_flow_destination_type" NOT NULL,
	"target_id" varchar,
	"target_name" varchar NOT NULL,
	"target_type" varchar,
	"flow_type" "data_flow_type" NOT NULL,
	"description" text,
	"legal_basis" varchar,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_inventory" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" varchar NOT NULL,
	"data_type" varchar NOT NULL,
	"examples" text,
	"storage_location" "storage_location" NOT NULL,
	"classification" "data_classification" NOT NULL,
	"retention_period" varchar NOT NULL,
	"legal_basis" varchar,
	"data_controller" varchar,
	"processing_purpose" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_labels" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"data_asset_id" varchar,
	"table_name" varchar,
	"column_name" varchar,
	"classification" "data_classification" NOT NULL,
	"contains_pii" boolean DEFAULT false,
	"contains_biometric" boolean DEFAULT false,
	"contains_financial" boolean DEFAULT false,
	"retention_days" integer,
	"encryption_required" boolean DEFAULT false,
	"encryption_algorithm" varchar,
	"access_roles" text[],
	"data_owner" varchar,
	"last_reviewed_at" timestamp,
	"last_reviewed_by" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_processing_agreements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"vendor_id" varchar NOT NULL,
	"agreement_type" varchar NOT NULL,
	"version" varchar NOT NULL,
	"status" "dpa_status" DEFAULT 'not_started',
	"processing_instructions" text,
	"security_measures" text[],
	"sub_processor_rights" varchar,
	"audit_rights" boolean DEFAULT true,
	"breach_notification_hours" integer DEFAULT 72,
	"document_path" varchar,
	"signed_by" varchar,
	"signed_at" timestamp,
	"effective_date" timestamp,
	"expiry_date" timestamp,
	"last_reviewed_at" timestamp,
	"last_reviewed_by" varchar,
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "data_protection_impact_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"dpia_number" varchar NOT NULL,
	"project_name" varchar NOT NULL,
	"processing_description" text,
	"processing_purposes" text,
	"lawful_basis" varchar,
	"lawful_basis_justification" text,
	"data_subject_categories" jsonb,
	"estimated_subject_count" varchar,
	"data_categories" jsonb,
	"special_category_data" boolean DEFAULT false,
	"special_category_justification" text,
	"high_risk_triggers" jsonb,
	"automated_decision_making" boolean DEFAULT false,
	"automated_decision_details" text,
	"profiling" boolean DEFAULT false,
	"profiling_details" text,
	"ai_processing" boolean DEFAULT false,
	"ai_system_description" text,
	"ai_risk_classification" varchar,
	"ai_lawful_basis" text,
	"ai_article_22_applicable" boolean DEFAULT false,
	"ai_article_22_safeguards" text,
	"ai_human_review" text,
	"ai_transparency_measures" text,
	"ai_explainability" text,
	"ai_bias_assessment" text,
	"ai_training_data" text,
	"ai_model_governance" text,
	"ai_vendors" jsonb,
	"ai_post_market_monitoring" text,
	"ai_conformity_assessment" boolean DEFAULT false,
	"ai_conformity_details" text,
	"necessity_assessment" text,
	"proportionality_assessment" text,
	"data_minimization_measures" text,
	"retention_period" varchar,
	"retention_justification" text,
	"rights_impact_assessment" text,
	"transparency_measures" text,
	"access_measures" text,
	"rectification_measures" text,
	"erasure_measures" text,
	"restriction_measures" text,
	"portability_measures" text,
	"objection_measures" text,
	"risk_assessment" jsonb,
	"inherent_risk_score" integer,
	"residual_risk_score" integer,
	"risk_acceptable" boolean DEFAULT false,
	"technical_measures" jsonb,
	"organizational_measures" jsonb,
	"security_measures" text,
	"cross_border_transfer" boolean DEFAULT false,
	"transfer_destinations" jsonb,
	"transfer_safeguards" text,
	"dpo_consulted" boolean DEFAULT false,
	"dpo_consultation_date" timestamp,
	"dpo_opinion" text,
	"dpo_signature" varchar,
	"dpo_approval_date" timestamp,
	"supervisory_consultation_required" boolean DEFAULT false,
	"supervisory_consultation_reason" text,
	"supervisory_authority" varchar,
	"consultation_submitted_at" timestamp,
	"consultation_response_at" timestamp,
	"consultation_outcome" text,
	"review_schedule" varchar,
	"next_review_date" timestamp,
	"last_review_date" timestamp,
	"review_notes" text,
	"version" integer DEFAULT 1,
	"recertification_triggers" jsonb,
	"change_log" jsonb,
	"last_material_change" timestamp,
	"material_change_description" text,
	"recertification_required" boolean DEFAULT false,
	"recertification_reason" text,
	"project_owner" varchar,
	"data_controller" varchar,
	"status" "dpia_status" DEFAULT 'draft',
	"created_by" varchar,
	"approved_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "data_protection_impact_assessments_dpia_number_unique" UNIQUE("dpia_number")
);
--> statement-breakpoint
CREATE TABLE "data_sources" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"source_type" "data_source_type" NOT NULL,
	"connection_details" jsonb,
	"is_active" boolean DEFAULT true,
	"last_scan_at" timestamp,
	"last_scan_status" "scan_status",
	"pii_coverage_score" integer,
	"total_records_scanned" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dataset_tracking" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"dataset_id" varchar(255) NOT NULL,
	"dataset_name" text NOT NULL,
	"dataset_type" text,
	"owner_email" varchar(255) NOT NULL,
	"owner_name" text,
	"org_profile_id" integer,
	"expiration_date" timestamp NOT NULL,
	"notification_sent_at" timestamp,
	"status" varchar(50) DEFAULT 'active',
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dead_letter_queue" (
	"id" serial PRIMARY KEY NOT NULL,
	"queue_type" varchar(50) NOT NULL,
	"payload" jsonb NOT NULL,
	"error" text NOT NULL,
	"attempts" integer DEFAULT 1 NOT NULL,
	"priority" varchar(20) DEFAULT 'normal' NOT NULL,
	"correlation_id" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"last_attempt_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "defi_protocols_monitored" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"protocol_name" varchar(200) NOT NULL,
	"protocol_type" varchar(100),
	"chain" varchar(50),
	"contract_addresses" text[],
	"tvl_threshold" numeric,
	"risk_classification" varchar(50),
	"sanctions_screening_enabled" boolean DEFAULT true,
	"monitoring_status" varchar(50) DEFAULT 'active',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "defi_transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"protocol_id" integer,
	"transaction_hash" varchar(255) NOT NULL,
	"transaction_type" varchar(100),
	"from_address" varchar(255),
	"to_address" varchar(255),
	"amount" numeric,
	"token_symbol" varchar(50),
	"risk_score" numeric,
	"flagged" boolean DEFAULT false,
	"flag_reason" text,
	"transaction_time" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "degradation_states" (
	"system_id" varchar(255) PRIMARY KEY NOT NULL,
	"mode" varchar(20) DEFAULT 'normal' NOT NULL,
	"reason" text,
	"entered_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "demo_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" varchar(255) NOT NULL,
	"website_url" varchar(500),
	"industry" varchar(100) NOT NULL,
	"company_size" varchar(50) NOT NULL,
	"compliance_challenges" text[],
	"annual_budget" varchar(50),
	"timeline" varchar(50),
	"full_name" varchar(255) NOT NULL,
	"work_email" varchar(255) NOT NULL,
	"phone" varchar(50),
	"job_title" varchar(255),
	"referral_source" varchar(100),
	"preferred_time_slots" text[],
	"timezone" varchar(100),
	"message" text,
	"status" "demo_request_status" DEFAULT 'new',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "destruction_certificates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"certificate_number" varchar NOT NULL,
	"transaction_id" varchar NOT NULL,
	"user_identifier" varchar NOT NULL,
	"request_date" timestamp NOT NULL,
	"issuance_date" timestamp DEFAULT now(),
	"company_name" varchar NOT NULL,
	"scope_description" text,
	"data_categories" jsonb,
	"pii_vault_status" varchar DEFAULT 'DELETED',
	"linkage_status" varchar DEFAULT 'DISSOCIATED',
	"subprocessor_confirmation" varchar DEFAULT 'PENDING',
	"encryption_method" varchar DEFAULT 'AES-256-GCM',
	"hsm_level" varchar DEFAULT 'FIPS 140-2 Level 3',
	"key_deletion_timestamp" timestamp,
	"key_identifier" varchar,
	"authorized_by" varchar,
	"dpo_signature" varchar,
	"verification_hash" varchar,
	"dsar_request_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "destruction_certificates_certificate_number_unique" UNIQUE("certificate_number")
);
--> statement-breakpoint
CREATE TABLE "digital_signatures" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"signature_type" "signature_type" NOT NULL,
	"signature_data" text NOT NULL,
	"typed_name" varchar(255),
	"signed_at" timestamp DEFAULT now() NOT NULL,
	"ip_address" varchar(45),
	"user_agent" text,
	"geo_location" varchar(255),
	"verification_hash" varchar(64),
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dismissed_recommendations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"organization_id" varchar(255) NOT NULL,
	"recommendation_id" varchar(255) NOT NULL,
	"recommendation_type" varchar(100) NOT NULL,
	"recommendation_category" varchar(100),
	"dismissed_at" timestamp DEFAULT now() NOT NULL,
	"reason" varchar(500)
);
--> statement-breakpoint
CREATE TABLE "document_acceptances" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"organization_id" varchar(255),
	"document_version_id" varchar(255) NOT NULL,
	"document_id" varchar(255) NOT NULL,
	"document_name" varchar(255) NOT NULL,
	"version" varchar(50) NOT NULL,
	"acceptance_date" timestamp DEFAULT now() NOT NULL,
	"acceptance_method" "document_acceptance_method" NOT NULL,
	"ip_address" varchar(45) NOT NULL,
	"user_agent" text NOT NULL,
	"acceptance_context" varchar(255),
	"signature_data" text,
	"verified" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "document_change_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" varchar(255) NOT NULL,
	"from_version" varchar(50) NOT NULL,
	"to_version" varchar(50) NOT NULL,
	"change_date" timestamp DEFAULT now() NOT NULL,
	"change_type" "document_change_type" NOT NULL,
	"changed_sections" text[],
	"added_sections" text[],
	"removed_sections" text[],
	"modified_sections" text[],
	"summary" text NOT NULL,
	"detailed_changes" text,
	"author" varchar(255) NOT NULL,
	"reviewed_by" varchar(255),
	"approved_by" varchar(255),
	"approval_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "document_versions" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" varchar(255) NOT NULL,
	"document_name" varchar(255) NOT NULL,
	"version" varchar(50) NOT NULL,
	"effective_date" timestamp NOT NULL,
	"created_date" timestamp DEFAULT now() NOT NULL,
	"created_by" varchar(255) NOT NULL,
	"status" "document_version_status" DEFAULT 'draft' NOT NULL,
	"change_type" "document_change_type" NOT NULL,
	"change_description" text NOT NULL,
	"previous_version_id" varchar(255),
	"requires_reacceptance" boolean DEFAULT false NOT NULL,
	"notification_sent" boolean DEFAULT false NOT NULL,
	"notification_date" timestamp,
	"content" text NOT NULL,
	"checksum" varchar(64) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dora_resilience_sessions" (
	"id" varchar PRIMARY KEY NOT NULL,
	"entity_name" varchar(255),
	"entity_type" varchar(50) NOT NULL,
	"status" "dora_resilience_session_status" DEFAULT 'initialized' NOT NULL,
	"ict_risk_assessment" jsonb,
	"third_party_assessments" jsonb,
	"incident_test_results" jsonb,
	"bcdr_evidence" jsonb,
	"stress_test_results" jsonb,
	"resilience_score" integer,
	"certificate_hash" varchar(128),
	"entity_classification" jsonb,
	"certificate" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dpa_engagements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coc_id" varchar(255),
	"dpa_name" varchar(500) NOT NULL,
	"dpa_country" varchar(100) NOT NULL,
	"dpa_region" varchar(100),
	"status" "dpa_engagement_status" DEFAULT 'initial_contact',
	"priority" varchar(20) DEFAULT 'medium',
	"initial_contact_date" timestamp,
	"last_contact_date" timestamp,
	"submission_date" timestamp,
	"response_date" timestamp,
	"approval_date" timestamp,
	"contact_person" varchar(255),
	"contact_email" varchar(255),
	"notes" text,
	"meeting_history" jsonb,
	"feedback" jsonb,
	"documents" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dpias" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"project_description" text,
	"risk_assessment" text,
	"mitigation_measures" text,
	"status" varchar DEFAULT 'draft',
	"approved_by" varchar,
	"created_by" varchar,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dsar_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"ticket_number" varchar NOT NULL,
	"type" "dsar_type" NOT NULL,
	"status" "dsar_status" DEFAULT 'pending',
	"requester_email" varchar NOT NULL,
	"requester_name" varchar NOT NULL,
	"wallet_address" varchar,
	"description" text,
	"blockchain_disclosure" boolean DEFAULT false,
	"assigned_to" varchar,
	"response_notes" text,
	"jurisdiction" varchar DEFAULT 'gdpr',
	"deadline_date" timestamp,
	"is_extended" boolean DEFAULT false,
	"extension_reason" text,
	"completed_at" timestamp,
	"sla_status" "sla_status" DEFAULT 'on_track',
	"response_time" integer,
	"applied_template_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "dsar_requests_ticket_number_unique" UNIQUE("ticket_number")
);
--> statement-breakpoint
CREATE TABLE "dsar_response_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"type" "dsar_template_type" NOT NULL,
	"content" text NOT NULL,
	"is_default" boolean DEFAULT false,
	"jurisdiction" varchar DEFAULT 'gdpr',
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dsar_sla_config" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"regulation" varchar NOT NULL,
	"request_type" "dsar_type" NOT NULL,
	"response_days" integer NOT NULL,
	"extension_allowed" boolean DEFAULT true,
	"max_extension_days" integer,
	"warning_threshold_days" integer,
	"escalation_threshold_days" integer,
	"notify_on_receive" boolean DEFAULT true,
	"notify_on_warning" boolean DEFAULT true,
	"notify_on_escalation" boolean DEFAULT true,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ecosystem_sync_runs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_number" serial NOT NULL,
	"triggered_by" varchar(50) DEFAULT 'scheduled',
	"triggered_by_id" varchar,
	"status" "sync_status" DEFAULT 'running',
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"duration_ms" integer,
	"checks_run" integer DEFAULT 0,
	"checks_passed" integer DEFAULT 0,
	"checks_failed" integer DEFAULT 0,
	"checks_warning" integer DEFAULT 0,
	"operations_findings" integer DEFAULT 0,
	"functionality_findings" integer DEFAULT 0,
	"gap_findings" integer DEFAULT 0,
	"improvement_findings" integer DEFAULT 0,
	"health_score" integer,
	"previous_health_score" integer,
	"error_message" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "encryption_keys" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wallet_address" varchar NOT NULL,
	"key_hash" varchar NOT NULL,
	"user_id" varchar,
	"user_email" varchar,
	"user_name" varchar,
	"is_active" boolean DEFAULT true,
	"status" "encryption_key_status" DEFAULT 'active',
	"encrypted_pii_sample" text,
	"dek_fingerprint" varchar,
	"cmk_arn" varchar,
	"scheduled_deletion" timestamp,
	"deleted_at" timestamp,
	"deleted_by" varchar,
	"destruction_certificate_id" varchar,
	"last_decrypt_test" timestamp,
	"last_decrypt_success" boolean,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "enterprise_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar NOT NULL,
	"control_name" varchar NOT NULL,
	"control_description" text,
	"control_category" varchar,
	"control_objective" text,
	"implementation_guidance" text,
	"testing_procedures" text,
	"regulatory_mappings" jsonb DEFAULT '[]'::jsonb,
	"iso_mappings" jsonb DEFAULT '[]'::jsonb,
	"implementation_status" varchar DEFAULT 'not_started',
	"implementation_date" timestamp,
	"implementation_evidence" text,
	"effectiveness_rating" varchar,
	"last_tested_date" timestamp,
	"testing_frequency" varchar,
	"control_owner" varchar,
	"risk_reduction" integer,
	"related_risks" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "escalation_assignments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"escalation_id" varchar NOT NULL,
	"assigned_queue" "admin_queue" NOT NULL,
	"assigned_to" varchar,
	"sla_hours" integer NOT NULL,
	"sla_deadline" timestamp NOT NULL,
	"sla_breached" boolean DEFAULT false,
	"assigned_at" timestamp DEFAULT now(),
	"accepted_at" timestamp,
	"completed_at" timestamp,
	"assignment_notes" text,
	"resolution_notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "esign_audit_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" varchar NOT NULL,
	"signatory_id" varchar,
	"action" varchar NOT NULL,
	"actor_email" varchar,
	"actor_name" varchar,
	"actor_ip" varchar,
	"actor_user_agent" text,
	"details" jsonb,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "esign_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"document_type" varchar NOT NULL,
	"document_template_id" varchar,
	"document_name" varchar NOT NULL,
	"document_content" text,
	"document_hash" varchar,
	"status" "esign_status" DEFAULT 'draft' NOT NULL,
	"expires_at" timestamp,
	"reminder_frequency_days" integer DEFAULT 3,
	"last_reminder_sent_at" timestamp,
	"customizations" jsonb,
	"metadata" jsonb,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "esign_signatories" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"email" varchar NOT NULL,
	"title" varchar,
	"company" varchar,
	"role" varchar NOT NULL,
	"signing_order" integer DEFAULT 1,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"signed_at" timestamp,
	"signature_data" jsonb,
	"signature_ip" varchar,
	"signature_user_agent" varchar,
	"signature_hash" varchar,
	"access_token" varchar,
	"access_token_expires_at" timestamp,
	"decline_reason" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "esma_taxonomy_mappings" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer,
	"internal_field_path" text NOT NULL,
	"internal_field_name" text NOT NULL,
	"esma_taxonomy_tag" text NOT NULL,
	"esma_namespace" text DEFAULT 'http://www.esma.europa.eu/taxonomy/2024',
	"data_type" text NOT NULL,
	"is_required" boolean DEFAULT false,
	"mica_article_ref" text,
	"transform_function" text,
	"validation_regex" text,
	"default_value" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "event_subscriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic" "event_topic" NOT NULL,
	"target_type" "subscription_target_type" NOT NULL,
	"target_ref" varchar NOT NULL,
	"org_profile_id" varchar,
	"filter_conditions" jsonb,
	"max_retries" integer DEFAULT 3,
	"retry_delay_ms" integer DEFAULT 1000,
	"enabled" boolean DEFAULT true,
	"last_triggered_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_collection_jobs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"job_name" varchar NOT NULL,
	"evidence_type" varchar NOT NULL,
	"source" varchar NOT NULL,
	"frequency" varchar NOT NULL,
	"last_run_at" timestamp,
	"next_run_at" timestamp,
	"status" "evidence_collection_status" DEFAULT 'scheduled',
	"items_collected" integer DEFAULT 0,
	"error_message" text,
	"integration_config" jsonb,
	"linked_control_ids" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_collectors" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"collector_name" varchar(200) NOT NULL,
	"collector_type" varchar(100),
	"source_system" varchar(200),
	"schedule" varchar(100),
	"is_enabled" boolean DEFAULT true,
	"last_run_at" timestamp,
	"next_run_at" timestamp,
	"configuration" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_control_links" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"evidence_id" varchar NOT NULL,
	"control_id" varchar NOT NULL,
	"link_type" "evidence_link_type" DEFAULT 'primary',
	"linked_at" timestamp DEFAULT now(),
	"linked_by" varchar,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "evidence_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"document_type" "evidence_document_type" NOT NULL,
	"file_name" varchar,
	"file_url" varchar,
	"file_size" integer,
	"uploaded_by" varchar,
	"uploaded_at" timestamp DEFAULT now(),
	"expiration_date" timestamp,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"status" "evidence_status" DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_library" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"org_id" integer,
	"owner_id" integer,
	"expiration_date" timestamp,
	"status" "evidence_status" DEFAULT 'active',
	"control_id" integer,
	"framework_id" text,
	"file_url" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_packages" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"name" varchar(200) NOT NULL,
	"framework" "audit_framework" NOT NULL,
	"audit_period_start" timestamp NOT NULL,
	"audit_period_end" timestamp NOT NULL,
	"status" "audit_package_status" DEFAULT 'draft',
	"auditor_firm" varchar(200),
	"controls_included" text[],
	"evidence_count" integer DEFAULT 0,
	"completion_percentage" integer DEFAULT 0,
	"submitted_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "evidence_requirements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"regulation" varchar NOT NULL,
	"requirement_code" varchar NOT NULL,
	"requirement_description" text,
	"evidence_category" varchar,
	"frequency" "evidence_frequency" DEFAULT 'annual',
	"last_collected_date" timestamp,
	"next_due_date" timestamp,
	"status" "evidence_requirement_status" DEFAULT 'not_started',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "executive_compliance_obligations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" varchar NOT NULL,
	"obligation_type" "executive_compliance_obligation_type" NOT NULL,
	"description" text NOT NULL,
	"due_date" timestamp NOT NULL,
	"status" "executive_compliance_obligation_status" DEFAULT 'pending',
	"evidence_required" text,
	"evidence_provided" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "executive_liability_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" varchar NOT NULL,
	"event_type" "executive_liability_event_type" NOT NULL,
	"severity" "executive_liability_event_severity" NOT NULL,
	"description" text NOT NULL,
	"occurred_at" timestamp DEFAULT now(),
	"resolved_at" timestamp,
	"resolution" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "executive_liability_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" varchar NOT NULL,
	"executive_id" varchar NOT NULL,
	"name" varchar(255) NOT NULL,
	"role" "executive_liability_role" NOT NULL,
	"responsibilities" text[] DEFAULT '{}',
	"certifications" jsonb DEFAULT '[]'::jsonb,
	"liability_score" integer DEFAULT 100,
	"last_assessment_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "executive_obligations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"executive_id" varchar NOT NULL,
	"obligation_type" "executive_obligation_type" NOT NULL,
	"description" text NOT NULL,
	"due_date" timestamp NOT NULL,
	"status" "executive_obligation_status" DEFAULT 'pending',
	"completed_at" timestamp,
	"evidence_url" varchar(500),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "executive_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" varchar NOT NULL,
	"user_id" varchar,
	"name" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"responsibilities" text[] DEFAULT '{}',
	"certifications" text[] DEFAULT '{}',
	"liability_score" integer DEFAULT 100,
	"risk_level" "executive_risk_level" DEFAULT 'low',
	"last_assessment_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "feature_usage_summary" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"feature_name" varchar(100) NOT NULL,
	"usage_count" integer DEFAULT 0,
	"last_used_at" timestamp,
	"first_used_at" timestamp,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "file_encryption_key_rotations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"key_version" integer NOT NULL,
	"rotation_status" varchar DEFAULT 'pending' NOT NULL,
	"total_files" integer DEFAULT 0 NOT NULL,
	"files_rotated" integer DEFAULT 0 NOT NULL,
	"files_failed" integer DEFAULT 0 NOT NULL,
	"batch_size" integer DEFAULT 100 NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"failed_at" timestamp,
	"checkpoint_data" jsonb DEFAULT '{}'::jsonb,
	"error_log" jsonb DEFAULT '[]'::jsonb,
	"initiated_by" varchar NOT NULL,
	"rotation_type" varchar DEFAULT 'manual' NOT NULL,
	"backup_path" text,
	"verification_passed" boolean,
	"verification_details" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "file_uploads" (
	"id" varchar PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"filename" text NOT NULL,
	"original_filename" text NOT NULL,
	"mimetype" text NOT NULL,
	"size" integer NOT NULL,
	"encrypted_size" integer NOT NULL,
	"file_path" text NOT NULL,
	"uploaded_by" varchar NOT NULL,
	"category" text DEFAULT 'general',
	"tags" jsonb DEFAULT '[]'::jsonb,
	"encryption_algorithm" text DEFAULT 'aes-256-gcm',
	"key_version" integer DEFAULT 1,
	"last_rotated_at" timestamp,
	"rotation_count" integer DEFAULT 0,
	"status" text DEFAULT 'active',
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	"last_accessed_at" timestamp,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "fire_drill_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"scenario_id" varchar(100) NOT NULL,
	"scenario_name" varchar(300) NOT NULL,
	"conducted_at" timestamp DEFAULT now() NOT NULL,
	"conducted_by" varchar(255) NOT NULL,
	"participants" text[] DEFAULT '{}',
	"passed" boolean DEFAULT true NOT NULL,
	"notes" text,
	"improvements_identified" text[] DEFAULT '{}'
);
--> statement-breakpoint
CREATE TABLE "first_30_days_playbook_tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"task_key" varchar(100) NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"category" varchar(50) NOT NULL,
	"day_target" integer NOT NULL,
	"estimated_minutes" integer DEFAULT 15,
	"priority" varchar(20) DEFAULT 'medium' NOT NULL,
	"status" "playbook_task_status" DEFAULT 'not_started' NOT NULL,
	"completed_at" timestamp,
	"completed_by" varchar,
	"is_quick_win" boolean DEFAULT false,
	"link_url" varchar(500),
	"order_index" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "first30_unique_task" UNIQUE("org_profile_id","task_key")
);
--> statement-breakpoint
CREATE TABLE "framework_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"framework" varchar NOT NULL,
	"framework_version" varchar,
	"assessment_date" timestamp NOT NULL,
	"assessment_type" varchar,
	"assessor" varchar,
	"scope" text,
	"system_boundary" text,
	"total_controls" integer NOT NULL,
	"controls_implemented" integer DEFAULT 0,
	"controls_not_implemented" integer DEFAULT 0,
	"controls_partially_implemented" integer DEFAULT 0,
	"compliance_percentage" numeric,
	"critical_findings" integer DEFAULT 0,
	"high_findings" integer DEFAULT 0,
	"medium_findings" integer DEFAULT 0,
	"low_findings" integer DEFAULT 0,
	"ato" boolean DEFAULT false,
	"ato_date" timestamp,
	"ato_expiry_date" timestamp,
	"certified" boolean DEFAULT false,
	"certification_date" timestamp,
	"certification_expiry_date" timestamp,
	"certificate_url" varchar,
	"ssp_url" varchar,
	"poam_url" varchar,
	"sar_url" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "framework_updates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"framework" varchar(100) NOT NULL,
	"version" varchar(50) NOT NULL,
	"release_date" timestamp NOT NULL,
	"status" "framework_update_status" DEFAULT 'analyzing',
	"changes_summary" text,
	"new_controls" integer DEFAULT 0,
	"modified_controls" integer DEFAULT 0,
	"removed_controls" integer DEFAULT 0,
	"gap_analysis" jsonb,
	"deployed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "generated_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"analysis_id" varchar NOT NULL,
	"control_id" varchar NOT NULL,
	"policy_statement" text NOT NULL,
	"technical_specification" text NOT NULL,
	"audit_evidence" text,
	"automation_readiness" "automation_readiness" DEFAULT 'medium',
	"implementation_complexity" integer DEFAULT 3,
	"linked_privacy_control_id" varchar,
	"implementation_status" varchar DEFAULT 'not_started',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "geo_consent_rules" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"region_code" varchar(20) NOT NULL,
	"region_name" varchar(100),
	"framework" "consent_framework" DEFAULT 'custom',
	"consent_model" "consent_model" DEFAULT 'opt_in',
	"strict_categories" jsonb,
	"banner_config" jsonb,
	"is_active" boolean DEFAULT true,
	"priority" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "glossary_terms" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"term" varchar NOT NULL,
	"acronym" varchar,
	"definition" text NOT NULL,
	"simple_definition" text,
	"category" varchar,
	"related_terms" jsonb,
	"example_usage" text,
	"learn_more_url" varchar,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "glossary_terms_term_unique" UNIQUE("term")
);
--> statement-breakpoint
CREATE TABLE "guided_tour_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"tour_id" varchar NOT NULL,
	"is_completed" boolean DEFAULT false,
	"is_dismissed" boolean DEFAULT false,
	"last_step_viewed" integer DEFAULT 0,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "guided_tours" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"target_page" varchar,
	"trigger_condition" varchar,
	"steps" jsonb,
	"is_active" boolean DEFAULT true,
	"order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "guided_tours_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "help_panels" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_key" varchar NOT NULL,
	"title" varchar NOT NULL,
	"overview" text,
	"why_it_matters" text,
	"how_to_use" text,
	"best_practices" text,
	"related_links" jsonb,
	"video_url" varchar,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "help_panels_page_key_unique" UNIQUE("page_key")
);
--> statement-breakpoint
CREATE TABLE "ict_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"category" varchar,
	"dora_article" varchar,
	"implementation_status" "obligation_status" DEFAULT 'not_started',
	"testing_date" timestamp,
	"testing_result" varchar,
	"evidence" text,
	"assigned_to" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "implementation_milestones" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase" varchar NOT NULL,
	"category" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"deliverables" text[],
	"acceptance_criteria" text[],
	"status" varchar DEFAULT 'not_started',
	"percent_complete" integer DEFAULT 0,
	"due_date" timestamp,
	"completed_at" timestamp,
	"assigned_to" varchar,
	"blockers" text,
	"evidence" text[],
	"verified_by" varchar,
	"verified_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "incident_evidence" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"incident_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"evidence_type" varchar NOT NULL,
	"file_url" varchar,
	"file_hash" varchar,
	"file_size_bytes" integer,
	"mime_type" varchar,
	"content" text,
	"collected_at" timestamp DEFAULT now(),
	"collected_by" varchar,
	"source_system" varchar,
	"preservation_method" varchar,
	"transaction_hash" varchar,
	"block_number" integer,
	"chain_id" varchar,
	"contract_address" varchar,
	"is_verified" boolean DEFAULT false,
	"verified_by" varchar,
	"verified_at" timestamp,
	"source" text DEFAULT 'manual',
	"integration_id" text,
	"capture_metadata" jsonb,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "incident_executive_impacts" (
	"id" serial PRIMARY KEY NOT NULL,
	"incident_id" varchar,
	"executive_id" integer,
	"executive_name" text,
	"role" text,
	"accountability_level" "executive_accountability_level",
	"assigned_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "incident_jurisdictions" (
	"id" serial PRIMARY KEY NOT NULL,
	"incident_id" varchar,
	"jurisdiction_code" text NOT NULL,
	"jurisdiction_name" text,
	"notification_required" boolean DEFAULT true,
	"nca_name" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "incident_liaison_engagements" (
	"id" serial PRIMARY KEY NOT NULL,
	"incident_id" varchar,
	"liaison_type" "liaison_engagement_type",
	"regulator_name" text,
	"scheduled_at" timestamp,
	"completed_at" timestamp,
	"notes" text,
	"status" text DEFAULT 'scheduled'
);
--> statement-breakpoint
CREATE TABLE "incident_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"classification" "dora_incident_classification",
	"default_severity" "incident_severity",
	"default_fields" jsonb,
	"description" text,
	"is_active" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "incident_timeline" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"incident_id" varchar NOT NULL,
	"timestamp" timestamp DEFAULT now(),
	"phase" "incident_response_phase",
	"action" varchar NOT NULL,
	"description" text,
	"actor_id" varchar,
	"actor_role" varchar,
	"is_automated" boolean DEFAULT false,
	"evidence_ids" text[],
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "incident_workflow_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"incident_id" varchar,
	"workflow_template_id" text NOT NULL,
	"workflow_template_name" text,
	"status" "incident_workflow_status" DEFAULT 'pending',
	"launched_at" timestamp,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "incidents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"severity" "incident_severity" DEFAULT 'low',
	"status" varchar DEFAULT 'open',
	"affected_systems" text,
	"response_actions" text,
	"lessons_learned" text,
	"reported_by" varchar,
	"resolved_by" varchar,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"is_mock_drill" boolean DEFAULT false,
	"mock_drill_id" integer
);
--> statement-breakpoint
CREATE TABLE "industry_benchmarks" (
	"id" serial PRIMARY KEY NOT NULL,
	"industry" varchar(100),
	"framework" varchar(100),
	"category" varchar(100),
	"average_score" integer,
	"top_quartile_score" integer,
	"sample_size" integer,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "insider_lists" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"person_name" varchar(255) NOT NULL,
	"person_role" varchar(100),
	"person_email" varchar(255),
	"access_reason" text,
	"access_start_date" date NOT NULL,
	"access_end_date" date,
	"acknowledgment_received" boolean DEFAULT false,
	"acknowledgment_date" date,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "insurance_policies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"policy_type" "insurance_policy_type" NOT NULL,
	"policy_number" varchar NOT NULL,
	"carrier" varchar NOT NULL,
	"coverage_amount" numeric NOT NULL,
	"deductible" numeric NOT NULL,
	"premium" numeric NOT NULL,
	"effective_date" timestamp NOT NULL,
	"expiration_date" timestamp NOT NULL,
	"security_requirements" text[],
	"compliance_requirements_met" boolean DEFAULT false,
	"renewal_date" timestamp,
	"renewal_reminder_sent" boolean DEFAULT false,
	"policy_document_url" varchar,
	"application_url" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "integrations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "integration_type" NOT NULL,
	"name" varchar(255) NOT NULL,
	"config" jsonb DEFAULT '{}'::jsonb,
	"status" "integration_status" DEFAULT 'disconnected',
	"last_sync" timestamp,
	"error_message" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "invoice_line_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_id" varchar NOT NULL,
	"line_type" "line_item_type" DEFAULT 'subscription',
	"description" text NOT NULL,
	"quantity" numeric(10, 2) DEFAULT '1',
	"unit_price" numeric(12, 2) NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	"usage_metric" varchar(100),
	"usage_actual" integer,
	"usage_included" integer,
	"usage_overage" integer,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "invoice_reminders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_id" varchar NOT NULL,
	"scheduled_for" timestamp NOT NULL,
	"reminder_type" varchar(50) NOT NULL,
	"sent_at" timestamp,
	"delivered_to" varchar,
	"cancelled" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"billing_account_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"invoice_number" varchar(50) NOT NULL,
	"period_start" timestamp NOT NULL,
	"period_end" timestamp NOT NULL,
	"issue_date" timestamp NOT NULL,
	"due_date" timestamp NOT NULL,
	"paid_date" timestamp,
	"subtotal" numeric(12, 2) NOT NULL,
	"tax_amount" numeric(12, 2) DEFAULT '0',
	"discount_amount" numeric(12, 2) DEFAULT '0',
	"total_amount" numeric(12, 2) NOT NULL,
	"amount_paid" numeric(12, 2) DEFAULT '0',
	"amount_due" numeric(12, 2) NOT NULL,
	"subscription_tier" "subscription_tier",
	"status" "invoice_status" DEFAULT 'draft',
	"payment_terms" "payment_terms" DEFAULT 'net_30',
	"pdf_url" varchar,
	"sent_at" timestamp,
	"last_reminder_sent" timestamp,
	"reminder_count" integer DEFAULT 0,
	"po_number" varchar(100),
	"contract_reference" varchar(100),
	"header_message" text,
	"footer_message" text,
	"notes" text,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "invoices_invoice_number_unique" UNIQUE("invoice_number")
);
--> statement-breakpoint
CREATE TABLE "isolation_verification_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"check_type" "isolation_check_type" NOT NULL,
	"source_tenant_id" varchar,
	"target_tenant_id" varchar,
	"executed_at" timestamp DEFAULT now(),
	"executed_by" varchar,
	"passed" boolean NOT NULL,
	"details" jsonb,
	"failure_severity" varchar,
	"escalated" boolean DEFAULT false,
	"escalated_to" varchar,
	"escalated_at" timestamp,
	"remediation_required" boolean DEFAULT false,
	"remediation_notes" text,
	"remediated_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ixbrl_validation_results" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"white_paper_id" varchar NOT NULL,
	"rule_id" varchar(50) NOT NULL,
	"rule_name" varchar(255) NOT NULL,
	"status" "ixbrl_validation_status" NOT NULL,
	"message" text,
	"element_path" varchar(500),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ixbrl_validation_runs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"white_paper_id" varchar NOT NULL,
	"validator_type" "ixbrl_validator_type" NOT NULL,
	"status" "ixbrl_validation_run_status" DEFAULT 'pending',
	"errors" jsonb DEFAULT '[]'::jsonb,
	"warnings" jsonb DEFAULT '[]'::jsonb,
	"passed_rules" integer DEFAULT 0,
	"failed_rules" integer DEFAULT 0,
	"warning_rules" integer DEFAULT 0,
	"run_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "ixbrl_white_papers" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" varchar NOT NULL,
	"title" varchar(500) NOT NULL,
	"status" "ixbrl_white_paper_status" DEFAULT 'draft',
	"version" integer DEFAULT 1,
	"esma_node_id" varchar(100),
	"esma_version" varchar(50) DEFAULT '2024-01',
	"taxonomy_version" varchar(50) DEFAULT 'ESMA-ESEF-2024',
	"content_json" jsonb DEFAULT '{}'::jsonb,
	"validation_errors" jsonb DEFAULT '[]'::jsonb,
	"generated_content" text,
	"xbrl_tags" jsonb DEFAULT '{}'::jsonb,
	"submitted_at" timestamp,
	"submission_date" date,
	"expiry_date" date,
	"approved_at" timestamp,
	"nca_code" varchar(10),
	"nca_submission_ref" varchar(100),
	"ixbrl_document" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "journey_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"journey_template_id" varchar NOT NULL,
	"current_step_index" integer DEFAULT 0,
	"percent_complete" integer DEFAULT 0,
	"step_statuses" jsonb DEFAULT '{}'::jsonb,
	"started_at" timestamp DEFAULT now(),
	"last_activity_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "journey_step_completions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"journey_progress_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"step_id" varchar(100) NOT NULL,
	"feature_id" varchar(100),
	"status" "journey_step_status" DEFAULT 'not_started',
	"completed_by_id" varchar,
	"completed_at" timestamp,
	"skip_reason" text,
	"completion_data" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "journey_step_unique" UNIQUE("journey_progress_id","step_id")
);
--> statement-breakpoint
CREATE TABLE "jurisdiction_coverage" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"jurisdiction" "regulatory_jurisdiction" NOT NULL,
	"regulation_count" integer DEFAULT 0,
	"control_count" integer DEFAULT 0,
	"last_updated" timestamp DEFAULT now(),
	"coverage_score" integer DEFAULT 0,
	"key_regulations" text[]
);
--> statement-breakpoint
CREATE TABLE "knowledge_base_articles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"slug" varchar NOT NULL,
	"category" varchar NOT NULL,
	"subcategory" varchar,
	"content" text NOT NULL,
	"summary" text,
	"tags" jsonb,
	"related_articles" jsonb,
	"view_count" integer DEFAULT 0,
	"helpful_count" integer DEFAULT 0,
	"is_published" boolean DEFAULT true,
	"is_featured" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "knowledge_base_articles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "known_issues" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(300) NOT NULL,
	"description" text NOT NULL,
	"workaround" text,
	"severity" "known_issue_severity" DEFAULT 'low' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"created_by" varchar(255),
	"resolved_at" timestamp,
	"resolved_by" varchar(255),
	"affected_features" text[] DEFAULT '{}'
);
--> statement-breakpoint
CREATE TABLE "kpi_metrics" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"metric_name" varchar NOT NULL,
	"metric_category" varchar NOT NULL,
	"value" integer NOT NULL,
	"previous_value" integer,
	"target" integer,
	"period_type" varchar NOT NULL,
	"period_start" timestamp NOT NULL,
	"period_end" timestamp NOT NULL,
	"change_percent" integer,
	"trend_direction" varchar,
	"is_on_target" boolean,
	"breakdown" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "law_enforcement_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_number" varchar NOT NULL,
	"request_type" varchar NOT NULL,
	"agency_name" varchar NOT NULL,
	"agency_country" varchar NOT NULL,
	"officer_name" varchar,
	"officer_badge" varchar,
	"officer_email" varchar,
	"legal_basis" varchar NOT NULL,
	"court_order" boolean DEFAULT false,
	"subpoena_number" varchar,
	"requested_data" text NOT NULL,
	"affected_users" text,
	"status" "law_enforcement_status" DEFAULT 'received',
	"review_notes" text,
	"response_data" text,
	"reviewed_by" varchar,
	"fulfilled_at" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "law_enforcement_requests_case_number_unique" UNIQUE("case_number")
);
--> statement-breakpoint
CREATE TABLE "legal_basis_justifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"processing_activity_id" varchar,
	"processing_activity_name" varchar NOT NULL,
	"primary_legal_basis" "gdpr_legal_basis_type" NOT NULL,
	"secondary_legal_basis" "gdpr_legal_basis_type",
	"justification_summary" text NOT NULL,
	"necessity_analysis" text,
	"proportionality_analysis" text,
	"constitutional_basis" text,
	"human_rights_considerations" text,
	"regulatory_references" jsonb DEFAULT '[]'::jsonb,
	"lia_required" boolean DEFAULT false,
	"lia_id" varchar,
	"consent_mechanism" text,
	"consent_withdrawal_process" text,
	"contract_reference" text,
	"contractual_necessity" text,
	"status" varchar DEFAULT 'draft',
	"approved_by" varchar,
	"approval_date" timestamp,
	"approval_notes" text,
	"next_review_date" timestamp,
	"last_reviewed_at" timestamp,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "legislative_trends" (
	"id" serial PRIMARY KEY NOT NULL,
	"trend_name" varchar(200) NOT NULL,
	"category" varchar(100),
	"affected_jurisdictions" text[],
	"trend_direction" varchar(50),
	"momentum" integer,
	"key_indicators" text[],
	"analysis" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "legitimate_interest_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"assessment_number" varchar NOT NULL,
	"processing_activity_name" varchar NOT NULL,
	"processing_description" text,
	"legitimate_interest" text NOT NULL,
	"interest_type" varchar,
	"interest_beneficiary" varchar,
	"necessity_analysis" text NOT NULL,
	"alternatives_considered" jsonb DEFAULT '[]'::jsonb,
	"is_processing_necessary" boolean DEFAULT false,
	"data_subject_categories" text,
	"data_categories" text,
	"reasonable_expectations" text,
	"impact_on_data_subjects" text,
	"impact_severity" varchar,
	"safeguards" jsonb DEFAULT '[]'::jsonb,
	"balancing_conclusion" text,
	"interests_override_rights" boolean DEFAULT false,
	"opt_out_mechanism" text,
	"opt_out_accessibility" varchar,
	"assessment_outcome" varchar,
	"conditions" text,
	"assessed_by" varchar,
	"assessed_at" timestamp,
	"approved_by" varchar,
	"approval_date" timestamp,
	"review_triggers" jsonb DEFAULT '[]'::jsonb,
	"next_review_date" timestamp,
	"status" varchar DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "legitimate_interest_assessments_assessment_number_unique" UNIQUE("assessment_number")
);
--> statement-breakpoint
CREATE TABLE "liability_incidents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"executive_id" varchar NOT NULL,
	"incident_type" "liability_incident_type" NOT NULL,
	"severity" "liability_incident_severity" NOT NULL,
	"description" text NOT NULL,
	"regulatory_reference" varchar(255),
	"status" "liability_incident_status" DEFAULT 'open',
	"resolution_notes" text,
	"created_at" timestamp DEFAULT now(),
	"resolved_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "lifecycle_checkpoints" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"stage" "lifecycle_stage" NOT NULL,
	"required_tasks" integer DEFAULT 0,
	"completed_tasks" integer DEFAULT 0,
	"progress_percent" integer DEFAULT 0,
	"attested_by" varchar,
	"attested_at" timestamp,
	"attestation_notes" text,
	"evidence_links" text[],
	"entered_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lifecycle_state_transitions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"from_stage" "lifecycle_stage",
	"to_stage" "lifecycle_stage" NOT NULL,
	"actor_id" varchar,
	"actor_type" varchar,
	"trigger_type" varchar,
	"trigger_ref" varchar,
	"metadata" jsonb,
	"transitioned_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lifecycle_tasks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"task_type" "lifecycle_task_type" NOT NULL,
	"lifecycle_stage" "lifecycle_stage" NOT NULL,
	"source_module" varchar NOT NULL,
	"source_entity_id" varchar,
	"source_entity_type" varchar,
	"priority" varchar DEFAULT 'medium',
	"sla_hours" integer,
	"due_date" timestamp,
	"depends_on" text[],
	"blocked_by" varchar,
	"blocked_reason" text,
	"assigned_to" varchar,
	"assigned_at" timestamp,
	"status" "playbook_status" DEFAULT 'not_started',
	"completed_at" timestamp,
	"completed_by" varchar,
	"automated_task" boolean DEFAULT false,
	"automation_rule_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "market_abuse_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"alert_type" varchar(100) NOT NULL,
	"severity" varchar(20) DEFAULT 'medium',
	"asset_symbol" varchar(50),
	"trading_pair" varchar(50),
	"detected_pattern" text,
	"involved_wallets" text[],
	"involved_accounts" text[],
	"trade_volume" numeric,
	"time_window_start" timestamp,
	"time_window_end" timestamp,
	"confidence_score" numeric,
	"status" varchar(50) DEFAULT 'new',
	"sar_reference" varchar(100),
	"investigator_notes" text,
	"created_at" timestamp DEFAULT now(),
	"resolved_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "market_abuse_investigations" (
	"id" serial PRIMARY KEY NOT NULL,
	"alert_id" integer NOT NULL,
	"investigator_id" integer,
	"status" varchar(50) DEFAULT 'open',
	"findings" text,
	"recommended_action" text,
	"closed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "market_abuse_patterns" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer,
	"pattern_type" varchar(50) NOT NULL,
	"risk_level" varchar(20) DEFAULT 'medium',
	"detection_threshold" numeric DEFAULT '0.75',
	"is_active" boolean DEFAULT true,
	"last_triggered" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "maturity_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_number" varchar NOT NULL,
	"org_profile_id" varchar,
	"assessment_date" timestamp DEFAULT now(),
	"assessor_id" varchar,
	"assessor_name" varchar,
	"governance_score" integer,
	"risk_management_score" integer,
	"data_inventory_score" integer,
	"policies_score" integer,
	"training_score" integer,
	"subject_rights_score" integer,
	"incident_response_score" integer,
	"vendor_management_score" integer,
	"privacy_by_design_score" integer,
	"monitoring_audit_score" integer,
	"overall_score" integer,
	"overall_level" "maturity_level",
	"target_level" "maturity_level",
	"gap_analysis" jsonb,
	"prioritized_actions" jsonb,
	"strengths" text,
	"weaknesses" text,
	"recommendations" text,
	"status" varchar DEFAULT 'draft',
	"completed_at" timestamp,
	"reviewed_by" varchar,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "maturity_assessments_assessment_number_unique" UNIQUE("assessment_number")
);
--> statement-breakpoint
CREATE TABLE "maturity_questions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"domain" "maturity_domain" NOT NULL,
	"question_number" integer NOT NULL,
	"question_text" text NOT NULL,
	"help_text" text,
	"level1_description" text,
	"level2_description" text,
	"level3_description" text,
	"level4_description" text,
	"level5_description" text,
	"weight" integer DEFAULT 1,
	"is_required" boolean DEFAULT true,
	"order_index" integer NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "maturity_responses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" varchar NOT NULL,
	"question_id" varchar NOT NULL,
	"score" integer NOT NULL,
	"notes" text,
	"evidence" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mdf_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"request_type" "mdf_request_type" NOT NULL,
	"event_name" varchar(500) NOT NULL,
	"description" text,
	"requested_amount" integer NOT NULL,
	"approved_amount" integer,
	"activity_start_date" timestamp,
	"activity_end_date" timestamp,
	"status" "mdf_request_status" DEFAULT 'pending',
	"submitted_at" timestamp DEFAULT now(),
	"reviewed_at" timestamp,
	"reviewed_by" varchar(255),
	"rejection_reason" text,
	"completed_at" timestamp,
	"receipts_submitted" boolean DEFAULT false,
	"actual_spend" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mica_assessment_sessions" (
	"id" varchar PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(50),
	"entity_name" varchar(255),
	"entity_type" varchar(50) NOT NULL,
	"status" "mica_assessment_status" DEFAULT 'initialized' NOT NULL,
	"current_step" integer DEFAULT 1 NOT NULL,
	"completed_steps" jsonb DEFAULT '{}'::jsonb,
	"gap_analysis" jsonb,
	"capital_adequacy" jsonb,
	"custody_controls" jsonb,
	"eligibility" jsonb,
	"documents" jsonb,
	"submission_package" jsonb,
	"certificate" jsonb,
	"readiness_score" integer,
	"evidence_hash" varchar(128),
	"merkle_root" varchar(128),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mica_dora_incidents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"incident_number" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"dora_classification" "dora_incident_classification" DEFAULT 'minor',
	"mica_type" "mica_incident_type",
	"detected_at" timestamp NOT NULL,
	"triage_completed_at" timestamp,
	"classified_at" timestamp,
	"nca_notification_due" timestamp,
	"nca_notified_at" timestamp,
	"contained_at" timestamp,
	"resolved_at" timestamp,
	"post_incident_review_at" timestamp,
	"current_phase" "incident_response_phase" DEFAULT 'detection',
	"priority" "incident_severity" DEFAULT 'medium',
	"impact_description" text,
	"affected_systems" text[],
	"affected_services" text[],
	"estimated_users_affected" integer,
	"estimated_financial_impact" varchar,
	"data_breach_involved" boolean DEFAULT false,
	"client_assets_at_risk" boolean DEFAULT false,
	"affected_chains" text[],
	"affected_contracts" text[],
	"transaction_hashes" text[],
	"wallet_addresses_involved" text[],
	"estimated_crypto_loss" varchar,
	"exploit_type" varchar,
	"incident_commander_id" varchar,
	"response_team_ids" text[],
	"root_cause_category" varchar,
	"root_cause_description" text,
	"lessons_learned" text,
	"preventive_measures" text[],
	"related_breach_incident_id" varchar,
	"related_blockchain_connection_id" varchar,
	"template_id" integer,
	"is_mock_drill" boolean DEFAULT false,
	"correlated_incident_id" varchar,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "mica_dora_incidents_incident_number_unique" UNIQUE("incident_number")
);
--> statement-breakpoint
CREATE TABLE "mica_marketing_reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"white_paper_id" integer,
	"communication_type" varchar(100),
	"content_summary" text,
	"fair_clear_check" boolean DEFAULT false,
	"non_misleading_check" boolean DEFAULT false,
	"risk_warnings_included" boolean DEFAULT false,
	"review_status" varchar(50) DEFAULT 'pending',
	"reviewer_notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mica_obligations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"regulation" "regulation_scope" NOT NULL,
	"article_reference" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"status" "obligation_status" DEFAULT 'not_started',
	"due_date" timestamp,
	"completed_date" timestamp,
	"assigned_to" varchar,
	"evidence" text,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mica_white_papers" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"title" varchar(500) NOT NULL,
	"token_type" varchar(50) NOT NULL,
	"token_symbol" varchar(20),
	"issuer_name" varchar(255),
	"issuer_lei" varchar(50),
	"status" varchar(50) DEFAULT 'draft',
	"ixbrl_compliant" boolean DEFAULT false,
	"version" integer DEFAULT 1,
	"content" jsonb,
	"nca_submission_date" timestamp,
	"nca_approval_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mock_drill_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"scenario_type" text,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"participant_count" integer DEFAULT 0,
	"incidents_created" integer DEFAULT 0,
	"status" text DEFAULT 'active'
);
--> statement-breakpoint
CREATE TABLE "module_data_processing_agreements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vendor_id" varchar,
	"title" varchar NOT NULL,
	"version" varchar DEFAULT '1.0',
	"status" "policy_status" DEFAULT 'draft',
	"effective_date" timestamp,
	"expiration_date" timestamp,
	"content" text,
	"file_url" varchar,
	"signed_by" varchar,
	"signed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "module_vendor_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vendor_id" varchar,
	"assessment_type" varchar NOT NULL,
	"status" varchar DEFAULT 'pending',
	"score" integer,
	"max_score" integer,
	"findings" text,
	"recommendations" text,
	"assessed_by" varchar,
	"assessed_at" timestamp,
	"responses" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "module_vendors" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"category" varchar,
	"website" varchar,
	"contact_name" varchar,
	"contact_email" varchar,
	"risk_level" "vendor_risk_level" DEFAULT 'medium',
	"status" "module_vendor_status" DEFAULT 'pending_review',
	"data_processed" text[],
	"jurisdictions" text[],
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"last_assessment_date" timestamp,
	"next_assessment_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "monitored_addresses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"address" varchar(255) NOT NULL,
	"network" "chain_network" NOT NULL,
	"label" varchar(255),
	"address_type" varchar(50),
	"risk_level" varchar(20) DEFAULT 'unknown',
	"monitoring_purpose" text[],
	"last_sync_at" timestamp,
	"last_balance" varchar(78),
	"last_balance_formatted" varchar(50),
	"last_block_number" integer,
	"transaction_count" integer DEFAULT 0,
	"alert_threshold" jsonb,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "unique_monitored_address_network" UNIQUE("address","network","org_id")
);
--> statement-breakpoint
CREATE TABLE "monitoring_body_candidates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coc_id" varchar(255),
	"organization_name" varchar(500) NOT NULL,
	"country" varchar(100) NOT NULL,
	"accreditation_body" varchar(500),
	"accreditation_number" varchar(255),
	"status" "monitoring_body_status" DEFAULT 'identified',
	"contact_person" varchar(255),
	"contact_email" varchar(255),
	"contact_phone" varchar(100),
	"website" varchar(500),
	"expertise" jsonb,
	"previous_codes" jsonb,
	"rfp_sent_date" timestamp,
	"proposal_received_date" timestamp,
	"proposal_document" varchar(500),
	"estimated_annual_fee" integer,
	"evaluation_score" integer,
	"evaluation_notes" text,
	"strengths" jsonb,
	"weaknesses" jsonb,
	"shortlist_reason" text,
	"rejection_reason" text,
	"contract_date" timestamp,
	"contract_document" varchar(500),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "multi_chain_networks" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"network_name" varchar(200) NOT NULL,
	"chain_id" integer,
	"network_type" varchar(50),
	"rpc_endpoint" text,
	"explorer_url" text,
	"native_currency" varchar(50),
	"is_mainnet" boolean DEFAULT true,
	"is_active" boolean DEFAULT true,
	"jurisdiction_mapping" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "nca_notifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"incident_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"nca_name" varchar NOT NULL,
	"nca_country" varchar NOT NULL,
	"nca_contact_email" varchar,
	"nca_portal_url" varchar,
	"nca_reference_number" varchar,
	"notification_type" varchar NOT NULL,
	"status" "nca_notification_status" DEFAULT 'pending',
	"due_at" timestamp,
	"submitted_at" timestamp,
	"acknowledged_at" timestamp,
	"notification_content" text,
	"attachment_ids" text[],
	"nca_response" text,
	"nca_response_at" timestamp,
	"additional_info_requested" boolean DEFAULT false,
	"additional_info_description" text,
	"submitted_by" varchar,
	"submission_method" varchar,
	"confirmation_receipt" text,
	"submission_channel" text,
	"submission_reference" text,
	"response_code" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "nca_passport_applications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" varchar NOT NULL,
	"home_nca" varchar(10) NOT NULL,
	"host_ncas" text[] DEFAULT '{}',
	"service_types" text[] DEFAULT '{}',
	"status" "nca_passport_application_status" DEFAULT 'draft',
	"submission_date" timestamp,
	"approval_date" timestamp,
	"expiry_date" timestamp,
	"passport_number" varchar(50),
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "nca_passport_notifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" varchar NOT NULL,
	"from_nca" varchar(10) NOT NULL,
	"to_nca" varchar(10) NOT NULL,
	"notification_type" "nca_passport_notification_type" NOT NULL,
	"content" jsonb DEFAULT '{}'::jsonb,
	"sent_at" timestamp DEFAULT now(),
	"responded_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "nca_requirements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nca_code" varchar(10) NOT NULL,
	"nca_name" varchar(255) NOT NULL,
	"country" varchar(100) NOT NULL,
	"country_code" varchar(3) NOT NULL,
	"processing_days" integer DEFAULT 90,
	"required_documents" text[] DEFAULT '{}',
	"fees" jsonb DEFAULT '{}'::jsonb,
	"contact_email" varchar(255),
	"website" varchar(500),
	"submission_method" varchar(50) DEFAULT 'portal',
	"submission_portal_url" varchar(500),
	"submission_instructions" text[] DEFAULT '{}',
	"accepted_formats" text[] DEFAULT '{}',
	"oam_code" varchar(20),
	"oam_name" varchar(255),
	"oam_submission_url" varchar(500),
	"last_updated" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "nca_requirements_nca_code_unique" UNIQUE("nca_code")
);
--> statement-breakpoint
CREATE TABLE "nft_collections_monitored" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"collection_name" varchar(255) NOT NULL,
	"contract_address" varchar(255),
	"chain" varchar(50),
	"royalty_enforcement" boolean DEFAULT false,
	"ip_rights_verified" boolean DEFAULT false,
	"wash_trading_detection" boolean DEFAULT true,
	"price_manipulation_detection" boolean DEFAULT true,
	"monitoring_status" varchar(50) DEFAULT 'active',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "nft_high_value_transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"collection_id" integer,
	"token_id" varchar(255),
	"transaction_hash" varchar(255) NOT NULL,
	"sale_price" numeric,
	"currency" varchar(50),
	"buyer_address" varchar(255),
	"seller_address" varchar(255),
	"wash_trade_indicator" boolean DEFAULT false,
	"edd_required" boolean DEFAULT false,
	"edd_completed" boolean DEFAULT false,
	"transaction_time" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "notification_rules" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"trigger_event" varchar(255) NOT NULL,
	"conditions" jsonb DEFAULT '{}'::jsonb,
	"channels" text[] DEFAULT '{}',
	"recipient_roles" text[] DEFAULT '{}',
	"recipient_emails" text[] DEFAULT '{}',
	"template_id" varchar(255),
	"priority" varchar(50) DEFAULT 'normal',
	"delay_minutes" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255),
	"user_id" varchar(255),
	"type" varchar(100),
	"title" varchar(255) NOT NULL,
	"message" text,
	"link" varchar(500),
	"is_read" boolean DEFAULT false,
	"priority" varchar(50) DEFAULT 'normal',
	"created_at" timestamp DEFAULT now(),
	"expires_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "oam_submissions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" varchar NOT NULL,
	"report_id" varchar NOT NULL,
	"oam_code" varchar(20) NOT NULL,
	"submission_type" varchar(50) NOT NULL,
	"status" varchar(30) DEFAULT 'pending',
	"file_package_url" varchar(500),
	"manifest_xml" text,
	"submitted_at" timestamp,
	"acknowledged_at" timestamp,
	"acknowledgment_id" varchar(100),
	"error_details" text,
	"retry_count" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "onboarding_checklists" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"category" varchar,
	"order" integer DEFAULT 0,
	"is_required" boolean DEFAULT true,
	"action_url" varchar,
	"action_label" varchar,
	"help_text" text,
	"video_url" varchar,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "onboarding_checklists_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "onboarding_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"org_profile_id" varchar,
	"checklist_id" varchar NOT NULL,
	"status" "checklist_status" DEFAULT 'not_started',
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "org_path_progress" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"path_id" integer NOT NULL,
	"current_milestone_id" integer,
	"overall_progress" integer DEFAULT 0,
	"started_at" timestamp,
	"target_completion_date" timestamp,
	"completed_at" timestamp,
	"status" "progress_status" DEFAULT 'not_started',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "org_playbook_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"playbook_id" integer NOT NULL,
	"assigned_to" integer,
	"status" "progress_status" DEFAULT 'not_started',
	"started_at" timestamp,
	"due_date" timestamp,
	"completed_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "org_process_instances" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"process_id" integer NOT NULL,
	"period_start" timestamp NOT NULL,
	"period_end" timestamp NOT NULL,
	"assigned_to" integer,
	"status" "progress_status" DEFAULT 'not_started',
	"due_date" timestamp,
	"completed_at" timestamp,
	"evidence_ids" text[],
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "org_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"org_slug" varchar,
	"industry" varchar NOT NULL,
	"size" varchar NOT NULL,
	"headquarters" varchar,
	"company_type" varchar,
	"description" text,
	"has_blockchain_operations" boolean DEFAULT false,
	"blockchain_types" text[],
	"primary_chains" text[],
	"transaction_volume" varchar,
	"wallet_types" text[],
	"smart_contracts_deployed" boolean DEFAULT false,
	"nft_activities" boolean DEFAULT false,
	"jurisdictions" text[],
	"regulations" text[],
	"certifications" text[],
	"data_categories" text[],
	"processing_purposes" text[],
	"data_subject_types" text[],
	"pii_volume" varchar,
	"cross_border_transfers" boolean DEFAULT false,
	"third_party_data_sharing" boolean DEFAULT false,
	"risk_tolerance" varchar,
	"current_maturity_level" varchar,
	"target_maturity_level" varchar,
	"maturity_level" "org_maturity" DEFAULT 'nascent',
	"priority_areas" text[],
	"current_stage" "lifecycle_stage" DEFAULT 'onboarding',
	"onboarding_completed" boolean DEFAULT false,
	"onboarding_completed_at" timestamp,
	"onboarding_mode" "onboarding_mode",
	"subscription_tier" "subscription_tier" DEFAULT 'diy',
	"subscription_started_at" timestamp,
	"trial_ends_at" timestamp,
	"white_label" boolean DEFAULT false,
	"custom_branding_name" varchar,
	"custom_branding_logo" text,
	"policy_exports_this_month" integer DEFAULT 0,
	"ai_questions_this_month" integer DEFAULT 0,
	"last_usage_reset_at" timestamp,
	"first_activity_at" timestamp,
	"last_nudge_shown_at" timestamp,
	"nudges_dismissed_permanently" text[],
	"reseller_partner_id" varchar,
	"reseller_submission_id" varchar,
	"provisioned_via_reseller" boolean DEFAULT false,
	"program_generated" boolean DEFAULT false,
	"program_generated_at" timestamp,
	"generation_manifest" jsonb,
	"overall_progress" integer DEFAULT 0,
	"assessment_progress" integer DEFAULT 0,
	"implementation_progress" integer DEFAULT 0,
	"monitoring_progress" integer DEFAULT 0,
	"data_region" varchar,
	"timezone" varchar,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "org_profiles_org_slug_unique" UNIQUE("org_slug")
);
--> statement-breakpoint
CREATE TABLE "org_regulatory_alerts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"event_id" varchar NOT NULL,
	"alert_type" varchar(50) NOT NULL,
	"is_read" boolean DEFAULT false,
	"is_dismissed" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "org_step_completion" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"step_id" integer NOT NULL,
	"status" "progress_status" DEFAULT 'not_started',
	"completed_by" integer,
	"completed_at" timestamp,
	"evidence_ids" text[],
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "org_subscriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"tier" "subscription_tier" DEFAULT 'diy' NOT NULL,
	"monthly_price" integer DEFAULT 419 NOT NULL,
	"billing_cycle" varchar DEFAULT 'monthly',
	"contract_started_at" timestamp DEFAULT now(),
	"contract_ends_at" timestamp,
	"renewal_anchor" timestamp,
	"trial_ends_at" timestamp,
	"cap_dsars" integer DEFAULT 10 NOT NULL,
	"cap_data_items" integer DEFAULT 50 NOT NULL,
	"cap_regulations" integer DEFAULT 1 NOT NULL,
	"cap_integrations" integer DEFAULT 3 NOT NULL,
	"cap_users" integer DEFAULT 2 NOT NULL,
	"cap_ai_queries" integer DEFAULT 0 NOT NULL,
	"overage_dsar_price" numeric(10, 2) DEFAULT '5.00',
	"overage_data_item_price" numeric(10, 4) DEFAULT '0.05',
	"overage_ai_query_price" numeric(10, 4) DEFAULT '0.15',
	"overage_user_price" numeric(10, 2) DEFAULT '25.00',
	"status" varchar DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "org_subscriptions_org_profile_id_unique" UNIQUE("org_profile_id")
);
--> statement-breakpoint
CREATE TABLE "organization_rcsa_control_versions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"control_id" varchar NOT NULL,
	"version" integer NOT NULL,
	"changes" jsonb,
	"edited_by" varchar,
	"edited_at" timestamp DEFAULT now(),
	"change_reason" text
);
--> statement-breakpoint
CREATE TABLE "organization_rcsa_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"base_control_id" varchar NOT NULL,
	"control_statement" jsonb,
	"risk_scoring" jsonb,
	"control_owner" varchar,
	"frequency" varchar,
	"test_procedures" jsonb,
	"implementation_status" "rcsa_implementation_status" DEFAULT 'not_started',
	"notes" text,
	"last_edited_by" varchar,
	"last_edited_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "parsed_findings" (
	"id" serial PRIMARY KEY NOT NULL,
	"audit_upload_id" integer NOT NULL,
	"org_id" integer NOT NULL,
	"control_id" varchar(100),
	"control_name" varchar(500),
	"framework" varchar(100),
	"status" "parsed_finding_status" NOT NULL,
	"severity" "gap_severity",
	"finding_description" text,
	"auditor_comments" text,
	"evidence_references" text[],
	"remediation_notes" text,
	"confidence_score" integer,
	"mapped_control_id" integer,
	"imported_to_remediation" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_branding_configs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"logo_url" varchar(500),
	"primary_color" varchar(7),
	"secondary_color" varchar(7),
	"company_name" varchar(255) NOT NULL,
	"contact_email" varchar(255),
	"custom_domain" varchar(255),
	"domain_verification_status" varchar(50) DEFAULT 'pending',
	"trust_center_header" text,
	"trust_center_footer" text,
	"powered_by_text" varchar(255),
	"show_powered_by" boolean DEFAULT true,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "partner_branding_configs_partner_id_unique" UNIQUE("partner_id")
);
--> statement-breakpoint
CREATE TABLE "partner_coach_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"client_org_id" varchar(255) NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"ended_at" timestamp,
	"session_type" "partner_coach_session_type" DEFAULT 'shadow' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_commissions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"submission_id" varchar(255),
	"client_org_id" varchar(255),
	"client_name" varchar(255),
	"commission_type" "commission_type" NOT NULL,
	"status" "commission_status" DEFAULT 'pending',
	"deal_value" integer NOT NULL,
	"commission_rate" integer NOT NULL,
	"commission_amount" integer NOT NULL,
	"period_start" timestamp,
	"period_end" timestamp,
	"description" text,
	"approved_by" varchar(255),
	"approved_at" timestamp,
	"paid_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_deals" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"company_name" varchar(255) NOT NULL,
	"contact_name" varchar(255) NOT NULL,
	"contact_email" varchar(255) NOT NULL,
	"estimated_value" integer NOT NULL,
	"expected_close_date" timestamp,
	"products_interested" text[] DEFAULT '{}',
	"notes" text,
	"status" "partner_deal_status" DEFAULT 'pending',
	"registered_at" timestamp DEFAULT now(),
	"protection_expiry" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_mdf_budgets" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"fiscal_year" integer NOT NULL,
	"total_budget" integer NOT NULL,
	"used_budget" integer DEFAULT 0,
	"remaining_budget" integer NOT NULL,
	"allocated_at" timestamp DEFAULT now(),
	"allocated_by" varchar(255),
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_performance_snapshots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"snapshot_month" integer NOT NULL,
	"snapshot_year" integer NOT NULL,
	"new_arr" integer DEFAULT 0,
	"total_arr" integer DEFAULT 0,
	"churned_arr" integer DEFAULT 0,
	"new_clients" integer DEFAULT 0,
	"active_clients" integer DEFAULT 0,
	"churned_clients" integer DEFAULT 0,
	"commissions_earned" integer DEFAULT 0,
	"commissions_paid" integer DEFAULT 0,
	"retention_rate" integer DEFAULT 100,
	"win_rate" integer DEFAULT 0,
	"avg_deal_size" integer DEFAULT 0,
	"tier" "reseller_tier",
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_qbr_reports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"client_org_id" varchar(255) NOT NULL,
	"template_id" varchar(255),
	"report_data" jsonb NOT NULL,
	"generated_at" timestamp DEFAULT now(),
	"presented_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_qbr_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"template_name" varchar(255) NOT NULL,
	"sections" jsonb NOT NULL,
	"is_default" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_specializations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"specialization_type" "specialization_type" NOT NULL,
	"status" "specialization_status" DEFAULT 'pending',
	"earned_at" timestamp,
	"expires_at" timestamp,
	"certification_proof" text,
	"deals_completed" integer DEFAULT 0,
	"clients_served" integer DEFAULT 0,
	"reviewed_by" varchar(255),
	"reviewed_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "partner_tier_history" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"previous_tier" "reseller_tier",
	"new_tier" "reseller_tier" NOT NULL,
	"sourced_arr" integer DEFAULT 0,
	"active_clients" integer DEFAULT 0,
	"retention_rate" integer DEFAULT 100,
	"nps_score" integer,
	"reason" text,
	"changed_by" varchar(255),
	"is_automatic" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_id" varchar NOT NULL,
	"billing_account_id" varchar NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	"payment_method" "payment_method" DEFAULT 'ach',
	"status" "payment_status" DEFAULT 'pending',
	"transaction_id" varchar(255),
	"ach_trace_number" varchar(50),
	"initiated_at" timestamp DEFAULT now(),
	"processed_at" timestamp,
	"settled_at" timestamp,
	"failure_reason" text,
	"retry_count" integer DEFAULT 0,
	"receipt_number" varchar(50),
	"receipt_url" varchar,
	"receipt_sent_at" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "peer_benchmarks" (
	"id" serial PRIMARY KEY NOT NULL,
	"industry_type" varchar(100) NOT NULL,
	"company_size" varchar(50) NOT NULL,
	"metric_name" varchar(100) NOT NULL,
	"metric_value" numeric(10, 2) NOT NULL,
	"percentile_25" numeric(10, 2),
	"percentile_50" numeric(10, 2),
	"percentile_75" numeric(10, 2),
	"sample_size" integer DEFAULT 0,
	"period_start" date,
	"period_end" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pentest_campaigns" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"test_type" varchar NOT NULL,
	"scope" text NOT NULL,
	"vendor" varchar,
	"vendor_contact" varchar,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp NOT NULL,
	"frequency" varchar,
	"status" varchar DEFAULT 'scheduled',
	"report_url" varchar,
	"report_received_date" timestamp,
	"critical_count" integer DEFAULT 0,
	"high_count" integer DEFAULT 0,
	"medium_count" integer DEFAULT 0,
	"low_count" integer DEFAULT 0,
	"info_count" integer DEFAULT 0,
	"remediation_deadline" timestamp,
	"retest_scheduled" timestamp,
	"retest_completed" timestamp,
	"project_owner" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "permission_audits" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"audit_type" varchar NOT NULL,
	"target_table" varchar,
	"grantee" varchar NOT NULL,
	"privilege" varchar NOT NULL,
	"is_violation" boolean DEFAULT false,
	"violation_reason" text,
	"allowed_roles" text[],
	"remediated_at" timestamp,
	"remediated_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "phishing_simulations" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer NOT NULL,
	"campaign_name" varchar(255) NOT NULL,
	"description" text,
	"target_emails" text NOT NULL,
	"template_id" integer,
	"template_name" varchar(255),
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"difficulty" varchar(50) DEFAULT 'medium',
	"scheduled_at" timestamp,
	"sent_at" timestamp,
	"completed_at" timestamp,
	"total_recipients" integer DEFAULT 0,
	"emails_opened" integer DEFAULT 0,
	"links_clicked" integer DEFAULT 0,
	"credentials_entered" integer DEFAULT 0,
	"reported" integer DEFAULT 0,
	"pass_rate" integer DEFAULT 0,
	"results_url" text,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "physical_access_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"facility_name" varchar NOT NULL,
	"access_time" timestamp NOT NULL,
	"exit_time" timestamp,
	"person_name" varchar NOT NULL,
	"person_type" varchar,
	"badge_id" varchar,
	"access_point" varchar,
	"access_zone" varchar,
	"purpose" text,
	"escorted" boolean DEFAULT false,
	"escorted_by" varchar,
	"approved_by" varchar,
	"approval_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "pia_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"template_type" varchar NOT NULL,
	"category" varchar,
	"sections" jsonb NOT NULL,
	"threshold_questions" jsonb,
	"risk_matrix" jsonb,
	"regulations" text[],
	"control_mappings" jsonb,
	"version" varchar DEFAULT '1.0',
	"is_default" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"usage_count" integer DEFAULT 0,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "pii_leak_scans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scan_type" varchar NOT NULL,
	"table_name" varchar NOT NULL,
	"column_name" varchar,
	"pii_type" varchar,
	"match_count" integer DEFAULT 0,
	"severity" varchar DEFAULT 'medium',
	"sample_matches" text[],
	"regex_pattern" varchar,
	"is_resolved" boolean DEFAULT false,
	"resolved_by" varchar,
	"resolved_at" timestamp,
	"remediation_notes" text,
	"scan_run_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "platform_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic" "event_topic" NOT NULL,
	"payload" jsonb NOT NULL,
	"source_portal" varchar,
	"source_user_id" varchar,
	"source_org_id" varchar,
	"status" "event_status" DEFAULT 'pending',
	"processed_at" timestamp,
	"error_message" text,
	"retry_count" integer DEFAULT 0,
	"correlation_id" varchar,
	"causation_id" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "platform_staff" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar NOT NULL,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"role" "platform_staff_role" DEFAULT 'readonly' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_login_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"created_by_id" varchar,
	CONSTRAINT "platform_staff_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "playbook_action_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"milestone_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"instructions" text,
	"priority" "action_item_priority" DEFAULT 'medium',
	"estimated_hours" integer,
	"assigned_to" varchar,
	"due_date" timestamp,
	"order_index" integer NOT NULL,
	"status" "playbook_status" DEFAULT 'not_started',
	"blocked_reason" text,
	"completed_at" timestamp,
	"completed_by" varchar,
	"evidence" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "playbook_change_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" varchar NOT NULL,
	"entity_id" varchar NOT NULL,
	"action" varchar NOT NULL,
	"previous_value" jsonb,
	"new_value" jsonb,
	"changed_by" varchar,
	"change_reason" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "playbook_milestones" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"description" text NOT NULL,
	"expected_outcome" text,
	"linked_feature" varchar,
	"order_index" integer NOT NULL,
	"status" "playbook_status" DEFAULT 'not_started',
	"completed_at" timestamp,
	"completed_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "playbook_phases" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scenario_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"codename" varchar,
	"description" text NOT NULL,
	"focus" varchar,
	"month_start" integer NOT NULL,
	"month_end" integer NOT NULL,
	"order_index" integer NOT NULL,
	"status" "playbook_status" DEFAULT 'not_started',
	"progress_percent" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "playbook_scenarios" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text NOT NULL,
	"company_type" varchar NOT NULL,
	"user_count" integer,
	"duration_months" integer DEFAULT 12,
	"target_markets" text[],
	"current_challenges" text[],
	"status" "playbook_status" DEFAULT 'not_started',
	"progress_percent" integer DEFAULT 0,
	"started_at" timestamp,
	"completed_at" timestamp,
	"assigned_to" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "playbook_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"playbook_id" integer NOT NULL,
	"title" varchar(300) NOT NULL,
	"description" text,
	"order_index" integer NOT NULL,
	"estimated_minutes" integer,
	"feature_link" varchar(200),
	"checklist_items" jsonb,
	"resources" jsonb,
	"tips" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "playbooks" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"category" "playbook_category" NOT NULL,
	"description" text,
	"business_types" text[],
	"frameworks" text[],
	"estimated_hours" integer,
	"difficulty" varchar(20),
	"tags" text[],
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar NOT NULL,
	"type" varchar NOT NULL,
	"content" text,
	"version" varchar DEFAULT '1.0',
	"status" "policy_status" DEFAULT 'draft',
	"category" varchar DEFAULT 'Privacy',
	"frameworks" text[],
	"owner" varchar,
	"description" text,
	"template_id" varchar,
	"published_at" timestamp,
	"approved_by" varchar,
	"created_by" varchar,
	"next_review_date" timestamp,
	"review_frequency_months" integer DEFAULT 12,
	"last_reviewed_at" timestamp,
	"last_reviewed_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "policies_version_unique" UNIQUE("org_profile_id","title","version")
);
--> statement-breakpoint
CREATE TABLE "policy_draft_approvals" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"draft_id" varchar NOT NULL,
	"approver_id" varchar NOT NULL,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"comments" text,
	"approved_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policy_drafts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"policy_id" varchar,
	"title" varchar NOT NULL,
	"type" varchar NOT NULL,
	"content" text,
	"author" varchar NOT NULL,
	"template_id" varchar,
	"completion_percent" integer DEFAULT 0,
	"reviewers" text[],
	"status" varchar DEFAULT 'in_progress',
	"feedback" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policy_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"category" varchar NOT NULL,
	"framework" varchar NOT NULL,
	"description" text,
	"content" text,
	"complexity" varchar DEFAULT 'intermediate',
	"sections" integer DEFAULT 10,
	"downloads" integer DEFAULT 0,
	"is_built_in" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policy_version_history" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"policy_id" varchar NOT NULL,
	"version" varchar NOT NULL,
	"change_type" varchar NOT NULL,
	"author" varchar NOT NULL,
	"summary" text,
	"changes" text[],
	"previous_content" text,
	"new_content" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "policy_workspace" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"content" text,
	"status" "policy_workspace_status" DEFAULT 'draft',
	"org_id" integer,
	"owner_id" integer,
	"version" integer DEFAULT 1,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "portal_activity_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portal_type" "portal_type" NOT NULL,
	"user_id" varchar,
	"org_profile_id" varchar,
	"session_id" varchar,
	"action" varchar(100) NOT NULL,
	"resource" varchar(255),
	"resource_id" varchar,
	"metadata" jsonb,
	"occurred_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "prediction_models" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"model_type" varchar(100) NOT NULL,
	"accuracy_score" integer DEFAULT 0,
	"total_predictions" integer DEFAULT 0,
	"correct_predictions" integer DEFAULT 0,
	"last_trained_at" timestamp,
	"is_active" boolean DEFAULT true,
	"config" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "predictive_alerts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar,
	"prediction_type" "prediction_type" NOT NULL,
	"risk_category" varchar(100) NOT NULL,
	"severity" "prediction_severity" NOT NULL,
	"prediction_confidence" integer NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text,
	"affected_controls" text[],
	"recommended_actions" jsonb DEFAULT '[]'::jsonb,
	"predicted_impact_date" timestamp,
	"status" "predictive_alert_status" DEFAULT 'new',
	"acknowledged_at" timestamp,
	"acknowledged_by" varchar,
	"resolved_at" timestamp,
	"resolved_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "pricing_inquiries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" varchar NOT NULL,
	"contact_name" varchar NOT NULL,
	"email" varchar NOT NULL,
	"phone" varchar,
	"tier" "pricing_inquiry_tier" NOT NULL,
	"company_type" varchar,
	"estimated_users" varchar,
	"current_challenges" text,
	"timeline" varchar,
	"additional_services" text[],
	"message" text,
	"status" varchar DEFAULT 'new',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_architecture" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"component_type" varchar NOT NULL,
	"component_name" varchar NOT NULL,
	"description" text,
	"status" "privacy_architecture_status" DEFAULT 'not_planned',
	"provider" varchar,
	"deployment_location" varchar,
	"data_types_protected" text[],
	"attestation_url" varchar,
	"last_attestation_at" timestamp,
	"compliance_frameworks" text[],
	"risk_level" varchar,
	"owner" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar NOT NULL,
	"domain" "control_domain" NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"framework_mapping" varchar,
	"evidence_required" text[],
	"frequency" "control_frequency" NOT NULL,
	"status" "control_status" DEFAULT 'not_implemented',
	"owner" varchar,
	"evidence_link" varchar,
	"last_assessed_at" timestamp,
	"last_assessed_by" varchar,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "privacy_controls_org_control_unique" UNIQUE("org_profile_id","control_id")
);
--> statement-breakpoint
CREATE TABLE "privacy_design_approvals" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" varchar NOT NULL,
	"stage" "privacy_design_stage" NOT NULL,
	"role" "privacy_approval_role" NOT NULL,
	"approver_id" varchar,
	"status" varchar DEFAULT 'pending',
	"comments" text,
	"approved_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_design_checklists" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"principle" varchar NOT NULL,
	"category" varchar DEFAULT 'general',
	"requirement" text NOT NULL,
	"guidance" text,
	"is_default" boolean DEFAULT false,
	"display_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_design_project_checks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" varchar NOT NULL,
	"checklist_id" varchar NOT NULL,
	"status" "privacy_check_status" DEFAULT 'not_started',
	"notes" text,
	"evidence_url" varchar,
	"reviewer_id" varchar,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_design_projects" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"project_type" varchar DEFAULT 'feature',
	"business_owner_id" varchar,
	"privacy_owner_id" varchar,
	"stage" "privacy_design_stage" DEFAULT 'concept',
	"target_launch_date" timestamp,
	"data_inventory_id" varchar,
	"overall_status" "privacy_check_status" DEFAULT 'not_started',
	"risk_level" "finding_severity",
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_impact_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"assessment_number" varchar NOT NULL,
	"project_name" varchar NOT NULL,
	"assessment_date" timestamp DEFAULT now(),
	"product_lead" varchar,
	"engineering_lead" varchar,
	"project_description" text,
	"data_lifecycle_mapping" jsonb,
	"check_minimization" boolean DEFAULT false,
	"check_minimization_notes" text,
	"check_on_chain" boolean DEFAULT false,
	"check_on_chain_notes" text,
	"check_encryption" boolean DEFAULT false,
	"check_encryption_notes" text,
	"check_access_control" boolean DEFAULT false,
	"check_access_control_notes" text,
	"check_deletion" boolean DEFAULT false,
	"check_deletion_notes" text,
	"ai_involved" boolean DEFAULT false,
	"ai_system_description" text,
	"ai_model_purpose" text,
	"ai_training_data_provenance" text,
	"ai_human_oversight" text,
	"ai_explainability" text,
	"ai_bias_monitoring" text,
	"ai_model_governance" text,
	"ai_vendor_dependencies" text,
	"ai_risk_level" varchar,
	"ai_incident_response" text,
	"risk_identification" jsonb,
	"privacy_posture" "pia_status" DEFAULT 'draft',
	"dpo_signature" varchar,
	"dpo_approval_date" timestamp,
	"dpo_notes" text,
	"necessity_analysis" text,
	"proportionality_analysis" text,
	"consultation_required" boolean DEFAULT false,
	"consultation_notes" text,
	"residual_risk_score" integer,
	"version" integer DEFAULT 1,
	"recertification_triggers" jsonb,
	"next_review_date" timestamp,
	"review_schedule" varchar,
	"change_log" jsonb,
	"last_material_change" timestamp,
	"material_change_description" text,
	"status" "pia_status" DEFAULT 'draft',
	"created_by" varchar,
	"approved_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "privacy_impact_assessments_assessment_number_unique" UNIQUE("assessment_number")
);
--> statement-breakpoint
CREATE TABLE "privacy_linter_scans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_name" varchar NOT NULL,
	"contract_path" varchar NOT NULL,
	"scan_result" varchar NOT NULL,
	"violations" jsonb,
	"scanned_by" varchar,
	"passed" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_notices" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text,
	"type" "privacy_notice_type" NOT NULL,
	"status" "privacy_notice_status" DEFAULT 'draft',
	"version" varchar(20) DEFAULT '1.0',
	"language" varchar(10) DEFAULT 'en',
	"content" text,
	"effective_date" timestamp,
	"next_review_date" timestamp,
	"published_locations" text[],
	"regulations" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privacy_portal_config" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"portal_enabled" boolean DEFAULT false,
	"branding_name" varchar,
	"branding_logo" varchar,
	"primary_color" varchar DEFAULT '#64FFDA',
	"welcome_message" text,
	"privacy_policy_url" varchar,
	"contact_email" varchar,
	"enabled_request_types" jsonb DEFAULT '["access","deletion","correction","portability","opt_out","other"]'::jsonb,
	"custom_fields" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "privacy_portal_config_org_profile_id_unique" UNIQUE("org_profile_id")
);
--> statement-breakpoint
CREATE TABLE "privacy_risk_register" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"risk_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"category" "risk_category" NOT NULL,
	"source_type" varchar,
	"source_id" varchar,
	"affected_processing_activities" text[],
	"affected_data_types" text[],
	"likelihood_score" integer NOT NULL,
	"impact_score" integer NOT NULL,
	"inherent_risk_score" integer,
	"inherent_risk_level" varchar,
	"treatment_strategy" varchar,
	"mitigation_plan" text,
	"mitigation_controls" text[],
	"mitigation_deadline" timestamp,
	"mitigation_progress" integer DEFAULT 0,
	"residual_likelihood" integer,
	"residual_impact" integer,
	"residual_risk_score" integer,
	"residual_risk_level" varchar,
	"status" "risk_status" DEFAULT 'identified',
	"owner_id" varchar,
	"reviewer_id" varchar,
	"last_reviewed_at" timestamp,
	"next_review_date" timestamp,
	"linked_control_ids" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "privacy_risk_register_risk_id_unique" UNIQUE("risk_id")
);
--> statement-breakpoint
CREATE TABLE "privileged_access_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"requester_id" varchar NOT NULL,
	"requester_email" varchar NOT NULL,
	"requester_name" varchar,
	"current_role" varchar,
	"requested_access_level" "pam_access_level" NOT NULL,
	"justification" text NOT NULL,
	"task_description" text NOT NULL,
	"requested_duration_hours" integer DEFAULT 24 NOT NULL,
	"approved_duration_hours" integer,
	"start_time" timestamp,
	"expiration_time" timestamp,
	"auto_revoke_enabled" boolean DEFAULT true,
	"status" "pam_request_status" DEFAULT 'pending',
	"approver_id" varchar,
	"approver_name" varchar,
	"approved_at" timestamp,
	"denied_at" timestamp,
	"denial_reason" text,
	"activated_at" timestamp,
	"activated_by" varchar,
	"revoked_at" timestamp,
	"revoked_by" varchar,
	"revocation_reason" text,
	"access_log" jsonb,
	"compliance_notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "privileged_session_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pam_request_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"session_started_at" timestamp NOT NULL,
	"session_ended_at" timestamp,
	"actions_performed" jsonb,
	"resources_accessed" jsonb,
	"modifications_count" integer DEFAULT 0,
	"ip_address" varchar,
	"user_agent" text,
	"geolocation" jsonb,
	"suspicious_activity_detected" boolean DEFAULT false,
	"risk_score" integer DEFAULT 0,
	"risk_reasons" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "process_tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"process_id" integer NOT NULL,
	"title" varchar(300) NOT NULL,
	"description" text,
	"order_index" integer NOT NULL,
	"estimated_minutes" integer,
	"feature_link" varchar(200),
	"evidence_type" varchar(100),
	"is_required" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "proof_artifacts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shredding_event_id" varchar NOT NULL,
	"proof_type" "proof_type" NOT NULL,
	"proof_data" jsonb NOT NULL,
	"artifact_hash" varchar NOT NULL,
	"previous_artifact_hash" varchar,
	"merkle_position" integer,
	"merkle_proof_path" jsonb,
	"is_immutable" boolean DEFAULT true,
	"verification_script" text,
	"external_witness_url" varchar,
	"external_witness_timestamp" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "proof_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar(255),
	"requester_id" varchar(255) NOT NULL,
	"proof_type" "zk_circuit_type" NOT NULL,
	"status" "zk_proof_request_status" DEFAULT 'pending',
	"request_data" jsonb NOT NULL,
	"proof_id" varchar(255),
	"error_message" text,
	"processing_time_ms" integer,
	"created_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "public_dsar_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"tracking_code" varchar NOT NULL,
	"request_type" "public_dsar_request_type" NOT NULL,
	"requester_name" varchar NOT NULL,
	"requester_email" varchar NOT NULL,
	"requester_phone" varchar,
	"identity_verified" boolean DEFAULT false,
	"description" text,
	"additional_info" jsonb DEFAULT '{}'::jsonb,
	"status" "public_dsar_status" DEFAULT 'submitted',
	"submitted_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"estimated_completion_date" timestamp,
	CONSTRAINT "public_dsar_requests_tracking_code_unique" UNIQUE("tracking_code")
);
--> statement-breakpoint
CREATE TABLE "qbr_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"scheduled_date" timestamp NOT NULL,
	"duration" integer DEFAULT 60,
	"timezone" varchar(100) DEFAULT 'America/New_York',
	"assigned_manager" varchar(255) NOT NULL,
	"partner_attendees" text[],
	"halogate_attendees" text[],
	"meeting_link" varchar(1000),
	"agenda" text[],
	"status" "qbr_status" DEFAULT 'scheduled',
	"confirmed_at" timestamp,
	"completed_at" timestamp,
	"notes" text,
	"action_items" text[],
	"next_qbr_date" timestamp,
	"quarter" integer NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "quick_start_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"industry" varchar NOT NULL,
	"policies" jsonb,
	"data_categories" jsonb,
	"regulations" jsonb,
	"controls" jsonb,
	"icon_name" varchar,
	"estimated_setup_time" varchar,
	"is_active" boolean DEFAULT true,
	"order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "rcsa_exports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"export_type" "rcsa_export_type" NOT NULL,
	"control_ids" text[],
	"filename" varchar,
	"status" "rcsa_export_status" DEFAULT 'pending',
	"created_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	"created_by" varchar
);
--> statement-breakpoint
CREATE TABLE "read_only_mode_state" (
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"enabled_at" timestamp,
	"enabled_by" varchar(255),
	"reason" text,
	"allowed_paths" text[] DEFAULT '{}'
);
--> statement-breakpoint
CREATE TABLE "readiness_milestones" (
	"id" serial PRIMARY KEY NOT NULL,
	"path_id" integer NOT NULL,
	"phase" "path_phase" NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text,
	"order_index" integer NOT NULL,
	"estimated_days" integer,
	"deliverables" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "readiness_paths" (
	"id" serial PRIMARY KEY NOT NULL,
	"framework_id" integer NOT NULL,
	"business_type" "blockchain_business_type" NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text,
	"total_estimated_days" integer,
	"difficulty" varchar(20),
	"prerequisites" text[],
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "readiness_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"milestone_id" integer NOT NULL,
	"title" varchar(300) NOT NULL,
	"description" text,
	"order_index" integer NOT NULL,
	"estimated_hours" integer,
	"feature_link" varchar(200),
	"evidence_required" boolean DEFAULT false,
	"evidence_types" text[],
	"resources" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "recovery_challenges" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"encryption_key_id" varchar NOT NULL,
	"challenge_type" varchar NOT NULL,
	"challenge_input" jsonb,
	"challenge_result" varchar NOT NULL,
	"error_code" varchar,
	"error_message" text,
	"decrypt_attempt_payload" text,
	"expected_failure" boolean DEFAULT true,
	"actually_failed" boolean,
	"proof_generated" boolean DEFAULT false,
	"proof_artifact_id" varchar,
	"performed_by" varchar,
	"ip_address" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "redaction_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"dsar_request_id" varchar,
	"profile_id" varchar,
	"original_file_url" varchar,
	"redacted_file_url" varchar,
	"total_redactions" integer DEFAULT 0,
	"redaction_summary" jsonb,
	"executed_by" varchar,
	"reviewed_by" varchar,
	"reviewed_at" timestamp,
	"executed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "redaction_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"jurisdiction" varchar,
	"is_default" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "redaction_rules" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"rule_type" "redaction_rule_type" NOT NULL,
	"pattern" text,
	"entity_type" varchar,
	"keywords" jsonb,
	"strategy" "redaction_strategy" DEFAULT 'mask',
	"replacement_value" varchar,
	"priority" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulation_analyses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" varchar NOT NULL,
	"regulatory_source" varchar NOT NULL,
	"raw_text" text NOT NULL,
	"obligation_summary" text NOT NULL,
	"impact_level" "impact_level" NOT NULL,
	"pillar" "halogate_pillar",
	"detected_language" varchar,
	"was_translated" boolean DEFAULT false,
	"analyzed_by" varchar,
	"status" varchar DEFAULT 'pending',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"regulation" "regulation_type" NOT NULL,
	"title" varchar(500) NOT NULL,
	"summary" text NOT NULL,
	"impact_level" "alert_impact_level" NOT NULL,
	"effective_date" timestamp,
	"source_url" varchar(1000),
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_cross_references" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_regulation" varchar NOT NULL,
	"source_article" varchar NOT NULL,
	"source_requirement" varchar NOT NULL,
	"source_description" text,
	"target_regulation" varchar NOT NULL,
	"target_article" varchar NOT NULL,
	"target_requirement" varchar NOT NULL,
	"target_description" text,
	"equivalence_level" varchar NOT NULL,
	"differences" text,
	"additional_requirements" text,
	"implementation_guidance" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_documents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_type" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"content" text,
	"target_regulator" varchar,
	"compliance_framework" varchar,
	"legal_arguments" text[],
	"technical_controls" text[],
	"status" varchar DEFAULT 'draft',
	"version" varchar DEFAULT '1.0',
	"approved_by" varchar,
	"approved_at" timestamp,
	"last_used_at" timestamp,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_engagements" (
	"id" serial PRIMARY KEY NOT NULL,
	"liaison_id" integer,
	"org_profile_id" integer,
	"engagement_type" varchar(100) NOT NULL,
	"subject" varchar(300),
	"description" text,
	"scheduled_date" timestamp,
	"completed_date" timestamp,
	"outcome" text,
	"follow_up_required" boolean DEFAULT false,
	"status" varchar(50) DEFAULT 'scheduled',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(500) NOT NULL,
	"regulation" varchar(200) NOT NULL,
	"jurisdiction" "regulatory_jurisdiction" NOT NULL,
	"status" "regulatory_status" NOT NULL,
	"impact" "regulatory_impact" NOT NULL,
	"effective_date" timestamp,
	"summary" text NOT NULL,
	"key_changes" text[],
	"affected_entities" text[],
	"compliance_deadline" timestamp,
	"source_url" varchar(1000),
	"published_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_hierarchy" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"regulation_code" varchar NOT NULL,
	"regulation_name" varchar NOT NULL,
	"regulation_type" "regulation_type" NOT NULL,
	"hierarchy_level" "legal_hierarchy_level" NOT NULL,
	"jurisdiction" varchar NOT NULL,
	"effective_date" timestamp,
	"parent_regulation_id" varchar,
	"derived_from" text,
	"constitutional_basis" text,
	"key_articles" jsonb DEFAULT '[]'::jsonb,
	"enforcement_body" varchar,
	"max_penalty" varchar,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_impact_analysis" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"update_id" varchar NOT NULL,
	"org_profile_id" varchar,
	"affected_policies" jsonb DEFAULT '[]'::jsonb,
	"affected_processes" jsonb DEFAULT '[]'::jsonb,
	"affected_controls" jsonb DEFAULT '[]'::jsonb,
	"risk_assessment" text,
	"action_required" boolean DEFAULT false,
	"action_description" text,
	"assigned_to" varchar,
	"due_date" timestamp,
	"status" "regulatory_impact_analysis_status" DEFAULT 'pending',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_liaisons" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"regulator_name" varchar(200) NOT NULL,
	"jurisdiction" varchar(100),
	"contact_name" varchar(200),
	"contact_email" varchar(200),
	"contact_phone" varchar(50),
	"relationship_status" varchar(50) DEFAULT 'active',
	"last_contact_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_predictions" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"prediction_title" varchar(300) NOT NULL,
	"jurisdiction" varchar(100),
	"regulatory_area" varchar(100),
	"prediction_type" varchar(100),
	"probability" numeric,
	"expected_timeframe" varchar(100),
	"impact_level" varchar(50),
	"analysis" text,
	"data_sources" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_subscriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"regulations" jsonb DEFAULT '[]'::jsonb,
	"regions" jsonb DEFAULT '[]'::jsonb,
	"impact_level_threshold" "alert_impact_level" DEFAULT 'low',
	"email_notifications" boolean DEFAULT true,
	"in_app_notifications" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "regulatory_update_acknowledgements" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"org_profile_id" varchar,
	"framework_id" varchar(100) NOT NULL,
	"update_type" varchar(50) DEFAULT 'effective_date' NOT NULL,
	"acknowledged_at" timestamp DEFAULT now() NOT NULL,
	"update_reference_date" varchar(50) NOT NULL,
	CONSTRAINT "reg_update_ack_unique" UNIQUE("user_id","framework_id","update_reference_date")
);
--> statement-breakpoint
CREATE TABLE "regulatory_updates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"regulation" "regulation_type" NOT NULL,
	"title" varchar NOT NULL,
	"summary" text NOT NULL,
	"full_content" text,
	"source_url" varchar,
	"published_date" timestamp,
	"effective_date" timestamp,
	"impact_level" "alert_impact_level" DEFAULT 'medium',
	"regions" jsonb DEFAULT '[]'::jsonb,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"status" "regulatory_update_status" DEFAULT 'new',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "report_run_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"scheduled_report_id" integer,
	"status" varchar(50) DEFAULT 'pending',
	"file_url" text,
	"record_count" integer,
	"error_message" text,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "report_signatures" (
	"id" serial PRIMARY KEY NOT NULL,
	"report_id" integer NOT NULL,
	"byok_key_id" integer NOT NULL,
	"document_hash" text NOT NULL,
	"hash_algorithm" text DEFAULT 'SHA-256',
	"signature_algorithm" text NOT NULL,
	"signature_value" text NOT NULL,
	"signing_key_arn" text NOT NULL,
	"signed_at" timestamp DEFAULT now(),
	"signed_by" text,
	"verification_status" text DEFAULT 'unverified',
	"last_verified_at" timestamp,
	"certificate_chain" text[] DEFAULT '{}',
	"timestamp_token" text,
	"metadata" jsonb DEFAULT '{}'::jsonb
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255),
	"name" varchar(255) NOT NULL,
	"type" varchar(100),
	"status" varchar(50) DEFAULT 'draft',
	"parameters" jsonb,
	"file_url" text,
	"generated_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"created_by" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "reseller_auditor_access" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"reseller_id" varchar NOT NULL,
	"auditor_name" varchar(255) NOT NULL,
	"audit_firm" varchar(255) NOT NULL,
	"auditor_email" varchar(255) NOT NULL,
	"access_start" timestamp DEFAULT now(),
	"access_expiration" timestamp NOT NULL,
	"status" varchar(50) DEFAULT 'active',
	"access_scopes" text[],
	"nda_acknowledged" boolean DEFAULT false,
	"granted_by" varchar(255),
	"revoked_at" timestamp,
	"revoked_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_auditor_activity" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"access_id" varchar NOT NULL,
	"client_id" varchar NOT NULL,
	"auditor_name" varchar(255) NOT NULL,
	"action" varchar(500) NOT NULL,
	"resource_type" varchar(100),
	"resource_id" varchar(255),
	"ip_address" varchar(50),
	"user_agent" text,
	"timestamp" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_client_health_snapshots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"reseller_id" varchar NOT NULL,
	"snapshot_date" timestamp DEFAULT now(),
	"overall_score" integer DEFAULT 0,
	"control_implementation" integer DEFAULT 0,
	"policy_compliance" integer DEFAULT 0,
	"training_completion" integer DEFAULT 0,
	"risk_assessment_currency" integer DEFAULT 0,
	"open_findings" integer DEFAULT 0,
	"critical_findings" integer DEFAULT 0,
	"overdue_items" integer DEFAULT 0,
	"metrics" jsonb DEFAULT '{}'::jsonb,
	"hash_signature" varchar(128),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_client_submissions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reseller_id" varchar(255) NOT NULL,
	"reseller_partner_code" varchar(50) NOT NULL,
	"submission_number" varchar(50) NOT NULL,
	"status" "reseller_client_status" DEFAULT 'submitted',
	"client_company_name" varchar(255) NOT NULL,
	"client_website" varchar(500),
	"client_industry" varchar(100) NOT NULL,
	"client_company_type" varchar(100) NOT NULL,
	"client_company_size" varchar(50) NOT NULL,
	"client_headquarters" varchar(255),
	"primary_contact_name" varchar(255) NOT NULL,
	"primary_contact_email" varchar(255) NOT NULL,
	"primary_contact_phone" varchar(50),
	"primary_contact_title" varchar(255),
	"selected_tier" "subscription_tier" NOT NULL,
	"estimated_seats" integer DEFAULT 1,
	"target_regulations" text[],
	"blockchains" text[],
	"has_existing_program" boolean DEFAULT false,
	"existing_certifications" text[],
	"compliance_deadline" varchar(100),
	"pii_volume" varchar(50),
	"cross_border_transfers" boolean DEFAULT false,
	"transaction_volume" varchar(50),
	"preferred_onboarding_mode" "onboarding_mode" DEFAULT 'automated',
	"implementation_support" boolean DEFAULT false,
	"training_required" boolean DEFAULT false,
	"deal_value" integer,
	"contract_length" varchar(50),
	"special_terms" text,
	"reseller_notes" text,
	"halogate_notes" text,
	"assigned_to" varchar(255),
	"approved_at" timestamp,
	"provisioned_org_id" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_escalations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reseller_id" varchar(255) NOT NULL,
	"reseller_partner_code" varchar(50) NOT NULL,
	"sub_tenant_id" varchar(255) NOT NULL,
	"severity" "escalation_severity" NOT NULL,
	"status" "escalation_status" DEFAULT 'submitted',
	"issue_type" "escalation_issue_type" DEFAULT 'technical',
	"subject" varchar(500),
	"client_name" varchar(255),
	"routed_to" varchar(255),
	"internal_case_number" varchar(100) NOT NULL,
	"verified_connectivity" boolean DEFAULT false,
	"verified_browser" boolean DEFAULT false,
	"attempted_reproduction" boolean DEFAULT false,
	"checked_status_page" boolean DEFAULT false,
	"endpoint_url" text,
	"incident_timestamp" timestamp,
	"error_message" text,
	"steps_to_reproduce" text,
	"signed_by" varchar(255) NOT NULL,
	"signed_at" timestamp DEFAULT now(),
	"assigned_to" varchar(255),
	"resolved_by" varchar(255),
	"resolved_at" timestamp,
	"resolution_notes" text,
	"root_cause_analysis" text,
	"sla_started_at" timestamp,
	"sla_deadline" timestamp,
	"sla_breached" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_governance_configs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"reseller_id" varchar NOT NULL,
	"entity_scope" jsonb DEFAULT '{}'::jsonb,
	"risk_profile" jsonb DEFAULT '{}'::jsonb,
	"compliance_roadmap" jsonb DEFAULT '{}'::jsonb,
	"data_classification" jsonb DEFAULT '{}'::jsonb,
	"reporting_preferences" jsonb DEFAULT '{}'::jsonb,
	"version" integer DEFAULT 1,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_managed_clients" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reseller_id" varchar NOT NULL,
	"client_name" varchar(255) NOT NULL,
	"client_type" varchar(100),
	"industry" varchar(100),
	"primary_contact_name" varchar(255),
	"primary_contact_email" varchar(255),
	"status" varchar(50) DEFAULT 'onboarding',
	"selected_frameworks" text[],
	"seat_count" integer DEFAULT 1,
	"user_cap_total" integer DEFAULT 100,
	"user_cap_employees" integer DEFAULT 0,
	"user_cap_reseller_staff" integer DEFAULT 0,
	"monthly_fee" integer DEFAULT 5000,
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_onboarding_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"reseller_id" varchar NOT NULL,
	"phase" varchar(50) NOT NULL,
	"step_id" varchar(100) NOT NULL,
	"step_title" varchar(255) NOT NULL,
	"is_completed" boolean DEFAULT false,
	"completed_at" timestamp,
	"completed_by" varchar(255),
	"notes" text,
	"version" integer DEFAULT 1,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reseller_partners" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"company_name" varchar(255) NOT NULL,
	"partner_code" varchar(50) NOT NULL,
	"tier" "reseller_tier" DEFAULT 'registered',
	"contact_name" varchar(255) NOT NULL,
	"contact_email" varchar(255) NOT NULL,
	"contact_phone" varchar(50),
	"contact_title" varchar(255),
	"website" varchar(500),
	"company_type" varchar(100),
	"country" varchar(100),
	"employee_count" varchar(50),
	"partner_type" varchar(100) DEFAULT 'reseller',
	"primary_verticals" text[],
	"why_partner" text,
	"experience" text,
	"certified_members" integer DEFAULT 0,
	"active_seats" integer DEFAULT 0,
	"total_revenue" integer DEFAULT 0,
	"discount_percentage" integer DEFAULT 30,
	"mdf_percentage" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"notes" text,
	"reviewed_at" timestamp,
	"reviewed_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "reseller_partners_partner_code_unique" UNIQUE("partner_code")
);
--> statement-breakpoint
CREATE TABLE "roadmap_tasks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase" "roadmap_phase" NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"deliverable" varchar,
	"is_completed" boolean DEFAULT false,
	"due_date" timestamp,
	"completed_at" timestamp,
	"order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ropa_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"processing_activity_name" varchar NOT NULL,
	"description" text NOT NULL,
	"department" varchar NOT NULL,
	"role" varchar NOT NULL,
	"controller_name" varchar,
	"controller_contact" varchar,
	"dpo_contact" varchar,
	"representative_contact" varchar,
	"categories_of_data_subjects" text[] NOT NULL,
	"categories_of_personal_data" text[] NOT NULL,
	"special_category_data" boolean DEFAULT false,
	"special_category_types" text[],
	"legal_basis" varchar NOT NULL,
	"legal_basis_description" text,
	"legitimate_interest_assessment" text,
	"processing_purposes" text[] NOT NULL,
	"categories_of_recipients" text[],
	"third_country_transfers" boolean DEFAULT false,
	"transfer_countries" text[],
	"transfer_safeguards" text,
	"retention_period" varchar NOT NULL,
	"retention_justification" text,
	"technical_measures" text[],
	"organizational_measures" text[],
	"status" varchar DEFAULT 'active',
	"risk_level" varchar,
	"dpia_required" boolean DEFAULT false,
	"dpia_id" varchar,
	"last_reviewed_at" timestamp,
	"last_reviewed_by" varchar,
	"next_review_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sandbox_applications" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"sandbox_name" varchar(200) NOT NULL,
	"regulator" varchar(200),
	"jurisdiction" varchar(100),
	"application_status" varchar(50) DEFAULT 'drafting',
	"project_description" text,
	"innovation_claim" text,
	"consumer_benefit" text,
	"risk_mitigation" text,
	"testing_period_months" integer,
	"application_date" date,
	"decision_date" date,
	"expiration_date" date,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sandbox_engagements" (
	"id" serial PRIMARY KEY NOT NULL,
	"application_id" integer,
	"engagement_type" varchar(100) NOT NULL,
	"engagement_date" date,
	"attendees" text[],
	"summary" text,
	"action_items" text[],
	"next_steps" text,
	"documents_submitted" text[],
	"regulator_feedback" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sar_filings" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"reference_number" varchar(100),
	"alert_id" integer,
	"filing_type" varchar(50),
	"jurisdiction" varchar(100),
	"fiu_name" varchar(255),
	"subject_name" varchar(255),
	"subject_type" varchar(50),
	"activity_description" text,
	"amount_involved" numeric,
	"filing_status" varchar(50) DEFAULT 'draft',
	"submission_date" timestamp,
	"fiu_acknowledgment_date" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "scheduled_reminders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"reminder_type" varchar(100) NOT NULL,
	"resource_type" varchar(100) NOT NULL,
	"resource_id" varchar(255) NOT NULL,
	"resource_name" varchar(500),
	"due_date" timestamp NOT NULL,
	"reminder_days" integer[] DEFAULT '{30,14,7,1}',
	"last_reminder_sent" timestamp,
	"reminders_sent" integer DEFAULT 0,
	"status" varchar(50) DEFAULT 'active',
	"assignee_id" varchar(255),
	"assignee_email" varchar(255),
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "scheduled_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(255),
	"name" varchar(255) NOT NULL,
	"report_type" "scheduled_report_type" NOT NULL,
	"schedule" "report_schedule" NOT NULL,
	"recipients" text[] NOT NULL,
	"format" "report_format" DEFAULT 'pdf',
	"filters" jsonb,
	"last_run" timestamp,
	"next_run" timestamp,
	"is_active" boolean DEFAULT true,
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "security_assessment_domains" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"icon" varchar,
	"order" integer NOT NULL,
	"weight" integer DEFAULT 1,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "security_assessment_questions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"domain_id" varchar NOT NULL,
	"question" text NOT NULL,
	"description" text,
	"order" integer NOT NULL,
	"control_mapping" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "security_assessment_responses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" varchar NOT NULL,
	"question_id" varchar NOT NULL,
	"maturity_level" "security_maturity" NOT NULL,
	"notes" text,
	"evidence_uploaded" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "security_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"overall_score" integer,
	"posture" "security_posture",
	"status" "assessment_status" DEFAULT 'in_progress',
	"domain_scores" jsonb,
	"completed_at" timestamp,
	"expires_at" timestamp,
	"is_onboarding" boolean DEFAULT false,
	"recommendations" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "security_questionnaires" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" varchar,
	"submitted_by" varchar,
	"status" "questionnaire_status" DEFAULT 'not_started',
	"company_name" varchar(500),
	"industry" varchar(255),
	"employee_count" varchar(100),
	"is_blockchain_focused" boolean DEFAULT false,
	"responses" jsonb DEFAULT '{}'::jsonb,
	"overall_score" integer,
	"section_scores" jsonb DEFAULT '{}'::jsonb,
	"data_governance_score" integer,
	"privacy_controls_score" integer,
	"security_posture_score" integer,
	"blockchain_security_score" integer,
	"compliance_maturity_score" integer,
	"maturity_level" varchar(50),
	"recommendations" jsonb DEFAULT '[]'::jsonb,
	"gaps" jsonb DEFAULT '[]'::jsonb,
	"attachment_url" varchar(1000),
	"attachment_name" varchar(500),
	"started_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "seeds_status" (
	"id" serial PRIMARY KEY NOT NULL,
	"seed_name" text NOT NULL,
	"batch_name" text,
	"status" "seed_status" DEFAULT 'pending',
	"started_at" timestamp,
	"completed_at" timestamp,
	"duration_ms" integer,
	"error_message" text,
	"version" text DEFAULT '1.0.0',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "seeds_status_seed_name_unique" UNIQUE("seed_name")
);
--> statement-breakpoint
CREATE TABLE "service_kill_switches" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_id" varchar(100) NOT NULL,
	"service_name" varchar(200) NOT NULL,
	"description" text,
	"category" "service_category" DEFAULT 'nice-to-have' NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"disabled_at" timestamp,
	"disabled_by" varchar(255),
	"reason" text,
	"impact_description" text,
	CONSTRAINT "service_kill_switches_service_id_unique" UNIQUE("service_id")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shredding_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"encryption_key_id" varchar NOT NULL,
	"event_type" varchar NOT NULL,
	"event_phase" varchar NOT NULL,
	"description" text,
	"pre_destruction_hash" varchar,
	"post_destruction_hash" varchar,
	"hsm_receipt_id" varchar,
	"kms_api_response" jsonb,
	"merkle_root" varchar,
	"previous_event_id" varchar,
	"performed_by" varchar,
	"ip_address" varchar,
	"user_agent" text,
	"is_verified" boolean DEFAULT false,
	"verified_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "signature_audit_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"attestation_id" varchar(255),
	"signature_id" varchar(255),
	"event_type" varchar(50) NOT NULL,
	"event_description" text NOT NULL,
	"actor_user_id" varchar(255),
	"actor_name" varchar(255),
	"actor_email" varchar(255),
	"ip_address" varchar(45),
	"user_agent" text,
	"metadata" jsonb,
	"event_timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sla_policies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"priority" "ticket_priority" NOT NULL,
	"subscription_tier" "subscription_tier",
	"response_time_minutes" integer NOT NULL,
	"resolution_time_minutes" integer NOT NULL,
	"business_hours_only" boolean DEFAULT true,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "smart_contract_audit_sessions" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"contract_name" varchar(256) NOT NULL,
	"language" varchar(64) NOT NULL,
	"contract_code" text NOT NULL,
	"status" varchar(32) DEFAULT 'initialized' NOT NULL,
	"current_step" integer DEFAULT 1 NOT NULL,
	"static_analysis" jsonb,
	"privacy_impact" jsonb,
	"vulnerability_classification" jsonb,
	"remediation_roadmap" jsonb,
	"audit_pack" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "smart_contract_audits" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_name" varchar NOT NULL,
	"contract_code" text,
	"language" varchar DEFAULT 'solidity',
	"findings" jsonb,
	"risk_score" integer,
	"status" varchar DEFAULT 'pending',
	"audited_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "smart_path_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"plan_id" integer NOT NULL,
	"parsed_finding_id" integer,
	"title" varchar(500) NOT NULL,
	"description" text,
	"framework" varchar(100),
	"control_id" varchar(100),
	"priority" "smart_path_priority" NOT NULL,
	"priority_order" integer NOT NULL,
	"estimated_hours" integer,
	"effort_level" varchar(20),
	"impact_level" varchar(20),
	"dependencies" text[],
	"suggested_owner" varchar(100),
	"suggested_due_date" timestamp,
	"status" "progress_status" DEFAULT 'not_started',
	"completed_at" timestamp,
	"ai_rationale" text,
	"feedback_status" "smart_path_feedback_status" DEFAULT 'pending',
	"feedback_notes" text,
	"feedback_date" timestamp,
	"actual_effort_hours" integer,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "smart_path_plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" integer NOT NULL,
	"name" varchar(200) NOT NULL,
	"target_framework" varchar(100) NOT NULL,
	"total_items" integer DEFAULT 0,
	"completed_items" integer DEFAULT 0,
	"estimated_days_to_complete" integer,
	"estimated_effort_hours" integer,
	"quick_wins_count" integer DEFAULT 0,
	"critical_blockers_count" integer DEFAULT 0,
	"generated_from_audit_id" integer,
	"ai_summary" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "smart_recommendations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"user_id" varchar,
	"type" "recommendation_type" DEFAULT 'next_step',
	"priority" "recommendation_priority" DEFAULT 'medium',
	"title" varchar NOT NULL,
	"description" text,
	"reason" text,
	"action_url" varchar,
	"action_label" varchar,
	"is_active" boolean DEFAULT true,
	"is_dismissed" boolean DEFAULT false,
	"is_completed" boolean DEFAULT false,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sod_conflicts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"function_1" varchar NOT NULL,
	"function_2" varchar NOT NULL,
	"conflict_description" text NOT NULL,
	"severity" "sod_conflict_severity" NOT NULL,
	"fraud_scenario" text,
	"mitigating_controls" text,
	"user_id" varchar,
	"user_name" varchar,
	"detected_at" timestamp,
	"status" varchar DEFAULT 'open',
	"remediation_plan" text,
	"remediated_at" timestamp,
	"remediated_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sovereign_report_audit_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"report_id" integer,
	"byok_key_id" integer,
	"event_type" text NOT NULL,
	"event_category" text NOT NULL,
	"description" text NOT NULL,
	"performed_by" text,
	"source_ip" text,
	"user_agent" text,
	"status" text DEFAULT 'success',
	"error_message" text,
	"previous_state" jsonb DEFAULT '{}'::jsonb,
	"new_state" jsonb DEFAULT '{}'::jsonb,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sovereign_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL,
	"reseller_id" integer,
	"report_type" "sovereign_report_type" NOT NULL,
	"title" text NOT NULL,
	"fiscal_year" text,
	"reporting_period" text,
	"status" "sovereign_report_status" DEFAULT 'draft',
	"byok_key_id" integer,
	"encrypted_data_blob_path" text,
	"dek_ciphertext_blob" text,
	"encryption_context" jsonb DEFAULT '{}'::jsonb,
	"taxonomy_version" text DEFAULT 'ESMA-ESEF-2024',
	"taxonomy_namespace" text,
	"validation_results" jsonb DEFAULT '{}'::jsonb,
	"calculation_linkbase_valid" boolean,
	"validation_errors" text[] DEFAULT '{}',
	"ixbrl_content" text,
	"ixbrl_hash" text,
	"signed_at" timestamp,
	"signature_algorithm" text,
	"signature_value" text,
	"signed_by" text,
	"submitted_at" timestamp,
	"submitted_to" text,
	"nca_code" text,
	"nca_response_code" text,
	"nca_response_message" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"archived_at" timestamp,
	"metadata" jsonb DEFAULT '{}'::jsonb
);
--> statement-breakpoint
CREATE TABLE "sox_controls" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"control_id" varchar NOT NULL,
	"control_name" varchar NOT NULL,
	"control_description" text NOT NULL,
	"category" "sox_control_category" NOT NULL,
	"coso_component" varchar,
	"coso_objective" varchar,
	"control_type" varchar,
	"control_frequency" varchar,
	"is_key_control" boolean DEFAULT false,
	"is_it_dependent_control" boolean DEFAULT false,
	"test_procedure" text,
	"sample_size" integer,
	"last_test_date" timestamp,
	"next_test_date" timestamp,
	"test_status" "sox_test_status" DEFAULT 'not_started',
	"test_results" text,
	"control_owner" varchar,
	"control_tester" varchar,
	"implementation_status" varchar DEFAULT 'not_started',
	"effectiveness" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "stablecoin_reserve_assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"reserve_id" integer,
	"asset_type" varchar(100) NOT NULL,
	"asset_description" text,
	"asset_value" numeric,
	"asset_percentage" numeric,
	"custodian" varchar(200),
	"maturity_date" date,
	"risk_rating" varchar(50),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "stablecoin_reserve_sessions" (
	"id" varchar PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(50),
	"stablecoin_name" varchar(100) NOT NULL,
	"stablecoin_symbol" varchar(10) NOT NULL,
	"token_type" varchar(10) NOT NULL,
	"total_supply" numeric(30, 8) NOT NULL,
	"total_reserves" numeric(30, 8),
	"backing_ratio" numeric(10, 4),
	"reserve_assets" jsonb,
	"merkle_root" varchar(66),
	"merkle_leaves" jsonb,
	"on_chain_tx_hash" varchar(66),
	"block_number" integer,
	"block_hash" varchar(66),
	"auditor_signature" jsonb,
	"attestation_hash" varchar(66),
	"published_timestamp" timestamp,
	"status" "stablecoin_reserve_session_status" DEFAULT 'initialized' NOT NULL,
	"issuer" varchar(200),
	"contract_address" varchar(42),
	"chain" varchar(50),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stablecoin_reserves" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"stablecoin_name" varchar(200) NOT NULL,
	"token_symbol" varchar(20) NOT NULL,
	"token_type" varchar(50),
	"issuer_name" varchar(255),
	"total_supply" numeric,
	"reserve_value" numeric,
	"reserve_ratio" numeric,
	"attestation_provider" varchar(200),
	"last_attestation_date" date,
	"next_attestation_due" date,
	"regulatory_status" varchar(50),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "stakeholder_consultations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coc_id" varchar(255),
	"organization_name" varchar(500) NOT NULL,
	"stakeholder_type" "stakeholder_type" NOT NULL,
	"contact_name" varchar(255),
	"contact_email" varchar(255),
	"contact_role" varchar(255),
	"consultation_round" integer DEFAULT 1,
	"consultation_date" timestamp,
	"feedback_received" boolean DEFAULT false,
	"feedback_date" timestamp,
	"feedback" text,
	"support_level" varchar(50),
	"willing_to_sign" boolean DEFAULT false,
	"concerns" jsonb,
	"follow_up_required" boolean DEFAULT false,
	"follow_up_notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "subscription_history" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"previous_tier" "subscription_tier",
	"new_tier" "subscription_tier" NOT NULL,
	"change_type" varchar NOT NULL,
	"change_reason" text,
	"previous_price" integer,
	"new_price" integer NOT NULL,
	"changed_by" varchar,
	"changed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "support_tickets" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_number" varchar(20) NOT NULL,
	"subject" varchar(500) NOT NULL,
	"description" text NOT NULL,
	"category" "ticket_category" NOT NULL,
	"priority" "ticket_priority" DEFAULT 'medium',
	"status" "ticket_status" DEFAULT 'open',
	"current_tier" "support_tier" DEFAULT 'tier_1',
	"org_profile_id" varchar,
	"created_by_user_id" varchar,
	"assigned_to_user_id" varchar,
	"reseller_partner_id" varchar,
	"sla_response_deadline" timestamp,
	"sla_resolution_deadline" timestamp,
	"first_response_at" timestamp,
	"resolved_at" timestamp,
	"closed_at" timestamp,
	"sla_breached" boolean DEFAULT false,
	"escalated_at" timestamp,
	"escalation_reason" text,
	"escalated_by_user_id" varchar,
	"tags" text[],
	"affected_feature" varchar(255),
	"browser_info" varchar(500),
	"attachment_urls" text[],
	"satisfaction_rating" integer,
	"satisfaction_feedback" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "support_tickets_ticket_number_unique" UNIQUE("ticket_number")
);
--> statement-breakpoint
CREATE TABLE "sync_findings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sync_run_id" varchar NOT NULL,
	"category" "finding_category" NOT NULL,
	"severity" "finding_severity" NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"component" varchar(100),
	"check_name" varchar(100),
	"is_resolved" boolean DEFAULT false,
	"resolved_at" timestamp,
	"resolved_by_id" varchar,
	"resolution_notes" text,
	"suggested_action" text,
	"auto_remediable" boolean DEFAULT false,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "template_documents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" varchar NOT NULL,
	"template_type" varchar NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"status" "template_doc_status" DEFAULT 'draft',
	"source" "template_content_source" DEFAULT 'ai_generated',
	"title" varchar NOT NULL,
	"description" text,
	"category" varchar,
	"framework" varchar,
	"total_word_count" integer DEFAULT 0,
	"estimated_read_time" integer DEFAULT 0,
	"generation_prompt" text,
	"reviewed_by" varchar,
	"reviewed_at" timestamp,
	"review_notes" text,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "template_docs_unique_template_id" UNIQUE("template_id")
);
--> statement-breakpoint
CREATE TABLE "template_export_audit" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" varchar,
	"template_id" varchar NOT NULL,
	"export_format" varchar NOT NULL,
	"exported_by" varchar,
	"org_profile_id" varchar,
	"file_path" varchar,
	"file_size" integer,
	"exported_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "template_generation_jobs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_type" varchar NOT NULL,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"total_templates" integer DEFAULT 0,
	"processed_count" integer DEFAULT 0,
	"success_count" integer DEFAULT 0,
	"failed_count" integer DEFAULT 0,
	"failed_templates" jsonb,
	"started_at" timestamp,
	"completed_at" timestamp,
	"triggered_by" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "template_sections" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" varchar NOT NULL,
	"position" integer NOT NULL,
	"heading" varchar NOT NULL,
	"subheading" varchar,
	"content" text NOT NULL,
	"word_count" integer DEFAULT 0,
	"is_required" boolean DEFAULT true,
	"guidance" text,
	"placeholders" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tenant_anomalies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"anomaly_type" "anomaly_type" NOT NULL,
	"severity" varchar NOT NULL,
	"detected_at" timestamp DEFAULT now(),
	"resolved_at" timestamp,
	"metric_value" integer NOT NULL,
	"threshold_value" integer NOT NULL,
	"median_value" integer,
	"description" text NOT NULL,
	"impact_assessment" text,
	"auto_throttled" boolean DEFAULT false,
	"manual_intervention" boolean DEFAULT false,
	"intervention_by" varchar,
	"intervention_notes" text,
	"remediation_command" text,
	"remediation_applied" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tenant_telemetry" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"period_start" timestamp NOT NULL,
	"period_end" timestamp NOT NULL,
	"total_requests" integer DEFAULT 0,
	"successful_requests" integer DEFAULT 0,
	"failed_requests" integer DEFAULT 0,
	"error_rate" integer DEFAULT 0,
	"avg_latency" integer DEFAULT 0,
	"p50_latency" integer DEFAULT 0,
	"p95_latency" integer DEFAULT 0,
	"p99_latency" integer DEFAULT 0,
	"cpu_usage_percent" integer DEFAULT 0,
	"memory_usage_mb" integer DEFAULT 0,
	"db_connections_active" integer DEFAULT 0,
	"db_connections_peak" integer DEFAULT 0,
	"data_ingress_mb" integer DEFAULT 0,
	"data_egress_mb" integer DEFAULT 0,
	"api_endpoint_counts" jsonb,
	"has_anomalies" boolean DEFAULT false,
	"anomaly_types" text[],
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tenant_throttle_policies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"status" "throttle_status" DEFAULT 'normal',
	"requests_per_second" integer DEFAULT 100,
	"requests_per_minute" integer DEFAULT 1000,
	"max_concurrent_connections" integer DEFAULT 50,
	"max_data_transfer_mb_per_hour" integer DEFAULT 1000,
	"is_exempt" boolean DEFAULT false,
	"exempt_reason" text,
	"exempt_until" timestamp,
	"exempt_approved_by" varchar,
	"throttled_at" timestamp,
	"throttled_by" varchar,
	"throttle_reason" text,
	"throttle_expires_at" timestamp,
	"gateway_type" varchar,
	"gateway_config" jsonb,
	"retry_after_seconds" integer DEFAULT 60,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "tenant_throttle_policies_org_profile_id_unique" UNIQUE("org_profile_id")
);
--> statement-breakpoint
CREATE TABLE "tenant_usage_ledger" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"billing_period_start" timestamp NOT NULL,
	"billing_period_end" timestamp NOT NULL,
	"metric" "usage_metric" NOT NULL,
	"used" integer DEFAULT 0 NOT NULL,
	"soft_cap" integer NOT NULL,
	"hard_cap" integer,
	"enforcement_type" "enforcement_type" DEFAULT 'soft' NOT NULL,
	"overage_unit_cost" numeric(10, 4),
	"overage_units" integer DEFAULT 0,
	"overage_charge" numeric(10, 2) DEFAULT '0.00',
	"notified_70" boolean DEFAULT false,
	"notified_90" boolean DEFAULT false,
	"notified_100" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "uq_usage_ledger_org_metric_period" UNIQUE("org_profile_id","metric","billing_period_start")
);
--> statement-breakpoint
CREATE TABLE "third_party_vendors" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"vendor_name" varchar NOT NULL,
	"category" "tp_vendor_category" NOT NULL,
	"risk_level" "tp_vendor_risk_level" DEFAULT 'medium',
	"status" "tp_vendor_status" DEFAULT 'active',
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"data_processing_agreement" boolean DEFAULT false,
	"privacy_contact" varchar,
	"website" varchar,
	"description" text,
	"last_assessment_date" timestamp,
	"next_assessment_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "threat_intelligence" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"threat_type" varchar(100) NOT NULL,
	"severity" "regulatory_impact" NOT NULL,
	"title" varchar(300) NOT NULL,
	"description" text NOT NULL,
	"indicators" jsonb,
	"mitigations" text[],
	"affected_sectors" text[],
	"published_at" timestamp NOT NULL,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ticket_comments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" varchar NOT NULL,
	"content" text NOT NULL,
	"is_internal" boolean DEFAULT false,
	"is_system_generated" boolean DEFAULT false,
	"author_user_id" varchar,
	"author_name" varchar(255),
	"author_role" varchar(100),
	"attachment_urls" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ticket_status_history" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" varchar NOT NULL,
	"previous_status" "ticket_status",
	"new_status" "ticket_status" NOT NULL,
	"previous_tier" "support_tier",
	"new_tier" "support_tier",
	"changed_by_user_id" varchar,
	"change_reason" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_assignments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"module_id" varchar NOT NULL,
	"scope" "assignment_scope" DEFAULT 'individual',
	"target_user_id" varchar,
	"target_department" varchar,
	"due_date" timestamp,
	"assigned_by" varchar NOT NULL,
	"notes" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "training_assignment_unique" UNIQUE("module_id","target_user_id","target_department")
);
--> statement-breakpoint
CREATE TABLE "training_datasets" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ai_system_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"source" varchar,
	"size" varchar,
	"contains_pii" boolean DEFAULT false,
	"pii_types" text[],
	"consent_basis" varchar,
	"retention_period" varchar,
	"last_audit_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_modules" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"content" text,
	"duration" integer,
	"order" integer DEFAULT 0,
	"is_required" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"module_id" varchar NOT NULL,
	"assignment_id" varchar,
	"status" "training_status" DEFAULT 'not_started',
	"score" integer,
	"started_at" timestamp,
	"completed_at" timestamp,
	"due_date" timestamp,
	"certificate_url" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_questions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"module_id" varchar NOT NULL,
	"question" text NOT NULL,
	"options" jsonb NOT NULL,
	"correct_option_id" varchar NOT NULL,
	"explanation" text,
	"order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_quiz_attempts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"module_id" varchar NOT NULL,
	"progress_id" varchar,
	"score" integer NOT NULL,
	"total_questions" integer NOT NULL,
	"correct_answers" integer NOT NULL,
	"passed" boolean NOT NULL,
	"answers" jsonb,
	"completed_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "transaction_monitoring" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"tx_hash" varchar(100) NOT NULL,
	"network" "blockchain_network" NOT NULL,
	"from_address" varchar(100),
	"to_address" varchar(100),
	"value" varchar(100),
	"flag" "transaction_flag" DEFAULT 'clean',
	"risk_score" integer DEFAULT 0,
	"alert_generated" boolean DEFAULT false,
	"reviewed_by" varchar,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "transfer_impact_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"transfer_name" varchar NOT NULL,
	"description" text NOT NULL,
	"data_exporter" varchar NOT NULL,
	"data_importer" varchar NOT NULL,
	"importer_country" varchar NOT NULL,
	"data_types" text[] NOT NULL,
	"data_volume" varchar,
	"transfer_frequency" varchar,
	"transfer_method" varchar,
	"transfer_mechanism" varchar NOT NULL,
	"adequacy_decision" boolean DEFAULT false,
	"scc_type" varchar,
	"supplementary_measures" text[],
	"importer_country_laws" text,
	"government_access_risk" varchar,
	"judicial_remedies_available" boolean,
	"overall_risk" varchar NOT NULL,
	"risk_mitigations" text[],
	"residual_risk" varchar,
	"transfer_approved" boolean,
	"approved_by" varchar,
	"approved_at" timestamp,
	"conditions" text,
	"review_frequency" varchar DEFAULT 'annually',
	"last_reviewed_at" timestamp,
	"next_review_date" timestamp,
	"vendor_id" varchar,
	"ropa_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "travel_rule_protocol_stats" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"protocol" varchar(50) NOT NULL,
	"messages_out" integer DEFAULT 0,
	"messages_in" integer DEFAULT 0,
	"success_rate" numeric DEFAULT '0',
	"avg_response_time" integer DEFAULT 0,
	"last_updated" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "travel_rule_sessions" (
	"id" varchar PRIMARY KEY NOT NULL,
	"org_profile_id" varchar(50),
	"originator_data" jsonb NOT NULL,
	"beneficiary_data" jsonb NOT NULL,
	"amount" numeric(20, 8) NOT NULL,
	"asset" varchar(20) NOT NULL,
	"counterparty_vasp_id" varchar(100),
	"selected_protocol" varchar(50),
	"protocol_details" jsonb,
	"vasp_discovery_result" jsonb,
	"ivms101_message" jsonb,
	"transmission_result" jsonb,
	"confirmation_data" jsonb,
	"compliance_proof" jsonb,
	"status" "travel_rule_session_status" DEFAULT 'initialized' NOT NULL,
	"audit_trail" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "travel_rule_transfers" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"transfer_id" varchar(100),
	"direction" varchar(20) NOT NULL,
	"amount" numeric,
	"asset_type" varchar(50),
	"originator_name" varchar(255),
	"originator_address" text,
	"originator_wallet" varchar(255),
	"originator_country" varchar(10),
	"originator_id_type" varchar(50),
	"originator_id_number" varchar(100),
	"beneficiary_name" varchar(255),
	"beneficiary_address" text,
	"beneficiary_wallet" varchar(255),
	"beneficiary_country" varchar(10),
	"counterparty_vasp" varchar(255),
	"counterparty_vasp_id" varchar(100),
	"protocol_used" varchar(50),
	"data_exchange_status" varchar(50) DEFAULT 'pending',
	"self_hosted_wallet" boolean DEFAULT false,
	"edd_required" boolean DEFAULT false,
	"edd_completed" boolean DEFAULT false,
	"compliance_hold" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"completed_at" timestamp,
	CONSTRAINT "travel_rule_transfers_transfer_id_unique" UNIQUE("transfer_id")
);
--> statement-breakpoint
CREATE TABLE "travel_rule_transmissions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"transaction_hash" varchar,
	"originator_name" varchar,
	"originator_address" varchar,
	"beneficiary_name" varchar,
	"beneficiary_address" varchar,
	"amount" varchar,
	"currency" varchar,
	"transmission_status" varchar DEFAULT 'pending',
	"counterparty_vasp" varchar,
	"transmitted_at" timestamp,
	"received_at" timestamp,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "travel_rule_vasp_connections" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"vasp_name" varchar(255) NOT NULL,
	"vasp_lei" varchar(50),
	"vasp_did" varchar(255),
	"protocol" varchar(50) NOT NULL,
	"endpoint_url" text,
	"connection_status" varchar(50) DEFAULT 'pending',
	"last_exchange" timestamp,
	"last_sync" timestamp,
	"trust_score" integer DEFAULT 0,
	"successful_transfers" integer DEFAULT 0,
	"failed_transfers" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trust_center_certifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"issuer" varchar NOT NULL,
	"description" text,
	"badge_url" varchar,
	"certificate_url" varchar,
	"issued_at" timestamp,
	"expires_at" timestamp,
	"status" "trust_center_cert_status" DEFAULT 'active',
	"display_order" integer DEFAULT 0,
	"is_public" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trust_center_configs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"display_name" varchar(255),
	"description" text,
	"logo_url" varchar,
	"primary_color" varchar(7),
	"sections_enabled" jsonb,
	"security_email" varchar,
	"privacy_email" varchar,
	"publish_status" "publish_status" DEFAULT 'draft',
	"last_published_at" timestamp,
	"last_published_by" varchar,
	"custom_slug" varchar(100),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "trust_center_configs_org_profile_id_unique" UNIQUE("org_profile_id"),
	CONSTRAINT "trust_center_configs_custom_slug_unique" UNIQUE("custom_slug")
);
--> statement-breakpoint
CREATE TABLE "trust_center_documents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"title" varchar NOT NULL,
	"description" text,
	"category" varchar DEFAULT 'security',
	"file_name" varchar,
	"file_url" varchar,
	"file_size" integer,
	"access_level" "trust_center_access_level" DEFAULT 'public',
	"download_count" integer DEFAULT 0,
	"display_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trust_center_faqs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" varchar DEFAULT 'general',
	"display_order" integer DEFAULT 0,
	"is_public" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trust_center_publications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"version" integer NOT NULL,
	"content" jsonb NOT NULL,
	"published_by" varchar NOT NULL,
	"published_at" timestamp DEFAULT now(),
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trust_center_sections" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"hero_title" varchar DEFAULT 'Security & Compliance',
	"hero_subtitle" text,
	"hero_image_url" varchar,
	"show_certifications" boolean DEFAULT true,
	"show_documents" boolean DEFAULT true,
	"show_faqs" boolean DEFAULT true,
	"show_contact_form" boolean DEFAULT true,
	"custom_styles" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_achievements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"achievement_id" varchar NOT NULL,
	"unlocked_at" timestamp DEFAULT now(),
	CONSTRAINT "user_achievement_unique" UNIQUE("user_id","achievement_id")
);
--> statement-breakpoint
CREATE TABLE "user_milestones" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"org_profile_id" varchar,
	"milestone_key" varchar NOT NULL,
	"milestone_type" "milestone_type" DEFAULT 'achievement',
	"title" varchar NOT NULL,
	"description" text,
	"icon_name" varchar,
	"celebration_message" text,
	"celebration_shown" boolean DEFAULT false,
	"achieved_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"theme" varchar DEFAULT 'system',
	"completed_tours" text[] DEFAULT '{}',
	"recent_commands" jsonb DEFAULT '[]'::jsonb,
	"mission_control_prefs" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "unique_user_prefs" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "user_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"ip_address" varchar(100),
	"user_agent" text,
	"login_at" timestamp DEFAULT now(),
	"last_activity_at" timestamp DEFAULT now(),
	"expires_at" timestamp,
	"is_active" boolean DEFAULT true,
	"terminated_at" timestamp,
	"termination_reason" varchar(255),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_tax_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" integer,
	"user_id" varchar(255),
	"tax_year" integer NOT NULL,
	"wallet_addresses" text[],
	"total_transactions" integer,
	"cost_basis_method" varchar(50),
	"short_term_gains" numeric,
	"long_term_gains" numeric,
	"income_taxable" numeric,
	"form_type" varchar(50),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"role" "user_role" DEFAULT 'viewer',
	"department" varchar,
	"org_profile_id" varchar,
	"status" "user_status" DEFAULT 'active',
	"last_login_at" timestamp,
	"invited_by_id" varchar,
	"deactivated_at" timestamp,
	"deactivated_by_id" varchar,
	"totp_secret" varchar,
	"totp_enabled" boolean DEFAULT false,
	"totp_backup_codes" json,
	"security_questions" json,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "vasp_licensing_sessions" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"entity_name" varchar(255),
	"entity_type" varchar(100) DEFAULT 'VASP' NOT NULL,
	"status" "vasp_licensing_session_status" DEFAULT 'initialized' NOT NULL,
	"target_jurisdictions" jsonb,
	"service_mapping" jsonb,
	"aml_program" jsonb,
	"document_checklist" jsonb,
	"fit_proper_persons" jsonb,
	"capital_requirements" jsonb,
	"regulatory_timeline" jsonb,
	"readiness_score" integer,
	"certificate_hash" varchar(128),
	"certificate" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vasp_network" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vasp_name" varchar(200) NOT NULL,
	"vasp_id" varchar(100) NOT NULL,
	"jurisdiction" "regulatory_jurisdiction" NOT NULL,
	"verification_status" "vasp_verification_status" DEFAULT 'pending',
	"license_number" varchar(100),
	"public_key" text,
	"travel_rule_protocol" varchar(50),
	"last_verified_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vendor_assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vendor_id" varchar NOT NULL,
	"assessment_type" "vendor_assessment_type" NOT NULL,
	"assessor_id" varchar,
	"assessment_date" timestamp DEFAULT now(),
	"overall_score" integer,
	"data_security_score" integer,
	"privacy_compliance_score" integer,
	"contractual_score" integer,
	"findings" jsonb DEFAULT '[]'::jsonb,
	"recommendations" jsonb DEFAULT '[]'::jsonb,
	"status" "vendor_assessment_status" DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vendor_management" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"org_id" integer,
	"risk_score" integer DEFAULT 0,
	"status" "vendor_status" DEFAULT 'active',
	"category" text,
	"data_shared" text,
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"annual_review_date" timestamp,
	"security_assessment_score" integer,
	"privacy_assessment_score" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vendor_questionnaires" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vendor_id" varchar NOT NULL,
	"template_name" varchar NOT NULL,
	"questions" jsonb DEFAULT '[]'::jsonb,
	"responses" jsonb DEFAULT '[]'::jsonb,
	"status" "vendor_questionnaire_status" DEFAULT 'sent',
	"sent_date" timestamp DEFAULT now(),
	"completed_date" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vendor_registry" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"vendor_type" varchar NOT NULL,
	"category" varchar,
	"contact_name" varchar,
	"contact_email" varchar,
	"contact_phone" varchar,
	"website" varchar,
	"headquarters_country" varchar NOT NULL,
	"data_processing_locations" text[],
	"transfer_mechanism" varchar,
	"risk_level" "vendor_risk_level" DEFAULT 'medium',
	"risk_score" integer,
	"last_risk_assessment_at" timestamp,
	"next_review_date" timestamp,
	"status" "vendor_status" DEFAULT 'pending_review',
	"onboarded_at" timestamp,
	"terminated_at" timestamp,
	"termination_reason" text,
	"data_types_processed" text[],
	"processing_purposes" text[],
	"data_volume" varchar,
	"retention_period" varchar,
	"certifications" text[],
	"last_audit_date" timestamp,
	"audit_report" varchar,
	"certification_expiry_date" timestamp,
	"is_sub_processor" boolean DEFAULT false,
	"parent_vendor_id" varchar,
	"contract_start_date" timestamp,
	"contract_end_date" timestamp,
	"contract_renewal_date" timestamp,
	"contract_notice_period_days" integer,
	"auto_renew" boolean DEFAULT false,
	"contract_value" numeric,
	"contract_document_path" varchar,
	"sla_response_time_hours" integer,
	"sla_resolution_time_hours" integer,
	"sla_uptime_percentage" numeric,
	"last_sla_violation_date" timestamp,
	"questionnaire_status" varchar,
	"questionnaire_last_sent_date" timestamp,
	"questionnaire_last_completed_date" timestamp,
	"questionnaire_score" integer,
	"assessment_count" integer DEFAULT 0,
	"last_assessment_score" integer,
	"last_assessment_date" timestamp,
	"next_assessment_date" timestamp,
	"average_assessment_score" integer,
	"documents_count" integer DEFAULT 0,
	"last_document_upload_date" timestamp,
	"last_compliance_check_date" timestamp,
	"compliance_status" varchar,
	"incident_count" integer DEFAULT 0,
	"last_incident_date" timestamp,
	"last_incident_severity" varchar,
	"notes" text,
	"internal_notes" text,
	"owner_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vendors" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text,
	"risk_level" "vendor_risk_level" DEFAULT 'medium',
	"status" "vendor_status" DEFAULT 'active',
	"org_id" integer,
	"contact_person" text,
	"contact_email" text,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vulnerabilities" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"source" varchar NOT NULL,
	"source_id" varchar,
	"pentest_campaign_id" varchar,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"severity" "vuln_severity" NOT NULL,
	"cvss_score" numeric,
	"cvss_vector" varchar,
	"cve" varchar,
	"cwe" varchar,
	"affected_asset" varchar NOT NULL,
	"asset_type" varchar,
	"url" varchar,
	"status" "vuln_status" DEFAULT 'open',
	"remediation" text,
	"remediation_plan" text,
	"assigned_to" varchar,
	"due_date" timestamp,
	"remediated_at" timestamp,
	"exploit_available" boolean DEFAULT false,
	"exploited_in_wild" boolean DEFAULT false,
	"business_impact" text,
	"discovered_at" timestamp DEFAULT now(),
	"first_seen_at" timestamp,
	"last_seen_at" timestamp,
	"age" integer,
	"retested" boolean DEFAULT false,
	"retested_at" timestamp,
	"retested_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "wallet_profiles" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"wallet_address" varchar NOT NULL,
	"blockchain" varchar DEFAULT 'ethereum',
	"risk_level" "wallet_risk_level" DEFAULT 'low',
	"risk_score" integer,
	"last_scanned_at" timestamp,
	"labels" text[],
	"sanctions_hit" boolean DEFAULT false,
	"notes" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "wallet_risk_scores" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wallet_address" varchar(100) NOT NULL,
	"network" "blockchain_network" NOT NULL,
	"risk_level" "wallet_risk_level" NOT NULL,
	"risk_score" integer NOT NULL,
	"risk_factors" jsonb,
	"last_assessed_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "webhook_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"webhook_id" varchar NOT NULL,
	"event_type" varchar NOT NULL,
	"event_id" varchar NOT NULL,
	"payload" jsonb NOT NULL,
	"status" "webhook_delivery_status" DEFAULT 'pending',
	"http_status_code" integer,
	"response_body" text,
	"error_message" text,
	"attempt_number" integer DEFAULT 1,
	"next_retry_at" timestamp,
	"delivered_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "webhooks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"url" varchar NOT NULL,
	"secret" varchar NOT NULL,
	"events" text[] NOT NULL,
	"is_active" boolean DEFAULT true,
	"retry_count" integer DEFAULT 3,
	"retry_delay_seconds" integer DEFAULT 60,
	"headers" jsonb,
	"description" text,
	"created_by" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "workflow_analytics" (
	"id" serial PRIMARY KEY NOT NULL,
	"workflow_definition_id" integer NOT NULL,
	"org_profile_id" varchar,
	"period" "workflow_analytics_period" NOT NULL,
	"period_start" timestamp NOT NULL,
	"total_executions" integer DEFAULT 0,
	"completed_count" integer DEFAULT 0,
	"failed_count" integer DEFAULT 0,
	"avg_duration_hours" numeric,
	"sla_breach_count" integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE "workflow_definitions" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_profile_id" varchar,
	"name" varchar NOT NULL,
	"description" text,
	"category" "workflow_category",
	"is_template" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"version" varchar DEFAULT '1.0',
	"trigger_type" "workflow_trigger_type",
	"trigger_config" jsonb,
	"steps" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "workflow_escalations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"instance_id" integer,
	"step_execution_id" integer,
	"reason" varchar(255) NOT NULL,
	"escalated_from" varchar(255),
	"escalated_to" varchar(255) NOT NULL,
	"priority" varchar(50) DEFAULT 'high',
	"status" varchar(50) DEFAULT 'open',
	"resolved_at" timestamp,
	"resolved_by" varchar(255),
	"resolution" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "workflow_instances" (
	"id" serial PRIMARY KEY NOT NULL,
	"workflow_definition_id" integer NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"name" varchar,
	"status" "workflow_instance_status" DEFAULT 'pending',
	"current_step_id" varchar,
	"started_by" varchar,
	"context" jsonb,
	"started_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "workflow_mode_usage" (
	"id" serial PRIMARY KEY NOT NULL,
	"org_id" varchar(255) NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"mode" "workflow_mode" NOT NULL,
	"activated_at" timestamp DEFAULT now() NOT NULL,
	"deactivated_at" timestamp,
	"duration_minutes" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "workflow_step_executions" (
	"id" serial PRIMARY KEY NOT NULL,
	"workflow_instance_id" integer NOT NULL,
	"step_id" varchar NOT NULL,
	"step_type" "workflow_step_type" NOT NULL,
	"status" "workflow_step_status" DEFAULT 'pending',
	"assigned_to" varchar,
	"started_at" timestamp,
	"completed_at" timestamp,
	"result" jsonb,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "zk_circuits" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"circuit_type" "zk_circuit_type" NOT NULL,
	"version" varchar(50) DEFAULT '1.0.0' NOT NULL,
	"is_active" boolean DEFAULT true,
	"public_inputs_schema" jsonb,
	"verification_key_hash" varchar(128),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "unique_zk_circuit_name_version" UNIQUE("name","version")
);
--> statement-breakpoint
CREATE TABLE "zk_proofs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" varchar(255),
	"proof_type" "zk_circuit_type" NOT NULL,
	"circuit_id" varchar(255),
	"public_inputs" jsonb NOT NULL,
	"proof_data" text NOT NULL,
	"proof_hash" varchar(128),
	"verification_status" "zk_proof_status" DEFAULT 'pending',
	"verification_result" jsonb,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"verified_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "billing_events" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"event_type" varchar(50) NOT NULL,
	"event_source" varchar(50) NOT NULL,
	"invoice_id" varchar,
	"subscription_id" varchar,
	"payment_transaction_id" varchar,
	"event_data" jsonb,
	"ip_address" varchar(45),
	"user_agent" text,
	"user_id" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment_transactions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_id" varchar NOT NULL,
	"billing_account_id" varchar NOT NULL,
	"org_profile_id" varchar NOT NULL,
	"bitpay_invoice_id" varchar(100) NOT NULL,
	"bitpay_invoice_url" text,
	"bitpay_status" varchar(50) NOT NULL,
	"payment_currency" varchar(10) NOT NULL,
	"amount_requested" numeric(20, 8) NOT NULL,
	"amount_paid" numeric(20, 8),
	"usd_equivalent" numeric(10, 2) NOT NULL,
	"exchange_rate" numeric(20, 8),
	"transaction_id" varchar(200),
	"blockchain_network" varchar(50),
	"confirmations" integer DEFAULT 0,
	"requested_at" timestamp DEFAULT now() NOT NULL,
	"paid_at" timestamp,
	"confirmed_at" timestamp,
	"expires_at" timestamp,
	"webhook_data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payment_transactions_bitpay_invoice_id_unique" UNIQUE("bitpay_invoice_id"),
	CONSTRAINT "payment_transactions_bitpay_invoice_id_idx" UNIQUE("bitpay_invoice_id")
);
--> statement-breakpoint
ALTER TABLE "access_review_campaigns" ADD CONSTRAINT "access_review_campaigns_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_review_campaigns" ADD CONSTRAINT "access_review_campaigns_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_review_campaigns" ADD CONSTRAINT "access_review_campaigns_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_review_certifications" ADD CONSTRAINT "access_review_certifications_campaign_id_access_review_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."access_review_campaigns"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_review_certifications" ADD CONSTRAINT "access_review_certifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_review_certifications" ADD CONSTRAINT "access_review_certifications_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_review_certifications" ADD CONSTRAINT "access_review_certifications_executed_by_id_users_id_fk" FOREIGN KEY ("executed_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_feed_events" ADD CONSTRAINT "activity_feed_events_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_feed_events" ADD CONSTRAINT "activity_feed_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_alerts" ADD CONSTRAINT "agent_alerts_agent_id_autonomous_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."autonomous_agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_alerts" ADD CONSTRAINT "agent_alerts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_assessments" ADD CONSTRAINT "ai_assessments_ai_system_id_ai_systems_id_fk" FOREIGN KEY ("ai_system_id") REFERENCES "public"."ai_systems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_assessments" ADD CONSTRAINT "ai_assessments_assessed_by_users_id_fk" FOREIGN KEY ("assessed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_content_feedback" ADD CONSTRAINT "ai_content_feedback_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_content_feedback" ADD CONSTRAINT "ai_content_feedback_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_content_feedback" ADD CONSTRAINT "ai_content_feedback_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_generation_history" ADD CONSTRAINT "ai_generation_history_template_id_ai_prompt_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."ai_prompt_templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_generation_history" ADD CONSTRAINT "ai_generation_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_generation_history" ADD CONSTRAINT "ai_generation_history_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_generation_history" ADD CONSTRAINT "ai_generation_history_feedback_id_ai_content_feedback_id_fk" FOREIGN KEY ("feedback_id") REFERENCES "public"."ai_content_feedback"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_governance_policies" ADD CONSTRAINT "ai_governance_policies_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_governance_policies" ADD CONSTRAINT "ai_governance_policies_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_messages" ADD CONSTRAINT "ai_messages_conversation_id_ai_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."ai_conversations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_prompt_templates" ADD CONSTRAINT "ai_prompt_templates_author_users_id_fk" FOREIGN KEY ("author") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_prompt_variables" ADD CONSTRAINT "ai_prompt_variables_template_id_ai_prompt_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."ai_prompt_templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_risk_assessments" ADD CONSTRAINT "ai_risk_assessments_ai_system_id_ai_systems_id_fk" FOREIGN KEY ("ai_system_id") REFERENCES "public"."ai_systems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_risk_assessments" ADD CONSTRAINT "ai_risk_assessments_assessor_id_users_id_fk" FOREIGN KEY ("assessor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_risk_assessments" ADD CONSTRAINT "ai_risk_assessments_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_systems" ADD CONSTRAINT "ai_systems_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_revoked_by_users_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_usage_logs" ADD CONSTRAINT "api_usage_logs_api_key_id_api_keys_id_fk" FOREIGN KEY ("api_key_id") REFERENCES "public"."api_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attestation_requests" ADD CONSTRAINT "attestation_requests_signature_id_digital_signatures_id_fk" FOREIGN KEY ("signature_id") REFERENCES "public"."digital_signatures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_findings" ADD CONSTRAINT "audit_findings_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_findings" ADD CONSTRAINT "audit_findings_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_findings" ADD CONSTRAINT "audit_findings_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_findings" ADD CONSTRAINT "audit_findings_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_findings" ADD CONSTRAINT "audit_findings_risk_accepted_by_users_id_fk" FOREIGN KEY ("risk_accepted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_logs" ADD CONSTRAINT "automation_logs_rule_id_automation_rules_id_fk" FOREIGN KEY ("rule_id") REFERENCES "public"."automation_rules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_logs" ADD CONSTRAINT "automation_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_rules" ADD CONSTRAINT "automation_rules_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "autonomous_agent_runs" ADD CONSTRAINT "autonomous_agent_runs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "autonomous_agents" ADD CONSTRAINT "autonomous_agents_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "backup_verifications" ADD CONSTRAINT "backup_verifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "backup_verifications" ADD CONSTRAINT "backup_verifications_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bcdr_plans" ADD CONSTRAINT "bcdr_plans_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bcdr_plans" ADD CONSTRAINT "bcdr_plans_plan_owner_users_id_fk" FOREIGN KEY ("plan_owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bcdr_tests" ADD CONSTRAINT "bcdr_tests_plan_id_bcdr_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."bcdr_plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bcdr_tests" ADD CONSTRAINT "bcdr_tests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bcdr_tests" ADD CONSTRAINT "bcdr_tests_facilitator_users_id_fk" FOREIGN KEY ("facilitator") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "benchmark_scores" ADD CONSTRAINT "benchmark_scores_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bias_tests" ADD CONSTRAINT "bias_tests_ai_system_id_ai_systems_id_fk" FOREIGN KEY ("ai_system_id") REFERENCES "public"."ai_systems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bias_tests" ADD CONSTRAINT "bias_tests_tested_by_users_id_fk" FOREIGN KEY ("tested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_accounts" ADD CONSTRAINT "billing_accounts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_cycles" ADD CONSTRAINT "billing_cycles_billing_account_id_billing_accounts_id_fk" FOREIGN KEY ("billing_account_id") REFERENCES "public"."billing_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_cycles" ADD CONSTRAINT "billing_cycles_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_cycles" ADD CONSTRAINT "billing_cycles_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_connection_audit_log" ADD CONSTRAINT "blockchain_connection_audit_log_connection_id_blockchain_customer_connections_id_fk" FOREIGN KEY ("connection_id") REFERENCES "public"."blockchain_customer_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_connection_audit_log" ADD CONSTRAINT "blockchain_connection_audit_log_performed_by_users_id_fk" FOREIGN KEY ("performed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_connection_events" ADD CONSTRAINT "blockchain_connection_events_connection_id_blockchain_customer_connections_id_fk" FOREIGN KEY ("connection_id") REFERENCES "public"."blockchain_customer_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_customer_connections" ADD CONSTRAINT "blockchain_customer_connections_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_customer_connections" ADD CONSTRAINT "blockchain_customer_connections_configured_by_users_id_fk" FOREIGN KEY ("configured_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_integrations" ADD CONSTRAINT "blockchain_integrations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_risk_events" ADD CONSTRAINT "blockchain_risk_events_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_risk_events" ADD CONSTRAINT "blockchain_risk_events_wallet_profile_id_wallet_profiles_id_fk" FOREIGN KEY ("wallet_profile_id") REFERENCES "public"."wallet_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_risk_events" ADD CONSTRAINT "blockchain_risk_events_integration_id_blockchain_integrations_id_fk" FOREIGN KEY ("integration_id") REFERENCES "public"."blockchain_integrations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockchain_risk_events" ADD CONSTRAINT "blockchain_risk_events_acknowledged_by_users_id_fk" FOREIGN KEY ("acknowledged_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "breach_incidents" ADD CONSTRAINT "breach_incidents_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "breach_incidents" ADD CONSTRAINT "breach_incidents_lead_investigator_users_id_fk" FOREIGN KEY ("lead_investigator") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "breach_incidents" ADD CONSTRAINT "breach_incidents_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "breach_notifications" ADD CONSTRAINT "breach_notifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "byok_handshake_events" ADD CONSTRAINT "byok_handshake_events_key_id_byok_client_keys_id_fk" FOREIGN KEY ("key_id") REFERENCES "public"."byok_client_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cab_meetings" ADD CONSTRAINT "cab_meetings_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "canned_responses" ADD CONSTRAINT "canned_responses_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certification_audit_trail" ADD CONSTRAINT "certification_audit_trail_certification_id_certifications_id_fk" FOREIGN KEY ("certification_id") REFERENCES "public"."certifications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certification_audit_trail" ADD CONSTRAINT "certification_audit_trail_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certification_evidence" ADD CONSTRAINT "certification_evidence_certification_id_certifications_id_fk" FOREIGN KEY ("certification_id") REFERENCES "public"."certifications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certification_evidence" ADD CONSTRAINT "certification_evidence_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certification_reminders" ADD CONSTRAINT "certification_reminders_certification_id_certifications_id_fk" FOREIGN KEY ("certification_id") REFERENCES "public"."certifications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_requests" ADD CONSTRAINT "change_requests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_requests" ADD CONSTRAINT "change_requests_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_requests" ADD CONSTRAINT "change_requests_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_requests" ADD CONSTRAINT "change_requests_implemented_by_users_id_fk" FOREIGN KEY ("implemented_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "churn_risk_scores" ADD CONSTRAINT "churn_risk_scores_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_invitations" ADD CONSTRAINT "client_invitations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_invitations" ADD CONSTRAINT "client_invitations_invited_by_user_id_users_id_fk" FOREIGN KEY ("invited_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_invitations" ADD CONSTRAINT "client_invitations_accepted_by_user_id_users_id_fk" FOREIGN KEY ("accepted_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_invitations" ADD CONSTRAINT "client_invitations_revoked_by_user_id_users_id_fk" FOREIGN KEY ("revoked_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms_banner_configurations" ADD CONSTRAINT "cms_banner_configurations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms_consent_policies" ADD CONSTRAINT "cms_consent_policies_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms_consent_records" ADD CONSTRAINT "cms_consent_records_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms_cookie_categories" ADD CONSTRAINT "cms_cookie_categories_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coc_sections" ADD CONSTRAINT "coc_sections_coc_id_code_of_conduct_drafts_id_fk" FOREIGN KEY ("coc_id") REFERENCES "public"."code_of_conduct_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coc_signatories" ADD CONSTRAINT "coc_signatories_coc_id_code_of_conduct_drafts_id_fk" FOREIGN KEY ("coc_id") REFERENCES "public"."code_of_conduct_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_artifacts" ADD CONSTRAINT "compliance_artifacts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_artifacts" ADD CONSTRAINT "compliance_artifacts_obligation_id_mica_obligations_id_fk" FOREIGN KEY ("obligation_id") REFERENCES "public"."mica_obligations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_artifacts" ADD CONSTRAINT "compliance_artifacts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_calendar" ADD CONSTRAINT "compliance_calendar_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_checklist_items" ADD CONSTRAINT "compliance_checklist_items_content_id_blockchain_compliance_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."blockchain_compliance_content"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_events" ADD CONSTRAINT "compliance_events_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_events" ADD CONSTRAINT "compliance_events_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_health_snapshots" ADD CONSTRAINT "compliance_health_snapshots_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_reminders" ADD CONSTRAINT "compliance_reminders_event_id_compliance_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."compliance_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_scores" ADD CONSTRAINT "compliance_scores_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_workbook_progress" ADD CONSTRAINT "compliance_workbook_progress_content_id_blockchain_compliance_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."blockchain_compliance_content"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprehensive_programs" ADD CONSTRAINT "comprehensive_programs_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_activity_log" ADD CONSTRAINT "consent_activity_log_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_integrations" ADD CONSTRAINT "consent_integrations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_preferences" ADD CONSTRAINT "consent_preferences_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_assessments" ADD CONSTRAINT "control_assessments_control_id_privacy_controls_id_fk" FOREIGN KEY ("control_id") REFERENCES "public"."privacy_controls"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_assessments" ADD CONSTRAINT "control_assessments_assessor_id_users_id_fk" FOREIGN KEY ("assessor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_evidence" ADD CONSTRAINT "control_evidence_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_evidence" ADD CONSTRAINT "control_evidence_control_id_privacy_controls_id_fk" FOREIGN KEY ("control_id") REFERENCES "public"."privacy_controls"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_evidence" ADD CONSTRAINT "control_evidence_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "control_evidence" ADD CONSTRAINT "control_evidence_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cookie_scanners" ADD CONSTRAINT "cookie_scanners_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cookie_scans" ADD CONSTRAINT "cookie_scans_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cross_portal_notifications" ADD CONSTRAINT "cross_portal_notifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cross_portal_notifications" ADD CONSTRAINT "cross_portal_notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cross_portal_notifications" ADD CONSTRAINT "cross_portal_notifications_event_id_platform_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."platform_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crypto_shredding_audit_log" ADD CONSTRAINT "crypto_shredding_audit_log_session_id_crypto_shredding_sessions_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."crypto_shredding_sessions"("session_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crypto_shredding_demos" ADD CONSTRAINT "crypto_shredding_demos_encryption_key_id_encryption_keys_id_fk" FOREIGN KEY ("encryption_key_id") REFERENCES "public"."encryption_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_activity_events" ADD CONSTRAINT "customer_activity_events_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_activity_events" ADD CONSTRAINT "customer_activity_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_alerts" ADD CONSTRAINT "customer_alerts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_alerts" ADD CONSTRAINT "customer_alerts_acknowledged_by_users_id_fk" FOREIGN KEY ("acknowledged_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_alerts" ADD CONSTRAINT "customer_alerts_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_health_scores" ADD CONSTRAINT "customer_health_scores_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_policy_deployments" ADD CONSTRAINT "customer_policy_deployments_template_document_id_template_documents_id_fk" FOREIGN KEY ("template_document_id") REFERENCES "public"."template_documents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_policy_deployments" ADD CONSTRAINT "customer_policy_deployments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_policy_deployments" ADD CONSTRAINT "customer_policy_deployments_policy_id_policies_id_fk" FOREIGN KEY ("policy_id") REFERENCES "public"."policies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dashboard_exports" ADD CONSTRAINT "dashboard_exports_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dashboard_exports" ADD CONSTRAINT "dashboard_exports_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dashboard_metrics" ADD CONSTRAINT "dashboard_metrics_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_findings" ADD CONSTRAINT "data_discovery_findings_scan_id_data_discovery_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."data_discovery_scans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_findings" ADD CONSTRAINT "data_discovery_findings_data_source_id_data_sources_id_fk" FOREIGN KEY ("data_source_id") REFERENCES "public"."data_sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_findings" ADD CONSTRAINT "data_discovery_findings_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_remediations" ADD CONSTRAINT "data_discovery_remediations_finding_id_data_discovery_findings_id_fk" FOREIGN KEY ("finding_id") REFERENCES "public"."data_discovery_findings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_remediations" ADD CONSTRAINT "data_discovery_remediations_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_scans" ADD CONSTRAINT "data_discovery_scans_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_scans" ADD CONSTRAINT "data_discovery_scans_data_source_id_data_sources_id_fk" FOREIGN KEY ("data_source_id") REFERENCES "public"."data_sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_discovery_scans" ADD CONSTRAINT "data_discovery_scans_triggered_by_users_id_fk" FOREIGN KEY ("triggered_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_labels" ADD CONSTRAINT "data_labels_data_asset_id_data_inventory_id_fk" FOREIGN KEY ("data_asset_id") REFERENCES "public"."data_inventory"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_labels" ADD CONSTRAINT "data_labels_last_reviewed_by_users_id_fk" FOREIGN KEY ("last_reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_processing_agreements" ADD CONSTRAINT "data_processing_agreements_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_processing_agreements" ADD CONSTRAINT "data_processing_agreements_vendor_id_vendor_registry_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."vendor_registry"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_processing_agreements" ADD CONSTRAINT "data_processing_agreements_last_reviewed_by_users_id_fk" FOREIGN KEY ("last_reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_protection_impact_assessments" ADD CONSTRAINT "data_protection_impact_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_protection_impact_assessments" ADD CONSTRAINT "data_protection_impact_assessments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_protection_impact_assessments" ADD CONSTRAINT "data_protection_impact_assessments_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_sources" ADD CONSTRAINT "data_sources_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "destruction_certificates" ADD CONSTRAINT "destruction_certificates_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "destruction_certificates" ADD CONSTRAINT "destruction_certificates_authorized_by_users_id_fk" FOREIGN KEY ("authorized_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "destruction_certificates" ADD CONSTRAINT "destruction_certificates_dsar_request_id_dsar_requests_id_fk" FOREIGN KEY ("dsar_request_id") REFERENCES "public"."dsar_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dpa_engagements" ADD CONSTRAINT "dpa_engagements_coc_id_code_of_conduct_drafts_id_fk" FOREIGN KEY ("coc_id") REFERENCES "public"."code_of_conduct_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dpias" ADD CONSTRAINT "dpias_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dpias" ADD CONSTRAINT "dpias_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dsar_requests" ADD CONSTRAINT "dsar_requests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dsar_requests" ADD CONSTRAINT "dsar_requests_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dsar_response_templates" ADD CONSTRAINT "dsar_response_templates_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dsar_response_templates" ADD CONSTRAINT "dsar_response_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "encryption_keys" ADD CONSTRAINT "encryption_keys_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enterprise_controls" ADD CONSTRAINT "enterprise_controls_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enterprise_controls" ADD CONSTRAINT "enterprise_controls_control_owner_users_id_fk" FOREIGN KEY ("control_owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalation_assignments" ADD CONSTRAINT "escalation_assignments_escalation_id_reseller_escalations_id_fk" FOREIGN KEY ("escalation_id") REFERENCES "public"."reseller_escalations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalation_assignments" ADD CONSTRAINT "escalation_assignments_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "esign_audit_log" ADD CONSTRAINT "esign_audit_log_request_id_esign_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."esign_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "esign_audit_log" ADD CONSTRAINT "esign_audit_log_signatory_id_esign_signatories_id_fk" FOREIGN KEY ("signatory_id") REFERENCES "public"."esign_signatories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "esign_requests" ADD CONSTRAINT "esign_requests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "esign_signatories" ADD CONSTRAINT "esign_signatories_request_id_esign_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."esign_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_subscriptions" ADD CONSTRAINT "event_subscriptions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_collection_jobs" ADD CONSTRAINT "evidence_collection_jobs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_control_links" ADD CONSTRAINT "evidence_control_links_evidence_id_evidence_items_id_fk" FOREIGN KEY ("evidence_id") REFERENCES "public"."evidence_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_control_links" ADD CONSTRAINT "evidence_control_links_linked_by_users_id_fk" FOREIGN KEY ("linked_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_items" ADD CONSTRAINT "evidence_items_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_items" ADD CONSTRAINT "evidence_items_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_library" ADD CONSTRAINT "evidence_library_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_requirements" ADD CONSTRAINT "evidence_requirements_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feature_usage_summary" ADD CONSTRAINT "feature_usage_summary_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "file_uploads" ADD CONSTRAINT "file_uploads_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "first_30_days_playbook_tasks" ADD CONSTRAINT "first_30_days_playbook_tasks_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "first_30_days_playbook_tasks" ADD CONSTRAINT "first_30_days_playbook_tasks_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "framework_assessments" ADD CONSTRAINT "framework_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generated_controls" ADD CONSTRAINT "generated_controls_analysis_id_regulation_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."regulation_analyses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generated_controls" ADD CONSTRAINT "generated_controls_linked_privacy_control_id_privacy_controls_id_fk" FOREIGN KEY ("linked_privacy_control_id") REFERENCES "public"."privacy_controls"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "geo_consent_rules" ADD CONSTRAINT "geo_consent_rules_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guided_tour_progress" ADD CONSTRAINT "guided_tour_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guided_tour_progress" ADD CONSTRAINT "guided_tour_progress_tour_id_guided_tours_id_fk" FOREIGN KEY ("tour_id") REFERENCES "public"."guided_tours"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ict_controls" ADD CONSTRAINT "ict_controls_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ict_controls" ADD CONSTRAINT "ict_controls_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_evidence" ADD CONSTRAINT "incident_evidence_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_evidence" ADD CONSTRAINT "incident_evidence_collected_by_users_id_fk" FOREIGN KEY ("collected_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_evidence" ADD CONSTRAINT "incident_evidence_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_executive_impacts" ADD CONSTRAINT "incident_executive_impacts_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_jurisdictions" ADD CONSTRAINT "incident_jurisdictions_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_liaison_engagements" ADD CONSTRAINT "incident_liaison_engagements_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_timeline" ADD CONSTRAINT "incident_timeline_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_timeline" ADD CONSTRAINT "incident_timeline_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_workflow_links" ADD CONSTRAINT "incident_workflow_links_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_reported_by_users_id_fk" FOREIGN KEY ("reported_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "insurance_policies" ADD CONSTRAINT "insurance_policies_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_line_items" ADD CONSTRAINT "invoice_line_items_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_reminders" ADD CONSTRAINT "invoice_reminders_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_billing_account_id_billing_accounts_id_fk" FOREIGN KEY ("billing_account_id") REFERENCES "public"."billing_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isolation_verification_logs" ADD CONSTRAINT "isolation_verification_logs_source_tenant_id_org_profiles_id_fk" FOREIGN KEY ("source_tenant_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isolation_verification_logs" ADD CONSTRAINT "isolation_verification_logs_target_tenant_id_org_profiles_id_fk" FOREIGN KEY ("target_tenant_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "law_enforcement_requests" ADD CONSTRAINT "law_enforcement_requests_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_basis_justifications" ADD CONSTRAINT "legal_basis_justifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_basis_justifications" ADD CONSTRAINT "legal_basis_justifications_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_basis_justifications" ADD CONSTRAINT "legal_basis_justifications_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legitimate_interest_assessments" ADD CONSTRAINT "legitimate_interest_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legitimate_interest_assessments" ADD CONSTRAINT "legitimate_interest_assessments_assessed_by_users_id_fk" FOREIGN KEY ("assessed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legitimate_interest_assessments" ADD CONSTRAINT "legitimate_interest_assessments_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lifecycle_checkpoints" ADD CONSTRAINT "lifecycle_checkpoints_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lifecycle_checkpoints" ADD CONSTRAINT "lifecycle_checkpoints_attested_by_users_id_fk" FOREIGN KEY ("attested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lifecycle_state_transitions" ADD CONSTRAINT "lifecycle_state_transitions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lifecycle_tasks" ADD CONSTRAINT "lifecycle_tasks_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lifecycle_tasks" ADD CONSTRAINT "lifecycle_tasks_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lifecycle_tasks" ADD CONSTRAINT "lifecycle_tasks_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maturity_assessments" ADD CONSTRAINT "maturity_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maturity_assessments" ADD CONSTRAINT "maturity_assessments_assessor_id_users_id_fk" FOREIGN KEY ("assessor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maturity_assessments" ADD CONSTRAINT "maturity_assessments_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maturity_responses" ADD CONSTRAINT "maturity_responses_assessment_id_maturity_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."maturity_assessments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maturity_responses" ADD CONSTRAINT "maturity_responses_question_id_maturity_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."maturity_questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_dora_incidents" ADD CONSTRAINT "mica_dora_incidents_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_dora_incidents" ADD CONSTRAINT "mica_dora_incidents_incident_commander_id_users_id_fk" FOREIGN KEY ("incident_commander_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_dora_incidents" ADD CONSTRAINT "mica_dora_incidents_related_breach_incident_id_breach_incidents_id_fk" FOREIGN KEY ("related_breach_incident_id") REFERENCES "public"."breach_incidents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_dora_incidents" ADD CONSTRAINT "mica_dora_incidents_related_blockchain_connection_id_blockchain_customer_connections_id_fk" FOREIGN KEY ("related_blockchain_connection_id") REFERENCES "public"."blockchain_customer_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_dora_incidents" ADD CONSTRAINT "mica_dora_incidents_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_obligations" ADD CONSTRAINT "mica_obligations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mica_obligations" ADD CONSTRAINT "mica_obligations_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module_data_processing_agreements" ADD CONSTRAINT "module_data_processing_agreements_vendor_id_module_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."module_vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module_vendor_assessments" ADD CONSTRAINT "module_vendor_assessments_vendor_id_module_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."module_vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module_vendor_assessments" ADD CONSTRAINT "module_vendor_assessments_assessed_by_users_id_fk" FOREIGN KEY ("assessed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module_vendors" ADD CONSTRAINT "module_vendors_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "monitoring_body_candidates" ADD CONSTRAINT "monitoring_body_candidates_coc_id_code_of_conduct_drafts_id_fk" FOREIGN KEY ("coc_id") REFERENCES "public"."code_of_conduct_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nca_notifications" ADD CONSTRAINT "nca_notifications_incident_id_mica_dora_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."mica_dora_incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nca_notifications" ADD CONSTRAINT "nca_notifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nca_notifications" ADD CONSTRAINT "nca_notifications_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "onboarding_progress" ADD CONSTRAINT "onboarding_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "onboarding_progress" ADD CONSTRAINT "onboarding_progress_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "onboarding_progress" ADD CONSTRAINT "onboarding_progress_checklist_id_onboarding_checklists_id_fk" FOREIGN KEY ("checklist_id") REFERENCES "public"."onboarding_checklists"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "org_profiles" ADD CONSTRAINT "org_profiles_reseller_partner_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_partner_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "org_profiles" ADD CONSTRAINT "org_profiles_reseller_submission_id_reseller_client_submissions_id_fk" FOREIGN KEY ("reseller_submission_id") REFERENCES "public"."reseller_client_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "org_profiles" ADD CONSTRAINT "org_profiles_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "org_subscriptions" ADD CONSTRAINT "org_subscriptions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_branding_configs" ADD CONSTRAINT "partner_branding_configs_partner_id_reseller_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_coach_sessions" ADD CONSTRAINT "partner_coach_sessions_partner_id_reseller_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_qbr_reports" ADD CONSTRAINT "partner_qbr_reports_partner_id_reseller_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_qbr_reports" ADD CONSTRAINT "partner_qbr_reports_template_id_partner_qbr_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."partner_qbr_templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_qbr_templates" ADD CONSTRAINT "partner_qbr_templates_partner_id_reseller_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_billing_account_id_billing_accounts_id_fk" FOREIGN KEY ("billing_account_id") REFERENCES "public"."billing_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pentest_campaigns" ADD CONSTRAINT "pentest_campaigns_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pentest_campaigns" ADD CONSTRAINT "pentest_campaigns_project_owner_users_id_fk" FOREIGN KEY ("project_owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "permission_audits" ADD CONSTRAINT "permission_audits_remediated_by_users_id_fk" FOREIGN KEY ("remediated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "phishing_simulations" ADD CONSTRAINT "phishing_simulations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "phishing_simulations" ADD CONSTRAINT "phishing_simulations_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "physical_access_logs" ADD CONSTRAINT "physical_access_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pia_templates" ADD CONSTRAINT "pia_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform_events" ADD CONSTRAINT "platform_events_source_org_id_org_profiles_id_fk" FOREIGN KEY ("source_org_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_action_items" ADD CONSTRAINT "playbook_action_items_milestone_id_playbook_milestones_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."playbook_milestones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_action_items" ADD CONSTRAINT "playbook_action_items_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_action_items" ADD CONSTRAINT "playbook_action_items_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_change_logs" ADD CONSTRAINT "playbook_change_logs_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_milestones" ADD CONSTRAINT "playbook_milestones_phase_id_playbook_phases_id_fk" FOREIGN KEY ("phase_id") REFERENCES "public"."playbook_phases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_milestones" ADD CONSTRAINT "playbook_milestones_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_phases" ADD CONSTRAINT "playbook_phases_scenario_id_playbook_scenarios_id_fk" FOREIGN KEY ("scenario_id") REFERENCES "public"."playbook_scenarios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_scenarios" ADD CONSTRAINT "playbook_scenarios_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policies" ADD CONSTRAINT "policies_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policies" ADD CONSTRAINT "policies_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policies" ADD CONSTRAINT "policies_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policies" ADD CONSTRAINT "policies_last_reviewed_by_users_id_fk" FOREIGN KEY ("last_reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_draft_approvals" ADD CONSTRAINT "policy_draft_approvals_draft_id_policy_drafts_id_fk" FOREIGN KEY ("draft_id") REFERENCES "public"."policy_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_draft_approvals" ADD CONSTRAINT "policy_draft_approvals_approver_id_users_id_fk" FOREIGN KEY ("approver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_drafts" ADD CONSTRAINT "policy_drafts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_drafts" ADD CONSTRAINT "policy_drafts_policy_id_policies_id_fk" FOREIGN KEY ("policy_id") REFERENCES "public"."policies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_version_history" ADD CONSTRAINT "policy_version_history_policy_id_policies_id_fk" FOREIGN KEY ("policy_id") REFERENCES "public"."policies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_workspace" ADD CONSTRAINT "policy_workspace_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portal_activity_logs" ADD CONSTRAINT "portal_activity_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portal_activity_logs" ADD CONSTRAINT "portal_activity_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "predictive_alerts" ADD CONSTRAINT "predictive_alerts_org_id_org_profiles_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_controls" ADD CONSTRAINT "privacy_controls_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_controls" ADD CONSTRAINT "privacy_controls_last_assessed_by_users_id_fk" FOREIGN KEY ("last_assessed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_approvals" ADD CONSTRAINT "privacy_design_approvals_project_id_privacy_design_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."privacy_design_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_approvals" ADD CONSTRAINT "privacy_design_approvals_approver_id_users_id_fk" FOREIGN KEY ("approver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_checklists" ADD CONSTRAINT "privacy_design_checklists_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_project_checks" ADD CONSTRAINT "privacy_design_project_checks_project_id_privacy_design_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."privacy_design_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_project_checks" ADD CONSTRAINT "privacy_design_project_checks_checklist_id_privacy_design_checklists_id_fk" FOREIGN KEY ("checklist_id") REFERENCES "public"."privacy_design_checklists"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_project_checks" ADD CONSTRAINT "privacy_design_project_checks_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_projects" ADD CONSTRAINT "privacy_design_projects_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_projects" ADD CONSTRAINT "privacy_design_projects_business_owner_id_users_id_fk" FOREIGN KEY ("business_owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_design_projects" ADD CONSTRAINT "privacy_design_projects_privacy_owner_id_users_id_fk" FOREIGN KEY ("privacy_owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_impact_assessments" ADD CONSTRAINT "privacy_impact_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_impact_assessments" ADD CONSTRAINT "privacy_impact_assessments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_impact_assessments" ADD CONSTRAINT "privacy_impact_assessments_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_portal_config" ADD CONSTRAINT "privacy_portal_config_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_risk_register" ADD CONSTRAINT "privacy_risk_register_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_risk_register" ADD CONSTRAINT "privacy_risk_register_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privacy_risk_register" ADD CONSTRAINT "privacy_risk_register_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_access_requests" ADD CONSTRAINT "privileged_access_requests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_access_requests" ADD CONSTRAINT "privileged_access_requests_requester_id_users_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_access_requests" ADD CONSTRAINT "privileged_access_requests_approver_id_users_id_fk" FOREIGN KEY ("approver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_access_requests" ADD CONSTRAINT "privileged_access_requests_activated_by_users_id_fk" FOREIGN KEY ("activated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_access_requests" ADD CONSTRAINT "privileged_access_requests_revoked_by_users_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_session_logs" ADD CONSTRAINT "privileged_session_logs_pam_request_id_privileged_access_requests_id_fk" FOREIGN KEY ("pam_request_id") REFERENCES "public"."privileged_access_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "privileged_session_logs" ADD CONSTRAINT "privileged_session_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proof_artifacts" ADD CONSTRAINT "proof_artifacts_shredding_event_id_shredding_events_id_fk" FOREIGN KEY ("shredding_event_id") REFERENCES "public"."shredding_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proof_requests" ADD CONSTRAINT "proof_requests_proof_id_zk_proofs_id_fk" FOREIGN KEY ("proof_id") REFERENCES "public"."zk_proofs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "public_dsar_requests" ADD CONSTRAINT "public_dsar_requests_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recovery_challenges" ADD CONSTRAINT "recovery_challenges_encryption_key_id_encryption_keys_id_fk" FOREIGN KEY ("encryption_key_id") REFERENCES "public"."encryption_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recovery_challenges" ADD CONSTRAINT "recovery_challenges_proof_artifact_id_proof_artifacts_id_fk" FOREIGN KEY ("proof_artifact_id") REFERENCES "public"."proof_artifacts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redaction_logs" ADD CONSTRAINT "redaction_logs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redaction_logs" ADD CONSTRAINT "redaction_logs_profile_id_redaction_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."redaction_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redaction_logs" ADD CONSTRAINT "redaction_logs_executed_by_users_id_fk" FOREIGN KEY ("executed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redaction_logs" ADD CONSTRAINT "redaction_logs_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redaction_profiles" ADD CONSTRAINT "redaction_profiles_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redaction_rules" ADD CONSTRAINT "redaction_rules_profile_id_redaction_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."redaction_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulation_analyses" ADD CONSTRAINT "regulation_analyses_analyzed_by_users_id_fk" FOREIGN KEY ("analyzed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_hierarchy" ADD CONSTRAINT "regulatory_hierarchy_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_hierarchy" ADD CONSTRAINT "regulatory_hierarchy_parent_regulation_id_regulatory_hierarchy_id_fk" FOREIGN KEY ("parent_regulation_id") REFERENCES "public"."regulatory_hierarchy"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_impact_analysis" ADD CONSTRAINT "regulatory_impact_analysis_update_id_regulatory_updates_id_fk" FOREIGN KEY ("update_id") REFERENCES "public"."regulatory_updates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_impact_analysis" ADD CONSTRAINT "regulatory_impact_analysis_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_impact_analysis" ADD CONSTRAINT "regulatory_impact_analysis_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_subscriptions" ADD CONSTRAINT "regulatory_subscriptions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_update_acknowledgements" ADD CONSTRAINT "regulatory_update_acknowledgements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regulatory_update_acknowledgements" ADD CONSTRAINT "regulatory_update_acknowledgements_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report_run_history" ADD CONSTRAINT "report_run_history_scheduled_report_id_scheduled_reports_id_fk" FOREIGN KEY ("scheduled_report_id") REFERENCES "public"."scheduled_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report_signatures" ADD CONSTRAINT "report_signatures_report_id_sovereign_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."sovereign_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report_signatures" ADD CONSTRAINT "report_signatures_byok_key_id_byok_client_keys_id_fk" FOREIGN KEY ("byok_key_id") REFERENCES "public"."byok_client_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_auditor_access" ADD CONSTRAINT "reseller_auditor_access_client_id_reseller_managed_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."reseller_managed_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_auditor_access" ADD CONSTRAINT "reseller_auditor_access_reseller_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_auditor_activity" ADD CONSTRAINT "reseller_auditor_activity_access_id_reseller_auditor_access_id_fk" FOREIGN KEY ("access_id") REFERENCES "public"."reseller_auditor_access"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_auditor_activity" ADD CONSTRAINT "reseller_auditor_activity_client_id_reseller_managed_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."reseller_managed_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_client_health_snapshots" ADD CONSTRAINT "reseller_client_health_snapshots_client_id_reseller_managed_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."reseller_managed_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_client_health_snapshots" ADD CONSTRAINT "reseller_client_health_snapshots_reseller_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_governance_configs" ADD CONSTRAINT "reseller_governance_configs_client_id_reseller_managed_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."reseller_managed_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_governance_configs" ADD CONSTRAINT "reseller_governance_configs_reseller_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_managed_clients" ADD CONSTRAINT "reseller_managed_clients_reseller_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_onboarding_progress" ADD CONSTRAINT "reseller_onboarding_progress_client_id_reseller_managed_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."reseller_managed_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_onboarding_progress" ADD CONSTRAINT "reseller_onboarding_progress_reseller_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reseller_partners" ADD CONSTRAINT "reseller_partners_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ropa_records" ADD CONSTRAINT "ropa_records_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ropa_records" ADD CONSTRAINT "ropa_records_dpia_id_data_protection_impact_assessments_id_fk" FOREIGN KEY ("dpia_id") REFERENCES "public"."data_protection_impact_assessments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ropa_records" ADD CONSTRAINT "ropa_records_last_reviewed_by_users_id_fk" FOREIGN KEY ("last_reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_assessment_questions" ADD CONSTRAINT "security_assessment_questions_domain_id_security_assessment_domains_id_fk" FOREIGN KEY ("domain_id") REFERENCES "public"."security_assessment_domains"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_assessment_responses" ADD CONSTRAINT "security_assessment_responses_assessment_id_security_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."security_assessments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_assessment_responses" ADD CONSTRAINT "security_assessment_responses_question_id_security_assessment_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."security_assessment_questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_questionnaires" ADD CONSTRAINT "security_questionnaires_org_id_org_profiles_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_questionnaires" ADD CONSTRAINT "security_questionnaires_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shredding_events" ADD CONSTRAINT "shredding_events_encryption_key_id_encryption_keys_id_fk" FOREIGN KEY ("encryption_key_id") REFERENCES "public"."encryption_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shredding_events" ADD CONSTRAINT "shredding_events_performed_by_users_id_fk" FOREIGN KEY ("performed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signature_audit_log" ADD CONSTRAINT "signature_audit_log_attestation_id_attestation_requests_id_fk" FOREIGN KEY ("attestation_id") REFERENCES "public"."attestation_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signature_audit_log" ADD CONSTRAINT "signature_audit_log_signature_id_digital_signatures_id_fk" FOREIGN KEY ("signature_id") REFERENCES "public"."digital_signatures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "smart_contract_audits" ADD CONSTRAINT "smart_contract_audits_audited_by_users_id_fk" FOREIGN KEY ("audited_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "smart_recommendations" ADD CONSTRAINT "smart_recommendations_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "smart_recommendations" ADD CONSTRAINT "smart_recommendations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sod_conflicts" ADD CONSTRAINT "sod_conflicts_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sod_conflicts" ADD CONSTRAINT "sod_conflicts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sod_conflicts" ADD CONSTRAINT "sod_conflicts_remediated_by_users_id_fk" FOREIGN KEY ("remediated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sovereign_report_audit_log" ADD CONSTRAINT "sovereign_report_audit_log_report_id_sovereign_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."sovereign_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sovereign_report_audit_log" ADD CONSTRAINT "sovereign_report_audit_log_byok_key_id_byok_client_keys_id_fk" FOREIGN KEY ("byok_key_id") REFERENCES "public"."byok_client_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sovereign_reports" ADD CONSTRAINT "sovereign_reports_byok_key_id_byok_client_keys_id_fk" FOREIGN KEY ("byok_key_id") REFERENCES "public"."byok_client_keys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sox_controls" ADD CONSTRAINT "sox_controls_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sox_controls" ADD CONSTRAINT "sox_controls_control_owner_users_id_fk" FOREIGN KEY ("control_owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sox_controls" ADD CONSTRAINT "sox_controls_control_tester_users_id_fk" FOREIGN KEY ("control_tester") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stakeholder_consultations" ADD CONSTRAINT "stakeholder_consultations_coc_id_code_of_conduct_drafts_id_fk" FOREIGN KEY ("coc_id") REFERENCES "public"."code_of_conduct_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription_history" ADD CONSTRAINT "subscription_history_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription_history" ADD CONSTRAINT "subscription_history_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_to_user_id_users_id_fk" FOREIGN KEY ("assigned_to_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_reseller_partner_id_reseller_partners_id_fk" FOREIGN KEY ("reseller_partner_id") REFERENCES "public"."reseller_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_escalated_by_user_id_users_id_fk" FOREIGN KEY ("escalated_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_export_audit" ADD CONSTRAINT "template_export_audit_document_id_template_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."template_documents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_export_audit" ADD CONSTRAINT "template_export_audit_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_sections" ADD CONSTRAINT "template_sections_document_id_template_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."template_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_anomalies" ADD CONSTRAINT "tenant_anomalies_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_telemetry" ADD CONSTRAINT "tenant_telemetry_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_throttle_policies" ADD CONSTRAINT "tenant_throttle_policies_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_usage_ledger" ADD CONSTRAINT "tenant_usage_ledger_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "third_party_vendors" ADD CONSTRAINT "third_party_vendors_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_comments" ADD CONSTRAINT "ticket_comments_ticket_id_support_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."support_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_comments" ADD CONSTRAINT "ticket_comments_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_status_history" ADD CONSTRAINT "ticket_status_history_ticket_id_support_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."support_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_status_history" ADD CONSTRAINT "ticket_status_history_changed_by_user_id_users_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_assignments" ADD CONSTRAINT "training_assignments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_assignments" ADD CONSTRAINT "training_assignments_module_id_training_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."training_modules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_assignments" ADD CONSTRAINT "training_assignments_target_user_id_users_id_fk" FOREIGN KEY ("target_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_assignments" ADD CONSTRAINT "training_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_datasets" ADD CONSTRAINT "training_datasets_ai_system_id_ai_systems_id_fk" FOREIGN KEY ("ai_system_id") REFERENCES "public"."ai_systems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_progress" ADD CONSTRAINT "training_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_progress" ADD CONSTRAINT "training_progress_module_id_training_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."training_modules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_questions" ADD CONSTRAINT "training_questions_module_id_training_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."training_modules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_quiz_attempts" ADD CONSTRAINT "training_quiz_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_quiz_attempts" ADD CONSTRAINT "training_quiz_attempts_module_id_training_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."training_modules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_quiz_attempts" ADD CONSTRAINT "training_quiz_attempts_progress_id_training_progress_id_fk" FOREIGN KEY ("progress_id") REFERENCES "public"."training_progress"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_impact_assessments" ADD CONSTRAINT "transfer_impact_assessments_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_impact_assessments" ADD CONSTRAINT "transfer_impact_assessments_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_impact_assessments" ADD CONSTRAINT "transfer_impact_assessments_vendor_id_vendor_registry_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."vendor_registry"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_impact_assessments" ADD CONSTRAINT "transfer_impact_assessments_ropa_id_ropa_records_id_fk" FOREIGN KEY ("ropa_id") REFERENCES "public"."ropa_records"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_rule_transmissions" ADD CONSTRAINT "travel_rule_transmissions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trust_center_certifications" ADD CONSTRAINT "trust_center_certifications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trust_center_configs" ADD CONSTRAINT "trust_center_configs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trust_center_documents" ADD CONSTRAINT "trust_center_documents_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trust_center_faqs" ADD CONSTRAINT "trust_center_faqs_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trust_center_publications" ADD CONSTRAINT "trust_center_publications_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trust_center_sections" ADD CONSTRAINT "trust_center_sections_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_milestones" ADD CONSTRAINT "user_milestones_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_milestones" ADD CONSTRAINT "user_milestones_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_assessments" ADD CONSTRAINT "vendor_assessments_vendor_id_third_party_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."third_party_vendors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_assessments" ADD CONSTRAINT "vendor_assessments_assessor_id_users_id_fk" FOREIGN KEY ("assessor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_questionnaires" ADD CONSTRAINT "vendor_questionnaires_vendor_id_third_party_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."third_party_vendors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_registry" ADD CONSTRAINT "vendor_registry_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_registry" ADD CONSTRAINT "vendor_registry_parent_vendor_id_vendor_registry_id_fk" FOREIGN KEY ("parent_vendor_id") REFERENCES "public"."vendor_registry"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_registry" ADD CONSTRAINT "vendor_registry_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vulnerabilities" ADD CONSTRAINT "vulnerabilities_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vulnerabilities" ADD CONSTRAINT "vulnerabilities_pentest_campaign_id_pentest_campaigns_id_fk" FOREIGN KEY ("pentest_campaign_id") REFERENCES "public"."pentest_campaigns"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vulnerabilities" ADD CONSTRAINT "vulnerabilities_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallet_profiles" ADD CONSTRAINT "wallet_profiles_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_logs" ADD CONSTRAINT "webhook_logs_webhook_id_webhooks_id_fk" FOREIGN KEY ("webhook_id") REFERENCES "public"."webhooks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_analytics" ADD CONSTRAINT "workflow_analytics_workflow_definition_id_workflow_definitions_id_fk" FOREIGN KEY ("workflow_definition_id") REFERENCES "public"."workflow_definitions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_analytics" ADD CONSTRAINT "workflow_analytics_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_definitions" ADD CONSTRAINT "workflow_definitions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_escalations" ADD CONSTRAINT "workflow_escalations_instance_id_workflow_instances_id_fk" FOREIGN KEY ("instance_id") REFERENCES "public"."workflow_instances"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_escalations" ADD CONSTRAINT "workflow_escalations_step_execution_id_workflow_step_executions_id_fk" FOREIGN KEY ("step_execution_id") REFERENCES "public"."workflow_step_executions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_instances" ADD CONSTRAINT "workflow_instances_workflow_definition_id_workflow_definitions_id_fk" FOREIGN KEY ("workflow_definition_id") REFERENCES "public"."workflow_definitions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_instances" ADD CONSTRAINT "workflow_instances_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_step_executions" ADD CONSTRAINT "workflow_step_executions_workflow_instance_id_workflow_instances_id_fk" FOREIGN KEY ("workflow_instance_id") REFERENCES "public"."workflow_instances"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zk_proofs" ADD CONSTRAINT "zk_proofs_circuit_id_zk_circuits_id_fk" FOREIGN KEY ("circuit_id") REFERENCES "public"."zk_circuits"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_events" ADD CONSTRAINT "billing_events_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_events" ADD CONSTRAINT "billing_events_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_events" ADD CONSTRAINT "billing_events_subscription_id_org_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."org_subscriptions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_events" ADD CONSTRAINT "billing_events_payment_transaction_id_payment_transactions_id_fk" FOREIGN KEY ("payment_transaction_id") REFERENCES "public"."payment_transactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_billing_account_id_billing_accounts_id_fk" FOREIGN KEY ("billing_account_id") REFERENCES "public"."billing_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_org_profile_id_org_profiles_id_fk" FOREIGN KEY ("org_profile_id") REFERENCES "public"."org_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "arc_org_idx" ON "access_review_campaigns" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "arc_status_idx" ON "access_review_campaigns" USING btree ("status");--> statement-breakpoint
CREATE INDEX "arc_start_date_idx" ON "access_review_campaigns" USING btree ("start_date");--> statement-breakpoint
CREATE INDEX "cert_campaign_idx" ON "access_review_certifications" USING btree ("campaign_id");--> statement-breakpoint
CREATE INDEX "cert_user_idx" ON "access_review_certifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "cert_decision_idx" ON "access_review_certifications" USING btree ("decision");--> statement-breakpoint
CREATE INDEX "activity_feed_events_org_profile_idx" ON "activity_feed_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "activity_feed_events_user_idx" ON "activity_feed_events" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "activity_feed_events_event_type_idx" ON "activity_feed_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "activity_feed_events_is_read_idx" ON "activity_feed_events" USING btree ("is_read");--> statement-breakpoint
CREATE INDEX "activity_feed_events_created_at_idx" ON "activity_feed_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "agent_alerts_agent_id_idx" ON "agent_alerts" USING btree ("agent_id");--> statement-breakpoint
CREATE INDEX "agent_alerts_org_profile_idx" ON "agent_alerts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "agent_alerts_severity_idx" ON "agent_alerts" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "agent_alerts_status_idx" ON "agent_alerts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ai_feedback_user_idx" ON "ai_content_feedback" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "ai_feedback_org_idx" ON "ai_content_feedback" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ai_feedback_service_idx" ON "ai_content_feedback" USING btree ("ai_service");--> statement-breakpoint
CREATE INDEX "ai_feedback_status_idx" ON "ai_content_feedback" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ai_feedback_created_idx" ON "ai_content_feedback" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "ai_conversations_org_profile_id_idx" ON "ai_conversations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ai_conversations_org_created_idx" ON "ai_conversations" USING btree ("org_profile_id","created_at");--> statement-breakpoint
CREATE INDEX "ai_conversations_user_id_idx" ON "ai_conversations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "ai_conversations_created_at_idx" ON "ai_conversations" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "gen_history_template_idx" ON "ai_generation_history" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "gen_history_content_idx" ON "ai_generation_history" USING btree ("content_id");--> statement-breakpoint
CREATE INDEX "gen_history_user_idx" ON "ai_generation_history" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "gen_history_org_idx" ON "ai_generation_history" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "gen_history_created_idx" ON "ai_generation_history" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "ai_governance_policies_org_profile_id_idx" ON "ai_governance_policies" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ai_governance_policies_org_status_idx" ON "ai_governance_policies" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "ai_governance_policies_status_idx" ON "ai_governance_policies" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ai_governance_policies_policy_type_idx" ON "ai_governance_policies" USING btree ("policy_type");--> statement-breakpoint
CREATE INDEX "prompt_template_name_idx" ON "ai_prompt_templates" USING btree ("template_name");--> statement-breakpoint
CREATE INDEX "prompt_version_idx" ON "ai_prompt_templates" USING btree ("version");--> statement-breakpoint
CREATE INDEX "prompt_status_idx" ON "ai_prompt_templates" USING btree ("status");--> statement-breakpoint
CREATE INDEX "prompt_hash_idx" ON "ai_prompt_templates" USING btree ("version_hash");--> statement-breakpoint
CREATE INDEX "prompt_var_template_idx" ON "ai_prompt_variables" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "ai_systems_org_profile_id_idx" ON "ai_systems" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ai_systems_org_status_idx" ON "ai_systems" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "ai_systems_status_idx" ON "ai_systems" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ai_systems_risk_category_idx" ON "ai_systems" USING btree ("risk_category");--> statement-breakpoint
CREATE INDEX "api_keys_org_profile_id_idx" ON "api_keys" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "api_keys_org_status_idx" ON "api_keys" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "api_keys_status_idx" ON "api_keys" USING btree ("status");--> statement-breakpoint
CREATE INDEX "api_keys_key_prefix_idx" ON "api_keys" USING btree ("key_prefix");--> statement-breakpoint
CREATE INDEX "api_usage_logs_api_key_id_idx" ON "api_usage_logs" USING btree ("api_key_id");--> statement-breakpoint
CREATE INDEX "api_usage_logs_endpoint_idx" ON "api_usage_logs" USING btree ("endpoint");--> statement-breakpoint
CREATE INDEX "api_usage_logs_created_at_idx" ON "api_usage_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "api_usage_logs_api_key_created_idx" ON "api_usage_logs" USING btree ("api_key_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_attestation_requests_org_id" ON "attestation_requests" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_attestation_requests_assigned_to" ON "attestation_requests" USING btree ("assigned_to_user_id");--> statement-breakpoint
CREATE INDEX "idx_attestation_requests_status" ON "attestation_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_attestation_requests_due_date" ON "attestation_requests" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "idx_attestation_requests_doc_type" ON "attestation_requests" USING btree ("document_type");--> statement-breakpoint
CREATE INDEX "idx_attestation_requests_document_id" ON "attestation_requests" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "idx_audit_mappings_framework" ON "audit_control_mappings" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "idx_audit_mappings_requirement" ON "audit_control_mappings" USING btree ("audit_requirement");--> statement-breakpoint
CREATE INDEX "audit_findings_org_profile_id_idx" ON "audit_findings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "audit_findings_org_status_idx" ON "audit_findings" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "audit_findings_status_idx" ON "audit_findings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "audit_findings_severity_idx" ON "audit_findings" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "audit_logs_org_profile_idx" ON "audit_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "audit_logs_resource_type_idx" ON "audit_logs" USING btree ("resource_type");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_org_created_idx" ON "audit_logs" USING btree ("org_profile_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_auditor_exports_package" ON "auditor_exports" USING btree ("package_id");--> statement-breakpoint
CREATE INDEX "idx_auditor_exports_status" ON "auditor_exports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "automation_audit_correlation_idx" ON "automation_audit_logs" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX "automation_audit_event_type_idx" ON "automation_audit_logs" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "automation_audit_workflow_idx" ON "automation_audit_logs" USING btree ("workflow_instance_id");--> statement-breakpoint
CREATE INDEX "automation_audit_created_at_idx" ON "automation_audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "automation_logs_org_profile_id_idx" ON "automation_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "automation_logs_org_executed_idx" ON "automation_logs" USING btree ("org_profile_id","executed_at");--> statement-breakpoint
CREATE INDEX "automation_logs_rule_id_idx" ON "automation_logs" USING btree ("rule_id");--> statement-breakpoint
CREATE INDEX "automation_logs_executed_at_idx" ON "automation_logs" USING btree ("executed_at");--> statement-breakpoint
CREATE INDEX "agent_runs_agent_type_idx" ON "autonomous_agent_runs" USING btree ("agent_type");--> statement-breakpoint
CREATE INDEX "agent_runs_org_profile_idx" ON "autonomous_agent_runs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "agent_runs_status_idx" ON "autonomous_agent_runs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "agent_runs_started_at_idx" ON "autonomous_agent_runs" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "autonomous_agents_org_profile_idx" ON "autonomous_agents" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "autonomous_agents_type_idx" ON "autonomous_agents" USING btree ("type");--> statement-breakpoint
CREATE INDEX "autonomous_agents_status_idx" ON "autonomous_agents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "backup_ver_org_idx" ON "backup_verifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "backup_ver_date_idx" ON "backup_verifications" USING btree ("verification_date");--> statement-breakpoint
CREATE INDEX "backup_ver_success_idx" ON "backup_verifications" USING btree ("success");--> statement-breakpoint
CREATE INDEX "bcdr_plan_org_idx" ON "bcdr_plans" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "bcdr_plan_next_test_idx" ON "bcdr_plans" USING btree ("next_test_date");--> statement-breakpoint
CREATE INDEX "bcdr_tests_org_profile_id_idx" ON "bcdr_tests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "bcdr_tests_org_status_idx" ON "bcdr_tests" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "bcdr_test_plan_idx" ON "bcdr_tests" USING btree ("plan_id");--> statement-breakpoint
CREATE INDEX "bcdr_test_date_idx" ON "bcdr_tests" USING btree ("test_date");--> statement-breakpoint
CREATE INDEX "bcdr_test_status_idx" ON "bcdr_tests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "benchmark_scores_org_profile_id_idx" ON "benchmark_scores" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "benchmark_scores_org_framework_idx" ON "benchmark_scores" USING btree ("org_profile_id","framework");--> statement-breakpoint
CREATE INDEX "benchmark_scores_framework_idx" ON "benchmark_scores" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "benchmark_scores_calculated_at_idx" ON "benchmark_scores" USING btree ("calculated_at");--> statement-breakpoint
CREATE INDEX "billing_accounts_org_profile_idx" ON "billing_accounts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "billing_accounts_status_idx" ON "billing_accounts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "billing_cycles_billing_account_idx" ON "billing_cycles" USING btree ("billing_account_id");--> statement-breakpoint
CREATE INDEX "billing_cycles_org_profile_idx" ON "billing_cycles" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "billing_cycles_period_idx" ON "billing_cycles" USING btree ("period_start","period_end");--> statement-breakpoint
CREATE INDEX "blockchain_compliance_content_feature_idx" ON "blockchain_compliance_content" USING btree ("feature_area");--> statement-breakpoint
CREATE INDEX "blockchain_compliance_content_type_idx" ON "blockchain_compliance_content" USING btree ("content_type");--> statement-breakpoint
CREATE INDEX "blockchain_compliance_content_status_idx" ON "blockchain_compliance_content" USING btree ("status");--> statement-breakpoint
CREATE INDEX "blockchain_compliance_content_org_idx" ON "blockchain_compliance_content" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "blockchain_customer_connections_org_profile_id_idx" ON "blockchain_customer_connections" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "blockchain_customer_connections_org_status_idx" ON "blockchain_customer_connections" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "blockchain_customer_connections_status_idx" ON "blockchain_customer_connections" USING btree ("status");--> statement-breakpoint
CREATE INDEX "blockchain_customer_connections_customer_type_idx" ON "blockchain_customer_connections" USING btree ("customer_type");--> statement-breakpoint
CREATE INDEX "blockchain_integrations_org_profile_id_idx" ON "blockchain_integrations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "blockchain_integrations_org_active_idx" ON "blockchain_integrations" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "blockchain_integrations_provider_idx" ON "blockchain_integrations" USING btree ("provider");--> statement-breakpoint
CREATE INDEX "blockchain_risk_events_org_profile_id_idx" ON "blockchain_risk_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "blockchain_risk_events_org_severity_idx" ON "blockchain_risk_events" USING btree ("org_profile_id","severity");--> statement-breakpoint
CREATE INDEX "blockchain_risk_events_acknowledged_idx" ON "blockchain_risk_events" USING btree ("acknowledged");--> statement-breakpoint
CREATE INDEX "blockchain_risk_events_event_type_idx" ON "blockchain_risk_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "breach_incidents_org_idx" ON "breach_incidents" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "breach_incidents_status_idx" ON "breach_incidents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "breach_incidents_discovery_date_idx" ON "breach_incidents" USING btree ("discovery_date");--> statement-breakpoint
CREATE INDEX "breach_incidents_status_discovery_idx" ON "breach_incidents" USING btree ("status","discovery_date");--> statement-breakpoint
CREATE INDEX "breach_incidents_org_status_idx" ON "breach_incidents" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "breach_incidents_org_severity_idx" ON "breach_incidents" USING btree ("org_profile_id","severity","discovery_date" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "breach_org_idx" ON "breach_notifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "breach_status_idx" ON "breach_notifications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "breach_incident_date_idx" ON "breach_notifications" USING btree ("incident_date");--> statement-breakpoint
CREATE INDEX "breach_gdpr_deadline_idx" ON "breach_notifications" USING btree ("gdpr_72_hour_deadline");--> statement-breakpoint
CREATE INDEX "byok_client_keys_org_idx" ON "byok_client_keys" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "byok_client_keys_status_idx" ON "byok_client_keys" USING btree ("status");--> statement-breakpoint
CREATE INDEX "byok_client_keys_arn_idx" ON "byok_client_keys" USING btree ("key_arn");--> statement-breakpoint
CREATE INDEX "byok_handshake_events_key_idx" ON "byok_handshake_events" USING btree ("key_id");--> statement-breakpoint
CREATE INDEX "byok_handshake_events_type_idx" ON "byok_handshake_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "byok_handshake_events_date_idx" ON "byok_handshake_events" USING btree ("performed_at");--> statement-breakpoint
CREATE INDEX "cab_org_idx" ON "cab_meetings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cab_meeting_date_idx" ON "cab_meetings" USING btree ("meeting_date");--> statement-breakpoint
CREATE INDEX "calculation_linkbase_rules_code_idx" ON "calculation_linkbase_rules" USING btree ("rule_code");--> statement-breakpoint
CREATE INDEX "carf_reportable_users_report_idx" ON "carf_reportable_users" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "carf_reportable_users_user_idx" ON "carf_reportable_users" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "carf_reportable_users_country_idx" ON "carf_reportable_users" USING btree ("residence_country");--> statement-breakpoint
CREATE INDEX "carf_reportable_users_status_idx" ON "carf_reportable_users" USING btree ("tax_status");--> statement-breakpoint
CREATE INDEX "carf_reports_organization_idx" ON "carf_reports" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "carf_reports_jurisdiction_idx" ON "carf_reports" USING btree ("jurisdiction");--> statement-breakpoint
CREATE INDEX "carf_reports_status_idx" ON "carf_reports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "carf_reports_period_idx" ON "carf_reports" USING btree ("reporting_period");--> statement-breakpoint
CREATE INDEX "carf_tax_obligations_report_idx" ON "carf_tax_obligations" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "carf_tax_obligations_status_idx" ON "carf_tax_obligations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "carf_tax_obligations_due_date_idx" ON "carf_tax_obligations" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "carf_transactions_report_idx" ON "carf_transactions" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "carf_transactions_type_idx" ON "carf_transactions" USING btree ("transaction_type");--> statement-breakpoint
CREATE INDEX "carf_transactions_asset_idx" ON "carf_transactions" USING btree ("asset_type");--> statement-breakpoint
CREATE INDEX "carf_transactions_timestamp_idx" ON "carf_transactions" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "certifications_org_profile_id_idx" ON "certifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "certifications_org_status_idx" ON "certifications" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "certifications_status_idx" ON "certifications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "certifications_expiry_date_idx" ON "certifications" USING btree ("expiry_date");--> statement-breakpoint
CREATE INDEX "idx_chain_connectors_org" ON "chain_connectors" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_chain_connectors_network" ON "chain_connectors" USING btree ("network");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_org_profile_id" ON "chain_evidence" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_network" ON "chain_evidence" USING btree ("network");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_type" ON "chain_evidence" USING btree ("evidence_type");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_address" ON "chain_evidence" USING btree ("subject_address");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_tx_hash" ON "chain_evidence" USING btree ("tx_hash");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_block_number" ON "chain_evidence" USING btree ("block_number");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_captured_at" ON "chain_evidence" USING btree ("captured_at");--> statement-breakpoint
CREATE INDEX "idx_chain_evidence_data_hash" ON "chain_evidence" USING btree ("data_hash");--> statement-breakpoint
CREATE INDEX "cr_org_idx" ON "change_requests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cr_status_idx" ON "change_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "cr_type_idx" ON "change_requests" USING btree ("change_type");--> statement-breakpoint
CREATE INDEX "cr_priority_idx" ON "change_requests" USING btree ("priority");--> statement-breakpoint
CREATE INDEX "cr_planned_date_idx" ON "change_requests" USING btree ("planned_start_date");--> statement-breakpoint
CREATE INDEX "churn_risk_org_idx" ON "churn_risk_scores" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "client_invitations_org_profile_idx" ON "client_invitations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "client_invitations_email_idx" ON "client_invitations" USING btree ("email");--> statement-breakpoint
CREATE INDEX "client_invitations_token_idx" ON "client_invitations" USING btree ("token");--> statement-breakpoint
CREATE INDEX "client_invitations_status_idx" ON "client_invitations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "cms_banner_configurations_org_profile_id_idx" ON "cms_banner_configurations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cms_banner_configurations_org_active_idx" ON "cms_banner_configurations" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "cms_banner_configurations_is_active_idx" ON "cms_banner_configurations" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "cms_consent_policies_org_profile_id_idx" ON "cms_consent_policies" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cms_consent_policies_org_active_idx" ON "cms_consent_policies" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "cms_consent_policies_is_active_idx" ON "cms_consent_policies" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "cms_consent_records_org_profile_id_idx" ON "cms_consent_records" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cms_consent_records_org_status_idx" ON "cms_consent_records" USING btree ("org_profile_id","consent_status");--> statement-breakpoint
CREATE INDEX "cms_consent_records_visitor_id_idx" ON "cms_consent_records" USING btree ("visitor_id");--> statement-breakpoint
CREATE INDEX "cms_consent_records_granted_at_idx" ON "cms_consent_records" USING btree ("granted_at");--> statement-breakpoint
CREATE INDEX "cms_cookie_categories_org_profile_id_idx" ON "cms_cookie_categories" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cms_cookie_categories_org_required_idx" ON "cms_cookie_categories" USING btree ("org_profile_id","is_required");--> statement-breakpoint
CREATE INDEX "cms_cookie_categories_is_required_idx" ON "cms_cookie_categories" USING btree ("is_required");--> statement-breakpoint
CREATE INDEX "idx_coc_sections_coc_id" ON "coc_sections" USING btree ("coc_id");--> statement-breakpoint
CREATE INDEX "idx_coc_sections_order" ON "coc_sections" USING btree ("coc_id","order_index");--> statement-breakpoint
CREATE INDEX "idx_coc_signatories_coc_id" ON "coc_signatories" USING btree ("coc_id");--> statement-breakpoint
CREATE INDEX "idx_coc_signatories_org_id" ON "coc_signatories" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_coc_signatories_status" ON "coc_signatories" USING btree ("compliance_status");--> statement-breakpoint
CREATE INDEX "idx_coc_drafts_status" ON "code_of_conduct_drafts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_coc_drafts_created_at" ON "code_of_conduct_drafts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "compliance_artifacts_org_profile_id_idx" ON "compliance_artifacts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "compliance_artifacts_org_status_idx" ON "compliance_artifacts" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "compliance_artifacts_obligation_id_idx" ON "compliance_artifacts" USING btree ("obligation_id");--> statement-breakpoint
CREATE INDEX "compliance_artifacts_status_idx" ON "compliance_artifacts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "compliance_attestations_executive_idx" ON "compliance_attestations" USING btree ("executive_id");--> statement-breakpoint
CREATE INDEX "compliance_attestations_type_idx" ON "compliance_attestations" USING btree ("attestation_type");--> statement-breakpoint
CREATE INDEX "compliance_attestations_period_idx" ON "compliance_attestations" USING btree ("period");--> statement-breakpoint
CREATE INDEX "idx_benchmarks_framework" ON "compliance_benchmarks" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "idx_benchmarks_segment" ON "compliance_benchmarks" USING btree ("industry_segment");--> statement-breakpoint
CREATE INDEX "idx_benchmarks_period" ON "compliance_benchmarks" USING btree ("period");--> statement-breakpoint
CREATE INDEX "idx_compliance_calendar_org_id" ON "compliance_calendar" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_compliance_calendar_due_date" ON "compliance_calendar" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "idx_compliance_calendar_status" ON "compliance_calendar" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_compliance_calendar_assigned_to" ON "compliance_calendar" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "compliance_checklist_items_content_idx" ON "compliance_checklist_items" USING btree ("content_id");--> statement-breakpoint
CREATE INDEX "compliance_checklist_items_category_idx" ON "compliance_checklist_items" USING btree ("category");--> statement-breakpoint
CREATE INDEX "compliance_checklist_items_order_idx" ON "compliance_checklist_items" USING btree ("item_order");--> statement-breakpoint
CREATE INDEX "compliance_controls_framework_idx" ON "compliance_controls" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "compliance_controls_category_idx" ON "compliance_controls" USING btree ("category");--> statement-breakpoint
CREATE INDEX "compliance_controls_domain_idx" ON "compliance_controls" USING btree ("domain");--> statement-breakpoint
CREATE INDEX "compliance_controls_status_idx" ON "compliance_controls" USING btree ("implementation_status");--> statement-breakpoint
CREATE INDEX "compliance_controls_framework_status_idx" ON "compliance_controls" USING btree ("framework","implementation_status");--> statement-breakpoint
CREATE INDEX "compliance_events_org_profile_id_idx" ON "compliance_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "compliance_events_org_status_idx" ON "compliance_events" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "compliance_events_start_date_idx" ON "compliance_events" USING btree ("start_date");--> statement-breakpoint
CREATE INDEX "compliance_events_event_type_idx" ON "compliance_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "compliance_health_snapshots_org_profile_id_idx" ON "compliance_health_snapshots" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "compliance_health_snapshots_org_snapshot_idx" ON "compliance_health_snapshots" USING btree ("org_profile_id","snapshot_date");--> statement-breakpoint
CREATE INDEX "compliance_health_snapshots_snapshot_date_idx" ON "compliance_health_snapshots" USING btree ("snapshot_date");--> statement-breakpoint
CREATE INDEX "compliance_score_history_org_idx" ON "compliance_score_history" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "compliance_score_history_framework_idx" ON "compliance_score_history" USING btree ("framework_id");--> statement-breakpoint
CREATE INDEX "compliance_score_history_recorded_idx" ON "compliance_score_history" USING btree ("recorded_at");--> statement-breakpoint
CREATE INDEX "compliance_scores_org_profile_id_idx" ON "compliance_scores" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "compliance_scores_org_framework_idx" ON "compliance_scores" USING btree ("org_profile_id","framework");--> statement-breakpoint
CREATE INDEX "compliance_scores_framework_idx" ON "compliance_scores" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "compliance_scores_calculated_at_idx" ON "compliance_scores" USING btree ("calculated_at");--> statement-breakpoint
CREATE INDEX "compliance_workbook_progress_user_idx" ON "compliance_workbook_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "compliance_workbook_progress_org_idx" ON "compliance_workbook_progress" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "compliance_workbook_progress_content_idx" ON "compliance_workbook_progress" USING btree ("content_id");--> statement-breakpoint
CREATE INDEX "idx_comprehensive_programs_org_id" ON "comprehensive_programs" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_comprehensive_programs_status" ON "comprehensive_programs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_comprehensive_programs_owner_id" ON "comprehensive_programs" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "connector_job_connector_idx" ON "connector_jobs" USING btree ("connector_id");--> statement-breakpoint
CREATE INDEX "connector_job_org_idx" ON "connector_jobs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "connector_job_next_run_idx" ON "connector_jobs" USING btree ("next_run_at");--> statement-breakpoint
CREATE INDEX "consent_activity_log_org_profile_idx" ON "consent_activity_log" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "consent_activity_log_timestamp_idx" ON "consent_activity_log" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "consent_integrations_org_profile_idx" ON "consent_integrations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "consent_integrations_status_idx" ON "consent_integrations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "consent_preferences_org_profile_id_idx" ON "consent_preferences" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "consent_preferences_org_subject_idx" ON "consent_preferences" USING btree ("org_profile_id","data_subject_id");--> statement-breakpoint
CREATE INDEX "consent_preferences_data_subject_id_idx" ON "consent_preferences" USING btree ("data_subject_id");--> statement-breakpoint
CREATE INDEX "consent_preferences_email_idx" ON "consent_preferences" USING btree ("email");--> statement-breakpoint
CREATE INDEX "consent_records_org_profile_id_idx" ON "consent_records" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "consent_records_org_status_idx" ON "consent_records" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_consent_records_unique" ON "consent_records" USING btree ("data_subject_id","purpose","version","status");--> statement-breakpoint
CREATE INDEX "consent_records_status_idx" ON "consent_records" USING btree ("status");--> statement-breakpoint
CREATE INDEX "consent_records_expires_at_idx" ON "consent_records" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "consent_records_status_expiry_idx" ON "consent_records" USING btree ("status","expires_at");--> statement-breakpoint
CREATE INDEX "control_evidence_org_profile_id_idx" ON "control_evidence" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "control_evidence_org_control_idx" ON "control_evidence" USING btree ("org_profile_id","control_id");--> statement-breakpoint
CREATE INDEX "control_evidence_control_id_idx" ON "control_evidence" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "idx_control_recs_org" ON "control_recommendations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_control_recs_source" ON "control_recommendations" USING btree ("source_type","source_id");--> statement-breakpoint
CREATE INDEX "idx_control_recs_accepted" ON "control_recommendations" USING btree ("is_accepted");--> statement-breakpoint
CREATE INDEX "cookie_scanners_org_profile_idx" ON "cookie_scanners" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cookie_scanners_status_idx" ON "cookie_scanners" USING btree ("status");--> statement-breakpoint
CREATE INDEX "cookie_scans_org_profile_idx" ON "cookie_scans" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cookie_scans_domain_idx" ON "cookie_scans" USING btree ("domain");--> statement-breakpoint
CREATE INDEX "cross_portal_notifications_audience_idx" ON "cross_portal_notifications" USING btree ("audience");--> statement-breakpoint
CREATE INDEX "cross_portal_notifications_user_idx" ON "cross_portal_notifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "cross_portal_notifications_org_idx" ON "cross_portal_notifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "cross_portal_notifications_unread_idx" ON "cross_portal_notifications" USING btree ("read_at");--> statement-breakpoint
CREATE INDEX "customer_activity_events_org_profile_id_idx" ON "customer_activity_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "customer_activity_events_org_category_idx" ON "customer_activity_events" USING btree ("org_profile_id","event_category");--> statement-breakpoint
CREATE INDEX "customer_activity_events_event_type_idx" ON "customer_activity_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "customer_activity_events_created_at_idx" ON "customer_activity_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "customer_alerts_org_idx" ON "customer_alerts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "customer_alerts_status_idx" ON "customer_alerts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "customer_health_scores_org_profile_idx" ON "customer_health_scores" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "policy_deploy_template_doc_idx" ON "customer_policy_deployments" USING btree ("template_document_id");--> statement-breakpoint
CREATE INDEX "policy_deploy_org_profile_idx" ON "customer_policy_deployments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "policy_deploy_status_idx" ON "customer_policy_deployments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dao_gov_session_status_idx" ON "dao_governance_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dao_gov_session_chain_idx" ON "dao_governance_sessions" USING btree ("chain");--> statement-breakpoint
CREATE INDEX "dao_gov_session_created_idx" ON "dao_governance_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "dashboard_exports_org_profile_id_idx" ON "dashboard_exports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dashboard_exports_org_status_idx" ON "dashboard_exports" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "dashboard_exports_status_idx" ON "dashboard_exports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dashboard_exports_created_at_idx" ON "dashboard_exports" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "dashboard_metrics_org_profile_id_idx" ON "dashboard_metrics" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dashboard_metrics_org_type_idx" ON "dashboard_metrics" USING btree ("org_profile_id","metric_type");--> statement-breakpoint
CREATE INDEX "dashboard_metrics_metric_type_idx" ON "dashboard_metrics" USING btree ("metric_type");--> statement-breakpoint
CREATE INDEX "dashboard_metrics_calculated_at_idx" ON "dashboard_metrics" USING btree ("calculated_at");--> statement-breakpoint
CREATE INDEX "data_discovery_findings_org_profile_id_idx" ON "data_discovery_findings" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "data_discovery_findings_org_severity_idx" ON "data_discovery_findings" USING btree ("org_profile_id","severity");--> statement-breakpoint
CREATE INDEX "data_discovery_findings_scan_id_idx" ON "data_discovery_findings" USING btree ("scan_id");--> statement-breakpoint
CREATE INDEX "data_discovery_findings_severity_idx" ON "data_discovery_findings" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "data_discovery_findings_remediation_status_idx" ON "data_discovery_findings" USING btree ("remediation_status");--> statement-breakpoint
CREATE INDEX "data_discovery_scans_org_profile_id_idx" ON "data_discovery_scans" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "data_discovery_scans_org_status_idx" ON "data_discovery_scans" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "data_discovery_scans_status_idx" ON "data_discovery_scans" USING btree ("status");--> statement-breakpoint
CREATE INDEX "data_discovery_scans_data_source_id_idx" ON "data_discovery_scans" USING btree ("data_source_id");--> statement-breakpoint
CREATE INDEX "dpa_org_profile_id_idx" ON "data_processing_agreements" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dpa_org_status_idx" ON "data_processing_agreements" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "dpa_status_idx" ON "data_processing_agreements" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dpa_expiry_date_idx" ON "data_processing_agreements" USING btree ("expiry_date");--> statement-breakpoint
CREATE INDEX "dpa_status_expiry_idx" ON "data_processing_agreements" USING btree ("status","expiry_date");--> statement-breakpoint
CREATE INDEX "data_protection_impact_assessments_org_profile_id_idx" ON "data_protection_impact_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "data_protection_impact_assessments_org_status_idx" ON "data_protection_impact_assessments" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "data_protection_impact_assessments_status_idx" ON "data_protection_impact_assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "data_protection_impact_assessments_created_at_idx" ON "data_protection_impact_assessments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "data_sources_org_profile_id_idx" ON "data_sources" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "data_sources_org_active_idx" ON "data_sources" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "data_sources_is_active_idx" ON "data_sources" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "data_sources_source_type_idx" ON "data_sources" USING btree ("source_type");--> statement-breakpoint
CREATE INDEX "idx_dataset_tracking_dataset_id" ON "dataset_tracking" USING btree ("dataset_id");--> statement-breakpoint
CREATE INDEX "idx_dataset_tracking_owner_email" ON "dataset_tracking" USING btree ("owner_email");--> statement-breakpoint
CREATE INDEX "idx_dataset_tracking_org_profile_id" ON "dataset_tracking" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_dataset_tracking_expiration_date" ON "dataset_tracking" USING btree ("expiration_date");--> statement-breakpoint
CREATE INDEX "idx_dataset_tracking_status" ON "dataset_tracking" USING btree ("status");--> statement-breakpoint
CREATE INDEX "destruction_certificates_org_profile_id_idx" ON "destruction_certificates" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "destruction_certificates_org_transaction_idx" ON "destruction_certificates" USING btree ("org_profile_id","transaction_id");--> statement-breakpoint
CREATE INDEX "idx_digital_signatures_org_id" ON "digital_signatures" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_digital_signatures_user_id" ON "digital_signatures" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_digital_signatures_signed_at" ON "digital_signatures" USING btree ("signed_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_user_recommendation_unique" ON "dismissed_recommendations" USING btree ("user_id","recommendation_id");--> statement-breakpoint
CREATE INDEX "idx_dismissed_recommendations_user_org" ON "dismissed_recommendations" USING btree ("user_id","organization_id");--> statement-breakpoint
CREATE INDEX "idx_dismissed_recommendations_org" ON "dismissed_recommendations" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "idx_dismissed_recommendations_dismissed_at" ON "dismissed_recommendations" USING btree ("dismissed_at");--> statement-breakpoint
CREATE INDEX "idx_document_acceptances_user_id" ON "document_acceptances" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_document_acceptances_organization_id" ON "document_acceptances" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "idx_document_acceptances_document_version_id" ON "document_acceptances" USING btree ("document_version_id");--> statement-breakpoint
CREATE INDEX "idx_document_acceptances_document_id" ON "document_acceptances" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "idx_document_acceptances_acceptance_date" ON "document_acceptances" USING btree ("acceptance_date");--> statement-breakpoint
CREATE INDEX "idx_document_acceptances_user_document" ON "document_acceptances" USING btree ("user_id","document_id");--> statement-breakpoint
CREATE INDEX "idx_document_change_logs_document_id" ON "document_change_logs" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "idx_document_change_logs_change_date" ON "document_change_logs" USING btree ("change_date");--> statement-breakpoint
CREATE INDEX "idx_document_change_logs_version" ON "document_change_logs" USING btree ("from_version","to_version");--> statement-breakpoint
CREATE INDEX "idx_document_versions_document_id" ON "document_versions" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "idx_document_versions_version" ON "document_versions" USING btree ("version");--> statement-breakpoint
CREATE INDEX "idx_document_versions_status" ON "document_versions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_document_versions_effective_date" ON "document_versions" USING btree ("effective_date");--> statement-breakpoint
CREATE INDEX "idx_document_versions_document_version" ON "document_versions" USING btree ("document_id","version");--> statement-breakpoint
CREATE INDEX "dora_session_entity_type_idx" ON "dora_resilience_sessions" USING btree ("entity_type");--> statement-breakpoint
CREATE INDEX "dora_session_status_idx" ON "dora_resilience_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dora_session_created_idx" ON "dora_resilience_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_dpa_engagements_coc_id" ON "dpa_engagements" USING btree ("coc_id");--> statement-breakpoint
CREATE INDEX "idx_dpa_engagements_status" ON "dpa_engagements" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_dpa_engagements_country" ON "dpa_engagements" USING btree ("dpa_country");--> statement-breakpoint
CREATE INDEX "idx_dpa_engagements_priority" ON "dpa_engagements" USING btree ("priority");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_dpa_engagements_unique" ON "dpa_engagements" USING btree ("coc_id","dpa_name");--> statement-breakpoint
CREATE INDEX "dsar_requests_org_profile_id_idx" ON "dsar_requests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "dsar_requests_status_idx" ON "dsar_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "dsar_requests_type_idx" ON "dsar_requests" USING btree ("type");--> statement-breakpoint
CREATE INDEX "dsar_requests_created_at_idx" ON "dsar_requests" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "dsar_requests_status_created_idx" ON "dsar_requests" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "dsar_requests_sla_status_idx" ON "dsar_requests" USING btree ("sla_status");--> statement-breakpoint
CREATE INDEX "dsar_requests_org_status_idx" ON "dsar_requests" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "dsar_response_templates_org_idx" ON "dsar_response_templates" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ecosystem_sync_runs_status_idx" ON "ecosystem_sync_runs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ecosystem_sync_runs_started_at_idx" ON "ecosystem_sync_runs" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "enterprise_controls_org_profile_id_idx" ON "enterprise_controls" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "enterprise_controls_org_status_idx" ON "enterprise_controls" USING btree ("org_profile_id","implementation_status");--> statement-breakpoint
CREATE INDEX "enterprise_controls_implementation_status_idx" ON "enterprise_controls" USING btree ("implementation_status");--> statement-breakpoint
CREATE INDEX "enterprise_controls_control_category_idx" ON "enterprise_controls" USING btree ("control_category");--> statement-breakpoint
CREATE INDEX "escalation_assignments_escalation_idx" ON "escalation_assignments" USING btree ("escalation_id");--> statement-breakpoint
CREATE INDEX "escalation_assignments_queue_idx" ON "escalation_assignments" USING btree ("assigned_queue");--> statement-breakpoint
CREATE INDEX "escalation_assignments_assigned_to_idx" ON "escalation_assignments" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "escalation_assignments_sla_idx" ON "escalation_assignments" USING btree ("sla_deadline");--> statement-breakpoint
CREATE INDEX "esign_audit_log_request_id_idx" ON "esign_audit_log" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "esign_audit_log_timestamp_idx" ON "esign_audit_log" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "esign_requests_org_profile_idx" ON "esign_requests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "esign_requests_status_idx" ON "esign_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "esign_requests_created_at_idx" ON "esign_requests" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "esign_signatories_request_id_idx" ON "esign_signatories" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "esign_signatories_email_idx" ON "esign_signatories" USING btree ("email");--> statement-breakpoint
CREATE INDEX "esign_signatories_access_token_idx" ON "esign_signatories" USING btree ("access_token");--> statement-breakpoint
CREATE INDEX "esma_taxonomy_mappings_org_idx" ON "esma_taxonomy_mappings" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "esma_taxonomy_mappings_tag_idx" ON "esma_taxonomy_mappings" USING btree ("esma_taxonomy_tag");--> statement-breakpoint
CREATE INDEX "esma_taxonomy_mappings_field_idx" ON "esma_taxonomy_mappings" USING btree ("internal_field_path");--> statement-breakpoint
CREATE INDEX "evidence_job_org_idx" ON "evidence_collection_jobs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "evidence_job_next_run_idx" ON "evidence_collection_jobs" USING btree ("next_run_at");--> statement-breakpoint
CREATE INDEX "evidence_job_status_idx" ON "evidence_collection_jobs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "evidence_items_org_profile_id_idx" ON "evidence_items" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "evidence_items_org_status_idx" ON "evidence_items" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "evidence_items_status_idx" ON "evidence_items" USING btree ("status");--> statement-breakpoint
CREATE INDEX "evidence_items_document_type_idx" ON "evidence_items" USING btree ("document_type");--> statement-breakpoint
CREATE INDEX "idx_evidence_library_org_id" ON "evidence_library" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_evidence_library_owner_id" ON "evidence_library" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "idx_evidence_library_status" ON "evidence_library" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_evidence_library_expiration" ON "evidence_library" USING btree ("expiration_date");--> statement-breakpoint
CREATE INDEX "idx_evidence_packages_org" ON "evidence_packages" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_evidence_packages_framework" ON "evidence_packages" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "idx_evidence_packages_status" ON "evidence_packages" USING btree ("status");--> statement-breakpoint
CREATE INDEX "evidence_requirements_org_profile_id_idx" ON "evidence_requirements" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "evidence_requirements_org_status_idx" ON "evidence_requirements" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "evidence_requirements_status_idx" ON "evidence_requirements" USING btree ("status");--> statement-breakpoint
CREATE INDEX "evidence_requirements_next_due_date_idx" ON "evidence_requirements" USING btree ("next_due_date");--> statement-breakpoint
CREATE INDEX "exec_compliance_obligations_profile_idx" ON "executive_compliance_obligations" USING btree ("profile_id");--> statement-breakpoint
CREATE INDEX "exec_compliance_obligations_type_idx" ON "executive_compliance_obligations" USING btree ("obligation_type");--> statement-breakpoint
CREATE INDEX "exec_compliance_obligations_status_idx" ON "executive_compliance_obligations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "exec_compliance_obligations_due_idx" ON "executive_compliance_obligations" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "exec_liability_events_profile_idx" ON "executive_liability_events" USING btree ("profile_id");--> statement-breakpoint
CREATE INDEX "exec_liability_events_type_idx" ON "executive_liability_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "exec_liability_events_severity_idx" ON "executive_liability_events" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "exec_liability_profiles_org_idx" ON "executive_liability_profiles" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "exec_liability_profiles_exec_idx" ON "executive_liability_profiles" USING btree ("executive_id");--> statement-breakpoint
CREATE INDEX "exec_liability_profiles_role_idx" ON "executive_liability_profiles" USING btree ("role");--> statement-breakpoint
CREATE INDEX "executive_obligations_executive_idx" ON "executive_obligations" USING btree ("executive_id");--> statement-breakpoint
CREATE INDEX "executive_obligations_status_idx" ON "executive_obligations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "executive_obligations_due_date_idx" ON "executive_obligations" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "executive_profiles_organization_idx" ON "executive_profiles" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "executive_profiles_user_idx" ON "executive_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "executive_profiles_risk_level_idx" ON "executive_profiles" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "feature_usage_org_idx" ON "feature_usage_summary" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "feature_usage_feature_idx" ON "feature_usage_summary" USING btree ("feature_name");--> statement-breakpoint
CREATE INDEX "file_encryption_key_rotations_status_idx" ON "file_encryption_key_rotations" USING btree ("rotation_status");--> statement-breakpoint
CREATE INDEX "file_encryption_key_rotations_started_at_idx" ON "file_encryption_key_rotations" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "file_encryption_key_rotations_key_version_idx" ON "file_encryption_key_rotations" USING btree ("key_version");--> statement-breakpoint
CREATE INDEX "file_uploads_org_profile_id_idx" ON "file_uploads" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "file_uploads_status_idx" ON "file_uploads" USING btree ("status");--> statement-breakpoint
CREATE INDEX "file_uploads_category_idx" ON "file_uploads" USING btree ("category");--> statement-breakpoint
CREATE INDEX "file_uploads_key_version_idx" ON "file_uploads" USING btree ("key_version");--> statement-breakpoint
CREATE INDEX "file_uploads_last_rotated_at_idx" ON "file_uploads" USING btree ("last_rotated_at");--> statement-breakpoint
CREATE INDEX "first30_org_idx" ON "first_30_days_playbook_tasks" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "framework_assess_org_idx" ON "framework_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "framework_assess_framework_idx" ON "framework_assessments" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "framework_assess_date_idx" ON "framework_assessments" USING btree ("assessment_date");--> statement-breakpoint
CREATE INDEX "idx_framework_updates_framework" ON "framework_updates" USING btree ("framework");--> statement-breakpoint
CREATE INDEX "idx_framework_updates_status" ON "framework_updates" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_framework_updates_release" ON "framework_updates" USING btree ("release_date");--> statement-breakpoint
CREATE INDEX "geo_consent_rules_org_profile_idx" ON "geo_consent_rules" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "geo_consent_rules_region_code_idx" ON "geo_consent_rules" USING btree ("region_code");--> statement-breakpoint
CREATE INDEX "geo_consent_rules_is_active_idx" ON "geo_consent_rules" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "ict_controls_org_profile_id_idx" ON "ict_controls" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ict_controls_org_status_idx" ON "ict_controls" USING btree ("org_profile_id","implementation_status");--> statement-breakpoint
CREATE INDEX "ict_controls_implementation_status_idx" ON "ict_controls" USING btree ("implementation_status");--> statement-breakpoint
CREATE INDEX "incident_evidence_incident_idx" ON "incident_evidence" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_executive_impacts_incident_idx" ON "incident_executive_impacts" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_jurisdictions_incident_idx" ON "incident_jurisdictions" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_liaison_engagements_incident_idx" ON "incident_liaison_engagements" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_timeline_incident_idx" ON "incident_timeline" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_timeline_timestamp_idx" ON "incident_timeline" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "incident_workflow_links_incident_idx" ON "incident_workflow_links" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incidents_org_profile_id_idx" ON "incidents" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "incidents_org_status_idx" ON "incidents" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "incidents_severity_idx" ON "incidents" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "insurance_org_idx" ON "insurance_policies" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "insurance_expiration_idx" ON "insurance_policies" USING btree ("expiration_date");--> statement-breakpoint
CREATE INDEX "invoice_line_items_invoice_idx" ON "invoice_line_items" USING btree ("invoice_id");--> statement-breakpoint
CREATE INDEX "invoice_reminders_invoice_idx" ON "invoice_reminders" USING btree ("invoice_id");--> statement-breakpoint
CREATE INDEX "invoice_reminders_scheduled_for_idx" ON "invoice_reminders" USING btree ("scheduled_for");--> statement-breakpoint
CREATE INDEX "invoices_billing_account_idx" ON "invoices" USING btree ("billing_account_id");--> statement-breakpoint
CREATE INDEX "invoices_org_profile_idx" ON "invoices" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "invoices_status_idx" ON "invoices" USING btree ("status");--> statement-breakpoint
CREATE INDEX "invoices_due_date_idx" ON "invoices" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "invoices_invoice_number_idx" ON "invoices" USING btree ("invoice_number");--> statement-breakpoint
CREATE INDEX "ixbrl_validation_results_white_paper_idx" ON "ixbrl_validation_results" USING btree ("white_paper_id");--> statement-breakpoint
CREATE INDEX "ixbrl_validation_results_status_idx" ON "ixbrl_validation_results" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ixbrl_validation_runs_white_paper_idx" ON "ixbrl_validation_runs" USING btree ("white_paper_id");--> statement-breakpoint
CREATE INDEX "ixbrl_validation_runs_status_idx" ON "ixbrl_validation_runs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ixbrl_white_papers_organization_idx" ON "ixbrl_white_papers" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "ixbrl_white_papers_status_idx" ON "ixbrl_white_papers" USING btree ("status");--> statement-breakpoint
CREATE INDEX "journey_progress_org_profile_idx" ON "journey_progress" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "journey_progress_template_idx" ON "journey_progress" USING btree ("journey_template_id");--> statement-breakpoint
CREATE INDEX "journey_step_journey_progress_idx" ON "journey_step_completions" USING btree ("journey_progress_id");--> statement-breakpoint
CREATE INDEX "journey_step_org_profile_idx" ON "journey_step_completions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "journey_step_step_id_idx" ON "journey_step_completions" USING btree ("step_id");--> statement-breakpoint
CREATE INDEX "legal_basis_justifications_org_profile_id_idx" ON "legal_basis_justifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "legal_basis_justifications_org_status_idx" ON "legal_basis_justifications" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "legal_basis_justifications_status_idx" ON "legal_basis_justifications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "legal_basis_justifications_primary_legal_basis_idx" ON "legal_basis_justifications" USING btree ("primary_legal_basis");--> statement-breakpoint
CREATE INDEX "legitimate_interest_assessments_org_profile_id_idx" ON "legitimate_interest_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "legitimate_interest_assessments_org_status_idx" ON "legitimate_interest_assessments" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "legitimate_interest_assessments_status_idx" ON "legitimate_interest_assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "legitimate_interest_assessments_assessment_number_idx" ON "legitimate_interest_assessments" USING btree ("assessment_number");--> statement-breakpoint
CREATE INDEX "liability_incidents_executive_idx" ON "liability_incidents" USING btree ("executive_id");--> statement-breakpoint
CREATE INDEX "liability_incidents_status_idx" ON "liability_incidents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "liability_incidents_severity_idx" ON "liability_incidents" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "lifecycle_checkpoints_org_profile_id_idx" ON "lifecycle_checkpoints" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "lifecycle_checkpoints_org_stage_idx" ON "lifecycle_checkpoints" USING btree ("org_profile_id","stage");--> statement-breakpoint
CREATE INDEX "lifecycle_checkpoints_stage_idx" ON "lifecycle_checkpoints" USING btree ("stage");--> statement-breakpoint
CREATE INDEX "lifecycle_state_transitions_org_idx" ON "lifecycle_state_transitions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "lifecycle_state_transitions_at_idx" ON "lifecycle_state_transitions" USING btree ("transitioned_at");--> statement-breakpoint
CREATE INDEX "lifecycle_tasks_org_profile_id_idx" ON "lifecycle_tasks" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "lifecycle_tasks_org_status_idx" ON "lifecycle_tasks" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "lifecycle_tasks_status_idx" ON "lifecycle_tasks" USING btree ("status");--> statement-breakpoint
CREATE INDEX "lifecycle_tasks_due_date_idx" ON "lifecycle_tasks" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "maturity_assessments_org_idx" ON "maturity_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "maturity_assessments_status_idx" ON "maturity_assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "maturity_assessments_date_idx" ON "maturity_assessments" USING btree ("assessment_date");--> statement-breakpoint
CREATE INDEX "maturity_assessments_level_idx" ON "maturity_assessments" USING btree ("overall_level");--> statement-breakpoint
CREATE INDEX "maturity_assessments_status_date_idx" ON "maturity_assessments" USING btree ("status","assessment_date");--> statement-breakpoint
CREATE INDEX "maturity_assessments_org_status_idx" ON "maturity_assessments" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "mica_session_entity_type_idx" ON "mica_assessment_sessions" USING btree ("entity_type");--> statement-breakpoint
CREATE INDEX "mica_session_status_idx" ON "mica_assessment_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "mica_session_created_idx" ON "mica_assessment_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "mica_session_org_profile_idx" ON "mica_assessment_sessions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "mica_dora_incidents_org_idx" ON "mica_dora_incidents" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "mica_dora_incidents_phase_idx" ON "mica_dora_incidents" USING btree ("current_phase");--> statement-breakpoint
CREATE INDEX "mica_dora_incidents_classification_idx" ON "mica_dora_incidents" USING btree ("dora_classification");--> statement-breakpoint
CREATE INDEX "mica_dora_incidents_detected_idx" ON "mica_dora_incidents" USING btree ("detected_at");--> statement-breakpoint
CREATE INDEX "mica_obligations_org_profile_id_idx" ON "mica_obligations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "mica_obligations_org_status_idx" ON "mica_obligations" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "mica_obligations_status_idx" ON "mica_obligations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "mica_obligations_due_date_idx" ON "mica_obligations" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "module_vendors_org_profile_id_idx" ON "module_vendors" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "module_vendors_org_status_idx" ON "module_vendors" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "module_vendors_status_idx" ON "module_vendors" USING btree ("status");--> statement-breakpoint
CREATE INDEX "module_vendors_risk_level_idx" ON "module_vendors" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "idx_monitored_addresses_org_id" ON "monitored_addresses" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_monitored_addresses_address" ON "monitored_addresses" USING btree ("address");--> statement-breakpoint
CREATE INDEX "idx_monitored_addresses_network" ON "monitored_addresses" USING btree ("network");--> statement-breakpoint
CREATE INDEX "idx_monitored_addresses_is_active" ON "monitored_addresses" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "idx_monitoring_body_candidates_coc_id" ON "monitoring_body_candidates" USING btree ("coc_id");--> statement-breakpoint
CREATE INDEX "idx_monitoring_body_candidates_status" ON "monitoring_body_candidates" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_monitoring_body_candidates_country" ON "monitoring_body_candidates" USING btree ("country");--> statement-breakpoint
CREATE INDEX "nca_notifications_org_profile_id_idx" ON "nca_notifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "nca_notifications_org_status_idx" ON "nca_notifications" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "nca_notifications_incident_idx" ON "nca_notifications" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "nca_notifications_status_idx" ON "nca_notifications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "nca_passport_apps_org_idx" ON "nca_passport_applications" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "nca_passport_apps_home_nca_idx" ON "nca_passport_applications" USING btree ("home_nca");--> statement-breakpoint
CREATE INDEX "nca_passport_apps_status_idx" ON "nca_passport_applications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "nca_passport_notif_app_idx" ON "nca_passport_notifications" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "nca_passport_notif_from_idx" ON "nca_passport_notifications" USING btree ("from_nca");--> statement-breakpoint
CREATE INDEX "nca_passport_notif_to_idx" ON "nca_passport_notifications" USING btree ("to_nca");--> statement-breakpoint
CREATE INDEX "nca_passport_notif_type_idx" ON "nca_passport_notifications" USING btree ("notification_type");--> statement-breakpoint
CREATE INDEX "nca_requirements_code_idx" ON "nca_requirements" USING btree ("nca_code");--> statement-breakpoint
CREATE INDEX "nca_requirements_country_idx" ON "nca_requirements" USING btree ("country");--> statement-breakpoint
CREATE INDEX "notification_rule_trigger_idx" ON "notification_rules" USING btree ("trigger_event");--> statement-breakpoint
CREATE INDEX "notifications_org_profile_id_idx" ON "notifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "notifications_org_user_idx" ON "notifications" USING btree ("org_profile_id","user_id");--> statement-breakpoint
CREATE INDEX "notifications_user_id_idx" ON "notifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "notifications_is_read_idx" ON "notifications" USING btree ("is_read");--> statement-breakpoint
CREATE INDEX "oam_submissions_org_idx" ON "oam_submissions" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "oam_submissions_report_idx" ON "oam_submissions" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "oam_submissions_oam_idx" ON "oam_submissions" USING btree ("oam_code");--> statement-breakpoint
CREATE INDEX "oam_submissions_status_idx" ON "oam_submissions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "onboarding_progress_org_profile_id_idx" ON "onboarding_progress" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "onboarding_progress_org_status_idx" ON "onboarding_progress" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "onboarding_progress_status_idx" ON "onboarding_progress" USING btree ("status");--> statement-breakpoint
CREATE INDEX "onboarding_progress_user_id_idx" ON "onboarding_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_org_reg_alerts_org" ON "org_regulatory_alerts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_org_reg_alerts_unread" ON "org_regulatory_alerts" USING btree ("org_profile_id","is_read");--> statement-breakpoint
CREATE INDEX "org_subscriptions_org_profile_id_idx" ON "org_subscriptions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "org_subscriptions_org_status_idx" ON "org_subscriptions" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "org_subscriptions_status_idx" ON "org_subscriptions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "org_subscriptions_tier_idx" ON "org_subscriptions" USING btree ("tier");--> statement-breakpoint
CREATE INDEX "idx_org_rcsa_control_versions_control_id" ON "organization_rcsa_control_versions" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "idx_org_rcsa_control_versions_control_version" ON "organization_rcsa_control_versions" USING btree ("control_id","version");--> statement-breakpoint
CREATE INDEX "idx_org_rcsa_controls_org_profile_id" ON "organization_rcsa_controls" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_org_rcsa_controls_base_control_id" ON "organization_rcsa_controls" USING btree ("base_control_id");--> statement-breakpoint
CREATE INDEX "idx_org_rcsa_controls_org_base" ON "organization_rcsa_controls" USING btree ("org_profile_id","base_control_id");--> statement-breakpoint
CREATE INDEX "idx_partner_branding_configs_partner_id" ON "partner_branding_configs" USING btree ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_branding_configs_partner_code" ON "partner_branding_configs" USING btree ("partner_code");--> statement-breakpoint
CREATE INDEX "idx_partner_branding_configs_custom_domain" ON "partner_branding_configs" USING btree ("custom_domain");--> statement-breakpoint
CREATE INDEX "idx_partner_coach_sessions_partner_id" ON "partner_coach_sessions" USING btree ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_coach_sessions_client_org_id" ON "partner_coach_sessions" USING btree ("client_org_id");--> statement-breakpoint
CREATE INDEX "idx_partner_coach_sessions_started_at" ON "partner_coach_sessions" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "idx_partner_coach_sessions_active" ON "partner_coach_sessions" USING btree ("partner_id","ended_at");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_reports_partner_id" ON "partner_qbr_reports" USING btree ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_reports_client_org_id" ON "partner_qbr_reports" USING btree ("client_org_id");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_reports_template_id" ON "partner_qbr_reports" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_reports_generated_at" ON "partner_qbr_reports" USING btree ("generated_at");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_templates_partner_id" ON "partner_qbr_templates" USING btree ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_templates_partner_code" ON "partner_qbr_templates" USING btree ("partner_code");--> statement-breakpoint
CREATE INDEX "idx_partner_qbr_templates_is_default" ON "partner_qbr_templates" USING btree ("partner_id","is_default");--> statement-breakpoint
CREATE INDEX "payments_invoice_idx" ON "payments" USING btree ("invoice_id");--> statement-breakpoint
CREATE INDEX "payments_billing_account_idx" ON "payments" USING btree ("billing_account_id");--> statement-breakpoint
CREATE INDEX "payments_status_idx" ON "payments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "payments_transaction_idx" ON "payments" USING btree ("transaction_id");--> statement-breakpoint
CREATE INDEX "benchmark_industry_idx" ON "peer_benchmarks" USING btree ("industry_type");--> statement-breakpoint
CREATE INDEX "benchmark_metric_idx" ON "peer_benchmarks" USING btree ("metric_name");--> statement-breakpoint
CREATE INDEX "pentest_org_idx" ON "pentest_campaigns" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "pentest_status_idx" ON "pentest_campaigns" USING btree ("status");--> statement-breakpoint
CREATE INDEX "pentest_start_date_idx" ON "pentest_campaigns" USING btree ("start_date");--> statement-breakpoint
CREATE INDEX "phys_access_org_idx" ON "physical_access_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "phys_access_facility_idx" ON "physical_access_logs" USING btree ("facility_name");--> statement-breakpoint
CREATE INDEX "phys_access_time_idx" ON "physical_access_logs" USING btree ("access_time");--> statement-breakpoint
CREATE INDEX "platform_events_topic_idx" ON "platform_events" USING btree ("topic");--> statement-breakpoint
CREATE INDEX "platform_events_status_idx" ON "platform_events" USING btree ("status");--> statement-breakpoint
CREATE INDEX "platform_events_source_org_idx" ON "platform_events" USING btree ("source_org_id");--> statement-breakpoint
CREATE INDEX "platform_events_created_at_idx" ON "platform_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "policies_org_profile_id_idx" ON "policies" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "policies_status_idx" ON "policies" USING btree ("status");--> statement-breakpoint
CREATE INDEX "policies_type_idx" ON "policies" USING btree ("type");--> statement-breakpoint
CREATE INDEX "policies_category_idx" ON "policies" USING btree ("category");--> statement-breakpoint
CREATE INDEX "policies_created_at_idx" ON "policies" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "policies_org_status_idx" ON "policies" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "policy_draft_approvals_draft_idx" ON "policy_draft_approvals" USING btree ("draft_id");--> statement-breakpoint
CREATE INDEX "policy_draft_approvals_approver_idx" ON "policy_draft_approvals" USING btree ("approver_id");--> statement-breakpoint
CREATE INDEX "policy_draft_approvals_draft_status_idx" ON "policy_draft_approvals" USING btree ("draft_id","status");--> statement-breakpoint
CREATE INDEX "policy_drafts_org_profile_id_idx" ON "policy_drafts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "policy_drafts_policy_id_idx" ON "policy_drafts" USING btree ("policy_id");--> statement-breakpoint
CREATE INDEX "policy_drafts_org_status_idx" ON "policy_drafts" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "policy_drafts_org_status_created_idx" ON "policy_drafts" USING btree ("org_profile_id","status","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "policy_version_history_policy_idx" ON "policy_version_history" USING btree ("policy_id");--> statement-breakpoint
CREATE INDEX "policy_version_history_policy_created_idx" ON "policy_version_history" USING btree ("policy_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_policy_workspace_org_id" ON "policy_workspace" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_policy_workspace_status" ON "policy_workspace" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_policy_workspace_owner_id" ON "policy_workspace" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "portal_activity_portal_idx" ON "portal_activity_logs" USING btree ("portal_type");--> statement-breakpoint
CREATE INDEX "portal_activity_user_idx" ON "portal_activity_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "portal_activity_org_idx" ON "portal_activity_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "portal_activity_occurred_at_idx" ON "portal_activity_logs" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "portal_activity_action_idx" ON "portal_activity_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "prediction_models_type_idx" ON "prediction_models" USING btree ("model_type");--> statement-breakpoint
CREATE INDEX "prediction_models_active_idx" ON "prediction_models" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "predictive_alerts_org_id_idx" ON "predictive_alerts" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "predictive_alerts_type_idx" ON "predictive_alerts" USING btree ("prediction_type");--> statement-breakpoint
CREATE INDEX "predictive_alerts_severity_idx" ON "predictive_alerts" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "predictive_alerts_status_idx" ON "predictive_alerts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "predictive_alerts_confidence_idx" ON "predictive_alerts" USING btree ("prediction_confidence");--> statement-breakpoint
CREATE INDEX "privacy_controls_org_profile_id_idx" ON "privacy_controls" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "privacy_controls_org_status_idx" ON "privacy_controls" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "privacy_controls_status_idx" ON "privacy_controls" USING btree ("status");--> statement-breakpoint
CREATE INDEX "privacy_controls_domain_idx" ON "privacy_controls" USING btree ("domain");--> statement-breakpoint
CREATE INDEX "privacy_design_checklists_org_profile_id_idx" ON "privacy_design_checklists" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "privacy_design_checklists_org_category_idx" ON "privacy_design_checklists" USING btree ("org_profile_id","category");--> statement-breakpoint
CREATE INDEX "privacy_design_checklists_category_idx" ON "privacy_design_checklists" USING btree ("category");--> statement-breakpoint
CREATE INDEX "privacy_design_checklists_is_default_idx" ON "privacy_design_checklists" USING btree ("is_default");--> statement-breakpoint
CREATE INDEX "privacy_design_projects_org_profile_id_idx" ON "privacy_design_projects" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "privacy_design_projects_org_status_idx" ON "privacy_design_projects" USING btree ("org_profile_id","overall_status");--> statement-breakpoint
CREATE INDEX "privacy_design_projects_overall_status_idx" ON "privacy_design_projects" USING btree ("overall_status");--> statement-breakpoint
CREATE INDEX "privacy_design_projects_stage_idx" ON "privacy_design_projects" USING btree ("stage");--> statement-breakpoint
CREATE INDEX "pia_org_profile_id_idx" ON "privacy_impact_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "pia_status_idx" ON "privacy_impact_assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "pia_created_at_idx" ON "privacy_impact_assessments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "pia_status_created_idx" ON "privacy_impact_assessments" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "pia_org_status_idx" ON "privacy_impact_assessments" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "privacy_portal_config_org_profile_id_idx" ON "privacy_portal_config" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "privacy_portal_config_portal_enabled_idx" ON "privacy_portal_config" USING btree ("portal_enabled");--> statement-breakpoint
CREATE INDEX "privacy_risk_register_org_profile_id_idx" ON "privacy_risk_register" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "privacy_risk_register_org_status_idx" ON "privacy_risk_register" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "privacy_risk_register_status_idx" ON "privacy_risk_register" USING btree ("status");--> statement-breakpoint
CREATE INDEX "pam_org_idx" ON "privileged_access_requests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "pam_requester_idx" ON "privileged_access_requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "pam_status_idx" ON "privileged_access_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "pam_expiration_idx" ON "privileged_access_requests" USING btree ("expiration_time");--> statement-breakpoint
CREATE INDEX "psl_pam_request_idx" ON "privileged_session_logs" USING btree ("pam_request_id");--> statement-breakpoint
CREATE INDEX "psl_user_idx" ON "privileged_session_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "psl_session_start_idx" ON "privileged_session_logs" USING btree ("session_started_at");--> statement-breakpoint
CREATE INDEX "idx_proof_requests_org_id" ON "proof_requests" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_proof_requests_requester_id" ON "proof_requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "idx_proof_requests_proof_type" ON "proof_requests" USING btree ("proof_type");--> statement-breakpoint
CREATE INDEX "idx_proof_requests_status" ON "proof_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_proof_requests_proof_id" ON "proof_requests" USING btree ("proof_id");--> statement-breakpoint
CREATE INDEX "idx_proof_requests_created_at" ON "proof_requests" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "public_dsar_requests_org_profile_id_idx" ON "public_dsar_requests" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "public_dsar_requests_org_status_idx" ON "public_dsar_requests" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "public_dsar_requests_status_idx" ON "public_dsar_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "public_dsar_requests_tracking_code_idx" ON "public_dsar_requests" USING btree ("tracking_code");--> statement-breakpoint
CREATE INDEX "idx_rcsa_exports_org_profile_id" ON "rcsa_exports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_rcsa_exports_status" ON "rcsa_exports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "redaction_logs_org_profile_id_idx" ON "redaction_logs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "redaction_logs_org_dsar_idx" ON "redaction_logs" USING btree ("org_profile_id","dsar_request_id");--> statement-breakpoint
CREATE INDEX "redaction_logs_dsar_request_id_idx" ON "redaction_logs" USING btree ("dsar_request_id");--> statement-breakpoint
CREATE INDEX "redaction_logs_executed_at_idx" ON "redaction_logs" USING btree ("executed_at");--> statement-breakpoint
CREATE INDEX "redaction_profiles_org_profile_id_idx" ON "redaction_profiles" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "redaction_profiles_org_active_idx" ON "redaction_profiles" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "redaction_profiles_is_active_idx" ON "redaction_profiles" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "redaction_profiles_is_default_idx" ON "redaction_profiles" USING btree ("is_default");--> statement-breakpoint
CREATE INDEX "idx_reg_events_jurisdiction" ON "regulatory_events" USING btree ("jurisdiction");--> statement-breakpoint
CREATE INDEX "idx_reg_events_regulation" ON "regulatory_events" USING btree ("regulation");--> statement-breakpoint
CREATE INDEX "idx_reg_events_published" ON "regulatory_events" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "regulatory_hierarchy_org_profile_id_idx" ON "regulatory_hierarchy" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "regulatory_hierarchy_org_type_idx" ON "regulatory_hierarchy" USING btree ("org_profile_id","regulation_type");--> statement-breakpoint
CREATE INDEX "regulatory_hierarchy_regulation_type_idx" ON "regulatory_hierarchy" USING btree ("regulation_type");--> statement-breakpoint
CREATE INDEX "regulatory_hierarchy_jurisdiction_idx" ON "regulatory_hierarchy" USING btree ("jurisdiction");--> statement-breakpoint
CREATE INDEX "regulatory_hierarchy_is_active_idx" ON "regulatory_hierarchy" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "regulatory_impact_analysis_org_profile_id_idx" ON "regulatory_impact_analysis" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "regulatory_impact_analysis_org_status_idx" ON "regulatory_impact_analysis" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "regulatory_impact_analysis_update_id_idx" ON "regulatory_impact_analysis" USING btree ("update_id");--> statement-breakpoint
CREATE INDEX "regulatory_impact_analysis_status_idx" ON "regulatory_impact_analysis" USING btree ("status");--> statement-breakpoint
CREATE INDEX "regulatory_subscriptions_org_profile_id_idx" ON "regulatory_subscriptions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "regulatory_subscriptions_org_threshold_idx" ON "regulatory_subscriptions" USING btree ("org_profile_id","impact_level_threshold");--> statement-breakpoint
CREATE INDEX "reg_update_ack_org_profile_id_idx" ON "regulatory_update_acknowledgements" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "reg_update_ack_org_framework_idx" ON "regulatory_update_acknowledgements" USING btree ("org_profile_id","framework_id");--> statement-breakpoint
CREATE INDEX "reg_update_ack_user_idx" ON "regulatory_update_acknowledgements" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "reg_update_ack_framework_idx" ON "regulatory_update_acknowledgements" USING btree ("framework_id");--> statement-breakpoint
CREATE INDEX "report_signatures_report_idx" ON "report_signatures" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "report_signatures_key_idx" ON "report_signatures" USING btree ("byok_key_id");--> statement-breakpoint
CREATE INDEX "report_signatures_date_idx" ON "report_signatures" USING btree ("signed_at");--> statement-breakpoint
CREATE INDEX "reports_org_profile_id_idx" ON "reports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "reports_org_status_idx" ON "reports" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "reports_status_idx" ON "reports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "reports_type_idx" ON "reports" USING btree ("type");--> statement-breakpoint
CREATE INDEX "reseller_auditor_client_idx" ON "reseller_auditor_access" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "reseller_auditor_status_idx" ON "reseller_auditor_access" USING btree ("status");--> statement-breakpoint
CREATE INDEX "reseller_activity_access_idx" ON "reseller_auditor_activity" USING btree ("access_id");--> statement-breakpoint
CREATE INDEX "reseller_activity_client_idx" ON "reseller_auditor_activity" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "reseller_activity_timestamp_idx" ON "reseller_auditor_activity" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "reseller_health_client_idx" ON "reseller_client_health_snapshots" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "reseller_health_date_idx" ON "reseller_client_health_snapshots" USING btree ("snapshot_date");--> statement-breakpoint
CREATE INDEX "reseller_governance_client_idx" ON "reseller_governance_configs" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "reseller_governance_version_idx" ON "reseller_governance_configs" USING btree ("version");--> statement-breakpoint
CREATE INDEX "reseller_managed_clients_reseller_idx" ON "reseller_managed_clients" USING btree ("reseller_id");--> statement-breakpoint
CREATE INDEX "reseller_managed_clients_status_idx" ON "reseller_managed_clients" USING btree ("status");--> statement-breakpoint
CREATE INDEX "reseller_onboarding_client_idx" ON "reseller_onboarding_progress" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "reseller_onboarding_phase_idx" ON "reseller_onboarding_progress" USING btree ("phase");--> statement-breakpoint
CREATE INDEX "ropa_records_org_idx" ON "ropa_records" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "ropa_records_status_idx" ON "ropa_records" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ropa_records_risk_level_idx" ON "ropa_records" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "ropa_records_dpia_required_idx" ON "ropa_records" USING btree ("dpia_required");--> statement-breakpoint
CREATE INDEX "ropa_records_status_risk_idx" ON "ropa_records" USING btree ("status","risk_level");--> statement-breakpoint
CREATE INDEX "ropa_records_org_status_idx" ON "ropa_records" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "scheduled_reminder_org_idx" ON "scheduled_reminders" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "scheduled_reminder_due_date_idx" ON "scheduled_reminders" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "scheduled_reminder_type_idx" ON "scheduled_reminders" USING btree ("reminder_type");--> statement-breakpoint
CREATE INDEX "scheduled_reminder_status_idx" ON "scheduled_reminders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "scheduled_reports_org_profile_id_idx" ON "scheduled_reports" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "scheduled_reports_org_active_idx" ON "scheduled_reports" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "scheduled_reports_is_active_idx" ON "scheduled_reports" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "scheduled_reports_next_run_idx" ON "scheduled_reports" USING btree ("next_run");--> statement-breakpoint
CREATE INDEX "security_responses_assessment_idx" ON "security_assessment_responses" USING btree ("assessment_id");--> statement-breakpoint
CREATE INDEX "security_responses_question_idx" ON "security_assessment_responses" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "security_assessments_org_idx" ON "security_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "security_assessments_status_idx" ON "security_assessments" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_seeds_status_name" ON "seeds_status" USING btree ("seed_name");--> statement-breakpoint
CREATE INDEX "idx_seeds_status_status" ON "seeds_status" USING btree ("status");--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");--> statement-breakpoint
CREATE INDEX "idx_signature_audit_log_org_id" ON "signature_audit_log" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_signature_audit_log_attestation_id" ON "signature_audit_log" USING btree ("attestation_id");--> statement-breakpoint
CREATE INDEX "idx_signature_audit_log_signature_id" ON "signature_audit_log" USING btree ("signature_id");--> statement-breakpoint
CREATE INDEX "idx_signature_audit_log_event_type" ON "signature_audit_log" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "idx_signature_audit_log_timestamp" ON "signature_audit_log" USING btree ("event_timestamp");--> statement-breakpoint
CREATE INDEX "sc_audit_session_status_idx" ON "smart_contract_audit_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "sc_audit_session_created_idx" ON "smart_contract_audit_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "smart_path_plans_org_id_idx" ON "smart_path_plans" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "smart_path_plans_org_active_idx" ON "smart_path_plans" USING btree ("org_id","is_active");--> statement-breakpoint
CREATE INDEX "smart_recommendations_org_profile_id_idx" ON "smart_recommendations" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "smart_recommendations_org_active_idx" ON "smart_recommendations" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "smart_recommendations_user_id_idx" ON "smart_recommendations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "smart_recommendations_priority_idx" ON "smart_recommendations" USING btree ("priority");--> statement-breakpoint
CREATE INDEX "sod_org_idx" ON "sod_conflicts" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "sod_severity_idx" ON "sod_conflicts" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "sod_status_idx" ON "sod_conflicts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "sod_user_idx" ON "sod_conflicts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sovereign_report_audit_log_report_idx" ON "sovereign_report_audit_log" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "sovereign_report_audit_log_key_idx" ON "sovereign_report_audit_log" USING btree ("byok_key_id");--> statement-breakpoint
CREATE INDEX "sovereign_report_audit_log_type_idx" ON "sovereign_report_audit_log" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "sovereign_report_audit_log_date_idx" ON "sovereign_report_audit_log" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "sovereign_reports_org_idx" ON "sovereign_reports" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "sovereign_reports_type_idx" ON "sovereign_reports" USING btree ("report_type");--> statement-breakpoint
CREATE INDEX "sovereign_reports_status_idx" ON "sovereign_reports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "sovereign_reports_byok_key_idx" ON "sovereign_reports" USING btree ("byok_key_id");--> statement-breakpoint
CREATE INDEX "sovereign_reports_fiscal_year_idx" ON "sovereign_reports" USING btree ("fiscal_year");--> statement-breakpoint
CREATE INDEX "sox_org_idx" ON "sox_controls" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "sox_category_idx" ON "sox_controls" USING btree ("category");--> statement-breakpoint
CREATE INDEX "sox_status_idx" ON "sox_controls" USING btree ("test_status");--> statement-breakpoint
CREATE INDEX "stablecoin_reserve_session_status_idx" ON "stablecoin_reserve_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "stablecoin_reserve_session_created_idx" ON "stablecoin_reserve_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "stablecoin_reserve_session_org_profile_idx" ON "stablecoin_reserve_sessions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_stakeholder_consultations_coc_id" ON "stakeholder_consultations" USING btree ("coc_id");--> statement-breakpoint
CREATE INDEX "idx_stakeholder_consultations_round" ON "stakeholder_consultations" USING btree ("consultation_round");--> statement-breakpoint
CREATE INDEX "idx_stakeholder_consultations_type" ON "stakeholder_consultations" USING btree ("stakeholder_type");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_stakeholder_consultations_unique" ON "stakeholder_consultations" USING btree ("coc_id","organization_name","consultation_round");--> statement-breakpoint
CREATE INDEX "subscription_history_org_profile_id_idx" ON "subscription_history" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "subscription_history_org_changed_idx" ON "subscription_history" USING btree ("org_profile_id","changed_at");--> statement-breakpoint
CREATE INDEX "subscription_history_changed_at_idx" ON "subscription_history" USING btree ("changed_at");--> statement-breakpoint
CREATE INDEX "support_tickets_org_idx" ON "support_tickets" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "support_tickets_status_idx" ON "support_tickets" USING btree ("status");--> statement-breakpoint
CREATE INDEX "support_tickets_priority_idx" ON "support_tickets" USING btree ("priority");--> statement-breakpoint
CREATE INDEX "support_tickets_assigned_idx" ON "support_tickets" USING btree ("assigned_to_user_id");--> statement-breakpoint
CREATE INDEX "support_tickets_reseller_idx" ON "support_tickets" USING btree ("reseller_partner_id");--> statement-breakpoint
CREATE INDEX "support_tickets_created_at_idx" ON "support_tickets" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "sync_findings_sync_run_idx" ON "sync_findings" USING btree ("sync_run_id");--> statement-breakpoint
CREATE INDEX "sync_findings_category_idx" ON "sync_findings" USING btree ("category");--> statement-breakpoint
CREATE INDEX "sync_findings_severity_idx" ON "sync_findings" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "sync_findings_unresolved_idx" ON "sync_findings" USING btree ("is_resolved");--> statement-breakpoint
CREATE INDEX "template_docs_template_id_idx" ON "template_documents" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "template_docs_status_idx" ON "template_documents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "template_docs_type_idx" ON "template_documents" USING btree ("template_type");--> statement-breakpoint
CREATE INDEX "template_export_doc_id_idx" ON "template_export_audit" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "template_export_org_profile_idx" ON "template_export_audit" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "template_gen_jobs_status_idx" ON "template_generation_jobs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "template_sections_doc_id_idx" ON "template_sections" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "template_sections_position_idx" ON "template_sections" USING btree ("position");--> statement-breakpoint
CREATE INDEX "tenant_anomalies_org_profile_id_idx" ON "tenant_anomalies" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "tenant_anomalies_org_type_idx" ON "tenant_anomalies" USING btree ("org_profile_id","anomaly_type");--> statement-breakpoint
CREATE INDEX "tenant_anomalies_anomaly_type_idx" ON "tenant_anomalies" USING btree ("anomaly_type");--> statement-breakpoint
CREATE INDEX "tenant_anomalies_severity_idx" ON "tenant_anomalies" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "tenant_anomalies_detected_at_idx" ON "tenant_anomalies" USING btree ("detected_at");--> statement-breakpoint
CREATE INDEX "tenant_telemetry_org_profile_id_idx" ON "tenant_telemetry" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "tenant_telemetry_org_period_idx" ON "tenant_telemetry" USING btree ("org_profile_id","period_start");--> statement-breakpoint
CREATE INDEX "tenant_telemetry_period_start_idx" ON "tenant_telemetry" USING btree ("period_start");--> statement-breakpoint
CREATE INDEX "tenant_throttle_policies_org_profile_id_idx" ON "tenant_throttle_policies" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "tenant_throttle_policies_status_idx" ON "tenant_throttle_policies" USING btree ("status");--> statement-breakpoint
CREATE INDEX "tenant_throttle_policies_is_exempt_idx" ON "tenant_throttle_policies" USING btree ("is_exempt");--> statement-breakpoint
CREATE INDEX "idx_usage_ledger_org_period" ON "tenant_usage_ledger" USING btree ("org_profile_id","billing_period_start");--> statement-breakpoint
CREATE INDEX "third_party_vendors_org_profile_id_idx" ON "third_party_vendors" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "third_party_vendors_org_status_idx" ON "third_party_vendors" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "third_party_vendors_status_idx" ON "third_party_vendors" USING btree ("status");--> statement-breakpoint
CREATE INDEX "third_party_vendors_risk_level_idx" ON "third_party_vendors" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "idx_threat_intel_type" ON "threat_intelligence" USING btree ("threat_type");--> statement-breakpoint
CREATE INDEX "idx_threat_intel_severity" ON "threat_intelligence" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "idx_threat_intel_published" ON "threat_intelligence" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "ticket_comments_ticket_idx" ON "ticket_comments" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX "ticket_comments_created_at_idx" ON "ticket_comments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "ticket_status_history_ticket_idx" ON "ticket_status_history" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX "training_assignments_org_profile_id_idx" ON "training_assignments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "training_assignments_org_active_idx" ON "training_assignments" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "training_progress_user_idx" ON "training_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "training_progress_user_status_idx" ON "training_progress" USING btree ("user_id","status","due_date");--> statement-breakpoint
CREATE INDEX "training_progress_module_idx" ON "training_progress" USING btree ("module_id");--> statement-breakpoint
CREATE INDEX "idx_tx_monitoring_org" ON "transaction_monitoring" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "idx_tx_monitoring_flag" ON "transaction_monitoring" USING btree ("flag");--> statement-breakpoint
CREATE INDEX "idx_tx_monitoring_hash" ON "transaction_monitoring" USING btree ("tx_hash");--> statement-breakpoint
CREATE INDEX "transfer_impact_assessments_org_profile_id_idx" ON "transfer_impact_assessments" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "transfer_impact_assessments_org_risk_idx" ON "transfer_impact_assessments" USING btree ("org_profile_id","overall_risk");--> statement-breakpoint
CREATE INDEX "transfer_impact_assessments_importer_country_idx" ON "transfer_impact_assessments" USING btree ("importer_country");--> statement-breakpoint
CREATE INDEX "transfer_impact_assessments_transfer_mechanism_idx" ON "transfer_impact_assessments" USING btree ("transfer_mechanism");--> statement-breakpoint
CREATE INDEX "travel_rule_session_status_idx" ON "travel_rule_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "travel_rule_session_created_idx" ON "travel_rule_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "travel_rule_session_org_profile_idx" ON "travel_rule_sessions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "travel_rule_transmissions_org_profile_id_idx" ON "travel_rule_transmissions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "travel_rule_transmissions_org_status_idx" ON "travel_rule_transmissions" USING btree ("org_profile_id","transmission_status");--> statement-breakpoint
CREATE INDEX "travel_rule_transmissions_status_idx" ON "travel_rule_transmissions" USING btree ("transmission_status");--> statement-breakpoint
CREATE INDEX "travel_rule_transmissions_tx_hash_idx" ON "travel_rule_transmissions" USING btree ("transaction_hash");--> statement-breakpoint
CREATE INDEX "trust_center_certifications_org_profile_id_idx" ON "trust_center_certifications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "trust_center_certifications_org_status_idx" ON "trust_center_certifications" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "trust_center_certifications_status_idx" ON "trust_center_certifications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "trust_center_certifications_is_public_idx" ON "trust_center_certifications" USING btree ("is_public");--> statement-breakpoint
CREATE INDEX "trust_center_configs_org_profile_id_idx" ON "trust_center_configs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "trust_center_configs_publish_status_idx" ON "trust_center_configs" USING btree ("publish_status");--> statement-breakpoint
CREATE INDEX "trust_center_configs_custom_slug_idx" ON "trust_center_configs" USING btree ("custom_slug");--> statement-breakpoint
CREATE INDEX "trust_center_documents_org_profile_id_idx" ON "trust_center_documents" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "trust_center_documents_org_category_idx" ON "trust_center_documents" USING btree ("org_profile_id","category");--> statement-breakpoint
CREATE INDEX "trust_center_documents_category_idx" ON "trust_center_documents" USING btree ("category");--> statement-breakpoint
CREATE INDEX "trust_center_documents_access_level_idx" ON "trust_center_documents" USING btree ("access_level");--> statement-breakpoint
CREATE INDEX "trust_center_faqs_org_profile_id_idx" ON "trust_center_faqs" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "trust_center_faqs_org_category_idx" ON "trust_center_faqs" USING btree ("org_profile_id","category");--> statement-breakpoint
CREATE INDEX "trust_center_faqs_category_idx" ON "trust_center_faqs" USING btree ("category");--> statement-breakpoint
CREATE INDEX "trust_center_faqs_is_public_idx" ON "trust_center_faqs" USING btree ("is_public");--> statement-breakpoint
CREATE INDEX "trust_center_publications_org_idx" ON "trust_center_publications" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "trust_center_publications_active_idx" ON "trust_center_publications" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "trust_center_sections_org_profile_id_idx" ON "trust_center_sections" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "user_achievements_user_idx" ON "user_achievements" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_milestones_org_profile_id_idx" ON "user_milestones" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "user_milestones_org_user_idx" ON "user_milestones" USING btree ("org_profile_id","user_id");--> statement-breakpoint
CREATE INDEX "user_milestones_user_id_idx" ON "user_milestones" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_milestones_milestone_key_idx" ON "user_milestones" USING btree ("milestone_key");--> statement-breakpoint
CREATE INDEX "user_prefs_user_id_idx" ON "user_preferences" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "vasp_session_entity_type_idx" ON "vasp_licensing_sessions" USING btree ("entity_type");--> statement-breakpoint
CREATE INDEX "vasp_session_status_idx" ON "vasp_licensing_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "vasp_session_created_idx" ON "vasp_licensing_sessions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_vasp_network_vasp_id" ON "vasp_network" USING btree ("vasp_id");--> statement-breakpoint
CREATE INDEX "idx_vasp_network_jurisdiction" ON "vasp_network" USING btree ("jurisdiction");--> statement-breakpoint
CREATE INDEX "idx_vasp_network_status" ON "vasp_network" USING btree ("verification_status");--> statement-breakpoint
CREATE INDEX "idx_vendor_management_org_id" ON "vendor_management" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_vendor_management_risk_score" ON "vendor_management" USING btree ("risk_score");--> statement-breakpoint
CREATE INDEX "idx_vendor_management_status" ON "vendor_management" USING btree ("status");--> statement-breakpoint
CREATE INDEX "vendor_registry_org_profile_id_idx" ON "vendor_registry" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "vendor_registry_org_status_idx" ON "vendor_registry" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "vendor_registry_category_idx" ON "vendor_registry" USING btree ("category");--> statement-breakpoint
CREATE INDEX "vendor_registry_contract_renewal_idx" ON "vendor_registry" USING btree ("contract_renewal_date");--> statement-breakpoint
CREATE INDEX "vendor_registry_questionnaire_status_idx" ON "vendor_registry" USING btree ("questionnaire_status");--> statement-breakpoint
CREATE INDEX "vendor_registry_compliance_status_idx" ON "vendor_registry" USING btree ("compliance_status");--> statement-breakpoint
CREATE INDEX "vendor_registry_sub_processor_idx" ON "vendor_registry" USING btree ("is_sub_processor");--> statement-breakpoint
CREATE INDEX "vendor_registry_next_assessment_idx" ON "vendor_registry" USING btree ("next_assessment_date");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_vendor_registry_unique" ON "vendor_registry" USING btree ("name","headquarters_country");--> statement-breakpoint
CREATE INDEX "idx_vendors_org_id" ON "vendors" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_vendors_risk_level" ON "vendors" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "idx_vendors_status" ON "vendors" USING btree ("status");--> statement-breakpoint
CREATE INDEX "vuln_org_idx" ON "vulnerabilities" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "vuln_severity_idx" ON "vulnerabilities" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "vuln_status_idx" ON "vulnerabilities" USING btree ("status");--> statement-breakpoint
CREATE INDEX "vuln_due_date_idx" ON "vulnerabilities" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "vuln_source_idx" ON "vulnerabilities" USING btree ("source");--> statement-breakpoint
CREATE INDEX "wallet_profiles_org_profile_id_idx" ON "wallet_profiles" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "wallet_profiles_org_risk_idx" ON "wallet_profiles" USING btree ("org_profile_id","risk_level");--> statement-breakpoint
CREATE INDEX "wallet_profiles_wallet_address_idx" ON "wallet_profiles" USING btree ("wallet_address");--> statement-breakpoint
CREATE INDEX "wallet_profiles_sanctions_idx" ON "wallet_profiles" USING btree ("sanctions_hit");--> statement-breakpoint
CREATE INDEX "idx_wallet_risk_address" ON "wallet_risk_scores" USING btree ("wallet_address");--> statement-breakpoint
CREATE INDEX "idx_wallet_risk_level" ON "wallet_risk_scores" USING btree ("risk_level");--> statement-breakpoint
CREATE INDEX "webhook_logs_webhook_id_idx" ON "webhook_logs" USING btree ("webhook_id");--> statement-breakpoint
CREATE INDEX "webhook_logs_status_idx" ON "webhook_logs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "webhook_logs_next_retry_at_idx" ON "webhook_logs" USING btree ("next_retry_at");--> statement-breakpoint
CREATE INDEX "webhook_logs_status_retry_idx" ON "webhook_logs" USING btree ("status","next_retry_at");--> statement-breakpoint
CREATE INDEX "webhooks_org_profile_id_idx" ON "webhooks" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "webhooks_org_active_idx" ON "webhooks" USING btree ("org_profile_id","is_active");--> statement-breakpoint
CREATE INDEX "webhooks_is_active_idx" ON "webhooks" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "workflow_analytics_org_profile_id_idx" ON "workflow_analytics" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "workflow_analytics_org_period_idx" ON "workflow_analytics" USING btree ("org_profile_id","period");--> statement-breakpoint
CREATE INDEX "workflow_analytics_definition_idx" ON "workflow_analytics" USING btree ("workflow_definition_id");--> statement-breakpoint
CREATE INDEX "workflow_analytics_period_start_idx" ON "workflow_analytics" USING btree ("period_start");--> statement-breakpoint
CREATE INDEX "workflow_definitions_org_profile_id_idx" ON "workflow_definitions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "workflow_definitions_org_category_idx" ON "workflow_definitions" USING btree ("org_profile_id","category");--> statement-breakpoint
CREATE INDEX "workflow_definitions_category_idx" ON "workflow_definitions" USING btree ("category");--> statement-breakpoint
CREATE INDEX "workflow_definitions_is_template_idx" ON "workflow_definitions" USING btree ("is_template");--> statement-breakpoint
CREATE INDEX "workflow_escalation_instance_idx" ON "workflow_escalations" USING btree ("instance_id");--> statement-breakpoint
CREATE INDEX "workflow_escalation_status_idx" ON "workflow_escalations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "workflow_instances_org_profile_id_idx" ON "workflow_instances" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "workflow_instances_org_status_idx" ON "workflow_instances" USING btree ("org_profile_id","status");--> statement-breakpoint
CREATE INDEX "workflow_instances_definition_idx" ON "workflow_instances" USING btree ("workflow_definition_id");--> statement-breakpoint
CREATE INDEX "workflow_instances_status_idx" ON "workflow_instances" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_workflow_mode_usage_org_id" ON "workflow_mode_usage" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_workflow_mode_usage_user_id" ON "workflow_mode_usage" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_workflow_mode_usage_mode" ON "workflow_mode_usage" USING btree ("mode");--> statement-breakpoint
CREATE INDEX "idx_workflow_mode_usage_activated_at" ON "workflow_mode_usage" USING btree ("activated_at");--> statement-breakpoint
CREATE INDEX "idx_workflow_mode_usage_org_mode" ON "workflow_mode_usage" USING btree ("org_id","mode");--> statement-breakpoint
CREATE INDEX "workflow_step_executions_instance_idx" ON "workflow_step_executions" USING btree ("workflow_instance_id");--> statement-breakpoint
CREATE INDEX "workflow_step_executions_status_idx" ON "workflow_step_executions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "workflow_step_executions_step_id_idx" ON "workflow_step_executions" USING btree ("step_id");--> statement-breakpoint
CREATE INDEX "idx_zk_circuits_circuit_type" ON "zk_circuits" USING btree ("circuit_type");--> statement-breakpoint
CREATE INDEX "idx_zk_circuits_is_active" ON "zk_circuits" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "idx_zk_proofs_org_id" ON "zk_proofs" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "idx_zk_proofs_proof_type" ON "zk_proofs" USING btree ("proof_type");--> statement-breakpoint
CREATE INDEX "idx_zk_proofs_circuit_id" ON "zk_proofs" USING btree ("circuit_id");--> statement-breakpoint
CREATE INDEX "idx_zk_proofs_verification_status" ON "zk_proofs" USING btree ("verification_status");--> statement-breakpoint
CREATE INDEX "idx_zk_proofs_created_at" ON "zk_proofs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_zk_proofs_proof_hash" ON "zk_proofs" USING btree ("proof_hash");--> statement-breakpoint
CREATE INDEX "billing_events_org_profile_id_idx" ON "billing_events" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "billing_events_event_type_idx" ON "billing_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "billing_events_created_at_idx" ON "billing_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "payment_transactions_invoice_id_idx" ON "payment_transactions" USING btree ("invoice_id");--> statement-breakpoint
CREATE INDEX "payment_transactions_org_profile_id_idx" ON "payment_transactions" USING btree ("org_profile_id");--> statement-breakpoint
CREATE INDEX "payment_transactions_status_idx" ON "payment_transactions" USING btree ("bitpay_status");--> statement-breakpoint
CREATE INDEX "payment_transactions_transaction_id_idx" ON "payment_transactions" USING btree ("transaction_id");