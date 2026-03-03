import { db } from "./db";
import { sql } from "drizzle-orm";
import { logger } from "./logger";

/**
 * Seed data for the Blockchain Compliance Readiness System.
 * Includes readiness paths, compliance processes, and sample audit scores.
 */

export async function seedBlockchainComplianceReadiness(): Promise<void> {
  logger.info("Starting Blockchain Compliance Readiness seed...");

  try {
    // First, seed compliance frameworks if they don't exist
    logger.info("Seeding Compliance Frameworks...");
    await db.execute(sql`
      INSERT INTO compliance_frameworks (name, short_code, category, description, jurisdiction, blockchain_relevant, estimated_months, control_count, is_active)
      VALUES 
      ('SOC 2 Type II', 'SOC2', 'operational', 'Service Organization Control 2 - Security, availability, processing integrity, confidentiality, and privacy', 'Global', true, 12, 116, true),
      ('GDPR', 'GDPR', 'privacy', 'General Data Protection Regulation - EU data protection and privacy', 'European Union', true, 6, 89, true),
      ('MiCA', 'MiCA', 'blockchain', 'Markets in Crypto-Assets Regulation - EU crypto-asset regulatory framework', 'European Union', true, 18, 145, true),
      ('ISO 27001', 'ISO27001', 'security', 'Information Security Management System standard', 'Global', true, 12, 114, true),
      ('DORA', 'DORA', 'operational', 'Digital Operational Resilience Act - EU financial sector ICT risk management', 'European Union', true, 24, 85, true),
      ('CCPA', 'CCPA', 'privacy', 'California Consumer Privacy Act - California data privacy regulation', 'United States', true, 3, 42, true),
      ('PCI DSS', 'PCIDSS', 'security', 'Payment Card Industry Data Security Standard', 'Global', true, 6, 312, true)
      ON CONFLICT (short_code) DO NOTHING
    `);

    // Seed Readiness Paths (5+ records)
    logger.info("Seeding Readiness Paths...");
    await db.execute(sql`
      INSERT INTO readiness_paths (framework_id, business_type, name, description, total_estimated_days, difficulty, prerequisites, is_active)
      VALUES 
      (1, 'crypto_exchange', 'SOC 2 Readiness for Crypto Exchanges', 'Comprehensive path to achieve SOC 2 Type II compliance for cryptocurrency exchange platforms. Covers security controls, operational processes, and audit preparation.', 180, 'high', ARRAY['Information security policy', 'Incident response plan', 'Risk assessment framework'], true),
      (2, 'defi_protocol', 'GDPR Compliance for DeFi Protocols', 'Privacy-focused readiness path for decentralized finance protocols operating with EU users. Addresses pseudo-anonymous data handling and cross-border transfers.', 90, 'medium', ARRAY['Data mapping exercise', 'Privacy policy template', 'Legal basis documentation'], true),
      (3, 'stablecoin_issuer', 'MiCA Authorization Path', 'Complete regulatory authorization pathway for stablecoin (EMT/ART) issuers under MiCA framework. Includes capital requirements, white paper preparation, and NCA engagement.', 365, 'critical', ARRAY['Initial capital commitment', 'Legal entity in EU', 'Board composition', 'Auditor relationship'], true),
      (4, 'custodian', 'ISO 27001 Certification Journey', 'Step-by-step path to ISO 27001 certification for digital asset custodians. Establishes ISMS, implements controls, and prepares for certification audit.', 270, 'high', ARRAY['Management commitment', 'Initial scope definition', 'Gap assessment'], true),
      (5, 'wallet_provider', 'DORA Operational Resilience Path', 'Operational resilience readiness for wallet providers and crypto service companies. Focuses on ICT risk management, incident reporting, and third-party oversight.', 300, 'high', ARRAY['ICT inventory', 'Current BCP', 'Vendor register'], true),
      (1, 'nft_marketplace', 'SOC 2 for NFT Marketplaces', 'Tailored SOC 2 readiness program for NFT marketplace operators. Addresses unique considerations like creator payments, royalty handling, and digital asset custody.', 150, 'medium', ARRAY['Creator agreement templates', 'Payment processing documentation', 'Content moderation policy'], true),
      (3, 'crypto_exchange', 'MiCA CASP Licensing Path', 'Complete pathway to obtain Crypto-Asset Service Provider (CASP) authorization under MiCA. Covers all license categories and passporting requirements.', 270, 'high', ARRAY['EU legal entity', 'Initial capital', 'Key personnel identification'], true)
      ON CONFLICT DO NOTHING
    `);

    // Seed Compliance Processes (10+ records)
    logger.info("Seeding Compliance Processes...");
    await db.execute(sql`
      INSERT INTO compliance_processes (name, description, category, cadence, business_types, frameworks, automation_config, evidence_requirements, is_active)
      VALUES 
      ('Access Review - Quarterly', 'Quarterly review of all system access privileges to ensure least-privilege principles. Includes termination review and privilege escalation audit.', 'Access Management', 'quarterly', ARRAY['crypto_exchange', 'custodian', 'wallet_provider'], ARRAY['SOC2', 'ISO27001'], '{"notifications": true, "auto_assign": true, "reminder_days": [14, 7, 3]}'::jsonb, ARRAY['Access list export', 'Reviewer sign-off', 'Remediation evidence'], true),
      ('Vendor Security Assessment', 'Annual security assessment of critical vendors and third-party service providers. Includes due diligence questionnaire and risk rating.', 'Third Party Risk', 'annually', ARRAY['crypto_exchange', 'defi_protocol', 'custodian'], ARRAY['SOC2', 'DORA', 'ISO27001'], '{"template_id": "vendor_ddq", "risk_threshold": "medium"}'::jsonb, ARRAY['Vendor questionnaire', 'SOC 2 report', 'Penetration test results'], true),
      ('Privacy Impact Assessment', 'Assessment required for new processing activities involving personal data. Determines privacy risks and required mitigations.', 'Privacy', 'on_demand', ARRAY['crypto_exchange', 'nft_marketplace', 'wallet_provider'], ARRAY['GDPR', 'CCPA'], '{"trigger_conditions": ["new_product", "new_vendor", "data_flow_change"]}'::jsonb, ARRAY['PIA questionnaire', 'DPO review', 'Risk register update'], true),
      ('Incident Response Drill', 'Bi-annual tabletop exercise to test incident response procedures. Simulates security incidents and evaluates team readiness.', 'Business Continuity', 'biweekly', ARRAY['crypto_exchange', 'custodian', 'defi_protocol'], ARRAY['SOC2', 'DORA', 'ISO27001'], '{"scenario_library": true, "participants": ["security", "legal", "communications"]}'::jsonb, ARRAY['Drill scenario', 'Participant list', 'Lessons learned report'], true),
      ('Control Testing - Monthly', 'Monthly testing of key security controls to ensure ongoing effectiveness. Includes automated and manual testing procedures.', 'Control Assurance', 'monthly', ARRAY['crypto_exchange', 'custodian', 'stablecoin_issuer'], ARRAY['SOC2', 'ISO27001'], '{"automated_tests": 15, "manual_tests": 8}'::jsonb, ARRAY['Test results', 'Exception report', 'Remediation tracking'], true),
      ('Travel Rule Compliance Review', 'Weekly review of Travel Rule transmissions to ensure FATF compliance. Validates counterparty VASP verification and data completeness.', 'AML/CFT', 'weekly', ARRAY['crypto_exchange', 'custodian'], ARRAY['MiCA', 'DORA'], '{"threshold_usd": 1000, "counterparty_verification": true}'::jsonb, ARRAY['Transmission log', 'Exception list', 'Remediation evidence'], true),
      ('Smart Contract Audit Review', 'Quarterly review of smart contract security audits and vulnerability remediation status. Tracks open findings and risk acceptance.', 'Security', 'quarterly', ARRAY['defi_protocol', 'stablecoin_issuer', 'dao'], ARRAY['MiCA'], '{"finding_tracker": true, "severity_sla": {"critical": 7, "high": 30}}'::jsonb, ARRAY['Audit reports', 'Remediation evidence', 'Risk acceptance forms'], true),
      ('Reserve Attestation', 'Monthly attestation of stablecoin reserves by independent auditor. Validates 1:1 backing and reserve composition.', 'Financial', 'monthly', ARRAY['stablecoin_issuer'], ARRAY['MiCA'], '{"attestation_type": "AUP", "reserve_minimum": 1.0}'::jsonb, ARRAY['Auditor attestation', 'Bank statements', 'Reserve breakdown'], true),
      ('Key Personnel Training', 'Quarterly compliance training for key personnel including AML, data protection, and operational procedures.', 'Training', 'quarterly', ARRAY['crypto_exchange', 'custodian', 'stablecoin_issuer', 'wallet_provider'], ARRAY['MiCA', 'GDPR', 'SOC2'], '{"modules": ["aml", "gdpr", "security_awareness"], "passing_score": 80}'::jsonb, ARRAY['Completion certificates', 'Quiz scores', 'Attendance records'], true),
      ('Regulatory Filing - Annual Report', 'Annual regulatory report submission to relevant supervisory authorities. Includes financial statements, complaints summary, and governance updates.', 'Regulatory Reporting', 'annually', ARRAY['crypto_exchange', 'custodian', 'stablecoin_issuer'], ARRAY['MiCA', 'DORA'], '{"submission_deadline_days": 90, "review_required": true}'::jsonb, ARRAY['Annual report draft', 'Financial statements', 'Board approval'], true),
      ('Wallet Security Audit', 'Annual security audit of hot and cold wallet infrastructure. Includes key management review and transaction signing procedures.', 'Security', 'annually', ARRAY['crypto_exchange', 'custodian', 'wallet_provider'], ARRAY['SOC2', 'ISO27001'], '{"audit_type": "comprehensive", "include_pentest": true}'::jsonb, ARRAY['Audit report', 'Key custody documentation', 'Signing procedure evidence'], true),
      ('DSAR Response Process', 'On-demand process for handling Data Subject Access Requests within GDPR timelines. Includes identity verification and data compilation.', 'Privacy', 'on_demand', ARRAY['crypto_exchange', 'nft_marketplace', 'wallet_provider'], ARRAY['GDPR', 'CCPA'], '{"sla_days": 30, "identity_verification": true}'::jsonb, ARRAY['DSAR request', 'Identity verification', 'Response package'], true)
      ON CONFLICT DO NOTHING
    `);

    // Seed sample Audit Readiness Scores
    logger.info("Seeding Audit Readiness Scores...");
    await db.execute(sql`
      INSERT INTO audit_readiness_scores (org_id, framework_id, overall_score, confidence_level, controls_covered, controls_total, estimated_days_to_ready, last_assessment_date)
      VALUES 
      (1, 1, 72, 'high', 84, 116, 45, '2025-12-15'),
      (1, 2, 85, 'high', 76, 89, 21, '2025-12-20'),
      (1, 3, 45, 'medium', 65, 145, 180, '2025-12-10'),
      (1, 4, 68, 'medium', 78, 114, 60, '2025-12-18'),
      (1, 5, 35, 'low', 30, 85, 210, '2025-12-01'),
      (2, 1, 88, 'high', 107, 116, 14, '2025-12-22'),
      (2, 3, 62, 'medium', 90, 145, 120, '2025-12-19'),
      (3, 2, 91, 'high', 81, 89, 7, '2025-12-25'),
      (3, 4, 78, 'high', 89, 114, 30, '2025-12-23'),
      (4, 1, 55, 'medium', 64, 116, 90, '2025-12-12'),
      (4, 3, 28, 'low', 41, 145, 240, '2025-12-08'),
      (5, 5, 82, 'high', 70, 85, 25, '2025-12-21')
      ON CONFLICT DO NOTHING
    `);

    logger.info("Blockchain Compliance Readiness seed completed successfully!");
  } catch (error) {
    logger.error("Error seeding Blockchain Compliance Readiness data:", error);
    throw error;
  }
}

// Auto-run when executed directly
seedBlockchainComplianceReadiness()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error(err);
    process.exit(1);
  });
