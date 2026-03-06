import { db } from '../db';
import { sql } from 'drizzle-orm';
import { logger } from '../logger';

const ORG_ID = '1';

async function seedAuditRemediation() {
  logger.info('=== Audit Remediation Seed Script ===');
  logger.info(`Using orgProfileId = '${ORG_ID}' for all records`);

  // 0. Ensure org_profile '1' exists (needed for FK constraints)
  try {
    logger.info('[0/9] Ensuring org_profile exists...');
    await db.execute(sql.raw(`
      INSERT INTO org_profiles (id, name, industry, size, headquarters)
      VALUES ('${ORG_ID}', 'Halogate Enterprise', 'Financial Services', 'enterprise', 'United States')
      ON CONFLICT (id) DO NOTHING
    `));
    logger.info('  -> org_profile ensured');
  } catch (err: any) {
    logger.error('  [ERROR] org_profiles:', err.message);
  }

  // 1. Vendor Registry
  try {
    logger.info('[1/9] Seeding vendor_registry...');
    await db.execute(sql.raw(`
      INSERT INTO vendor_registry (org_profile_id, name, vendor_type, headquarters_country, risk_level, status, contract_start_date, contract_end_date, questionnaire_status, compliance_status, last_assessment_date, next_assessment_date)
      VALUES
        ('${ORG_ID}', 'AWS Cloud Services', 'processor', 'US', 'high', 'approved', '2025-01-01', '2026-12-31', 'completed', 'compliant', '2025-12-01', '2026-06-01'),
        ('${ORG_ID}', 'Google Cloud Platform', 'processor', 'US', 'high', 'approved', '2025-02-01', '2026-12-31', 'completed', 'compliant', '2025-11-15', '2026-05-15'),
        ('${ORG_ID}', 'Microsoft Azure', 'processor', 'US', 'critical', 'approved', '2025-03-01', '2027-03-01', 'completed', 'compliant', '2025-10-20', '2026-04-20'),
        ('${ORG_ID}', 'Stripe Payments', 'processor', 'US', 'medium', 'approved', '2025-04-01', '2026-12-31', 'completed', 'compliant', '2025-09-15', '2026-03-15'),
        ('${ORG_ID}', 'Twilio Communications', 'sub_processor', 'US', 'low', 'approved', '2025-05-01', '2026-12-31', 'completed', 'compliant', '2025-08-01', '2026-02-01'),
        ('${ORG_ID}', 'Datadog Monitoring', 'processor', 'US', 'medium', 'approved', '2025-06-01', '2026-12-31', 'completed', 'compliant', '2025-07-15', '2026-01-15'),
        ('${ORG_ID}', 'Cloudflare CDN', 'processor', 'US', 'low', 'approved', '2025-01-15', '2026-12-31', 'completed', 'compliant', '2025-12-15', '2026-06-15'),
        ('${ORG_ID}', 'SendGrid Email', 'sub_processor', 'US', 'low', 'approved', '2025-03-15', '2026-12-31', 'completed', 'compliant', '2025-11-01', '2026-05-01')
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 8 vendor_registry entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] vendor_registry:', err.message);
  }

  // 2. Data Processing Agreements
  try {
    logger.info('[2/9] Seeding data_processing_agreements...');
    const vendorRows: any = await db.execute(sql.raw(`
      SELECT id FROM vendor_registry WHERE org_profile_id = '${ORG_ID}' ORDER BY created_at DESC LIMIT 5
    `));
    const vendorIds = vendorRows.rows?.map((r: any) => r.id) || vendorRows.map?.((r: any) => r.id) || [];
    
    if (vendorIds.length > 0) {
      for (let i = 0; i < Math.min(5, vendorIds.length); i++) {
        const vid = vendorIds[i];
        const types = ['dpa', 'scc', 'bcr', 'joint_controller', 'dpa'];
        const statuses = ['signed', 'signed', 'signed', 'draft', 'signed'];
        await db.execute(sql.raw(`
          INSERT INTO data_processing_agreements (org_profile_id, vendor_id, agreement_type, version, status, effective_date, expiry_date, signed_at, signed_by, audit_rights, breach_notification_hours)
          VALUES ('${ORG_ID}', '${vid}', '${types[i]}', '2.0', '${statuses[i]}', '2025-01-01', '2027-01-01', '2025-01-15', 'Chief Privacy Officer', true, 72)
          ON CONFLICT DO NOTHING
        `));
      }
      logger.info(`  -> ${Math.min(5, vendorIds.length)} DPA entries inserted`);
    } else {
      logger.info('  -> No vendor IDs found, skipping DPAs');
    }
  } catch (err: any) {
    logger.error('  [ERROR] data_processing_agreements:', err.message);
  }

  // 3. Maturity Assessments
  try {
    logger.info('[3/9] Seeding maturity_assessments...');
    await db.execute(sql.raw(`
      INSERT INTO maturity_assessments (assessment_number, org_profile_id, assessor_name, governance_score, risk_management_score, data_inventory_score, policies_score, training_score, subject_rights_score, incident_response_score, vendor_management_score, privacy_by_design_score, monitoring_audit_score, overall_score, overall_level, status, completed_at)
      VALUES
        ('MA-2025-001', '${ORG_ID}', 'Internal Audit Team', 4, 4, 3, 4, 3, 4, 4, 3, 4, 4, 37, 'managed', 'completed', '2025-06-15'),
        ('MA-2025-002', '${ORG_ID}', 'External Assessor', 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 40, 'optimized', 'completed', '2025-09-30'),
        ('MA-2026-001', '${ORG_ID}', 'Compliance Officer', 5, 4, 4, 5, 4, 4, 5, 4, 5, 4, 44, 'optimized', 'completed', '2026-01-15')
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 3 maturity_assessments entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] maturity_assessments:', err.message);
  }

  // 4. DORA ICT Third-Party Register
  try {
    logger.info('[4/9] Seeding dora_ict_third_party_register...');
    await db.execute(sql.raw(`
      INSERT INTO dora_ict_third_party_register (org_profile_id, provider_name, provider_type, criticality, risk_assessment_status, service_description, data_classification, contract_reference, last_audit_date, exit_strategy)
      VALUES
        ('${ORG_ID}', 'AWS Infrastructure', 'cloud_provider', 'critical', 'completed', 'Core cloud infrastructure and compute services', 'confidential', 'CTR-DORA-001', '2025-11-01', 'Multi-cloud migration plan documented'),
        ('${ORG_ID}', 'Azure Active Directory', 'identity_provider', 'critical', 'completed', 'Identity and access management services', 'confidential', 'CTR-DORA-002', '2025-10-15', 'Keycloak migration path documented'),
        ('${ORG_ID}', 'Cloudflare WAF', 'security_provider', 'critical', 'completed', 'Web application firewall and DDoS protection', 'internal', 'CTR-DORA-003', '2025-12-01', 'Alternative WAF vendor identified'),
        ('${ORG_ID}', 'Datadog APM', 'monitoring', 'important', 'completed', 'Application performance monitoring', 'internal', 'CTR-DORA-004', '2025-09-20', 'Grafana stack as alternative'),
        ('${ORG_ID}', 'Twilio SMS', 'communication', 'standard', 'completed', 'SMS notification delivery', 'public', 'CTR-DORA-005', '2025-08-15', 'AWS SNS as backup provider')
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 5 dora_ict_third_party_register entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] dora_ict_third_party_register:', err.message);
  }

  // 5. DORA ICT Incident Reports
  try {
    logger.info('[5/9] Seeding dora_ict_incident_reports...');
    await db.execute(sql.raw(`
      INSERT INTO dora_ict_incident_reports (org_profile_id, incident_reference, incident_type, classification, status, detected_at, reported_at, resolved_at, impact_assessment, root_cause, remediation_actions, nca_notified, nca_notification_date)
      VALUES
        ('${ORG_ID}', 'DORA-INC-2025-001', 'service_disruption', 'major', 'resolved', '2025-03-15 08:00:00', '2025-03-15 08:30:00', '2025-03-15 14:00:00', 'Temporary service degradation affecting 5% of users', 'DNS configuration error during maintenance', 'DNS failover automation implemented', true, '2025-03-15 09:00:00'),
        ('${ORG_ID}', 'DORA-INC-2025-002', 'security_incident', 'significant', 'closed', '2025-05-20 14:00:00', '2025-05-20 14:15:00', '2025-05-20 18:00:00', 'Failed brute force attempt blocked by WAF', 'Automated attack from known botnet', 'Enhanced rate limiting rules deployed', true, '2025-05-20 15:00:00'),
        ('${ORG_ID}', 'DORA-INC-2025-003', 'data_breach_attempt', 'minor', 'resolved', '2025-07-10 10:00:00', '2025-07-10 10:30:00', '2025-07-10 12:00:00', 'No data exposure, attempt blocked at perimeter', 'Phishing email targeted employee', 'Additional phishing training conducted', false, NULL),
        ('${ORG_ID}', 'DORA-INC-2025-004', 'system_failure', 'minor', 'closed', '2025-09-05 03:00:00', '2025-09-05 06:00:00', '2025-09-05 08:00:00', 'Scheduled maintenance overrun by 2 hours', 'Database migration took longer than estimated', 'Improved migration testing procedures', false, NULL),
        ('${ORG_ID}', 'DORA-INC-2025-005', 'service_disruption', 'major', 'resolved', '2025-11-22 16:00:00', '2025-11-22 16:10:00', '2025-11-22 20:00:00', 'API gateway intermittent failures for 4 hours', 'Third-party certificate expiry', 'Certificate auto-renewal monitoring added', true, '2025-11-22 16:30:00')
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 5 dora_ict_incident_reports entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] dora_ict_incident_reports:', err.message);
  }

  // 6. DORA Resilience Test Results
  try {
    logger.info('[6/9] Seeding dora_resilience_test_results...');
    await db.execute(sql.raw(`
      INSERT INTO dora_resilience_test_results (org_profile_id, test_name, test_type, scope, test_date, result, findings, tester, tlpt_compliant)
      VALUES
        ('${ORG_ID}', 'Network Penetration Test Q1', 'penetration_test', 'External network perimeter and API endpoints', '2025-03-15', 'passed', 'No critical vulnerabilities found. 2 low-risk items addressed.', 'CyberSec Partners Ltd', true),
        ('${ORG_ID}', 'Disaster Recovery Failover Test', 'disaster_recovery', 'Full DR failover to secondary region', '2025-06-20', 'passed', 'RTO achieved within 2 hours. RPO within 15 minutes.', 'Internal DR Team', true),
        ('${ORG_ID}', 'DDoS Resilience Test', 'stress_test', 'Application layer DDoS simulation', '2025-09-10', 'passed', 'System handled 10x normal traffic without degradation.', 'CloudStrike Testing', true),
        ('${ORG_ID}', 'Ransomware Recovery Test', 'scenario_test', 'Full ransomware scenario including backup restoration', '2025-11-05', 'passed', 'Backups restored successfully within RTO. No data loss.', 'Internal Security Team', true),
        ('${ORG_ID}', 'TLPT Red Team Exercise', 'threat_led_penetration', 'Full scope TLPT per DORA Article 26', '2026-01-15', 'passed', 'Minor findings in social engineering vector. Remediated immediately.', 'TIBER-EU Certified Provider', true)
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 5 dora_resilience_test_results entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] dora_resilience_test_results:', err.message);
  }

  // 7. MiCA Consumer Protection
  try {
    logger.info('[7/9] Seeding mica_consumer_protection...');
    await db.execute(sql.raw(`
      INSERT INTO mica_consumer_protection (org_profile_id, protection_type, title, description, status, evidence_ref, responsible_person, last_review_date, next_review_date)
      VALUES
        ('${ORG_ID}', 'disclosure', 'Consumer Risk Disclosure Framework', 'Comprehensive risk disclosure for all crypto-asset services per MiCA Article 66', 'compliant', 'EVD-MCP-001', 'Head of Compliance', '2025-12-01', '2026-06-01'),
        ('${ORG_ID}', 'pricing', 'Fair Pricing and Fee Transparency', 'All fees, charges, and pricing mechanisms disclosed to consumers per MiCA Article 67', 'compliant', 'EVD-MCP-002', 'Head of Product', '2025-11-15', '2026-05-15'),
        ('${ORG_ID}', 'complaints', 'Consumer Complaints Handling Procedure', 'Formal complaints handling mechanism per MiCA Article 71', 'compliant', 'EVD-MCP-003', 'Consumer Protection Officer', '2025-10-20', '2026-04-20'),
        ('${ORG_ID}', 'education', 'Consumer Education Program', 'Educational materials on crypto-asset risks and rights', 'compliant', 'EVD-MCP-004', 'Marketing & Education Lead', '2025-09-15', '2026-03-15'),
        ('${ORG_ID}', 'custody', 'Client Asset Segregation Policy', 'Segregation of client crypto-assets from own assets per MiCA Article 70', 'compliant', 'EVD-MCP-005', 'Chief Financial Officer', '2025-12-15', '2026-06-15')
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 5 mica_consumer_protection entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] mica_consumer_protection:', err.message);
  }

  // 8. MiCA Financial Promotions
  try {
    logger.info('[8/9] Seeding mica_financial_promotions...');
    await db.execute(sql.raw(`
      INSERT INTO mica_financial_promotions (org_profile_id, promotion_type, title, content, status, target_audience, risk_warnings_included, regulatory_disclosures, approved_by, approved_at, published_at)
      VALUES
        ('${ORG_ID}', 'marketing', 'Q4 2025 Platform Launch Campaign', 'Comprehensive marketing campaign for new platform features with full regulatory disclosures', 'approved', 'retail_investors', true, true, 'Chief Compliance Officer', '2025-10-01', '2025-10-15'),
        ('${ORG_ID}', 'educational', 'Crypto-Asset Risk Education Series', 'Educational content series explaining crypto-asset risks and investor protections', 'approved', 'general_public', true, true, 'Head of Compliance', '2025-11-01', '2025-11-15'),
        ('${ORG_ID}', 'product', 'New Staking Service Announcement', 'Product announcement for staking services including all required risk warnings', 'approved', 'existing_clients', true, true, 'Regulatory Affairs Manager', '2025-12-01', '2025-12-10'),
        ('${ORG_ID}', 'social_media', 'Social Media Compliance Guidelines', 'Standardized social media posts with embedded risk warnings and regulatory disclosures', 'approved', 'general_public', true, true, 'Marketing Director', '2026-01-05', '2026-01-10')
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 4 mica_financial_promotions entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] mica_financial_promotions:', err.message);
  }

  // 9. MiCA Registration Requirements
  try {
    logger.info('[9/9] Seeding mica_registration_requirements...');
    await db.execute(sql.raw(`
      INSERT INTO mica_registration_requirements (org_profile_id, requirement_type, title, description, status, evidence_ref, responsible_person, nca_submission_date, verification_date)
      VALUES
        ('${ORG_ID}', 'capital', 'Minimum Capital Requirements', 'Maintaining minimum prudential requirements per MiCA Article 60', 'implemented', 'EVD-MRR-001', 'Chief Financial Officer', '2025-06-01', '2025-07-15'),
        ('${ORG_ID}', 'governance', 'Management Body Fit & Proper', 'Fit and proper assessment for all management body members per MiCA Article 62', 'verified', 'EVD-MRR-002', 'Head of HR', '2025-05-15', '2025-08-01'),
        ('${ORG_ID}', 'operational', 'Operational Resilience Framework', 'ICT systems and security arrangements per MiCA Article 63', 'implemented', 'EVD-MRR-003', 'Chief Technology Officer', '2025-07-01', '2025-09-15'),
        ('${ORG_ID}', 'aml', 'AML/CFT Compliance Program', 'Anti-money laundering procedures meeting MiCA and AMLD requirements', 'implemented', 'EVD-MRR-004', 'MLRO', '2025-04-15', '2025-06-30'),
        ('${ORG_ID}', 'insurance', 'Professional Indemnity Insurance', 'PI insurance coverage meeting MiCA minimum thresholds', 'verified', 'EVD-MRR-005', 'Chief Risk Officer', '2025-08-01', '2025-10-15'),
        ('${ORG_ID}', 'record_keeping', 'Record Keeping and Reporting', 'Comprehensive record keeping arrangements per MiCA Article 68', 'pending', 'EVD-MRR-006', 'Data Protection Officer', '2025-09-01', NULL)
      ON CONFLICT DO NOTHING
    `));
    logger.info('  -> 6 mica_registration_requirements entries inserted');
  } catch (err: any) {
    logger.error('  [ERROR] mica_registration_requirements:', err.message);
  }

  logger.info('\n=== Audit Remediation Seed Complete ===');
}

export { seedAuditRemediation };

// Allow running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedAuditRemediation().catch((err) => {
    logger.error('Fatal error:', err);
    process.exit(1);
  });
}
