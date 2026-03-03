/**
 * Audit Center Seed Data
 * 
 * Seeds comprehensive audit data for customer portal:
 * - Audit findings with various severities and statuses
 * - Evidence library items linked to compliance frameworks
 * - Certification tracking with audit schedules
 */

import { db } from "../db";
import {
  auditFindings,
  evidenceItems,
  certifications,
  type InsertAuditFinding,
  type InsertEvidenceItem,
  type InsertCertification,
} from "@shared/schema";
import { addDays, subDays, addMonths, subMonths } from "date-fns";
import { nanoid } from "nanoid";
import { logger } from "../logger";

// ============================================
// AUDIT FINDINGS - 18 sample records
// ============================================

const generateFindingNumber = (index: number): string => {
  return `AF-2026-${String(index).padStart(4, '0')}`;
};

const sampleAuditFindings: Omit<InsertAuditFinding, 'id' | 'findingNumber'>[] = [
  // Critical findings
  {
    title: "Privileged Access Without MFA Enforcement",
    description: "Critical vulnerability identified: Administrative accounts accessing production systems without mandatory multi-factor authentication. This exposes the organization to significant unauthorized access risks and violates SOC 2 CC6.1 requirements.",
    severity: "critical",
    source: "external_audit",
    auditName: "SOC 2 Type II Annual Audit 2025",
    auditDate: subDays(new Date(), 45),
    category: "Access Control",
    affectedControls: ["AC-001", "AC-002", "CC6.1"],
    affectedSystems: ["AWS IAM", "Production Database", "Admin Portal"],
    complianceFramework: "SOC 2",
    riskRating: 25,
    businessImpact: "Potential unauthorized access to customer data and critical infrastructure. Regulatory non-compliance risk.",
    rootCause: "Legacy authentication system migration incomplete. MFA enforcement policy not uniformly applied.",
    correctiveAction: "Implement mandatory MFA for all privileged accounts within 30 days.",
    preventiveAction: "Deploy automated compliance monitoring for authentication policies.",
    remediationPlan: "Phase 1: Enable MFA for all admin accounts. Phase 2: Audit and remove legacy access. Phase 3: Implement continuous monitoring.",
    remediationSteps: [
      { step: "Enable MFA for production admin accounts", status: "completed", dueDate: subDays(new Date(), 20).toISOString(), completedAt: subDays(new Date(), 22).toISOString() },
      { step: "Audit all privileged access paths", status: "in_progress", dueDate: addDays(new Date(), 5).toISOString() },
      { step: "Deploy MFA monitoring dashboard", status: "pending", dueDate: addDays(new Date(), 15).toISOString() },
    ],
    targetRemediationDate: addDays(new Date(), 15),
    status: "in_remediation",
    progressPercent: 60,
  },
  {
    title: "Unencrypted Wallet Private Key Storage",
    description: "Blockchain wallet private keys stored in plaintext within application configuration files. Critical security vulnerability affecting custodial wallet operations.",
    severity: "critical",
    source: "penetration_test",
    auditName: "Q4 2025 Security Assessment",
    auditDate: subDays(new Date(), 30),
    category: "Data Protection",
    affectedControls: ["DP-003", "DP-004", "CRYPTO-001"],
    affectedSystems: ["Wallet Service", "Key Management", "Configuration Store"],
    complianceFramework: "MiCA",
    riskRating: 25,
    businessImpact: "Potential loss of customer funds. Critical regulatory violation under MiCA Article 67.",
    rootCause: "Development oversight during rapid deployment. Missing encryption layer in configuration management.",
    correctiveAction: "Migrate all private keys to HSM-backed secure vault immediately.",
    preventiveAction: "Implement secrets scanning in CI/CD pipeline. Mandatory security review for crypto operations.",
    remediationPlan: "Emergency key rotation and migration to HashiCorp Vault with HSM backing.",
    targetRemediationDate: addDays(new Date(), 7),
    status: "in_remediation",
    progressPercent: 40,
  },

  // High severity findings
  {
    title: "Insufficient Data Breach Notification Procedures",
    description: "Incident response procedures lack documented 72-hour notification workflow required by GDPR Article 33. No automated escalation paths defined.",
    severity: "high",
    source: "internal_audit",
    auditName: "GDPR Compliance Review Q1 2026",
    auditDate: subDays(new Date(), 60),
    category: "Incident Response",
    affectedControls: ["IR-001", "IR-002", "GDPR-33"],
    complianceFramework: "GDPR",
    riskRating: 20,
    businessImpact: "Risk of regulatory penalties up to 4% of annual revenue for non-compliant breach notifications.",
    rootCause: "Incident response playbook not updated since 2024. Missing automation for notification workflows.",
    correctiveAction: "Update incident response procedures with documented 72-hour notification workflow.",
    remediationPlan: "Draft new procedures, legal review, staff training, and tabletop exercise.",
    targetRemediationDate: addDays(new Date(), 30),
    status: "remediation_planned",
    progressPercent: 20,
  },
  {
    title: "Third-Party Vendor Access Without Security Assessment",
    description: "Multiple SaaS vendors have production data access without completed security questionnaires or SOC 2 attestations on file.",
    severity: "high",
    source: "self_assessment",
    auditName: "Vendor Risk Assessment 2026",
    auditDate: subDays(new Date(), 15),
    category: "Vendor Management",
    affectedControls: ["VM-001", "VM-002", "CC9.2"],
    affectedSystems: ["Analytics Platform", "Customer Support Tool", "Marketing Automation"],
    complianceFramework: "SOC 2",
    riskRating: 16,
    businessImpact: "Supply chain security risk. Potential data exposure through unvetted third parties.",
    correctiveAction: "Complete security assessments for all vendors with data access. Terminate non-compliant relationships.",
    targetRemediationDate: addDays(new Date(), 45),
    status: "in_remediation",
    progressPercent: 35,
  },
  {
    title: "Missing Data Retention Policy Enforcement",
    description: "Customer transaction data retained beyond defined retention periods. No automated purge mechanisms implemented.",
    severity: "high",
    source: "regulatory_exam",
    auditName: "Data Protection Authority Examination",
    auditDate: subDays(new Date(), 90),
    category: "Data Protection",
    affectedControls: ["DP-007", "DP-008", "GDPR-17"],
    complianceFramework: "GDPR",
    riskRating: 18,
    businessImpact: "GDPR Article 5(1)(e) violation. Right to erasure non-compliance.",
    rootCause: "Data lifecycle management tooling not implemented. Manual deletion processes unreliable.",
    correctiveAction: "Implement automated data retention enforcement with audit logging.",
    targetRemediationDate: addDays(new Date(), 60),
    status: "acknowledged",
    progressPercent: 10,
  },
  {
    title: "Inadequate Logging for Smart Contract Transactions",
    description: "On-chain transaction logs insufficient for audit trail requirements. Missing correlation between user actions and blockchain events.",
    severity: "high",
    source: "iso_audit",
    auditName: "ISO 27001 Surveillance Audit",
    auditDate: subDays(new Date(), 25),
    category: "Technical Controls",
    affectedControls: ["TC-012", "TC-013", "A.12.4"],
    affectedSystems: ["Smart Contract Layer", "Event Indexer", "Audit Log Service"],
    complianceFramework: "ISO 27001",
    riskRating: 15,
    businessImpact: "Inability to reconstruct transaction history for compliance investigations.",
    correctiveAction: "Enhance logging infrastructure to capture complete transaction lifecycle.",
    targetRemediationDate: addDays(new Date(), 40),
    status: "in_remediation",
    progressPercent: 50,
  },

  // Medium severity findings
  {
    title: "Outdated Information Security Policy",
    description: "Core information security policy document has not been reviewed in 18 months. Missing coverage for blockchain-specific controls.",
    severity: "medium",
    source: "internal_audit",
    auditName: "Annual Policy Review 2026",
    auditDate: subDays(new Date(), 10),
    category: "Policy Compliance",
    affectedControls: ["POL-001", "A.5.1"],
    complianceFramework: "ISO 27001",
    riskRating: 12,
    businessImpact: "Policy gaps may lead to inconsistent security practices across the organization.",
    correctiveAction: "Complete comprehensive policy review and update with blockchain security addendum.",
    targetRemediationDate: addDays(new Date(), 30),
    status: "remediation_planned",
    progressPercent: 15,
  },
  {
    title: "Incomplete Access Review Documentation",
    description: "Quarterly access reviews conducted but documentation incomplete. Missing evidence of manager approvals for 23% of accounts.",
    severity: "medium",
    source: "soc2_audit",
    auditName: "SOC 2 Type II Annual Audit 2025",
    auditDate: subDays(new Date(), 45),
    category: "Access Control",
    affectedControls: ["AC-005", "AC-006", "CC6.2"],
    complianceFramework: "SOC 2",
    riskRating: 10,
    businessImpact: "Incomplete audit evidence may result in qualified audit opinion.",
    correctiveAction: "Retroactively obtain approvals and implement automated workflow for future reviews.",
    targetRemediationDate: addDays(new Date(), 20),
    status: "remediation_complete",
    progressPercent: 95,
    actualRemediationDate: subDays(new Date(), 3),
  },
  {
    title: "KYC Document Retention Non-Compliance",
    description: "Customer identification documents retained for 3 years instead of required 5 years under AML regulations.",
    severity: "medium",
    source: "regulatory_exam",
    auditName: "Financial Regulator Examination",
    auditDate: subDays(new Date(), 75),
    category: "Data Protection",
    affectedControls: ["DP-010", "AML-003"],
    complianceFramework: "MiCA",
    riskRating: 14,
    businessImpact: "AML compliance violation. Potential licensing implications.",
    correctiveAction: "Update retention settings and restore archived documents from backup.",
    targetRemediationDate: addDays(new Date(), 14),
    status: "verified_closed",
    progressPercent: 100,
    actualRemediationDate: subDays(new Date(), 10),
    verificationDate: subDays(new Date(), 5),
    closedAt: subDays(new Date(), 5),
  },
  {
    title: "Insufficient Security Awareness Training Coverage",
    description: "Security awareness training completion rate at 78% for the year. Blockchain-specific phishing scenarios not included.",
    severity: "medium",
    source: "self_assessment",
    auditName: "Training Effectiveness Review",
    auditDate: subDays(new Date(), 20),
    category: "Policy Compliance",
    affectedControls: ["POL-005", "A.7.2.2"],
    complianceFramework: "ISO 27001",
    riskRating: 9,
    businessImpact: "Increased susceptibility to social engineering attacks targeting crypto operations.",
    correctiveAction: "Launch targeted training campaign with blockchain-specific content.",
    targetRemediationDate: addDays(new Date(), 45),
    status: "in_remediation",
    progressPercent: 30,
  },
  {
    title: "DeFi Integration Security Review Gap",
    description: "Integration with external DeFi protocols lacks formal security assessment. Smart contract audit reports not obtained.",
    severity: "medium",
    source: "internal_audit",
    auditName: "DeFi Security Assessment",
    auditDate: subDays(new Date(), 35),
    category: "Vendor Management",
    affectedControls: ["VM-004", "TC-015"],
    affectedSystems: ["DeFi Bridge", "Liquidity Pool Connector"],
    complianceFramework: "MiCA",
    riskRating: 13,
    businessImpact: "Exposure to smart contract vulnerabilities in integrated protocols.",
    correctiveAction: "Obtain audit reports for all integrated protocols. Conduct internal security review.",
    targetRemediationDate: addDays(new Date(), 30),
    status: "acknowledged",
    progressPercent: 5,
  },

  // Low severity findings
  {
    title: "Password Complexity Requirements Below Best Practice",
    description: "Current password policy requires 8 characters. Industry best practice recommends 12+ characters with complexity requirements.",
    severity: "low",
    source: "vulnerability_scan",
    auditName: "Security Configuration Review",
    auditDate: subDays(new Date(), 5),
    category: "Access Control",
    affectedControls: ["AC-008"],
    complianceFramework: "SOC 2",
    riskRating: 6,
    businessImpact: "Marginally increased risk of credential compromise.",
    correctiveAction: "Update password policy to require 12 character minimum with complexity.",
    targetRemediationDate: addDays(new Date(), 60),
    status: "identified",
    progressPercent: 0,
  },
  {
    title: "Backup Restoration Test Not Documented",
    description: "Annual backup restoration test completed but results not formally documented in BCDR evidence repository.",
    severity: "low",
    source: "internal_audit",
    auditName: "BCDR Review 2026",
    auditDate: subDays(new Date(), 40),
    category: "Technical Controls",
    affectedControls: ["TC-020", "A.17.1"],
    complianceFramework: "ISO 27001",
    riskRating: 5,
    businessImpact: "Missing audit evidence for business continuity controls.",
    correctiveAction: "Document test results and upload to evidence repository.",
    targetRemediationDate: addDays(new Date(), 14),
    status: "verified_closed",
    progressPercent: 100,
    actualRemediationDate: subDays(new Date(), 8),
    verificationDate: subDays(new Date(), 2),
    closedAt: subDays(new Date(), 2),
  },
  {
    title: "Missing Data Classification Labels in S3 Buckets",
    description: "Production S3 buckets lack consistent data classification tagging. 15 out of 42 buckets missing classification metadata.",
    severity: "low",
    source: "self_assessment",
    auditName: "Cloud Security Posture Review",
    auditDate: subDays(new Date(), 12),
    category: "Data Protection",
    affectedControls: ["DP-012", "A.8.2"],
    affectedSystems: ["AWS S3", "Data Lake"],
    complianceFramework: "ISO 27001",
    riskRating: 4,
    businessImpact: "Difficulty in applying appropriate access controls based on data sensitivity.",
    correctiveAction: "Apply classification tags to all S3 buckets. Implement tagging enforcement.",
    targetRemediationDate: addDays(new Date(), 30),
    status: "in_remediation",
    progressPercent: 65,
  },
  {
    title: "Incident Response Contact List Outdated",
    description: "Incident response escalation contacts include 3 departed employees. Emergency contact information not verified in 6 months.",
    severity: "low",
    source: "incident_review",
    auditName: "Post-Incident Review",
    auditDate: subDays(new Date(), 55),
    category: "Incident Response",
    affectedControls: ["IR-005"],
    complianceFramework: "SOC 2",
    riskRating: 3,
    businessImpact: "Delayed incident response due to incorrect contact information.",
    correctiveAction: "Update all contact lists and establish quarterly verification process.",
    targetRemediationDate: addDays(new Date(), 7),
    status: "remediation_complete",
    progressPercent: 100,
    actualRemediationDate: subDays(new Date(), 1),
  },

  // Risk accepted finding
  {
    title: "Legacy System Without Current Security Patches",
    description: "On-premises legacy reporting system running outdated OS version. Vendor support ended December 2024.",
    severity: "medium",
    source: "vulnerability_scan",
    auditName: "Vulnerability Assessment Q1 2026",
    auditDate: subDays(new Date(), 28),
    category: "Technical Controls",
    affectedControls: ["TC-005", "A.12.6"],
    affectedSystems: ["Legacy Reporting Server"],
    complianceFramework: "ISO 27001",
    riskRating: 11,
    businessImpact: "Potential exploitation of known vulnerabilities in unpatched system.",
    correctiveAction: "System decommissioning planned for Q3 2026 during platform migration.",
    riskAccepted: true,
    riskAcceptanceReason: "System isolated in dedicated network segment with compensating controls. Decommissioning scheduled within 6 months.",
    riskAcceptanceExpiry: addMonths(new Date(), 6),
    status: "risk_accepted",
    progressPercent: 0,
  },

  // Informational finding
  {
    title: "Security Metrics Dashboard Enhancement Opportunity",
    description: "Current security dashboard lacks real-time compliance scoring and trend analysis. Enhancement recommended for board reporting.",
    severity: "informational",
    source: "self_assessment",
    auditName: "Security Program Maturity Review",
    auditDate: subDays(new Date(), 8),
    category: "Policy Compliance",
    affectedControls: ["POL-008"],
    complianceFramework: "SOC 2",
    riskRating: 2,
    businessImpact: "Improved visibility into security posture for leadership decision-making.",
    correctiveAction: "Evaluate dashboard enhancement as part of Q2 roadmap planning.",
    status: "deferred",
    progressPercent: 0,
  },
];

// ============================================
// EVIDENCE LIBRARY ITEMS - 25 sample records
// ============================================

const sampleEvidenceItems: Omit<InsertEvidenceItem, 'id'>[] = [
  // Policy Documents
  {
    title: "Information Security Policy v3.2",
    description: "Master information security policy covering organizational security requirements, roles, and responsibilities.",
    documentType: "policy",
    fileName: "InfoSec_Policy_v3.2.pdf",
    fileUrl: "/evidence/policies/infosec-policy-v3.2.pdf",
    fileSize: 245000,
    uploadedAt: subDays(new Date(), 180),
    expirationDate: addMonths(new Date(), 6),
    tags: ["SOC 2", "ISO 27001", "Core Policy"],
    status: "active",
  },
  {
    title: "Data Protection Policy",
    description: "Comprehensive data protection policy aligned with GDPR requirements and blockchain data handling procedures.",
    documentType: "policy",
    fileName: "Data_Protection_Policy_2026.pdf",
    fileUrl: "/evidence/policies/data-protection-2026.pdf",
    fileSize: 189000,
    uploadedAt: subDays(new Date(), 120),
    expirationDate: addMonths(new Date(), 10),
    tags: ["GDPR", "MiCA", "Data Privacy"],
    status: "active",
  },
  {
    title: "Access Control Policy",
    description: "Defines access control requirements for systems, applications, and blockchain infrastructure.",
    documentType: "policy",
    fileName: "Access_Control_Policy.pdf",
    fileUrl: "/evidence/policies/access-control-policy.pdf",
    fileSize: 156000,
    uploadedAt: subDays(new Date(), 90),
    expirationDate: addMonths(new Date(), 9),
    tags: ["SOC 2", "ISO 27001", "Access Control"],
    status: "active",
  },
  {
    title: "Incident Response Policy",
    description: "Incident detection, response, and notification procedures including 72-hour GDPR breach notification.",
    documentType: "policy",
    fileName: "Incident_Response_Policy.pdf",
    fileUrl: "/evidence/policies/incident-response.pdf",
    fileSize: 178000,
    uploadedAt: subDays(new Date(), 60),
    expirationDate: addMonths(new Date(), 12),
    tags: ["GDPR", "SOC 2", "Incident Response"],
    status: "active",
  },
  {
    title: "Vendor Risk Management Policy",
    description: "Third-party risk assessment and ongoing monitoring requirements for all service providers.",
    documentType: "policy",
    fileName: "Vendor_Risk_Policy.pdf",
    fileUrl: "/evidence/policies/vendor-risk-policy.pdf",
    fileSize: 134000,
    uploadedAt: subDays(new Date(), 200),
    expirationDate: subMonths(new Date(), 1),
    tags: ["SOC 2", "Vendor Management"],
    status: "expired",
  },

  // Audit Reports
  {
    title: "SOC 2 Type II Report 2025",
    description: "Independent auditor's report on controls relevant to security, availability, and confidentiality.",
    documentType: "audit_report",
    fileName: "SOC2_Type_II_Report_2025.pdf",
    fileUrl: "/evidence/reports/soc2-type2-2025.pdf",
    fileSize: 2450000,
    uploadedAt: subDays(new Date(), 45),
    expirationDate: addMonths(new Date(), 10),
    tags: ["SOC 2", "Type II", "Annual Audit"],
    status: "active",
  },
  {
    title: "ISO 27001 Certification Audit Report",
    description: "Stage 2 certification audit report from accredited certification body.",
    documentType: "audit_report",
    fileName: "ISO27001_Cert_Audit_2025.pdf",
    fileUrl: "/evidence/reports/iso27001-audit-2025.pdf",
    fileSize: 1890000,
    uploadedAt: subDays(new Date(), 120),
    expirationDate: addMonths(new Date(), 24),
    tags: ["ISO 27001", "Certification", "External Audit"],
    status: "active",
  },
  {
    title: "Penetration Test Report Q4 2025",
    description: "External penetration testing report covering web applications, APIs, and blockchain infrastructure.",
    documentType: "audit_report",
    fileName: "PenTest_Q4_2025.pdf",
    fileUrl: "/evidence/reports/pentest-q4-2025.pdf",
    fileSize: 3200000,
    uploadedAt: subDays(new Date(), 30),
    expirationDate: addMonths(new Date(), 9),
    tags: ["Security Testing", "Penetration Test", "Technical"],
    status: "active",
  },
  {
    title: "Smart Contract Audit Report",
    description: "Third-party security audit of core smart contracts including token and custody contracts.",
    documentType: "audit_report",
    fileName: "SmartContract_Audit_2025.pdf",
    fileUrl: "/evidence/reports/smart-contract-audit.pdf",
    fileSize: 1560000,
    uploadedAt: subDays(new Date(), 75),
    expirationDate: addMonths(new Date(), 18),
    tags: ["MiCA", "Blockchain", "Smart Contract"],
    status: "active",
  },

  // Screenshots
  {
    title: "MFA Configuration - AWS IAM",
    description: "Screenshot evidencing MFA enforcement for all IAM users in production AWS account.",
    documentType: "screenshot",
    fileName: "AWS_MFA_Config.png",
    fileUrl: "/evidence/screenshots/aws-mfa-config.png",
    fileSize: 456000,
    uploadedAt: subDays(new Date(), 15),
    tags: ["SOC 2", "Access Control", "AWS"],
    status: "active",
  },
  {
    title: "Encryption at Rest - Database Configuration",
    description: "Screenshot showing TDE enabled on production PostgreSQL database.",
    documentType: "screenshot",
    fileName: "DB_Encryption_Config.png",
    fileUrl: "/evidence/screenshots/db-encryption.png",
    fileSize: 389000,
    uploadedAt: subDays(new Date(), 25),
    tags: ["ISO 27001", "Encryption", "Database"],
    status: "active",
  },
  {
    title: "Firewall Rules - Production VPC",
    description: "Screenshot of security group configurations for production environment.",
    documentType: "screenshot",
    fileName: "Firewall_Rules_Prod.png",
    fileUrl: "/evidence/screenshots/firewall-rules.png",
    fileSize: 567000,
    uploadedAt: subDays(new Date(), 40),
    tags: ["SOC 2", "Network Security", "AWS"],
    status: "active",
  },
  {
    title: "Access Review Completion - Q4 2025",
    description: "Screenshot of completed quarterly access review dashboard with approval status.",
    documentType: "screenshot",
    fileName: "Access_Review_Q4.png",
    fileUrl: "/evidence/screenshots/access-review-q4.png",
    fileSize: 423000,
    uploadedAt: subDays(new Date(), 10),
    tags: ["SOC 2", "Access Control", "Quarterly"],
    status: "active",
  },

  // Certificates
  {
    title: "ISO 27001:2022 Certificate",
    description: "ISO/IEC 27001:2022 certification certificate issued by accredited certification body.",
    documentType: "certificate",
    fileName: "ISO27001_Certificate.pdf",
    fileUrl: "/evidence/certs/iso27001-cert.pdf",
    fileSize: 890000,
    uploadedAt: subDays(new Date(), 120),
    expirationDate: addMonths(new Date(), 24),
    tags: ["ISO 27001", "Certification"],
    status: "active",
  },
  {
    title: "ISO 27701 Privacy Certificate",
    description: "Privacy information management system certification extending ISO 27001.",
    documentType: "certificate",
    fileName: "ISO27701_Certificate.pdf",
    fileUrl: "/evidence/certs/iso27701-cert.pdf",
    fileSize: 875000,
    uploadedAt: subDays(new Date(), 90),
    expirationDate: addMonths(new Date(), 21),
    tags: ["ISO 27701", "GDPR", "Privacy"],
    status: "active",
  },
  {
    title: "SSL/TLS Certificate - Production",
    description: "Extended validation SSL certificate for production web services.",
    documentType: "certificate",
    fileName: "SSL_Cert_Production.pdf",
    fileUrl: "/evidence/certs/ssl-production.pdf",
    fileSize: 45000,
    uploadedAt: subDays(new Date(), 60),
    expirationDate: addMonths(new Date(), 10),
    tags: ["Security", "Encryption", "Web"],
    status: "active",
  },

  // Training Records
  {
    title: "Security Awareness Training Completion Report",
    description: "Annual security awareness training completion report for all employees.",
    documentType: "training_record",
    fileName: "Security_Training_Report_2025.pdf",
    fileUrl: "/evidence/training/security-awareness-2025.pdf",
    fileSize: 234000,
    uploadedAt: subDays(new Date(), 20),
    expirationDate: addMonths(new Date(), 11),
    tags: ["SOC 2", "ISO 27001", "Training"],
    status: "active",
  },
  {
    title: "GDPR Training Completion Certificates",
    description: "Individual GDPR training completion certificates for data handling personnel.",
    documentType: "training_record",
    fileName: "GDPR_Training_Certs.zip",
    fileUrl: "/evidence/training/gdpr-training-certs.zip",
    fileSize: 1890000,
    uploadedAt: subDays(new Date(), 35),
    expirationDate: addMonths(new Date(), 10),
    tags: ["GDPR", "Training", "Privacy"],
    status: "active",
  },
  {
    title: "Blockchain Security Training Records",
    description: "Specialized blockchain security training completion for development team.",
    documentType: "training_record",
    fileName: "Blockchain_Security_Training.pdf",
    fileUrl: "/evidence/training/blockchain-security.pdf",
    fileSize: 567000,
    uploadedAt: subDays(new Date(), 45),
    expirationDate: addMonths(new Date(), 9),
    tags: ["MiCA", "Blockchain", "Technical Training"],
    status: "active",
  },

  // Assessments
  {
    title: "Data Protection Impact Assessment - Wallet Service",
    description: "DPIA for custodial wallet service covering personal data processing in blockchain transactions.",
    documentType: "assessment",
    fileName: "DPIA_Wallet_Service.pdf",
    fileUrl: "/evidence/assessments/dpia-wallet-service.pdf",
    fileSize: 678000,
    uploadedAt: subDays(new Date(), 55),
    expirationDate: addMonths(new Date(), 18),
    tags: ["GDPR", "MiCA", "DPIA", "Privacy"],
    status: "active",
  },
  {
    title: "Vendor Security Assessment - Cloud Provider",
    description: "Security assessment questionnaire and evidence review for primary cloud infrastructure provider.",
    documentType: "assessment",
    fileName: "Vendor_Assessment_AWS.pdf",
    fileUrl: "/evidence/assessments/vendor-aws.pdf",
    fileSize: 890000,
    uploadedAt: subDays(new Date(), 100),
    expirationDate: addMonths(new Date(), 8),
    tags: ["SOC 2", "Vendor Management", "Cloud"],
    status: "active",
  },
  {
    title: "Risk Assessment Report 2025",
    description: "Annual enterprise risk assessment including cyber, operational, and regulatory risks.",
    documentType: "assessment",
    fileName: "Risk_Assessment_2025.pdf",
    fileUrl: "/evidence/assessments/risk-assessment-2025.pdf",
    fileSize: 1230000,
    uploadedAt: subDays(new Date(), 80),
    expirationDate: addMonths(new Date(), 10),
    tags: ["SOC 2", "ISO 27001", "Risk Management"],
    status: "active",
  },

  // Log Exports
  {
    title: "Access Log Export - January 2026",
    description: "Monthly access log export from centralized authentication system.",
    documentType: "log",
    fileName: "Access_Logs_Jan2026.csv",
    fileUrl: "/evidence/logs/access-logs-jan2026.csv",
    fileSize: 12340000,
    uploadedAt: subDays(new Date(), 5),
    tags: ["SOC 2", "Access Control", "Monthly"],
    status: "active",
  },
  {
    title: "Security Event Log Export - Q4 2025",
    description: "Quarterly security event log summary from SIEM platform.",
    documentType: "log",
    fileName: "Security_Events_Q4_2025.pdf",
    fileUrl: "/evidence/logs/security-events-q4.pdf",
    fileSize: 5670000,
    uploadedAt: subDays(new Date(), 15),
    tags: ["SOC 2", "Security Monitoring", "Quarterly"],
    status: "active",
  },
  {
    title: "Blockchain Transaction Audit Log",
    description: "Complete audit trail of blockchain transactions for regulatory compliance period.",
    documentType: "log",
    fileName: "Blockchain_Audit_Log.json",
    fileUrl: "/evidence/logs/blockchain-audit-log.json",
    fileSize: 45600000,
    uploadedAt: subDays(new Date(), 8),
    tags: ["MiCA", "Blockchain", "Audit Trail"],
    status: "active",
  },
];

// ============================================
// CERTIFICATION TRACKING - 7 sample records
// ============================================

const sampleCertifications: Omit<InsertCertification, 'id'>[] = [
  {
    name: "SOC 2 Type II",
    certType: "soc2_type2",
    issuer: "Deloitte & Touche LLP",
    scope: "Security, Availability, and Confidentiality Trust Service Criteria for the Halogate Compliance Platform",
    description: "Annual SOC 2 Type II examination covering a 12-month audit period. Unqualified opinion received.",
    issuedDate: subMonths(new Date(), 2),
    expiryDate: addMonths(new Date(), 10),
    status: "active",
    certificateNumber: "SOC2-2025-HG-001234",
    reminderDays: 90,
  },
  {
    name: "ISO 27001:2022",
    certType: "iso_27001",
    issuer: "BSI Group",
    scope: "Information Security Management System for the development, operation, and support of blockchain compliance solutions",
    description: "Full ISO/IEC 27001:2022 certification following successful Stage 1 and Stage 2 audits.",
    issuedDate: subMonths(new Date(), 4),
    expiryDate: addMonths(new Date(), 32),
    status: "active",
    certificateNumber: "IS 789456",
    reminderDays: 120,
  },
  {
    name: "ISO 27701:2019",
    certType: "iso_27701",
    issuer: "BSI Group",
    scope: "Privacy Information Management System extending ISO 27001 certification for personal data processing operations",
    description: "Extension to ISO 27001 covering privacy management requirements aligned with GDPR.",
    issuedDate: subMonths(new Date(), 3),
    expiryDate: addMonths(new Date(), 33),
    status: "active",
    certificateNumber: "PIMS 789457",
    reminderDays: 120,
  },
  {
    name: "SOC 2 Type I",
    certType: "soc2_type1",
    issuer: "EY LLP",
    scope: "Initial SOC 2 examination - design of controls assessment",
    description: "Point-in-time SOC 2 Type I examination completed as prerequisite for Type II. Superseded by Type II certification.",
    issuedDate: subMonths(new Date(), 18),
    expiryDate: subMonths(new Date(), 6),
    status: "expired",
    certificateNumber: "SOC2-T1-2024-HG-000789",
    reminderDays: 60,
  },
  {
    name: "GDPR Compliance Attestation",
    certType: "gdpr",
    issuer: "Privacy Compliance Partners",
    scope: "GDPR compliance assessment covering data protection principles, data subject rights, and cross-border transfers",
    description: "Third-party GDPR compliance attestation report. Renewal assessment scheduled for Q2 2026.",
    issuedDate: subMonths(new Date(), 8),
    expiryDate: addMonths(new Date(), 4),
    status: "pending_renewal",
    certificateNumber: "GDPR-ATT-2025-1234",
    reminderDays: 60,
  },
  {
    name: "PCI DSS v4.0",
    certType: "pci_dss",
    issuer: "Coalfire Systems",
    scope: "Payment card data handling for fiat on-ramp/off-ramp services",
    description: "PCI DSS certification for processing cardholder data. Currently under annual assessment.",
    issuedDate: subMonths(new Date(), 10),
    expiryDate: addMonths(new Date(), 2),
    status: "under_audit",
    certificateNumber: "PCI-2025-HG-5678",
    reminderDays: 45,
  },
  {
    name: "MiCA Compliance Certification",
    certType: "other",
    issuer: "European Banking Authority (Pending)",
    scope: "Markets in Crypto-Assets Regulation compliance for crypto-asset service provider authorization",
    description: "MiCA Article 63 certification application in progress. Expected authorization Q3 2026.",
    issuedDate: null,
    expiryDate: null,
    status: "pending_renewal",
    certificateNumber: null,
    reminderDays: 30,
  },
];

// ============================================
// SEED FUNCTION
// ============================================

export async function seedAuditCenterData() {
  logger.info("🔄 Seeding Audit Center data...");

  try {
    // Seed Audit Findings
    // Note: Using explicit column list to avoid issues with schema/DB column mismatch
    logger.info("  📋 Seeding audit findings...");
    let findingIndex = 1;
    let insertedFindings = 0;
    for (const finding of sampleAuditFindings) {
      const findingNumber = generateFindingNumber(findingIndex++);
      try {
        // Check if finding with this number already exists
        const existing = await db.execute(
          `SELECT id FROM audit_findings WHERE finding_number = '${findingNumber}'`
        );
        if (existing.rows && existing.rows.length > 0) {
          continue; // Skip if already exists
        }
        
        // Insert using explicit columns that exist in the database
        await db.execute(`
          INSERT INTO audit_findings (
            id, finding_number, title, description, severity, source,
            audit_name, audit_date, category, affected_controls, affected_systems,
            compliance_framework, risk_rating, business_impact, root_cause,
            corrective_action, preventive_action, remediation_plan, remediation_steps,
            target_remediation_date, status, progress_percent, created_at, updated_at
          ) VALUES (
            gen_random_uuid(),
            '${findingNumber}',
            '${(finding.title || '').replace(/'/g, "''")}',
            '${(finding.description || '').replace(/'/g, "''")}',
            '${finding.severity}',
            '${finding.source}',
            ${finding.auditName ? `'${finding.auditName.replace(/'/g, "''")}'` : 'NULL'},
            ${finding.auditDate ? `'${finding.auditDate.toISOString()}'` : 'NULL'},
            ${finding.category ? `'${finding.category}'` : 'NULL'},
            ${finding.affectedControls ? `ARRAY[${finding.affectedControls.map(c => `'${c}'`).join(',')}]` : 'NULL'},
            ${finding.affectedSystems ? `ARRAY[${finding.affectedSystems.map(s => `'${s}'`).join(',')}]` : 'NULL'},
            ${finding.complianceFramework ? `'${finding.complianceFramework}'` : 'NULL'},
            ${finding.riskRating ?? 'NULL'},
            ${finding.businessImpact ? `'${finding.businessImpact.replace(/'/g, "''")}'` : 'NULL'},
            ${finding.rootCause ? `'${finding.rootCause.replace(/'/g, "''")}'` : 'NULL'},
            ${finding.correctiveAction ? `'${finding.correctiveAction.replace(/'/g, "''")}'` : 'NULL'},
            ${finding.preventiveAction ? `'${finding.preventiveAction.replace(/'/g, "''")}'` : 'NULL'},
            ${finding.remediationPlan ? `'${finding.remediationPlan.replace(/'/g, "''")}'` : 'NULL'},
            ${finding.remediationSteps ? `'${JSON.stringify(finding.remediationSteps).replace(/'/g, "''")}'::jsonb` : 'NULL'},
            ${finding.targetRemediationDate ? `'${finding.targetRemediationDate.toISOString()}'` : 'NULL'},
            ${finding.status ? `'${finding.status}'` : "'identified'"},
            ${finding.progressPercent ?? 0},
            NOW(),
            NOW()
          )
        `);
        insertedFindings++;
      } catch (err: any) {
        // Skip on conflict (unique constraint violation)
        if (!err.message?.includes('duplicate key')) {
          logger.warn(`    ⚠️ Skipped finding ${findingNumber}: ${err.message}`);
        }
      }
    }
    logger.info(`  ✅ Seeded ${insertedFindings} audit findings`);

    // Seed Evidence Items
    logger.info("  📁 Seeding evidence library items...");
    for (const evidence of sampleEvidenceItems) {
      await db.insert(evidenceItems).values(evidence).onConflictDoNothing();
    }
    logger.info(`  ✅ Seeded ${sampleEvidenceItems.length} evidence items`);

    // Seed Certifications
    logger.info("  🏆 Seeding certification tracking...");
    for (const cert of sampleCertifications) {
      await db.insert(certifications).values(cert).onConflictDoNothing();
    }
    logger.info(`  ✅ Seeded ${sampleCertifications.length} certifications`);

    logger.info("✅ Audit Center data seeding complete!");
    return {
      auditFindings: sampleAuditFindings.length,
      evidenceItems: sampleEvidenceItems.length,
      certifications: sampleCertifications.length,
    };
  } catch (error) {
    logger.error("❌ Error seeding Audit Center data:", error);
    throw error;
  }
}

export default seedAuditCenterData;
